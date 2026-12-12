# LazoVet Chile — Kit Comercial de Lanzamiento (Día 7 ✅)

> **Estado en producción (`https://vet.142.132.233.38.sslip.io`):** Operativo al 100%, aislamiento multi-clínica validado (`25/25` tests en verde), correos automáticos Brevo (`$0`), cobros SaaS MercadoPago + Transferencia (`$0` comisión) y backups diarios cifrados AES-256 verificados con restauración real en PostgreSQL 16.

---

## 1. Planes Comerciales Sugeridos (Chile)

| Plan | Público Ideal | Precio Sugerido | Qué Incluye | Costo Variable por API |
| :--- | :--- | :--- | :--- | :--- |
| **Plan Low-Cost Individual** | Veterinario independiente (domicilio, telemedicina o consulta propia) | **$14.990 CLP / mes** (o $12.990 piloto fundadores) | Portal Web White-Label (`?vet=clinica`), Agenda + Buscador, Dictado SOAP por voz/texto multi-mascota, Receta PDF + Orden Exámenes + Certificado con firma dibujada, Biblioteca de 50 láminas educativas, Correo automático `$0` + Bandeja `$0` (`wa.me` redactado) + Código QR + Transferencia `$0` comisión (o MercadoPago propio opcional). | **~$0 CLP** (no paga plantillas Meta ni verificación empresarial). |
| **Plan Pro White-Label** | Veterinarios con alta demanda o consulta establecida | **$29.990 CLP / mes** | Todo lo del Plan Low-Cost **+** Bot oficial 24/7 en WhatsApp Cloud API (Banner + Menú + Triaje IA en 3 toques + Validación de comprobante + Pin GPS domicilio + Receta PDF al instante dentro de 24h + Recordatorios automáticos WhatsApp 24h + Email Brevo). | $0 dentro de ventana 24h y 1.000 conv. gratis Meta/mes. |
| **Plan Clínica Física Multi-Box** | Pequeñas veterinarias con recepción + 2 o más médicos | **$49.990 CLP / mes** | Todo lo del Plan Pro **+** Flujo colaborativo Técnico/Recepción → Médico en tiempo real con selector *Médico de Turno*, bitácora inmutable `clinical_audit_logs` anti-malversación, fichas inmutables + adendas fechadas, Epicrisis IA longitudinal y respaldo diario AES-256 (Ley N° 21.719). | Según modalidad elegida (Web `$0` o Bot Cloud API). |

---

## 2. Guiones Listos para Enviar por WhatsApp / DM

### A. Para Veterinario Independiente (Domicilio / Telemedicina / Consulta Particular)

```text
Hola Dr./Dra. [NOMBRE] 👋 ¿Cómo estás?

Te muestro rápido algo que armé pensado justo para veterinarios que atienden a domicilio, por telemedicina o en consulta particular sin perder horas pasando fichas ni persiguiendo pagos:

Se llama LazoVet y funciona directo con tu marca y tus colores (sin que tus tutores bajen apps):
🩺 Dictas la consulta por voz en 30 segundos y la IA arma el SOAP separado si viste 2 o 3 mascotas juntas.
📄 Genera al tiro la Receta PDF con tu firma dibujada + Orden de Exámenes + Certificado y se los envía por correo y WhatsApp ($0 en plantillas con tu QR de consulta).
📅 Agenda con bloqueo de cupo, pin GPS para ir al domicilio en 1 toque (Waze/Maps) y recordatorios automáticos de citas y vacunas 24h antes.
🛡️ Cumplimiento estricto Ley 21.719 con consentimientos separados y respaldo cifrado.

Tengo cupos de lanzamiento para primeros colegas desde $14.990/mes (sin comisiones por tus consultas: sigues cobrando directo a tu cuenta por transferencia o con tu MercadoPago).

Si quieres, te creo tu enlace de prueba personalizado con tu nombre en 2 minutos para que lo pruebes hoy con una ficha real. ¿Te lo mando? 🐾
```

### B. Para Pequeña Clínica Veterinaria Física (Recepción + 2 o más Doctores)

```text
Hola [NOMBRE / EQUIPO] 👋

Les comparto una herramienta pensada para pequeñas clínicas veterinarias que necesitan agilizar recepción y fichas sin pagar software gigantes ni perder el orden entre turnos:

✅ Recepción / Técnico anota peso, temperatura, motivo y qué médico atiende → aparece en vivo en la pantalla del box del doctor.
🎙️ El veterinario dicta la ficha por voz (o texto), aprueba los recordatorios de vacuna/control y sale automáticamente la Receta PDF firmada + Orden de Exámenes + Certificado al correo del tutor (y por WhatsApp sin costo usando el QR de mesón).
🔒 Trazabilidad total para cuenta compartida: una vez confirmada la ficha no se puede alterar ni borrar (solo agregar adendas fechadas con responsable) y todo queda en bitácora inmutable + respaldo diario cifrado (Ley 21.719).
🖼️ Incluye biblioteca de 50 guías preventivas listas para aprobar y enviar con el logo/firma de la clínica.

Plan clínica desde $29.990–$49.990/mes (o entrada Low-Cost sin bot desde $14.990/mes). ¿Les armo una demo con el nombre de su clínica para que la prueben hoy en recepción?
```

---

## 3. Checklist de Alta y Entrega en 10 Minutos (Primer Cliente)

1. **Pedir 5 datos por WhatsApp al cliente:**
   - Nombre comercial o profesional (ej. `Dra. Sofía Pérez`)
   - RUT y razón social / nombre completo (para DPA Ley N° 21.719)
   - Email para iniciar sesión en su panel médico y email de privacidad/ARSOP+
   - Teléfono WhatsApp + datos bancarios para transferencias (o su Token MercadoPago opcional)
   - Dirección o link Google Maps de la consulta (y si tiene, centro 24h aliado)
2. **Dar de alta en SuperAdmin (`https://vet.142.132.233.38.sslip.io/?view=admin`):**
   - Llenar **Generador de Marca Blanca**, elegir plan (`LOW_COST` / `PRO_WHITE_LABEL` / `CLINICA_MULTI`), crear su contraseña inicial y guardar (`🚀 Guardar y Generar Links`).
3. **Cobro SaaS (MercadoPago o Transferencia):**
   - Presionar **`💳 Cobrar Suscripción SaaS (MercadoPago)`** (si `MERCADOPAGO_ACCESS_TOKEN` está cargado en Hetzner) o enviar tus datos de transferencia directa.
4. **Entregar el Pack por WhatsApp (`💬 Enviar Demo por WhatsApp`):**
   - Incluye automáticamente su **Portal Cliente** (`?vet=slug&view=client`), **Panel Vet** (`?vet=slug&view=vet`), su email de acceso + contraseña inicial y recordatorio de sus **3 primeros pasos**:
     1. Firmar el DPA al entrar la primera vez.
     2. Dibujar su firma y anotar su Registro Colmevet/SAG en **Láminas, Firma & Guías**.
     3. Imprimir su **QR de consulta** y aprobar sus primeras láminas educativas.
5. *(Solo Plan Pro)* Conectar su número de WhatsApp Cloud API vía `/api/v1/covet/whatsapp/tenants/configure` y verificar enviando `"Hola"`.

---

## 🔔 Alerta Programada al Cerrar tu Primer Cliente Pagado

Apenas cierres al primer cliente, avísame para ejecutar este bloque en el mismo día:
1. **Dominio propio:** Registrar dominio `.cl` en NIC Chile (`$9.990 CLP/año`, exento IVA).
2. **Protección Cloudflare Free (`$0/mes`):** Delegar DNS a Cloudflare y activar proxy para ocultar la IP `142.132.233.38`, habilitar WAF anti-bots y protección DDoS frente a Caddy.
3. **Correo con marca propia en Brevo:** Configurar registros DNS `SPF` + `DKIM` para enviar recetas/recordatorios desde tu propio dominio (`no-reply@...`).
4. **MercadoPago SaaS en vivo (si deseas cobro automático):** Cargar `MERCADOPAGO_ACCESS_TOKEN` en `/opt/vet/.env` y reiniciar `vet-backend`.
