# Manual General de Uso por Sección — LazoVet

Guía práctica de cada pestaña y herramienta disponible en tu portal clínico y en la consola administrativa.

---

## 1. Pestaña `🎙️ Dictado SOAP` (Atención Clínica + Recetas + Recordatorios)
- **Dictado por voz o texto:** Graba la consulta o escribe en *Dictado por Texto*. LazoVet separa automáticamente si atendiste **2 o más mascotas** en la misma visita y redacta un *Resumen Amigable* para el tutor.
- **Recordatorios Clínicos automáticos:** Todo lo que dictes como *"activar recordatorio para medir glucosa dentro de 8 días"* o *"cada 6 horas por 3 días"* aparece editable abajo de la ficha. También puedes añadir uno con **`+ Agregar recordatorio`**.
- **Vista previa antes de guardar:** Al presionar **`[✓] Confirmar Ficha y Enviar por WhatsApp`**, verás un resumen con los horarios calculados para elegir **`✅ Apruebo y Guardar`** o **`✏️ Seguir editando`**.
- **Receta Médica PDF oficial con tu firma:** Al aprobar, si la ventana de 24h está abierta, se envía el **PDF binario oficial** con tu firma manuscrita al WhatsApp del tutor automáticamente. Si estaba cerrada, queda listo para enviarse solo en cuanto escanee tu QR, y también puedes descargarlo o imprimirlo al instante.

---

## 2. Pestaña `📅 Agenda & Citas` (Domicilios con Waze + Bandeja $0)
- **Ubicación GPS del tutor (`🧭 Abrir en Waze` / `🗺️ Maps`):** Cuando un tutor agenda una visita a **Domicilio** por WhatsApp, el bot le pide su pin GPS con el botón *Enviar ubicación*. Al enviarlo, en la tarjeta de su cita aparecen los accesos directos a **Waze** y **Google Maps**.
- **Membresía Cuidado Continuo:** Muestra los suscriptores activos con sus próximas fechas de vacunación anual, desparasitación y consulta domicilio gratuita.
- **🔔 Recordatorios Clínicos & Bandeja $0:** Revisa recordatorios programados, lecturas que anotó el tutor (ej. mediciones de glucosa) y envía en 1 clic los avisos fuera de ventana 24h sin pagar comisiones ni plantillas Meta.

---

## 3. Pestaña `📋 Historial de Fichas`
- Consulta todas las fichas SOAP guardadas, descarga cualquier receta PDF histórica o genera un **Resumen Longitudinal (Epicrisis IA)** de un paciente con múltiples consultas previas.

---

## 4. Pestaña `🖼️ Láminas, Firma & Guías`
- **✍️ Dibuja tu Firma Manuscrita:** Usa el mouse o el dedo en el recuadro para dibujar tu firma y guardar tu registro Colmevet/SAG. Esa firma se estampa automáticamente en tus **Recetas PDF** y en las **Láminas Educativas** que generes.
- **📲 Tu Código QR de Consulta:** Descarga o muestra en pantalla este QR a tus pacientes presenciales para abrir la ventana gratuita de 24 horas en 3 segundos.
- **🖼️ Biblioteca de Láminas Educativas (Subir o Generar):**
  - Sube imágenes ya diseñadas (Canva/PNG/JPG) **o** escribe título + viñetas para que LazoVet dibuje la lámina con tu color corporativo y firma.
  - Asigna palabras clave (ej. `comer conejo, heno, dieta`). Cuando un tutor pregunte por ese tema en WhatsApp, el bot enviará tu lámina aprobada automáticamente.
- **🔒 Bloqueo Puntual por Paciente:** Por defecto tus láminas quedan habilitadas para todos tus pacientes. Si un paciente tiene una dieta o condición especial, bloquéale esa lámina (o todas) e **ingresa obligatoriamente sus indicaciones personalizadas**. Si su tutor pregunta, el bot responderá **únicamente con tus indicaciones escritas**.

---

## 5. Configuración Avanzada de Marca Blanca & Pines GPS (SuperAdmin)
En **SuperAdmin → Generador de Marca Blanca (`?vet=tu-clinica`)** cada perfil médico puede dejar configurados desde el inicio:
1. **📍 Pin de Clínica o Punto de Retiro:** Pegando coordenadas (`-33.4263, -70.6174`) o enlace de Google Maps. Cada vez que un tutor pregunte *"¿dónde quedan?"* o *"¿cuál es la dirección?"* en WhatsApp, el bot enviará el mapa oficial.
2. **🚨 Pin Centro de Urgencias 24h Aliado:** Si el triaje IA por WhatsApp detecta una **emergencia vital roja** (atropello, asfixia, convulsiones), además de dar primeros auxilios envía automáticamente el pin del centro 24h aliado para que el tutor llegue rápido.
