import hashlib
import hmac
import json
import os
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main as m  # noqa: E402


class TestDay2WebhooksAndHardening(unittest.TestCase):
    def setUp(self):
        self._env_backup = {
            k: os.environ.get(k)
            for k in (
                "WHATSAPP_APP_SECRET",
                "WHATSAPP_REQUIRE_SIGNATURE",
                "MERCADOPAGO_WEBHOOK_SECRET",
                "JELOU_WEBHOOK_SECRET",
                "MERCADOPAGO_ACCESS_TOKEN",
            )
        }
        self.client = TestClient(m.app)

    def tearDown(self):
        m.app.dependency_overrides.clear()
        for k, val in self._env_backup.items():
            if val is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = val

    def test_whatsapp_webhook_hmac_signature_enforcement(self):
        fake_db = MagicMock()
        m.app.dependency_overrides[m.get_db] = lambda: fake_db

        os.environ["WHATSAPP_APP_SECRET"] = "meta-super-secret-2026"
        body_bytes = json.dumps({"object": "whatsapp_business_account", "entry": []}).encode("utf-8")

        # Sin firma -> 401
        r_missing = self.client.post(
            "/api/v1/covet/whatsapp/webhook",
            content=body_bytes,
            headers={"Content-Type": "application/json"},
        )
        self.assertEqual(r_missing.status_code, 401)

        # Firma manipulada -> 401
        r_bad = self.client.post(
            "/api/v1/covet/whatsapp/webhook",
            content=body_bytes,
            headers={"Content-Type": "application/json", "X-Hub-Signature-256": "sha256=deadbeef"},
        )
        self.assertEqual(r_bad.status_code, 401)

        # Firma válida -> 200
        sig_hex = hmac.new(b"meta-super-secret-2026", body_bytes, hashlib.sha256).hexdigest()
        r_ok = self.client.post(
            "/api/v1/covet/whatsapp/webhook",
            content=body_bytes,
            headers={"Content-Type": "application/json", "X-Hub-Signature-256": f"sha256={sig_hex}"},
        )
        self.assertEqual(r_ok.status_code, 200)
        self.assertEqual(r_ok.json()["status"], "PROCESSED_NATIVE_WHATSAPP")

        # Flow webhook también exige X-Hub-Signature-256
        flow_body = json.dumps({"action": "ping"}).encode("utf-8")
        self.assertEqual(
            self.client.post("/api/v1/covet/whatsapp/flow-webhook", content=flow_body).status_code,
            401,
        )
        flow_sig = hmac.new(b"meta-super-secret-2026", flow_body, hashlib.sha256).hexdigest()
        r_flow_ok = self.client.post(
            "/api/v1/covet/whatsapp/flow-webhook",
            content=flow_body,
            headers={"Content-Type": "application/json", "X-Hub-Signature-256": f"sha256={flow_sig}"},
        )
        self.assertEqual(r_flow_ok.status_code, 200)

    def test_payment_webhook_requires_hmac_and_confirms_with_valid_mp_signature(self):
        cita_mock = m.CitaDB(id=21, paciente_id=1, motivo="Domicilio", clinica_slug="dra-daniela-alcazar", monto_clp=25000)
        added = []
        fake_db = MagicMock()
        fake_db.add.side_effect = lambda obj: added.append(obj)
        fake_db.query.return_value.filter.return_value.first.return_value = cita_mock
        m.app.dependency_overrides[m.get_db] = lambda: fake_db

        # 1. Sin secretos configurados -> fail-closed 503
        for k in ("MERCADOPAGO_WEBHOOK_SECRET", "JELOU_WEBHOOK_SECRET", "MERCADOPAGO_ACCESS_TOKEN"):
            os.environ.pop(k, None)
        body = json.dumps({"cita_id": 21, "monto_clp": 25000, "data": {"id": "998877"}}).encode("utf-8")
        r_503 = self.client.post("/api/v1/covet/webhooks/jelou-mercadopago", content=body)
        self.assertEqual(r_503.status_code, 503)

        # 2. Con secreto configurado y sin firma -> 401
        os.environ["MERCADOPAGO_WEBHOOK_SECRET"] = "mp-secret-prod-2026"
        r_401 = self.client.post("/api/v1/covet/webhooks/jelou-mercadopago", content=body)
        self.assertEqual(r_401.status_code, 401)

        # 3. Con firma MercadoPago oficial ts + v1 -> 200 y auditoría
        ts = "1795470000"
        req_id = "req-mp-001"
        manifest = f"id:998877;request-id:{req_id};ts:{ts};".encode("utf-8")
        v1 = hmac.new(b"mp-secret-prod-2026", manifest, hashlib.sha256).hexdigest()
        r_ok = self.client.post(
            "/api/v1/covet/webhooks/jelou-mercadopago",
            content=body,
            headers={"x-signature": f"ts={ts},v1={v1}", "x-request-id": req_id},
        )
        self.assertEqual(r_ok.status_code, 200)
        self.assertTrue(cita_mock.pagado)
        self.assertEqual(cita_mock.estado_reserva, "CONFIRMED")
        self.assertTrue(any(isinstance(o, m.ClinicalAuditLogDB) and o.accion == "PAYMENT_WEBHOOK_CONFIRMED" for o in added))

    def test_cors_blocks_untrusted_origin(self):
        r_evil = self.client.options(
            "/health",
            headers={"Origin": "https://evil.attacker.com", "Access-Control-Request-Method": "GET"},
        )
        self.assertNotIn("access-control-allow-origin", {k.lower() for k in r_evil.headers.keys()})

        r_ok = self.client.options(
            "/health",
            headers={"Origin": "https://vet.142.132.233.38.sslip.io", "Access-Control-Request-Method": "GET"},
        )
        self.assertEqual(r_ok.headers.get("access-control-allow-origin"), "https://vet.142.132.233.38.sslip.io")


if __name__ == "__main__":
    unittest.main()
