import datetime
import sys
import time
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi import BackgroundTasks

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

import main as m  # noqa: E402


class TestWhatsAppWelcomeAndMedia(unittest.TestCase):
    def test_greeting_recognition_variants(self):
        """Saludos y variantes de menú deben disparar el banner; preguntas clínicas no."""
        positive_cases = [
            "Hola",
            "holaaa!!",
            "holi",
            "HOLA DOCTORA",
            "Buenas",
            "Buenos días",
            "buen dia",
            "Buenas tardes!",
            "Buenas noches",
            "Hola, qué tal?",
            "saludos",
            "menú",
            "inicio",
            "Hola Dra. Daniela Alcázar, quiero activar mi ficha y recibir mi receta por WhatsApp",
        ]
        for txt in positive_cases:
            self.assertTrue(
                m._is_greeting_or_menu_text(txt),
                f"Debe reconocerse como saludo: {txt!r}",
            )

        negative_cases = [
            "Hola, ¿qué puede comer mi conejo?",
            "Hola, mi perro está vomitando baba blanca",
            "Hola, ¿dónde queda la clínica?",
            "¿Qué vacunas necesita mi perro?",
            "¿Cuánto cuesta el plan mensual?",
        ]
        for txt in negative_cases:
            self.assertFalse(
                m._is_greeting_or_menu_text(txt),
                f"No debe capturarse como saludo simple: {txt!r}",
            )

    def test_welcome_sequence_always_banner_then_list_even_within_cooldown(self):
        """Con force_banner=True, siempre envía primero imagen (media_id) y luego lista a los 4s."""
        t = m.WHATSAPP_VET_TENANTS["dra-daniela-alcazar"]
        recent_now = datetime.datetime.utcnow()
        ctx = {"banner_shown_at": {"dra-daniela-alcazar": recent_now.isoformat()}}
        bg = BackgroundTasks()
        sent_order = []

        def fake_send(to, payload, **kwargs):
            sent_order.append(payload.get("type"))
            return {"dispatched_to_meta": True, "payload": payload}

        with (
            patch.object(m, "_get_or_upload_wa_banner_media_id", return_value="meta_media_999"),
            patch.object(m, "send_whatsapp_cloud_message", side_effect=fake_send),
        ):
            dispatches = m.dispatch_wa_welcome_sequence_for_session(
                raw_from="56958083908",
                profile_name="Sasha",
                tenant_cfg=t,
                db=None,
                session_is_new=False,
                previous_updated_at=recent_now,
                session_ctx=ctx,
                incoming_phone_number_id="",
                background_tasks=bg,
                now=recent_now,
                force_banner=True,
            )

        self.assertEqual(len(dispatches), 2)
        self.assertEqual(sent_order, ["image"])
        self.assertEqual(dispatches[0]["payload"]["type"], "image")
        self.assertEqual(dispatches[0]["payload"]["image"]["id"], "meta_media_999")
        self.assertEqual(dispatches[1]["payload"]["type"], "interactive")
        self.assertEqual(dispatches[1]["payload"]["interactive"]["type"], "list")
        self.assertEqual(dispatches[1]["scheduled_after_seconds"], 4.0)
        self.assertEqual(len(bg.tasks), 1)

    def test_media_cache_eviction_and_link_fallback(self):
        """Si un media_id en caché falla al enviar, debe invalidar caché y reintentar por link HTTPS."""
        t = m.WHATSAPP_VET_TENANTS["dra-daniela-alcazar"]
        m._WA_MEDIA_CACHE.clear()
        m._WA_MEDIA_CACHE["pid:banner:dra-daniela-alcazar:abc"] = ("stale_media_id", time.time())
        bg = BackgroundTasks()
        calls = []

        def fake_send(to, payload, **kwargs):
            img = payload.get("image") or {}
            calls.append(dict(img))
            if img.get("id") == "stale_media_id":
                return {"dispatched_to_meta": False, "status_code": 400, "payload": payload}
            return {"dispatched_to_meta": True, "status_code": 200, "payload": payload}

        with (
            patch.object(m, "_get_or_upload_wa_banner_media_id", return_value="stale_media_id"),
            patch.object(m, "send_whatsapp_cloud_message", side_effect=fake_send),
        ):
            dispatches = m.dispatch_wa_welcome_sequence_for_session(
                raw_from="56958083908",
                profile_name="Sasha",
                tenant_cfg=t,
                db=None,
                session_is_new=True,
                previous_updated_at=None,
                session_ctx={},
                incoming_phone_number_id="",
                background_tasks=bg,
                force_banner=True,
            )

        self.assertEqual(len(calls), 2)
        self.assertEqual(calls[0].get("id"), "stale_media_id")
        self.assertTrue(calls[1].get("link", "").startswith("https://"))
        self.assertNotIn("pid:banner:dra-daniela-alcazar:abc", m._WA_MEDIA_CACHE)
        self.assertTrue(dispatches[0]["dispatched_to_meta"])

    def test_triage_guided_pet_and_reason_builders_respect_wa_limits(self):
        """Los selectores paso a paso de Agendar/Triaje cumplen los límites de caracteres de Meta."""
        t = m.WHATSAPP_VET_TENANTS["dra-daniela-alcazar"]
        p1 = m.PacienteDB(id=17, tutor_id=9, nombre="Salem", especie="Felino")
        p2 = m.PacienteDB(id=7, tutor_id=9, nombre="NombreSuperLargoDeMascota", especie="Canino")

        msg_2 = m.build_wa_triage_pet_selector_message([p1, p2], t)
        self.assertEqual(msg_2["interactive"]["type"], "button")
        buttons = msg_2["interactive"]["action"]["buttons"]
        self.assertEqual(len(buttons), 3)
        for b in buttons:
            self.assertLessEqual(len(b["reply"]["title"]), 20)

        p3 = m.PacienteDB(id=18, tutor_id=9, nombre="Copito", especie="Conejo")
        msg_3 = m.build_wa_triage_pet_selector_message([p1, p2, p3], t)
        self.assertEqual(msg_3["interactive"]["type"], "list")

        reasons_msg = m.build_wa_triage_reason_list_message("Copito", "Conejo", t)
        self.assertEqual(reasons_msg["interactive"]["type"], "list")
        for sec in reasons_msg["interactive"]["action"]["sections"]:
            self.assertLessEqual(len(sec["title"]), 24)
            for row in sec["rows"]:
                self.assertLessEqual(len(row["title"]), 24)
                self.assertLessEqual(len(row["description"]), 72)

    def test_species_list_and_payload_sanitizer_with_long_doctor_name(self):
        """Nombres largos de doctora no deben exceder 60 caracteres en footer ni romper Meta API."""
        long_tenant = dict(m.WHATSAPP_VET_TENANTS["dra-daniela-alcazar"])
        long_tenant["nombre_doctora"] = "Dra. Daniela Alcázar - Atención Veterinaria a Domicilio y Telemedicina"
        species_msg = m.build_wa_species_list_message("TRIAGE_ESP", "Igor", long_tenant)
        sanitized = m._sanitize_wa_payload_limits({"type": "interactive", **species_msg})
        self.assertLessEqual(len(sanitized["interactive"]["footer"]["text"]), 60)
        self.assertLessEqual(len(sanitized["interactive"]["header"]["text"]), 60)

    def test_payment_receipt_helper_detects_session_or_cita_media(self):
        """Solo confirma transferencia cuando existe comprobante en sesión o en CitaDB."""
        cita_empty = m.CitaDB(id=16, paciente_id=1, motivo="Control", sintomas_triaje={})
        self.assertFalse(m._cita_has_payment_receipt(cita_empty, {}, 16))
        self.assertTrue(m._cita_has_payment_receipt(cita_empty, {"receipt_received_for_cita_id": 16}, 16))
        cita_with_media = m.CitaDB(
            id=16,
            paciente_id=1,
            motivo="Control",
            sintomas_triaje={"comprobante_media_id": "meta_img_123"},
        )
        self.assertTrue(m._cita_has_payment_receipt(cita_with_media, {}, 16))

    def test_domicilio_location_finalizes_confirmation_without_early_request(self):
        """La ubicación GPS pedida tras validar comprobante cierra el estado y envía la confirmación final."""
        t = m.WHATSAPP_VET_TENANTS["dra-daniela-alcazar"]
        cita = m.CitaDB(
            id=16,
            paciente_id=1,
            motivo="Control",
            modalidad="DOMICILIO",
            ventana_horaria="Tarde (15:00-19:00)",
            monto_clp=25000,
            sintomas_triaje={"gps_ubicacion": {"latitude": -33.42, "longitude": -70.61}},
        )
        session = m.WhatsAppSessionDB(
            telefono="+56958083908",
            current_step="AWAITING_DOMICILIO_LOCATION",
            context_json={
                "pending_confirm_cita_id": 16,
                "pending_confirm_metodo": "COMPROBANTE_FOTO_WHATSAPP",
                "receipt_received_for_cita_id": 16,
            },
        )

        from unittest.mock import MagicMock

        tutor_ok = m.TutorDB(id=1, nombre="Sasha", telefono="+56958083908", email="sasha@covet.cl")
        pac_ok = m.PacienteDB(id=1, tutor_id=1, nombre="Igor", especie="Canino")
        db = MagicMock()

        def fake_query(model):
            q = MagicMock()
            if model is m.TutorDB:
                q.filter.return_value.first.return_value = tutor_ok
            elif model is m.PacienteDB:
                q.filter.return_value.first.return_value = pac_ok
            else:
                q.filter.return_value.first.return_value = None
            return q

        db.query.side_effect = fake_query

        with (
            patch.object(m, "broadcast_clinical_event"),
            patch.object(
                m,
                "send_whatsapp_cloud_message",
                side_effect=lambda to, payload, **kw: {"dispatched_to_meta": True, "payload": payload},
            ),
        ):
            dispatches = m._finalize_whatsapp_cita_confirmation_and_dispatch(
                db=db,
                cita=cita,
                raw_from="56958083908",
                clean_phone="+56958083908",
                profile_name="Sasha",
                clinica_slug="dra-daniela-alcazar",
                session_row=session,
                ctx=session.context_json,
                tenant_cfg=t,
                incoming_phone_id="",
                metodo_confirmado="COMPROBANTE_FOTO_WHATSAPP",
                gps_note="\n📍 *Ubicación GPS guardada*",
            )

        self.assertTrue(cita.confirmada)
        self.assertTrue(cita.pagado)
        self.assertEqual(cita.estado_reserva, "CONFIRMED")
        self.assertEqual(session.current_step, "MAIN_MENU")
        self.assertNotIn("pending_confirm_cita_id", session.context_json)
        self.assertEqual(
            dispatches[0]["payload"]["interactive"]["header"]["text"],
            "✅ ¡Transferencia y Cita Confirmadas!",
        )

    def test_slot_time_and_0_cost_appointment_reminder_auto_vs_bandeja(self):
        """Slots calculan fecha real Chile y recordatorios >24h pasan a Bandeja $0 (ESPERANDO_MANUAL)."""
        from unittest.mock import MagicMock

        now_utc = datetime.datetime(2026, 11, 23, 20, 45, 0)  # 17:45 Chile
        manana_utc = m._compute_slot_appointment_utc("SLOT_WIN_MANANA_10_13", now_utc)
        self.assertGreater(manana_utc, now_utc + datetime.timedelta(hours=14))

        tutor = m.TutorDB(id=9, nombre="Sasha", telefono="+56958083908", activo_whatsapp=True)
        pac = m.PacienteDB(id=20, tutor_id=9, nombre="Igor", especie="Canino")
        cita = m.CitaDB(
            id=17,
            paciente_id=20,
            fecha_hora=manana_utc,
            motivo="Control sano",
            modalidad="DOMICILIO",
            ventana_horaria="🌅 Mañana (10:00-13:00)",
        )

        added = []
        db = MagicMock()
        db.add.side_effect = lambda obj: added.append(obj)

        def fake_query(model):
            q = MagicMock()
            if model is m.PacienteDB:
                q.filter.return_value.first.return_value = pac
            elif model is m.TutorDB:
                q.filter.return_value.first.return_value = tutor
            elif model is m.ClinicalReminderDB:
                q.filter.return_value.first.return_value = None
            return q

        db.query.side_effect = fake_query

        rem = m._schedule_cita_reminder_if_due(
            db=db,
            cita=cita,
            clinica_slug="dra-daniela-alcazar",
            clean_phone="+56958083908",
            profile_name="Sasha",
            now_utc=now_utc,
        )
        self.assertIsNotNone(rem)
        self.assertEqual(rem.tipo, "CITA_AGENDADA")
        self.assertEqual(rem.estado, "PENDIENTE")
        self.assertEqual(len(added), 1)

        # Fuera de ventana 24h -> pasa a Bandeja $0 (ESPERANDO_MANUAL), sin gastar dinero
        with (
            patch.object(m, "_is_within_24h_whatsapp_window", return_value=(False, None)),
            patch.object(m, "send_whatsapp_cloud_message") as mock_wa_send,
        ):
            res_estado = m._dispatch_single_clinical_reminder(db, rem, rem.proximo_envio_utc)
        self.assertEqual(res_estado, "ESPERANDO_MANUAL")
        self.assertEqual(rem.delivery_mode, "MANUAL_BANDEJA")
        mock_wa_send.assert_not_called()

        # Dentro de ventana 24h -> envía automático a costo $0 (AUTO_24H)
        rem.estado = "PENDIENTE"
        with (
            patch.object(m, "_is_within_24h_whatsapp_window", return_value=(True, now_utc)),
            patch.object(m, "send_whatsapp_cloud_message", return_value={"dispatched_to_meta": True}),
        ):
            res_estado_ok = m._dispatch_single_clinical_reminder(db, rem, rem.proximo_envio_utc)
        self.assertEqual(res_estado_ok, "ENVIADO")
        self.assertEqual(rem.delivery_mode, "AUTO_24H")

    def test_email_validation_capture_and_out_of_window_reminder_email(self):
        """Valida correos, pide correo solo si falta, y envía email automático si ventana 24h cerró."""
        from unittest.mock import MagicMock

        self.assertEqual(m._extract_valid_email("Mi correo es Sasha.Vet+1@gmail.com!"), "sasha.vet+1@gmail.com")
        self.assertIsNone(m._extract_valid_email("hola no tengo correo"))

        # Modo sandbox cuando no hay RESEND_API_KEY / BREVO_API_KEY
        with patch.dict("os.environ", {"RESEND_API_KEY": "", "BREVO_API_KEY": ""}, clear=False):
            sandbox_res = m.send_covet_email("sasha@ejemplo.cl", "Prueba", "<p>Hola</p>")
            self.assertEqual(sandbox_res["mode"], "EMAIL_SANDBOX_LOG")

        # Si existe tutor sin email al finalizar cita, pasa a AWAITING_TUTOR_EMAIL y agrega prompt
        t = m.WHATSAPP_VET_TENANTS["dra-daniela-alcazar"]
        tutor_no_email = m.TutorDB(id=9, nombre="Sasha", telefono="+56958083908", email=None, activo_whatsapp=True)
        pac = m.PacienteDB(id=20, tutor_id=9, nombre="Igor", especie="Canino")
        cita = m.CitaDB(
            id=18,
            paciente_id=20,
            fecha_hora=datetime.datetime(2026, 11, 24, 13, 0, 0),
            motivo="Control",
            modalidad="DOMICILIO",
            ventana_horaria="Mañana",
            monto_clp=25000,
            sintomas_triaje={},
        )
        session = m.WhatsAppSessionDB(telefono="+56958083908", current_step="MAIN_MENU", context_json={})
        db = MagicMock()

        def fake_query(model):
            q = MagicMock()
            if model is m.TutorDB:
                q.filter.return_value.first.return_value = tutor_no_email
            elif model is m.PacienteDB:
                q.filter.return_value.first.return_value = pac
            elif model is m.ClinicalReminderDB:
                q.filter.return_value.first.return_value = None
            return q

        db.query.side_effect = fake_query
        bg = BackgroundTasks()
        with (
            patch.object(m, "broadcast_clinical_event"),
            patch.object(
                m,
                "send_whatsapp_cloud_message",
                side_effect=lambda to, payload, **kw: {"dispatched_to_meta": True, "payload": payload},
            ),
        ):
            dispatches = m._finalize_whatsapp_cita_confirmation_and_dispatch(
                db=db,
                cita=cita,
                raw_from="56958083908",
                clean_phone="+56958083908",
                profile_name="Sasha",
                clinica_slug="dra-daniela-alcazar",
                session_row=session,
                ctx=session.context_json,
                tenant_cfg=t,
                incoming_phone_id="",
                metodo_confirmado="COMPROBANTE_FOTO_WHATSAPP",
                background_tasks=bg,
            )

        self.assertEqual(session.current_step, "AWAITING_TUTOR_EMAIL")
        self.assertEqual(len(dispatches), 2)
        self.assertEqual(
            dispatches[1]["payload"]["interactive"]["action"]["buttons"][0]["reply"]["id"],
            "SKIP_EMAIL_CAPTURE",
        )

        # Fuera de ventana 24h y con email -> pasa a Bandeja $0 y envía email automático
        tutor_with_email = m.TutorDB(id=9, nombre="Sasha", telefono="+56958083908", email="sasha@covet.cl", activo_whatsapp=True)
        rem_due = m.ClinicalReminderDB(
            id=99,
            clinica_slug="dra-daniela-alcazar",
            tutor_id=9,
            tutor_nombre="Sasha",
            tutor_telefono="+56958083908",
            paciente_nombre="Igor",
            especie="Canino",
            tipo="VACUNA",
            titulo="Refuerzo Óctuple",
            detalle_clinico="Control anual",
            proximo_envio_utc=datetime.datetime(2026, 11, 25, 12, 30, 0),
            estado="PENDIENTE",
            delivery_mode="AUTO_24H",
        )
        db_rem = MagicMock()
        db_rem.query.side_effect = lambda model: (
            MagicMock(**{"filter.return_value.first.return_value": tutor_with_email})
            if model is m.TutorDB
            else MagicMock(**{"filter.return_value.first.return_value": None})
        )
        with (
            patch.object(m, "_is_within_24h_whatsapp_window", return_value=(False, None)),
            patch.object(m, "send_covet_email", return_value={"sent": True, "mode": "EMAIL_SENT"}) as mock_email,
        ):
            st = m._dispatch_single_clinical_reminder(db_rem, rem_due, datetime.datetime(2026, 11, 25, 12, 31, 0))
        self.assertEqual(st, "ESPERANDO_MANUAL")
        self.assertEqual(rem_due.canal_email_status, "EMAIL_SENT")
        self.assertIsNotNone(rem_due.email_enviado_at)
        mock_email.assert_called_once()


if __name__ == "__main__":
    unittest.main()
