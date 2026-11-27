---
name: saas-legal-compliance-cl
description: Checklist obligatorio de cumplimiento legal, Ley N° 21.719 (Chile), protección al consumidor, privacidad, accesibilidad WCAG 2.2 y prevención de patrones engañosos en SaaS y portales clínicos. Úsala antes de lanzar formularios, cobros, suscripciones, correos o cambios en CoVet.
---

# SaaS Legal, Privacy (Ley N° 21.719) & Anti-Dark-Patterns Checklist

Aplica esta lista en toda vista pública, checkout, suscripción, formulario, correo transaccional/marketing o integración de terceros en CoVet.

## 1. Privacidad, Términos y Retención (Ley N° 21.719)
- [ ] **Documentos visibles y vigentes:** Política de Privacidad, Términos y Condiciones, Política de Reembolsos y canal de reclamos de propiedad intelectual (copyright) accesibles antes de pagar o registrarse, con datos de contacto reales del responsable (razón social/profesional, RUT, correo).
- [ ] **Plazos de retención definidos:** Publicar exactamente cuánto tiempo se conservan fichas clínicas, audios (ej. RAM efímera), logs y respaldos cifrados.
- [ ] **Subprocesadores y DPA:** Listar públicamente proveedores que procesan datos (ej. Groq, Anthropic, MercadoPago, Brevo/Resend, Meta WhatsApp, Hetzner) con DPA vigentes.
- [ ] **Sin entrenamiento IA con datos de usuarios:** Confirmar y configurar APIs/contratos sin entrenamiento sobre datos de pacientes o tutores.
- [ ] **Minimización de datos:** No pedir campos que la atención no necesite realmente.
- [ ] **Menores de edad:** Si el flujo llegara a recabar datos de menores de edad directamente, exigir autorización verificable de padre/madre o tutor legal.

## 2. Consentimiento Real, Correos y Derechos ARSOP+
- [ ] **Casillas SIN marcar por defecto:** Ningún checkbox de términos, privacidad, WhatsApp, marketing o IA puede venir con `checked` pre-marcado.
- [ ] **Separación estricta de finalidades:** Consentimiento clínico/contractual obligatorio separado del consentimiento opcional de marketing y del uso de IA/transferencia internacional.
- [ ] **Registro auditable:** Guardar quién aceptó (`tutor_id`), versión (`version_terminos`) y timestamp exacto.
- [ ] **Baja en correos:** Todo correo enviado vía Brevo/Resend debe incluir enlace visible de baja/oposición (`unsubscribe`) y cabecera/opción funcional de opt-out.
- [ ] **Autogestión ARSOP+:** El titular debe poder descargar (portabilidad) y solicitar supresión/baja de sus datos de forma simple, sin depender de procesos ocultos.

## 3. Pagos, Suscripciones y Cero Patrones Engañosos
- [ ] **Cancelación igual de fácil que suscribirse:** Botón/flujo claro de cancelación directa en portal sin llamadas obligatorias ni trabas.
- [ ] **Renovación automática y reembolsos:** Avisar explícitamente periodicidad, renovación automática, cómo cancelar antes del cobro y condiciones de reembolso antes de confirmar pago.
- [ ] **Cero cargos ocultos ni urgencia falsa:** Mostrar precio total CLP claro; solo usar cuentas regresivas cuando correspondan a un bloqueo real verificable en base de datos (ej. `hold_expires_at` real en PostgreSQL).
- [ ] **Cero afirmaciones falsas:** No publicar reseñas inventadas, logos de clientes sin permiso, disponibilidad garantizada imposible (`99.99%` sin respaldo) ni certificaciones inexistentes (ej. `SOC 2`).
- [ ] **Transparencia de IA:** Etiquetar visiblemente contenido, orientación o resúmenes asistidos por IA.

## 4. Cookies, Rastreadores, Licencias y Accesibilidad
- [ ] **Rastreadores bloqueados hasta aceptación:** Si se usan cookies no esenciales, analítica o SDKs de terceros, auditar qué cargan y bloquearlos hasta consentimiento explícito mediante banner de cookies.
- [ ] **Licencias verificadas:** Cumplir licencias open source (`MIT`/`Apache`/`BSD`, etc.) de paquetes, fuentes, íconos e imágenes antes de distribuir.
- [ ] **Accesibilidad WCAG 2.2:** Contraste de colores suficiente (≥ 4.5:1 texto normal), atributo `alt` descriptivo en toda imagen útil y navegación completa por teclado (`Tab`, `Enter`, `Esc`, foco visible).
