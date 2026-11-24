import datetime
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_day5_e2e.db")
os.environ.setdefault("COVET_ADMIN_KEY", "test_admin_key_day5")
os.environ.setdefault("VET_AUTH_SECRET", "test_vet_auth_secret_day5")
os.environ.setdefault("DOC_URL_SIGNING_SECRET", "test_doc_secret_day5")
os.environ.setdefault("WA_ENCRYPTION_KEY", "test_wa_enc_key_day5")

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main as backend_main  # noqa: E402


class TestDay5E2ERemindersAndClinicalFlow(unittest.TestCase):
    SLUG = "clinica-e2e-dia5"
    VET_EMAIL = "vet.dia5@clinica-e2e.cl"
    VET_PASS = "ClaveSeguraDia5!"
    TUTOR_PHONE = "+56955551234"
    TUTOR_EMAIL = "tutor.dia5@ejemplo.cl"

    @classmethod
    def _cleanup(cls) -> None:
        with backend_main.SessionLocal() as db:
            db.query(backend_main.ClinicalAuditLogDB).filter(
                backend_main.ClinicalAuditLogDB.clinica_slug == cls.SLUG
            ).delete(synchronize_session=False)
            db.query(backend_main.ClinicalReminderDB).filter(
                backend_main.ClinicalReminderDB.clinica_slug == cls.SLUG
            ).delete(synchronize_session=False)
            db.query(backend_main.MedicalFicheDB).filter(
                backend_main.MedicalFicheDB.clinica_slug == cls.SLUG
            ).delete(synchronize_session=False)
            db.query(backend_main.CitaDB).filter(
                backend_main.CitaDB.clinica_slug == cls.SLUG
            ).delete(synchronize_session=False)
            db.query(backend_main.PacienteDB).filter(
                backend_main.PacienteDB.clinica_slug == cls.SLUG
            ).delete(synchronize_session=False)
            db.query(backend_main.TutorDB).filter(
                backend_main.TutorDB.clinica_slug == cls.SLUG
            ).delete(synchronize_session=False)
            norm_phone = backend_main.normalizar_telefono_cl(cls.TUTOR_PHONE)
            db.query(backend_main.WhatsAppSessionDB).filter(
                backend_main.WhatsAppSessionDB.telefono.in_([norm_phone, cls.TUTOR_PHONE])
            ).delete(synchronize_session=False)
            db.query(backend_main.ClinicaMarcaDB).filter(
                backend_main.ClinicaMarcaDB.slug == cls.SLUG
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
        db_file = Path("./test_day5_e2e.db")
        if db_file.exists():
            db_file.unlink()

    def test_01_full_e2e_tutor_to_vet_24h_reminders_and_documents(self) -> None:
        # 1. SuperAdmin crea clínica white-label con credenciales reales
        up = self.client.put(
            f"/api/v1/covet/admin/branding/{self.SLUG}",
            headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
            json={
                "nombre_fantasia": "Clinica Veterinaria Dia 5",
                "email_privacidad": "contacto@clinica-dia5.cl",
                "color_primario": "#0D9488",
                "color_secundario": "#0F766E",
                "plan": "PRO_WHITE_LABEL",
                "vet_email": self.VET_EMAIL,
                "vet_password": self.VET_PASS,
                "dpa_aceptado": True,
            },
        )
        self.assertEqual(up.status_code, 200, up.text)

        # 2. Veterinario inicia sesión para obtener Bearer Token aislado a su clínica
        login = self.client.post(
            "/api/v1/covet/vet/login",
            json={
                "clinica_slug": self.SLUG,
                "email": self.VET_EMAIL,
                "password": self.VET_PASS,
            },
        )
        self.assertEqual(login.status_code, 200, login.text)
        vet_token = login.json()["session_token"]
        vet_headers = {"Authorization": f"Bearer {vet_token}"}

        # 3. Tutor reserva por triage-execute y confirma cita dentro de las próximas 10h
        tr = self.client.post(
            "/api/v1/covet/triage-execute",
            json={
                "clinica_slug": self.SLUG,
                "tutor_telefono": self.TUTOR_PHONE,
                "tutor_nombre": "Sofía Tutora",
                "paciente_nombre": "Koda",
                "especie": "Canino",
                "nivel_urgencia_calc": "LOW",
                "modalidad": "DOMICILIO",
                "motivo_resumido": "Control anual y vacuna séxtuple",
                "respuestas_triaje": {"apetito": "Normal"},
                "seleccion_horaria": "TARDE_15_19",
                "consentimiento_ley21719": True,
                "consentimiento_whatsapp": True,
                "consentimiento_ia": True,
            },
        )
        self.assertEqual(tr.status_code, 200, tr.text)
        cita_id = tr.json()["cita_id"]

        now_utc = datetime.datetime.utcnow()
        with backend_main.SessionLocal() as db:
            tutor = (
                db.query(backend_main.TutorDB)
                .filter(backend_main.TutorDB.clinica_slug == self.SLUG)
                .first()
            )
            tutor.email = self.TUTOR_EMAIL
            cita = db.query(backend_main.CitaDB).filter(backend_main.CitaDB.id == cita_id).first()
            cita.estado_reserva = "CONFIRMED"
            cita.confirmada = True
            cita.pagado = True
            cita.fecha_hora = now_utc + datetime.timedelta(hours=10)
            norm_phone = backend_main.normalizar_telefono_cl(self.TUTOR_PHONE)
            wa_sess = (
                db.query(backend_main.WhatsAppSessionDB)
                .filter(backend_main.WhatsAppSessionDB.telefono == norm_phone)
                .first()
            )
            if not wa_sess:
                wa_sess = backend_main.WhatsAppSessionDB(
                    telefono=norm_phone,
                    current_step="CONFIRMED",
                    last_inbound_at=now_utc - datetime.timedelta(hours=1),
                )
                db.add(wa_sess)
            else:
                wa_sess.current_step = "CONFIRMED"
                wa_sess.last_inbound_at = now_utc - datetime.timedelta(hours=1)
            db.commit()

        # 4. Ejecutar motor automático 24h (admin/reminders/run-due) -> WhatsApp + Email con marca real
        sent_emails = []
        sent_wa = []

        def fake_send_email(to_email, subject, html_body, **kwargs):
            sent_emails.append({"to": to_email, "subject": subject, "html": html_body, **kwargs})
            return {"sent": True, "mode": "EMAIL_SENT"}

        def fake_send_wa(to_phone, msg_payload, **kwargs):
            sent_wa.append({"to": to_phone, "payload": msg_payload})
            return {"dispatched_to_meta": True, "mode": "SENT_META"}

        with patch.object(backend_main, "send_covet_email", side_effect=fake_send_email), patch.object(
            backend_main, "send_whatsapp_cloud_message", side_effect=fake_send_wa
        ):
            run_res = self.client.post(
                "/api/v1/covet/admin/reminders/run-due",
                headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
            )
            self.assertEqual(run_res.status_code, 200, run_res.text)
            self.assertEqual(run_res.json()["citas_24h_processed"], 1)

            # Segunda ejecución no debe duplicar el mismo recordatorio 24h
            run_again = self.client.post(
                "/api/v1/covet/admin/reminders/run-due",
                headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
            )
            self.assertEqual(run_again.status_code, 200)
            self.assertEqual(run_again.json()["citas_24h_processed"], 0)

        self.assertEqual(len(sent_emails), 1)
        self.assertEqual(sent_emails[0]["to"], self.TUTOR_EMAIL)
        self.assertIn("Clinica Veterinaria Dia 5", sent_emails[0]["subject"])
        self.assertEqual(len(sent_wa), 1)
        self.assertIn("Clinica Veterinaria Dia 5", sent_wa[0]["payload"]["text"]["body"])

        # 5. Vet crea y confirma ficha clínica con Receta, Orden de Exámenes, Certificado y Recordatorio Vacuna
        with backend_main.SessionLocal() as db:
            tutor = (
                db.query(backend_main.TutorDB)
                .filter(backend_main.TutorDB.clinica_slug == self.SLUG)
                .first()
            )
            pet = (
                db.query(backend_main.PacienteDB)
                .filter(backend_main.PacienteDB.clinica_slug == self.SLUG)
                .first()
            )
            fiche = backend_main.MedicalFicheDB(
                clinica_slug=self.SLUG,
                tutor_id=tutor.id,
                paciente_id=pet.id,
                cita_id=cita_id,
                texto_transcrito_original="Control sano, indicar hemograma completo, certificado de salud y refuerzo antirrábica en 1 día.",
                estado_procesamiento="DRAFT",
                json_estructurado={},
                profesional_responsable="Dra. Prueba Dia 5",
            )
            db.add(fiche)
            db.commit()
            fiche_id = str(fiche.id)

        sent_emails.clear()
        confirm_payload = {
            "clinica_slug": self.SLUG,
            "tutor_nombre": "Sofía Tutora",
            "tutor_telefono": self.TUTOR_PHONE,
            "tutor_email": self.TUTOR_EMAIL,
            "paciente_nombre": "Koda",
            "especie": "Canino",
            "consentimiento_tutor_presencial": True,
            "profesional_responsable": "Dra. Prueba Dia 5",
            "anamnesis": "Control sano anual, sin signos clínicos.",
            "examen_fisico": "FC 96 lpm, T° 38.4°C, mucosas rosadas.",
            "diagnostico_presuntivo": "Paciente sano apto para vacunación anual",
            "plan_terapeutico": "Meloxicam 0.1 mg/kg si hay molestia local por 2 días.",
            "orden_examenes": "Hemograma completo + Perfil bioquímico preventivo",
            "certificado_o_recomendaciones": "Certificado de salud vigente para traslado nacional.",
            "proximos_pasos": "Refuerzo vacuna antirrábica mañana 09:30.",
            "resumen_amigable_tutor": "Koda está en excelente estado.",
            "recordatorios_sugeridos": [
                {
                    "activo": True,
                    "tipo": "VACUNA",
                    "titulo": "Refuerzo Vacuna Antirrábica",
                    "detalle_clinico": "Aplicar refuerzo anual",
                    "dias_desde_hoy": 1,
                }
            ],
        }
        with patch.object(backend_main, "send_covet_email", side_effect=fake_send_email), patch.object(
            backend_main, "send_whatsapp_cloud_message", side_effect=fake_send_wa
        ), patch.object(backend_main, "dispatch_fiche_to_n8n", return_value=(False, "skip")):
            conf = self.client.put(
                f"/api/v1/covet/fiches/{fiche_id}/confirm",
                headers=vet_headers,
                json=confirm_payload,
            )
        self.assertEqual(conf.status_code, 200, conf.text)
        conf_json = conf.json()
        self.assertEqual(conf_json["email_doc_status"], "EMAIL_SENT")
        self.assertEqual(len(conf_json["recordatorios_creados"]), 1)
        self.assertEqual(len(sent_emails), 1)
        self.assertTrue(sent_emails[0]["attachments"])
        self.assertIn("Orden de Exámenes", sent_emails[0]["html"])
        self.assertIn("Certificado / Recomendaciones", sent_emails[0]["html"])

        # Confirmar por segunda vez debe estar bloqueado (409 Inmutable)
        reconf = self.client.put(
            f"/api/v1/covet/fiches/{fiche_id}/confirm",
            headers=vet_headers,
            json=confirm_payload,
        )
        self.assertEqual(reconf.status_code, 409, reconf.text)

        # 6. Adelantar proximo_envio_utc del recordatorio de vacuna y ejecutar run-due -> Email + WhatsApp
        with backend_main.SessionLocal() as db:
            rem = (
                db.query(backend_main.ClinicalReminderDB)
                .filter(backend_main.ClinicalReminderDB.clinica_slug == self.SLUG)
                .first()
            )
            self.assertIsNotNone(rem)
            rem.proximo_envio_utc = datetime.datetime.utcnow() - datetime.timedelta(minutes=5)
            db.commit()

        sent_emails.clear()
        sent_wa.clear()
        with patch.object(backend_main, "send_covet_email", side_effect=fake_send_email), patch.object(
            backend_main, "send_whatsapp_cloud_message", side_effect=fake_send_wa
        ):
            due_vac = self.client.post(
                "/api/v1/covet/admin/reminders/run-due",
                headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
            )
        self.assertEqual(due_vac.status_code, 200)
        self.assertGreaterEqual(due_vac.json()["clinical_processed"], 1)
        self.assertEqual(len(sent_emails), 1)
        self.assertIn("Refuerzo Vacuna Antirrábica", sent_emails[0]["subject"])
        self.assertEqual(len(sent_wa), 1)


if __name__ == "__main__":
    unittest.main()
