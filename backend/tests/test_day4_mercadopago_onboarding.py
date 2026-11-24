import os
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_day4_mercadopago.db")
os.environ.setdefault("COVET_ADMIN_KEY", "test_admin_key_day4")
os.environ.setdefault("VET_AUTH_SECRET", "test_vet_auth_secret_day4")
os.environ.setdefault("DOC_URL_SIGNING_SECRET", "test_doc_secret_day4")
os.environ.setdefault("WA_ENCRYPTION_KEY", "test_wa_enc_key_day4")

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main as backend_main  # noqa: E402


class TestDay4MercadoPagoOnboarding(unittest.TestCase):
    @staticmethod
    def _cleanup_test_rows() -> None:
        with backend_main.SessionLocal() as db:
            slugs = ("clinica-mp-propia", "clinica-webhook-mp")
            db.query(backend_main.ClinicalAuditLogDB).filter(
                backend_main.ClinicalAuditLogDB.clinica_slug.in_(slugs)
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
        cls._cleanup_test_rows()
        cls.client = TestClient(backend_main.app)

    @classmethod
    def tearDownClass(cls) -> None:
        cls._cleanup_test_rows()
        db_file = Path("./test_day4_mercadopago.db")
        if db_file.exists():
            db_file.unlink()

    def test_01_saas_link_requires_admin(self) -> None:
        r = self.client.post(
            "/api/v1/covet/admin/mercadopago/saas-link",
            json={"clinica_slug": "vet-demo", "monto_clp": 29990},
        )
        self.assertEqual(r.status_code, 401)

    def test_02_saas_link_requires_server_token_when_unset(self) -> None:
        with patch.dict(os.environ, {"MERCADOPAGO_ACCESS_TOKEN": ""}, clear=False):
            r = self.client.post(
                "/api/v1/covet/admin/mercadopago/saas-link",
                headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
                json={"clinica_slug": "vet-demo", "monto_clp": 29990},
            )
            self.assertEqual(r.status_code, 503)

    def test_03_saas_link_creates_mercadopago_preference(self) -> None:
        mock_resp = MagicMock()
        mock_resp.status_code = 201
        mock_resp.json.return_value = {
            "id": "pref-saas-999",
            "init_point": "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=pref-saas-999",
            "sandbox_init_point": "https://sandbox.mercadopago.cl/checkout/v1/redirect?pref_id=pref-saas-999",
        }
        mock_client = MagicMock()
        mock_client.__enter__.return_value = mock_client
        mock_client.post.return_value = mock_resp

        with patch.dict(os.environ, {"MERCADOPAGO_ACCESS_TOKEN": "APP_USR-SAAS-SECRET-TOKEN"}, clear=False):
            with patch.object(backend_main.httpx, "Client", return_value=mock_client):
                r = self.client.post(
                    "/api/v1/covet/admin/mercadopago/saas-link",
                    headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
                    json={
                        "clinica_slug": "vet-nueva-chile",
                        "plan_nombre": "CoVet Plan Low-Cost",
                        "monto_clp": 14990,
                        "payer_email": "dra.nueva@clinica.cl",
                    },
                )
        self.assertEqual(r.status_code, 200, r.text)
        body = r.json()
        self.assertEqual(body["preference_id"], "pref-saas-999")
        self.assertIn("pref-saas-999", body["payment_link"])
        _, kwargs = mock_client.post.call_args
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer APP_USR-SAAS-SECRET-TOKEN")
        self.assertEqual(kwargs["json"]["items"][0]["currency_id"], "CLP")
        self.assertEqual(kwargs["json"]["items"][0]["unit_price"], 14990)

    def test_04_branding_masks_mp_token_and_triage_uses_clinic_token(self) -> None:
        upsert = self.client.put(
            "/api/v1/covet/admin/branding/clinica-mp-propia",
            headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
            json={
                "nombre_fantasia": "Clinica MP Propia",
                "color_primario": "#0D9488",
                "color_secundario": "#0F766E",
                "plan": "PRO_WHITE_LABEL",
                "mp_access_token": "APP_USR-CLINIC-SECRET-123",
                "dpa_aceptado": True,
            },
        )
        self.assertEqual(upsert.status_code, 200, upsert.text)

        pub = self.client.get("/api/v1/covet/branding/clinica-mp-propia")
        self.assertEqual(pub.status_code, 200)
        pub_json = pub.json()
        self.assertTrue(pub_json["has_mp_mercadopago"])
        self.assertNotIn("APP_USR-CLINIC-SECRET-123", pub.text)

        adm_list = self.client.get(
            "/api/v1/covet/admin/branding",
            headers={"X-Admin-Key": os.environ["COVET_ADMIN_KEY"]},
        )
        self.assertEqual(adm_list.status_code, 200)
        self.assertNotIn("APP_USR-CLINIC-SECRET-123", adm_list.text)

        mock_resp = MagicMock()
        mock_resp.status_code = 201
        mock_resp.json.return_value = {
            "id": "pref-clinic-777",
            "init_point": "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=pref-clinic-777",
        }
        mock_client = MagicMock()
        mock_client.__enter__.return_value = mock_client
        mock_client.post.return_value = mock_resp

        with patch.object(backend_main.httpx, "Client", return_value=mock_client):
            tr = self.client.post(
                "/api/v1/covet/triage-execute",
                json={
                    "clinica_slug": "clinica-mp-propia",
                    "tutor_telefono": "+56987654321",
                    "tutor_nombre": "Carlos Tutor",
                    "paciente_nombre": "Rocky",
                    "especie": "Canino",
                    "nivel_urgencia_calc": "LOW",
                    "modalidad": "TELEMEDICINA",
                    "motivo_resumido": "Control preventivo",
                    "respuestas_triaje": {"duracion": "2 dias"},
                    "seleccion_horaria": "TARDE_15_19",
                    "consentimiento_ley21719": True,
                },
            )
        self.assertEqual(tr.status_code, 200, tr.text)
        tr_json = tr.json()
        self.assertEqual(tr_json["payment_source"], "clinic_mercadopago")
        self.assertEqual(
            tr_json["payment_link"],
            "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=pref-clinic-777",
        )
        _, kwargs = mock_client.post.call_args
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer APP_USR-CLINIC-SECRET-123")
        self.assertEqual(kwargs["json"]["external_reference"], str(tr_json["cita_id"]))

    def test_05_webhook_confirms_cita_using_clinic_mp_token(self) -> None:
        # First create a clinic with its own token and a Cita via triage
        with backend_main.SessionLocal() as db:
            tutor = backend_main.TutorDB(
                clinica_slug="clinica-webhook-mp",
                nombre="Ana Webhook",
                telefono="+56911112222",
                consentimiento_ley21719=True,
            )
            db.add(tutor)
            db.flush()
            pet = backend_main.PacienteDB(
                clinica_slug="clinica-webhook-mp",
                tutor_id=tutor.id,
                nombre="Luna",
                especie="Felino",
            )
            db.add(pet)
            db.flush()
            cita = backend_main.CitaDB(
                clinica_slug="clinica-webhook-mp",
                paciente_id=pet.id,
                fecha_hora=backend_main.datetime.datetime.utcnow(),
                motivo="Control MP",
                estado_reserva="HOLD_15_MIN",
                monto_clp=15000,
                pagado=False,
            )
            db.add(cita)
            marca = (
                db.query(backend_main.ClinicaMarcaDB)
                .filter(backend_main.ClinicaMarcaDB.slug == "clinica-webhook-mp")
                .first()
            )
            if not marca:
                marca = backend_main.ClinicaMarcaDB(
                    slug="clinica-webhook-mp",
                    nombre_fantasia="Clinica Webhook MP",
                    mp_access_token="APP_USR-WEBHOOK-CLINIC-TOKEN",
                    activo=True,
                )
                db.add(marca)
            else:
                marca.mp_access_token = "APP_USR-WEBHOOK-CLINIC-TOKEN"
                marca.activo = True
            db.commit()
            cita_id = cita.id

        mock_get_resp = MagicMock()
        mock_get_resp.status_code = 200
        mock_get_resp.json.return_value = {
            "status": "approved",
            "external_reference": str(cita_id),
        }
        mock_client = MagicMock()
        mock_client.__enter__.return_value = mock_client
        mock_client.get.return_value = mock_get_resp

        with patch.object(backend_main.httpx, "Client", return_value=mock_client):
            wh = self.client.post(
                "/api/v1/covet/webhooks/jelou-mercadopago?vet=clinica-webhook-mp",
                json={"type": "payment", "data": {"id": "99887766"}},
            )
        self.assertEqual(wh.status_code, 200, wh.text)
        _, kwargs = mock_client.get.call_args
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer APP_USR-WEBHOOK-CLINIC-TOKEN")
        with backend_main.SessionLocal() as db:
            refreshed = db.query(backend_main.CitaDB).filter(backend_main.CitaDB.id == cita_id).first()
            self.assertTrue(refreshed.pagado)
            self.assertEqual(refreshed.estado_reserva, "CONFIRMED")


if __name__ == "__main__":
    unittest.main()
