import os
import sys
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_day6_multitenant.db")
os.environ.setdefault("COVET_ADMIN_KEY", "test_admin_key_day6")
os.environ.setdefault("VET_AUTH_SECRET", "test_vet_auth_secret_day6")
os.environ.setdefault("DOC_URL_SIGNING_SECRET", "test_doc_secret_day6")
os.environ.setdefault("WA_ENCRYPTION_KEY", "test_wa_enc_key_day6")

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main as backend_main  # noqa: E402


class TestDay6MultiTenantLowCostAndBackup(unittest.TestCase):
    SLUG_A = "clinica-piloto-alpha"
    SLUG_B = "clinica-piloto-beta"
    SHARED_TUTOR_PHONE = "+56977778888"

    @classmethod
    def _cleanup(cls) -> None:
        slugs = (cls.SLUG_A, cls.SLUG_B)
        with backend_main.SessionLocal() as db:
            db.query(backend_main.ClinicalAuditLogDB).filter(
                backend_main.ClinicalAuditLogDB.clinica_slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.query(backend_main.ClinicalReminderDB).filter(
                backend_main.ClinicalReminderDB.clinica_slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.query(backend_main.MedicalFicheAddendumDB).filter(
                backend_main.MedicalFicheAddendumDB.clinica_slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.query(backend_main.MedicalFicheDB).filter(
                backend_main.MedicalFicheDB.clinica_slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.query(backend_main.CitaDB).filter(
                backend_main.CitaDB.clinica_slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.query(backend_main.PacienteDB).filter(
                backend_main.PacienteDB.clinica_slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.query(backend_main.TutorDB).filter(
                backend_main.TutorDB.clinica_slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.query(backend_main.ClinicaMarcaDB).filter(
                backend_main.ClinicaMarcaDB.slug.in_(slugs)
            ).delete(synchronize_session=False)
            db.commit()

    @classmethod
    def setUpClass(cls) -> None:
        backend_main.Base.metadata.create_all(bind=backend_main.engine)
        cls._cleanup()
        cls.client = TestClient(backend_main.app)

    @classmethod
    def tearDownClass(cls) -> None:
        cls._cleanup()
        db_file = Path("./test_day6_multitenant.db")
        if db_file.exists():
            db_file.unlink()

    def test_01_two_pilot_clinics_lowcost_workflow_and_strict_isolation(self) -> None:
        adm_headers = {"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]}
        for slug, name, email, pwd in (
            (self.SLUG_A, "Clínica Piloto Alpha (Low Cost)", "alpha@piloto.cl", "AlphaPass123!"),
            (self.SLUG_B, "Clínica Piloto Beta (Pro)", "beta@piloto.cl", "BetaPass123!"),
        ):
            r = self.client.put(
                f"/api/v1/covet/admin/branding/{slug}",
                headers=adm_headers,
                json={
                    "nombre_fantasia": name,
                    "email_privacidad": email,
                    "color_primario": "#0D9488",
                    "color_secundario": "#0F766E",
                    "plan": "LOW_COST" if slug == self.SLUG_A else "PRO_WHITE_LABEL",
                    "vet_email": email,
                    "vet_password": pwd,
                    "dpa_aceptado": True,
                },
            )
            self.assertEqual(r.status_code, 200, r.text)

        login_a = self.client.post(
            "/api/v1/covet/vet/login",
            json={"clinica_slug": self.SLUG_A, "email": "alpha@piloto.cl", "password": "AlphaPass123!"},
        )
        login_b = self.client.post(
            "/api/v1/covet/vet/login",
            json={"clinica_slug": self.SLUG_B, "email": "beta@piloto.cl", "password": "BetaPass123!"},
        )
        self.assertEqual(login_a.status_code, 200, login_a.text)
        self.assertEqual(login_b.status_code, 200, login_b.text)
        headers_a = {"Authorization": f"Bearer {login_a.json()['session_token']}"}
        headers_b = {"Authorization": f"Bearer {login_b.json()['session_token']}"}

        # Admisión colaborativa de Técnico asignando un Médico de Turno en cuenta compartida (Piloto Alpha)
        intake_a = self.client.post(
            "/api/v1/covet/colaborativo/admision",
            headers=headers_a,
            json={
                "clinica_slug": self.SLUG_A,
                "tutor_nombre": "Pedro Alpha",
                "tutor_telefono": self.SHARED_TUTOR_PHONE,
                "paciente_nombre": "MiloAlpha",
                "especie": "Canino",
                "raza": "Quiltro",
                "peso_kg": 14.5,
                "constantes_previas": "T 38.5C, FC 90 lpm",
                "motivo": "Control otitis presencial",
                "profesional_responsable": "Dr. Lucas Turno 2",
            },
        )
        self.assertEqual(intake_a.status_code, 200, intake_a.text)
        cita_a_id = intake_a.json()["cita_id"]

        # Mismo teléfono agenda en Piloto Beta con otra mascota: cero mezcla de pacientes
        tr_b = self.client.post(
            "/api/v1/covet/triage-execute",
            json={
                "clinica_slug": self.SLUG_B,
                "tutor_telefono": self.SHARED_TUTOR_PHONE,
                "tutor_nombre": "Pedro Beta",
                "paciente_nombre": "NalaBeta",
                "especie": "Felino",
                "nivel_urgencia_calc": "LOW",
                "modalidad": "DOMICILIO",
                "motivo_resumido": "Vacuna triple felina",
                "respuestas_triaje": {"apetito": "Normal"},
                "seleccion_horaria": "TARDE_15_19",
                "consentimiento_ley21719": True,
            },
        )
        self.assertEqual(tr_b.status_code, 200, tr_b.text)
        cita_b_id = tr_b.json()["cita_id"]

        # Verificar aislamiento estricto de listas y recursos entre Alpha y Beta
        citas_a = self.client.get(f"/api/citas?clinica_slug={self.SLUG_A}", headers=headers_a)
        citas_b = self.client.get(f"/api/citas?clinica_slug={self.SLUG_B}", headers=headers_b)
        self.assertEqual(citas_a.status_code, 200)
        self.assertEqual(citas_b.status_code, 200)
        ids_a = {c["id"] for c in citas_a.json()}
        ids_b = {c["id"] for c in citas_b.json()}
        self.assertIn(cita_a_id, ids_a)
        self.assertNotIn(cita_b_id, ids_a)
        self.assertIn(cita_b_id, ids_b)
        self.assertNotIn(cita_a_id, ids_b)

        # Piloto Beta NO puede leer ni disparar recordatorio sobre la cita de Piloto Alpha
        cross_rem = self.client.post(
            f"/api/v1/covet/citas/{cita_a_id}/send-reminder",
            headers=headers_b,
        )
        self.assertEqual(cross_rem.status_code, 404)

        # Verificar trazabilidad en bitácora del médico de turno en Alpha
        audit_a = self.client.get(f"/api/v1/covet/audit-logs?clinica_slug={self.SLUG_A}", headers=headers_a)
        self.assertEqual(audit_a.status_code, 200, audit_a.text)
        audit_text = audit_a.text
        self.assertIn("Dr. Lucas Turno 2", audit_text)
        self.assertNotIn("NalaBeta", audit_text)

    def test_02_backup_status_endpoint_requires_admin(self) -> None:
        r_unauth = self.client.get("/api/v1/covet/admin/backup-status")
        self.assertEqual(r_unauth.status_code, 401)
        r_ok = self.client.get(
            "/api/v1/covet/admin/backup-status",
            headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
        )
        self.assertEqual(r_ok.status_code, 200, r_ok.text)
        self.assertIn("encryption", r_ok.json())


if __name__ == "__main__":
    unittest.main()
