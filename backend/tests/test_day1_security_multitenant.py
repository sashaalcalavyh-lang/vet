import datetime
import os
import sys
import unittest
import uuid
from pathlib import Path
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main as m  # noqa: E402


class TestDay1SecurityAndMultiTenant(unittest.TestCase):
    def setUp(self):
        self._orig_secret = os.environ.get("SECRET_KEY")
        self._orig_admin = os.environ.get("ADMIN_API_KEY")
        os.environ["SECRET_KEY"] = "test-covet-secret-key-at-least-32chars!!"
        os.environ["ADMIN_API_KEY"] = "test-admin-key-secure-2026"
        self.client = TestClient(m.app)

    def tearDown(self):
        m.app.dependency_overrides.clear()
        if self._orig_secret is None:
            os.environ.pop("SECRET_KEY", None)
        else:
            os.environ["SECRET_KEY"] = self._orig_secret
        if self._orig_admin is None:
            os.environ.pop("ADMIN_API_KEY", None)
        else:
            os.environ["ADMIN_API_KEY"] = self._orig_admin

    def test_password_hashing_and_session_token_roundtrip(self):
        hashed = m.hash_vet_password("MiClaveSegura2026")
        self.assertTrue(hashed.startswith("pbkdf2_sha256$200000$"))
        self.assertTrue(m.verify_vet_password("MiClaveSegura2026", hashed))
        self.assertFalse(m.verify_vet_password("OtraClave", hashed))

        tok = m.issue_vet_session_token("clinica-alfa", "vet@alfa.cl", "Dr. Alfa", ttl_seconds=600)
        decoded = m.decode_vet_session_token(tok)
        self.assertIsNotNone(decoded)
        self.assertEqual(decoded["slug"], "clinica-alfa")
        self.assertEqual(decoded["prof"], "Dr. Alfa")

        # Token adulterado debe fallar
        tampered = tok[:-4] + ("aaaa" if not tok.endswith("aaaa") else "bbbb")
        self.assertIsNone(m.decode_vet_session_token(tampered))

        # Token expirado debe fallar
        expired = m.issue_vet_session_token("clinica-alfa", "vet@alfa.cl", "Dr. Alfa", ttl_seconds=-10)
        self.assertIsNone(m.decode_vet_session_token(expired))

    def test_unauthenticated_endpoints_return_401(self):
        fake_db = MagicMock()
        m.app.dependency_overrides[m.get_db] = lambda: fake_db

        fid = str(uuid.uuid4())
        protected_gets = [
            "/api/tutores",
            "/api/pacientes",
            "/api/citas",
            "/api/v1/covet/fiches",
            f"/api/v1/covet/fiches/{fid}",
            f"/api/v1/covet/fiches/{fid}/receta.pdf",
            f"/api/v1/covet/fiches/{fid}/receta-pdf",
            "/api/v1/covet/citas/contexto",
            "/api/v1/covet/citas/16/comprobante",
            "/api/v1/covet/recordatorios",
            "/api/v1/covet/membresias",
            "/api/v1/covet/privacy/export/+56958083908",
            "/api/v1/covet/admin/metrics",
            "/api/v1/covet/admin/backup-status",
            "/api/v1/covet/audit-logs",
        ]
        for path in protected_gets:
            resp = self.client.get(path)
            self.assertEqual(resp.status_code, 401, f"GET {path} debe exigir auth, devolvió {resp.status_code}")

        for path in ("/api/v1/covet/admin/backup-now", "/api/v1/covet/admin/verify"):
            resp = self.client.post(path)
            self.assertEqual(resp.status_code, 401, f"POST {path} debe exigir X-Admin-Key, devolvió {resp.status_code}")

        resp_opt = self.client.post("/api/v1/covet/privacy/opt-out", json={"telefono": "+56958083908", "tipo_solicitud": "opt_out"})
        self.assertEqual(resp_opt.status_code, 401)

    def test_cross_tenant_isolation_and_signed_pdf_url(self):
        fid = uuid.uuid4()
        fiche_b = m.MedicalFicheDB(
            id=fid,
            clinica_slug="clinica-bravo",
            estado_procesamiento="CONFIRMED_AND_SENT",
            fecha_confirmacion=datetime.datetime(2026, 11, 23, 12, 0, 0),
            json_estructurado={
                "tutor_nombre": "Ana Bravo",
                "tutor_telefono": "+56911112222",
                "paciente_nombre": "Rex",
                "especie": "Canino",
                "diagnostico_presuntivo": "Otitis",
                "plan_terapeutico": "Gotas óticas",
                "proximos_pasos": "Control en 7 días",
            },
        )
        marca_b = m.ClinicaMarcaDB(slug="clinica-bravo", nombre_fantasia="Clínica Bravo", color_primario="#0D9488", activo=True)

        fake_db = MagicMock()

        def fake_query(model):
            q = MagicMock()
            if model is m.MedicalFicheDB:
                def fake_filter(*args, **kwargs):
                    # Simula que filtro por clinica_slug='clinica-alfa' no encuentra la ficha de 'clinica-bravo'
                    sub = MagicMock()
                    sql_repr = " ".join(str(a) for a in args)
                    if "clinica_slug" in sql_repr and len(args) >= 2:
                        # Dependerá de llamada con slug='clinica-alfa' vs solo id
                        compiled = [getattr(getattr(a, "right", None), "value", None) for a in args]
                        if "clinica-alfa" in compiled:
                            sub.first.return_value = None
                            return sub
                    sub.first.return_value = fiche_b
                    return sub
                q.filter.side_effect = fake_filter
            elif model is m.ClinicaMarcaDB:
                q.filter.return_value.first.return_value = marca_b
            else:
                q.filter.return_value.first.return_value = None
                q.filter.return_value.order_by.return_value.first.return_value = None
                q.filter.return_value.order_by.return_value.all.return_value = []
            return q

        fake_db.query.side_effect = fake_query
        m.app.dependency_overrides[m.get_db] = lambda: fake_db

        # Vet de clinica-alfa NO puede ver la ficha de clinica-bravo
        tok_alfa = m.issue_vet_session_token("clinica-alfa", "alfa@vet.cl", "Dra. Alfa")
        r_cross = self.client.get(f"/api/v1/covet/fiches/{fid}", headers={"Authorization": f"Bearer {tok_alfa}"})
        self.assertEqual(r_cross.status_code, 404)

        # URL firmada de receta.pdf para clinica-bravo sí funciona (para WhatsApp Meta Cloud API)
        _, signed_pdf_path = m._build_signed_receta_urls(fid, "clinica-bravo")
        r_pdf = self.client.get(signed_pdf_path)
        self.assertEqual(r_pdf.status_code, 200)
        self.assertTrue(r_pdf.content.startswith(b"%PDF-1.4"))

        # URL manipulada debe rechazarse con 401
        r_bad_sig = self.client.get(signed_pdf_path + "x")
        self.assertEqual(r_bad_sig.status_code, 401)

    def test_confirmed_fiche_is_immutable_and_allows_signed_addendum(self):
        fid = uuid.uuid4()
        confirmed_fiche = m.MedicalFicheDB(
            id=fid,
            clinica_slug="dra-daniela-alcazar",
            profesional_responsable="Dra. Daniela Alcázar",
            estado_procesamiento="CONFIRMED_AND_SENT",
            fecha_confirmacion=datetime.datetime(2026, 11, 23, 14, 0, 0),
            json_estructurado={"paciente_nombre": "Milo", "especie": "Canino"},
        )
        added_objs = []
        fake_db = MagicMock()
        fake_db.add.side_effect = lambda obj: added_objs.append(obj)

        def fake_query(model):
            q = MagicMock()
            if model is m.MedicalFicheDB:
                q.filter.return_value.first.return_value = confirmed_fiche
            elif model is m.MedicalFicheAddendumDB:
                q.filter.return_value.order_by.return_value.all.return_value = [
                    o for o in added_objs if isinstance(o, m.MedicalFicheAddendumDB)
                ]
            return q

        fake_db.query.side_effect = fake_query
        m.app.dependency_overrides[m.get_db] = lambda: fake_db

        tok = m.issue_vet_session_token("dra-daniela-alcazar", "daniela@alcazarvet.cl", "Dra. Daniela Alcázar")
        headers = {"Authorization": f"Bearer {tok}"}

        # Re-confirmar ficha ya firmada -> 409 Conflict (inmutable)
        payload = {
            "tutor_nombre": "Sasha",
            "tutor_telefono": "+56958083908",
            "paciente_nombre": "Milo",
            "especie": "Canino",
            "anamnesis": "Intento sobrescribir",
            "examen_fisico": "Normal",
            "diagnostico_presuntivo": "Alterado",
            "plan_terapeutico": "Alterado",
            "proximos_pasos": "Control",
        }
        r_overwrite = self.client.put(f"/api/v1/covet/fiches/{fid}/confirm", json=payload, headers=headers)
        self.assertEqual(r_overwrite.status_code, 409)

        # Agregar adenda inmutable sí funciona y registra audit_log
        r_adenda = self.client.post(
            f"/api/v1/covet/fiches/{fid}/adenda",
            json={"nota": "Corrección dosis: ajustar a 1/2 comprimido cada 12h.", "profesional_responsable": "Dr. Turno"},
            headers=headers,
        )
        self.assertEqual(r_adenda.status_code, 200)
        body = r_adenda.json()
        self.assertEqual(body["status"], "ADDENDUM_ADDED")
        self.assertTrue(any(isinstance(o, m.MedicalFicheAddendumDB) for o in added_objs))
        self.assertTrue(any(isinstance(o, m.ClinicalAuditLogDB) and o.accion == "ADENDA_CREADA" for o in added_objs))


if __name__ == "__main__":
    unittest.main()
