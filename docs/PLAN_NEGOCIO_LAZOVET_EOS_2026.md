# LazoVet 2026 — Plan de Negocio, Rediseño de Oferta y Sistema Operativo (EOS + Tim Ferriss)

> **Principio de honestidad absoluta:** Este documento **no inventa costos, tasas de conversión, ni demanda de mercado que no hayamos medido**. Todo lo marcado como `[Dato real pendiente]` o `[Hipótesis a validar]` depende de las respuestas que completes al final y de pruebas reales con veterinarios en los próximos 7 días.
>
> **Propósito central de LazoVet:** Proteger el bienestar de las mascotas simplificando al máximo el flujo de información, indicaciones médicas y seguimiento entre el veterinario y el tutor.

---

## 1. ¿Qué dolor real ataca LazoVet hoy?

El problema no es "falta de tecnología"; es **fricción clínica e informacional que termina afectando a la mascota**:

### A. Dolor del Tutor (quien cuida a la mascota en casa)
1. **Sale de la consulta abrumado o con letra ilegible:** Olvida dosis, horarios o qué señales indican urgencia real.
2. **Incertidumbre entre consultas:** No sabe cuándo llevar a su mascota de urgencia vs. qué medidas seguras tomar mientras espera atención.
3. **Historial y vacunas dispersos:** Pierde recetas en papel, olvida refuerzos de vacunas o desparasitaciones, y cuando cambia de veterinario parte de cero.

### B. Dolor del Veterinario (especialmente independiente / domicilio / clínica pequeña)
1. **Trabajo invisible no pagado después de atender:** Pasar fichas clínicas al terminar la jornada, redactar recetas, responder WhatsApps sueltos fuera de hora y perseguir comprobantes de transferencia.
2. **Desorden en el seguimiento preventivo:** Sabe que los controles y vacunas salvan vidas (y generan ingresos recurrentes), pero recordar manualmente a cada tutor consume horas que no tiene.
3. **Exposición legal y administrativa:** Ley N° 21.719 de datos personales, fichas modificables sin trazabilidad en equipos compartidos o ausencia de respaldo seguro.

---

## 2. Diagnóstico honesto: ¿Por qué la oferta actual NO es realista?

Basado exactamente en lo que hoy muestran `frontend/covet-landing.js`, `frontend/index.html`, `docs/KIT_COMERCIAL_LANZAMIENTO_LAZOVET.md` y `backend/data/support_policies_kb.json`:

### 2.1 Por qué NO es realista para el Tutor (`Membresía $8.990 CLP/mes`)
Hoy se promete al tutor por `$8.990 CLP/mes (IVA incluido)` y **sin permanencia mínima (cancelable en 1 clic)**:
- Vacunas anuales incluidas (Óctuple/Triple + Antirrábica).
- **1 visita a domicilio gratis al año** (cuando en la misma pantalla una visita a domicilio figura en `$25.000 CLP`).
- **20% de descuento** en consultas extra o de urgencia.
- Carné Digital 24/7 + recordatorios.

**El fallo financiero y operativo:**
1. **Riesgo de pérdida inmediata (selección adversa):** Si un tutor se suscribe por `$8.990`, pide la visita a domicilio + vacuna en el mes 1 o 2 y luego cancela en 1 clic, el servicio entregado cuesta mucho más de lo recaudado.
2. **LazoVet no es una aseguradora ni una red médica contratada:** LazoVet hoy no tiene contratos firmados ni tarifas negociadas con clínicas para subsidiar insumos, vacunas y traslados de médicos terceros. Prometer prestaciones físicas desde la marca LazoVet crea una obligación clínica y financiera que ni tú ni el veterinario tienen costeada.

### 2.2 Por qué NO es realista para el Veterinario (`$14.990 / $29.990 / $49.990 CLP` + `14 días gratis`)
1. **Promesa técnica pesada en el plan medio (`Pro $29.990`):** Prometer *"Bot oficial 24/7 en WhatsApp Cloud API"* por `$29.990/mes` introduce fricción real de Meta (número dedicado o verificación comercial, plantillas fuera de ventana de 24h, soporte si se cae o bloquea el número).
2. **Demasiadas piezas antes del primer valor:** El profesional ve en pantalla dictado SOAP, estudio de marca blanca con mascotas 3D, 50 láminas educativas, candado DPA, firma manuscrita, código QR, Bandeja `$0`, epicrisis y membresías. Para un veterinario cansado entre pacientes, más botones = más carga cognitiva = abandona la prueba gratuita.
3. **Membresía mal atribuida:** Se vende como si LazoVet incluyera la estructura de una membresía preventiva para sus tutores, sin que el médico haya fijado sus propios precios ni costos de insumos.

### 2.3 Por qué NO es realista para ti (Sasha — Hoy)
1. **`14 días gratis` = `$0` de caja en los próximos 7 días:** Regalar 2 semanas completas a fríos sin cobro previo o compromiso te deja trabajando en soporte/demos gratis cuando necesitas liquidez y proteger tu energía.
2. **Modelo de margen estrecho y alto soporte:** Cobrar `$14.990 CLP/mes` (y asumir costos de IA Groq/Anthropic, servidor Hetzner, backups, mantenimiento, dudas de configuración y riesgo de atención al cliente B2C) viola directamente la filosofía de **Tim Ferriss** (*La semana laboral de 4 horas*): en lugar de construir una "musa" liviana de alto margen y bajo soporte, te transforma en soporte técnico 24/7 mal pagado.
3. **Doble frente B2B + B2C simultáneo:** Intentar captar tutores desde la portada `/` mientras aún no tienes clínicas pagando y operando activamente divide tu batería y atención en dos negocios distintos.

---

## 3. Cómo mejorar la oferta (sin humo ni promesas a pérdida)

**Regla de oro de arquitectura de oferta:**
- **LazoVet vende software y automatización al Veterinario (B2B).**
- **El Veterinario vende y ejecuta las atenciones médicas al Tutor (B2C).** LazoVet le da la herramienta para hacerlo impecable; nunca promete vacunas o visitas a nombre propio.

### 3.1 Nueva Oferta B2B para Veterinarios (foco en 1 dolor agudo vendible en 7 días)
En lugar de vender "un portal enorme con 15 cosas", vender **un resultado concreto medible en tiempo y dinero**:

> **Promesa central (a validar en entrevistas esta semana):**
> *"Termina tu jornada sin fichas pendientes ni recetas a mano: dictas 30 segundos después de atender, sale tu Receta PDF firmada + indicaciones claras para el tutor y quedan agendados sus recordatorios de control."*

**Cambios clave en la oferta B2B:**
1. **Eliminar la prueba ciega de "14 días gratis sin compromiso":** Reemplazarla por una **Implementación Piloto Fundadora (ej. cobro de activación o primer mes pagado con garantía de reembolso si no ahorra horas en 14 días)** — así validas si el dolor es real *con dinero sobre la mesa*, como enseña Tim Ferriss, antes de invertir horas de soporte. *(Precio exacto: pendiente de definir contigo).*
2. **Recortar el MVP vendible a 3 módulos visibles en el Día 1** (los demás quedan apagados u opcionales para fases posteriores):
   - **Pre-orden / Pre-triaje simple** (el tutor llega con datos + motivo ordenados).
   - **Dictado SOAP rápido + Receta PDF firmada** (lo que le devuelve horas de vida al médico cada noche).
   - **Seguimiento Post-Consulta + Recordatorios** (lo que cuida de verdad a la mascota y trae de vuelta al paciente).
3. **La Membresía pasa a ser "Motor configurable por la Clínica" (Fase 2, no promesa fija de LazoVet):** Si una clínica quiere ofrecer un plan preventivo mensual a sus clientes, **la clínica fija el precio, las coberturas y las reglas de permanencia** según sus costos reales; LazoVet solo automatiza el registro y los recordatorios.
4. **WhatsApp Cloud API no va en el paquete base de entrada:** En entrada se usa correo automático + PDF + enlaces ordenados `wa.me` con 0 costo de Meta y 0 soporte de Business Manager. Bot oficial WhatsApp pasa a ser un servicio/add-on superior solo si el precio cubre ampliamente tu tiempo y costo técnico.

### 3.2 Nueva Oferta B2C para Tutores (a través de su veterinario)
Qué recibe el tutor que **sí mejora la salud de su mascota** y no cuesta dinero a pérdida:
1. **Claridad total post-consulta ("Cero dudas en casa"):** Receta PDF legible + resumen simple de qué hacer, qué evitar y señales de alerta roja dadas/aprobadas por su médico.
2. **Calendario vivo de su mascota:** Recordatorios automáticos y reales de vacunas, antiparasitarios y controles para no olvidar dosis críticas.
3. **Historial y Carné Digital portátil 24/7:** Todas las atenciones, recetas y certificados en un solo enlace privado protegido por OTP, listos ante cualquier emergencia o viaje.
4. **Reserva sin rodeos:** Horario claro, precio transparente de su veterinario y confirmación directa sin mensajes perdidos.

---

## 4. Plan de Negocio para hacer Rentable a LazoVet (EOS + Tim Ferriss)

### 4.1 Ecuación de Rentabilidad Real (Variables a completar sin inventar)
Para que LazoVet sea rentable y sostenible con poca energía operativa, se debe cumplir:

`Precio Mensual por Clínica > (Costo API IA + Email/Infra asignada + Comisión Pago + Impuestos) + (Horas de tu soporte mensual × Valor mínimo de tu hora)`

Y a nivel de caja de arranque (Sprint 7 días):
- **Regla Ferriss (Validación antes de escalar):** No escribir nuevas líneas de código ni diseñar más efectos visuales hasta tener clientes pagando el software tal como ya existe (o con ajustes mínimos de copy/precios).
- **Regla de Carga Cognitiva:** Si un cliente requiere onboarding manual complejo para pagar `$14.990`, la unidad económica es negativa. O sube el ticket + valor percibido (ej. clínicas con volumen o paquete anual/trimestral con setup), o el onboarding debe ser 100% auto-servido en <10 minutos.

### 4.2 Modelo de Ingresos Recomendado a Evaluar Contigo
En vez de depender de volumen masivo barato (`$14.990`), evaluar 2 caminos (que definiremos con tus respuestas):
- **Camino A (B2B Nicho Rentable — estilo Ferriss):** Pocas clínicas o veterinarios establecidos pagando un ticket mayor por un problema caro (ahorro de tiempo médico + recuperación de pacientes con controles preventivos + cumplimiento Ley 21.719), con soporte estandarizado y asíncrono.
- **Camino B (Setup + Suscripción liviana):** Cobro único inicial por dejar configurado el portal + tarifa mensual recurrente limpia que cubra costos fijos + margen neto real, evitando el "todo gratis al principio".

*(Nota crítica sobre tu contexto actual: mientras no valides la primera venta en estos 7 días sin descuidar tus ingresos inmediatos de freelance, LazoVet debe operar bajo **presupuesto de código = 0 horas** y **presupuesto de dinero = `$0` adicional**).*

---

## 5. Procesos Modulares del Sistema (Core Processes — Libro *Tracción* / EOS)

En *Tracción* (Gino Wickman), escalar con tranquilidad exige identificar los **procesos medulares** del negocio, documentarlos en formato simple ("20/80": el 20% de los pasos que da el 80% del resultado) y asegurar que sean **repetibles con mínima batería mental**:

| # | Módulo de Proceso | Objetivo del Módulo | Qué hace el Sistema (Automatizado) | Qué hace el Humano (Mínimo paso) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Prospección y Demo** | Conseguir conversaciones con veterinarios que sienten el dolor hoy | Enlace de demo en vivo con su nombre ya creado en 2 min | Enviar 1 mensaje corto con pregunta de diagnóstico (sin spam) |
| **2** | **Venta y Cierre (7 días)** | Convertir interés en ingreso real y acuerdo claro | Link de pago (MercadoPago / Transferencia) + activación de cuenta | Reunión breve de 15 min o cierre por chat con garantía clara |
| **3** | **Onboarding en 10 min** | Que el veterinario emita su 1ª ficha real hoy mismo sin frustrarse | Checklist guiado dentro de la app (Firma + DPA + Datos base) | 1 video corto grabado una vez (Loom) en lugar de llamadas 1:1 |
| **4** | **Operación Clínica Diaria** | Transformar consulta en ficha SOAP + Receta PDF + indicaciones | Transcripción IA, generación PDF, despacho email/QR | El médico revisa, confirma y firma en <60 seg |
| **5** | **Cuidado Continuo Animal** | Asegurar que el tutor cumpla tratamiento y vacunas a tiempo | Cola de recordatorios automáticos (email / Bandeja `$0`) y Carné OTP | Clínica define protocolos; el sistema recuerda sin perseguir |
| **6** | **Margen, Calidad y Legal** | Detectar fallos de UX/soporte, vigilar costos API y cumplir Ley 21.719 | `support-ask` con KB + registro de quejas (`Loop de Calidad`) + backups AES-256 | Revisión semanal de 15 min (Scorecard + IDS) |

---

## 6. Visión y Hoja de Ruta (V/TO de *Tracción* / EOS)

### 6.1 Meta a 10 Años (El Norte de Propósito)
Consolidar a LazoVet como la **infraestructura estándar de continuidad clínica y cuidado preventivo veterinario en Chile y Latinoamérica**: donde cada mascota tenga un historial clínico digital único, portátil y entendible por su tutor, y cada médico veterinario recupere tiempo de vida ejerciendo medicina preventiva proactiva en lugar de burocracia nocturna.

### 6.2 Foto a 3 Años (Cómo se ve el negocio funcionando — *Métricas a fijar contigo*)
- **Producto:** Plataforma B2B modular, estable y auto-gestionada (el veterinario se registra, configura su marca y emite su primera receta en <15 minutos sin intervención humana).
- **Estilo de vida (Tim Ferriss):** Empresa altamente automatizada que opera sin atención de emergencias 24/7 por parte de la fundadora, con procesos documentados (SOPs) delegables en soporte o ventas de medio tiempo.
- **Economía (`[A definir tras validar unit economics]`):**
  - Número objetivo de clínicas activas pagando: `[Tu meta a 3 años]`
  - Margen operativo neto objetivo: `[% objetivo]`
  - Churn mensual máximo aceptado: `[% máximo]`

### 6.3 Plan de 90 Días (Máximo 3 Rocas Trimestrales — EOS)
*En Tracción, más de 3 Rocas = ninguna Roca se cumple.*

- **Roca 1 — Validación Comercial Real (Oferta y Precio):**
  Limpiar los textos de la web para eliminar promesas irreales (como la membresía `$8.990` subsidiada por LazoVet) y cerrar los primeros `[N]` veterinarios/clínicas **pagando** bajo un precio que deje margen positivo real.
- **Roca 2 — Activación Cero-Fricción (Tim Ferriss):**
  Medir dónde se traba el primer cliente pagado al usar su panel y reducir el onboarding a **1 video guía + 3 pasos obligatorios**, sin llamadas eternas de soporte.
- **Roca 3 — Control de Costos, Margen y Ritmo Semanal (Scorecard + IDS):**
  Instalar un tablero semanal de 4 números (sin culpa) y una revisión semanal corta (L10 unipersonal de 20 min) para decidir con datos reales si LazoVet se queda como producto SaaS principal, se vende como servicio llave en mano, o se ajusta.

---

## 7. Sprint de 7 Días para Empezar a Vender (Sin programar nada extra)

Regla del sprint: **0 nuevas funcionalidades hasta conversar con veterinarios reales y recibir el primer "sí, pago por esto" (o descubrir exactamente por qué dicen que no).**

- **Día 1 (Hoy — Claridad):** Responder las preguntas de la Sección 8 para fijar precio mínimo viable, quién es el cliente #1 exacto y qué promesas apagar de la portada actual.
- **Día 2 (Higiene de Oferta):** Ajustar únicamente el texto/precios de la portada y desactivar o mover a "Próximamente / Configurable por clínica" la membresía `$8.990` para no prometer algo incosteable al vender.
- **Día 3 (Lista de 15 Contactos Calientes):** Identificar 10–15 veterinarios reales conocidos (tu propia veterinaria de Salem y Azul, colegas de Dra. Daniela, consultas a domicilio locales en Chile).
- **Día 4–5 (Conversaciones de Descubrimiento + Venta Directa):** No mandar folletos largos; enviar un audio o mensaje de 3 líneas ofreciendo probar resolver **1 dolor** hoy (dictado SOAP → Receta PDF + recordatorio al tutor) y presentar la oferta fundadora real.
- **Día 6 (IDS sobre Objeciones Reales):** Anotar exactamente qué frenó a los que dijeron "no" o "luego" (¿precio?, ¿miedo a cambiar sistema?, ¿no atienden suficientes consultas?, ¿no usan PC?).
- **Día 7 (Primer Cierre o Pivote con Datos):** Con los resultados de esas 10–15 conversaciones reales, hacer tu primera reunión **L10** de 20 minutos: cerrar el primer piloto pago o ajustar la oferta sobre evidencia real, nunca sobre suposiciones.

### Scorecard Semanal Sugerido (EOS — 4 números simples)
1. **Conversaciones reales con veterinarios iniciadas:** Meta `[N / semana]`
2. **Demos reales probadas con ficha real:** Meta `[N / semana]`
3. **Clientes pagando / Caja neta ingresada LazoVet:** Meta `$ [X] CLP`
4. **Horas de soporte manual invertidas (freno Ferriss):** Tope máximo `[X h / semana]`

---

## 8. Preguntas Clave para Tener Máxima Claridad (Sin Inventar Nada)

Respóndeme estas preguntas con lo que sabes hoy (puedes contestar corto o con "no lo sé aún"):

### A. Tu Realidad, Tiempo y Energía (Tim Ferriss + EOS)
1. **¿Cuántas horas reales a la semana** puedes dedicarle a LazoVet en los próximos 30 días sin afectar tu salud ni tus ingresos urgentes de Fiverr/Upwork?
2. **¿Cuál es el mínimo mensual neto** que LazoVet tendría que dejarte (después de costos e impuestos) en 90 días para que sientas que vale tu energía frente a tomar otro cliente freelance?

### B. Costos Reales y Marco Legal/Tributario
3. **¿Cuánto estás pagando exactamente hoy al mes** por infraestructura compartida o exclusiva de LazoVet (VPS Hetzner, dominio si tienes, Groq/Anthropic, Brevo, MercadoPago)?
4. **¿Bajo qué figura tributaria venderías en los próximos 7 días** (boleta de honorarios personal, empresa ya constituida con inicio de actividades en SII, o necesitas definir si vendes con IVA / exento)?
5. Para MercadoPago o transferencias: **¿qué comisión real y plazo de abono** tiene tu cuenta actual, y quién emite la boleta/factura al tutor si pasa dinero por LazoVet? *(Idealmente nunca tocar dinero del tutor y que el tutor pague 100% directo al veterinario).*

### C. La Verdad del Cliente (Veterinarios y Tutores)
6. **¿Con cuántos veterinarios reales has conversado o validado LazoVet hasta hoy?** (¿Qué pasó con Dra. Daniela Alcázar u otros colegas: lo usaron en consultas reales, qué amaron y qué les dio flojera?).
7. **De tus 2 tipos de cliente B2B**, ¿cuál conoces más de cerca y te resulta más fácil contactar esta semana:
   - *A)* Veterinario independiente / a domicilio / exóticos.
   - *B)* Clínica física pequeña con recepción y 2+ médicos.
8. **Sobre la "Membresía de `$8.990`" y el flujo de tutores:** ¿Qué te gustaría que sea real ahí? ¿Prefieres **sacarla del portal por ahora** hasta tener clínicas firmadas, o quieres diseñarla como **una herramienta donde cada clínica pone su propio precio y beneficios** (por ejemplo `$25.000` o lo que cubra sus insumos)?
9. **Sobre el precio a veterinarios:** Pensando en el ahorro de tiempo + mejora de atención a mascotas, ¿qué precio mensual (o pago único de activación + mensualidad) sientes honesto cobrar tú sin incomodidad, y a cambio de qué resultado exacto?

### D. Meta de los Próximos 7 Días
10. Si dentro de **7 días** cerramos **1 o 2 veterinarios pagando**, ¿qué sería para ti un resultado exitoso y sostenible (ej. 1 clínica pagando `$X` por activar su portal + dictado SOAP + recetas PDF)?
