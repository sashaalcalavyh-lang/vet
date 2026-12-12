import os
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main as m  # noqa: E402


class TestDay3EmailActivation(unittest.TestCase):
    def setUp(self):
        self._backup = {
            k: os.environ.get(k)
            for k in ("ADMIN_API_KEY", "EMAIL_PROVIDER", "EMAIL_FROM_ADDRESS", "BREVO_API_KEY", "RESEND_API_KEY")
        }
        os.environ["ADMIN_API_KEY"] = "test-admin-key-day3"
        self.client = TestClient(m.app)

    def tearDown(self):
        for k, val in self._backup.items():
            if val is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = val

    def test_admin_email_test_requires_admin_and_supports_brevo_with_pdf(self):
        # Sin X-Admin-Key -> 401
        r_unauth = self.client.post("/api/v1/covet/admin/email-test", json={"to_email": "tutor@gmail.com"})
        self.assertEqual(r_unauth.status_code, 401)

        # Sin API key -> sandbox_log limpio
        for k in ("BREVO_API_KEY", "RESEND_API_KEY"):
            os.environ.pop(k, None)
        r_sandbox = self.client.post(
            "/api/v1/covet/admin/email-test",
            json={"to_email": "tutor@gmail.com", "include_pdf": True},
            headers={"X-Admin-Key": "test-admin-key-day3"},
        )
        self.assertEqual(r_sandbox.status_code, 200)
        self.assertEqual(r_sandbox.json()["mode"], "EMAIL_SANDBOX_LOG")

        # Con Brevo configurado -> envía POST HTTPS con attachment PDF
        os.environ["EMAIL_PROVIDER"] = "brevo"
        os.environ["EMAIL_FROM_ADDRESS"] = "LazoVet Clínica <sashaalcalavyh@gmail.com>"
        os.environ["BREVO_API_KEY"] = "xkeysib-test-123456"

        fake_resp = MagicMock()
        fake_resp.status_code = 201
        captured = {}

        class FakeClient:
            def __init__(self, *a, **kw):
                pass
            def __enter__(self):
                return self
            def __exit__(self, *a):
                return False
            def post(self, url, headers=None, json=None):
                captured["url"] = url
                captured["headers"] = headers
                captured["json"] = json
                return fake_resp

        with patch.object(m.httpx, "Client", FakeClient):
            r_live = self.client.post(
                "/api/v1/covet/admin/email-test",
                json={"to_email": "tutor@gmail.com", "include_pdf": True},
                headers={"X-Admin-Key": "test-admin-key-day3"},
            )

        self.assertEqual(r_live.status_code, 200)
        body = r_live.json()
        self.assertTrue(body["sent"])
        self.assertEqual(body["mode"], "EMAIL_SENT")
        self.assertEqual(body["provider"], "brevo")
        self.assertEqual(captured["url"], "https://api.brevo.com/v3/smtp/email")
        self.assertEqual(captured["json"]["sender"]["email"], "sashaalcalavyh@gmail.com")
        self.assertEqual(len(captured["json"]["attachment"]), 1)
        self.assertEqual(captured["json"]["attachment"][0]["name"], "LazoVet_Prueba_Receta.pdf")


if __name__ == "__main__":
    unittest.main()
