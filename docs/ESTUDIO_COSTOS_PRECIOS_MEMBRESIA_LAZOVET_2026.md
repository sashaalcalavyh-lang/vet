# LazoVet 2026 — Estudio Profundo de Costos Reales, Precios SaaS, Membresía para Tutores, Rutina Diaria y Aceleradores (GitHub + Skills)

> **Base de datos reales (diciembre 2026):**
> - Tipo de cambio oficial Banco Central de Chile: **USD `$1.029,09 CLP`** · **EUR `$1.110,85 CLP`**.
> - Infraestructura auditada directamente en tu servidor Hetzner (`142.132.233.38`) y `/opt/vet/.env` (sin exponer credenciales).
> - Precios de mercado relevados en Chile (veterinarias, vacunas, exámenes, seguros/membresías de mascotas y software veterinario) más referencias globales de AI Scribes.

> **Alerta Estratégica Crítica de Marca (`LazoVet` / `Co.Vet`):**
> En el mercado internacional ya existe un AI Veterinary Scribe muy consolidado llamado **CoVet (`co.vet`)** que cobra `$49 – $99 USD/mes` por veterinario exactamente por dictado SOAP con IA. Antes de comprar un dominio `.cl` o invertir en marca/redes, conviene verificar disponibilidad en **NIC Chile / INAPI** o evaluar un nombre propio libre para Chile/LATAM para evitar conflictos legales o de SEO.

---

## 1. ¿Cuánto tiempo diario dedicarle para partir? (Sin rutina fija, cero tiempo perdido)

Bajo la combinación de **Tim Ferriss** (*80/20: menos horas, solo acciones que traen caja*) y **Tracción / EOS** (*ritmo predecible sin agotarte*):

- **Tiempo óptimo diario para arrancar:** **60 a 90 minutos al día, 5 días a la semana** (**5 a 7,5 horas semanales**).
- **Formato sin horario rígido (adaptable a tu energía real):** **2 micro-bloques de 30–45 minutos** en el momento del día en que te sientas mejor, sin obligación de "cumplir horario de oficina".
- **Regla de distribución 80/20 durante los primeros 30 días:**
  - **Bloque 1 (45–60 min) — Tracción Comercial (lo que trae plata):** Contactar 3 veterinarios/día, enviar demo personalizada con su nombre, hacer seguimiento a quienes respondieron y anotar objeciones exactas.
  - **Bloque 2 (15–30 min) — Ajustes solo si desbloquean una venta:** Corregir un texto, ajustar un precio o destrabar algo que un veterinario real pidió al probar. **Cero horas programando funciones "por si acaso".**
- **Ritual Semanal EOS (1 vez por semana, 20 min):** Revisar tus 4 números del *Scorecard* (contactados, demos reales, clientes pagando, horas gastadas) y aplicar **IDS** al único bloqueo principal de la semana.

---

## 2. Estimación Real de Costos de LazoVet (Stack Activo Auditado)

Al revisar tu servidor (`142.132.233.38`), `backend/main.py` y los servicios activos en `/opt/vet/.env`, **hoy LazoVet corre con esta arquitectura real**:
- **Servidor:** VPS Hetzner Falkenstein con **2 vCPUs / 3,7 GiB RAM (~4 GB) / 38 GB disco** (`1,8 GiB` RAM y `17 GB` disco libres) → corresponde al plan **Hetzner CX22**, compartido hoy con Sebastián Core y n8n.
- **IA activa hoy:** **100% Groq** (`GROQ_API_KEY` activo; `ANTHROPIC_API_KEY` vacío). Usa `whisper-large-v3-turbo` para audio y `openai/gpt-oss-120b` para SOAP/triaje.
- **Email activo:** **Brevo** (`BREVO_API_KEY` activo).
- **WhatsApp:** Credenciales **WhatsApp Cloud API** configuradas.
- **Pagos:** Transferencia directa (`$0`) y MercadoPago (aún sin `MERCADOPAGO_ACCESS_TOKEN` cargado en `/opt/vet/.env`).
- **Base de datos y seguridad:** PostgreSQL 16 + Caddy HTTPS + Backups AES-256 locales (`$0` adicional).

### 2.1 Costos Fijos Mensuales (Plataforma Completa)

| Recurso | Plan / Tarifa Real | Costo Mensual Estimado (CLP) | Estado Hoy |
| :--- | :--- | :---: | :--- |
| **VPS Hetzner CX22** (2 vCPU, 4 GB RAM, 40 GB NVMe) | `€3,79/mes` sin IVA (`~€4,51` con IVA 19% si aplica) | **$4.210 – $5.010 CLP** | Activo (compartido con Sebastián/n8n) |
| **Dominio `.cl` (NIC Chile)** | `$9.990 CLP/año` (exento de IVA) | **$833 CLP** | Pendiente (hoy en `sslip.io` = `$0`) |
| **Cloudflare Free (DNS/WAF/DDoS)** | `$0/mes` | **$0 CLP** | Pendiente al conectar `.cl` |
| **Brevo Email (Plan Free)** | `$0/mes` hasta **300 correos/día** (con logo Brevo) | **$0 CLP** | Activo |
| **PostgreSQL 16 + Caddy + Backups AES-256** | Self-hosted en el mismo VPS | **$0 CLP** | Activo |
| **TOTAL FIJO HOY (etapa 1 a ~10 clínicas)** | | **~$5.043 – $5.843 CLP/mes** | |
| *Escalado futuro (15–40 clínicas): CX32 (`€6,80`) + Brevo Starter (`$9 USD`, 5.000 emails/mes) + `.cl`* | | *~$17.650 – $19.085 CLP/mes* | *Solo cuando ya factures* |

### 2.2 Costos Variables Reales POR CLÍNICA ACTIVA / MES

*Supuesto explícito de uso medio:* **100 consultas/mes por clínica** (~25/semana), con **2 min de audio dictado/consulta** (`3,33 h/mes`), `2.500` tokens entrada + `1.000` tokens salida por consulta (`250k` input / `100k` output) y `3` correos/consulta.

| Componente Variable | Tarifa Pública Oficial | Costo / Clínica (100 fichas/mes) | Costo / Clínica (250 fichas/mes) |
| :--- | :--- | :---: | :---: |
| **Groq Whisper** (`whisper-large-v3-turbo`) | `$0,04 USD / hora` de audio | **$137 CLP** (`$0,13 USD`) | **$343 CLP** (`$0,33 USD`) |
| **Groq LLM** (`openai/gpt-oss-120b`) | `$0,15–$0,33 / 1M` in · `$0,60–$0,71 / 1M` out | **$100 – $158 CLP** | **$250 – $395 CLP** |
| **Subtotal IA por clínica (con Groq)** | *(Atención: pasar de Groq Free a Pay-as-you-go para evitar topes RPM/diarios)* | **~$237 – $295 CLP/mes** | **~$593 – $738 CLP/mes** |
| **Email Brevo** | Gratis hasta 300/día globales (luego Starter `$9 USD/mes` compartido) | **$0 CLP** *(o `~$460` prorrateado)* | **$0 – $1.150 CLP** |
| **WhatsApp Cloud API — Modo QR 24h (`Service`)** | **1.000 msgs servicio gratis/mes** por número; excedente `$0,0200 USD` (`$20,6 CLP`) | **$0 CLP** | **$0 CLP** *(hasta 1.000/mes)* |
| **WhatsApp Cloud API — Recordatorios >24h (`Utility`)** | `$0,0200 USD` (`~$20,6 CLP`) por mensaje entregado en Chile | **$0** *(si usa Bandeja `$0`/Email)* o **$2.058 CLP** *(si envía 100 auto)* | **$0** o **$5.145 CLP** *(250 auto)* |
| **WhatsApp Marketing (NO usar en base)** | `$0,0889 USD` (`~$91,5 CLP`) por mensaje en Chile | **$0 CLP** *(desactivado)* | **$0 CLP** |
| **Comisión Cobro — Transferencia Directa** | `0%` | **$0 CLP** | **$0 CLP** |
| **Comisión Cobro — MercadoPago Chile** | **3,19% + IVA = 3,80% efectivo** (al instante) · **2,89% + IVA = 3,44% efectivo** (a 10 días) | **~$1.032 – $1.139 CLP** *(sobre `$29.990`)* | **~$1.719 – $1.898 CLP** *(sobre `$49.990`)* |

**Conclusión financiera brutalmente positiva:**
Con tu stack actual (**Hetzner CX22 + Groq + Brevo + QR 24h/Email**), tu **costo tecnológico variable por clínica es de apenas `$250 a $1.500 CLP/mes`** (menos de `$1,50 USD`!). El **único costo que realmente puede hacerte perder plata NO son los servidores ni la IA**: son **(1) tus horas de soporte humano**, **(2) los impuestos SII** y **(3) activar WhatsApp Utility masivo o Claude/Anthropic sin cobrarlo en el plan**.

**Confírmame solo estas 3 cosas para cerrar tu planilla de costos al 100%:**
1. ¿Tu VPS Hetzner es efectivamente el CX22 (~`€3,79–€4,51/mes`) y hoy pagas alguna otra herramienta dedicada a LazoVet (ej. Google Workspace, suscripción IA para programar, teléfono dedicado Meta)?
2. ¿Tienes Groq en plan gratuito o ya tiene tarjeta para Pay-as-you-go?
3. Para recibir pagos por MercadoPago o transferencia en Chile, ¿venderás inicialmente con boleta de honorarios personal o tienes empresa / iniciación de actividades con IVA?

---

## 3. Estudio Profundo: Membresía para Tutores Responsables en Chile (Mínimo, Punto Dulce y Máximo)

### 3.1 Realidad de Precios Veterinarios en Chile (Sin Membresía — 2025/2026)

| Prestación Real en Chile | Rango Típico de Mercado (CLP) |
| :--- | :--- |
| Consulta veterinaria en clínica (horario hábil) | `$18.000 – $35.000` *(sector oriente/especialista: `$30.000 – $55.000`)* |
| Consulta veterinaria a domicilio | **`$25.000` típico** *(rango `$15.000 – $49.000` + recargo comuna `$3.750 – $10.000`)* |
| Urgencia (noches / domingos / festivos) | `$40.000 – $80.000` |
| Vacuna Óctuple/Séxtuple (perro) o Triple Felina (gato) | `$20.000 – $26.000` por dosis |
| Vacuna Antirrábica (obligatoria por ley en Chile) | `$20.000 – $25.000` por dosis |
| Pack Consulta + Vacuna Anual | `$30.000 – $39.000` |
| Antiparasitario interno / externo (dosis individual) | Interno `$3.000 – $12.000` · Externo marca (`Simparica/Bravecto/Revolution`) `$7.000 – $15.000` (o `$18.000 – $35.000` formato 3 dosis) |
| Exámenes de sangre (Hemograma + Perfil Bioquímico) | En clínica/lab: `$38.000 – $45.000` · Toma a domicilio: `$45.000 – $67.000+` |

### 3.2 Competencia Real de Membresías y Seguros de Mascotas en Chile

| Competidor en Chile | Precio Mensual Real (CLP) | Qué Incluye y Cuál es su "Trampa/Regla" Financiera |
| :--- | :---: | :--- |
| **CuidaPet 360** (Plan Preventivo) | **`$8.333 – $10.416/mes`** | Plan preventivo + domicilio/telemedicina, **PERO se vende como Plan ANUAL (`$99.990 – $124.990/año` en cuotas)** — nunca "cancela al mes 1 tras usar la visita". |
| **Cacttus — Paquete Preventivo** | **`+$8.300/mes` adicional** | Solo como complemento sobre su seguro base (`$26.100 – $36.400/mes` según deducible 0–4 UF), con topes por prestación. |
| **BCI Seguros (Pata Segura / Bono Pet)** | `$4.100 – $12.300` / `$13.000 – $18.500/mes` | Asistencias por evento, responsabilidad civil o copagos reducidos en red. |
| **Pawer (con BCI Seguros)** | **`$15.362 / $25.326 / $30.308/mes`** | Combina **urgencias (`10` a `25 UF`)** + 5 a 7 asistencias preventivas + televet ilimitada. |
| **Planes Clínicos Directos (ej. PawsPet)** | **`$15.000 – $20.000/mes`** | Programas semestrales o anuales contra compromiso (consultas, vacunas, chip/exámenes). |

### 3.3 Conclusión del Estudio: Mínimo, Punto Dulce y Máximo Realistas

Un tutor responsable en Chile gasta entre **`$75.000 y $160.000 CLP/año`** en medicina preventiva básica (vacunas + controles + antiparasitarios), y **`$140.000 a $230.000+ CLP/año`** si suma exámenes de sangre anuales (especialmente en mascotas adultas o senior).

Por eso la membresía **NO puede tener un precio único inventado ni ser pagada por LazoVet**, sino estructurarse en **3 pisos claros (operados por la clínica usando el motor de LazoVet)**:

| Nivel de Membresía | Precio Mensual Realista | Condición Anti-Quiebra Obligatoria | Qué Oferta SÍ Vale la Pena para un Tutor Responsable |
| :--- | :---: | :--- | :--- |
| **1. Solo Continuidad Digital** *(Carné + Recetas + Recordatorios)* | **`$0 CLP`** *(incluido por la clínica)* · Tope máximo si se vendiera aparte: **`$2.990/mes`** | No subsidiar prestaciones físicas. | En Chile casi nadie paga suscripción solo por guardar PDFs. **Debe entregarse gratis al tutor como beneficio de atenderse con un veterinario que usa LazoVet.** |
| **2. MÍNIMO / PUNTO DULCE — "Plan Preventivo Base"** *(Perro o Gato adulto sano)* | **Mínimo viable: `$10.990 CLP/mes`** (`$131.880/año`)<br>**Punto dulce: `$12.990 – $14.990 CLP/mes`** (`$155.880 – $179.880/año`) | **Compromiso anual (12 cuotas)** o desbloqueo de visita/vacunas al mes 3; si cancela antes habiendo usado beneficios, paga la diferencia a valor particular. | • **Vacunación anual completa** (Óctuple o Triple Felina + Antirrábica + chequeo).<br>• **2 controles preventivos al año** (1 presencial/domicilio + 1 control por telemedicina o presencial).<br>• **4 desparasitaciones internas/año** (o cupón fijo de descuento en antiparasitarios externos).<br>• **15%–20% OFF** en consultas extra.<br>• **Carné Digital 24/7 + Recetas PDF + Alertas automáticas + Protocolos claros post-consulta.** |
| **3. MÁXIMO RACIONAL — "Plan Preventivo Senior / Integral"** *(Sin ser seguro de hospitalización)* | **Techo máximo: `$19.990 – $24.990 CLP/mes`** (`$239.880 – $299.880/año`) | **Compromiso anual** + exclusión explícita de cirugías/hospitalización (no compite con seguros). | Todo lo del Plan Base **+** **Chequeo de sangre anual (Hemograma + Perfil Bioquímico)** (`$38k–$45k` valor mercado) + **2 visitas a domicilio/clínica** + **teleorientación de seguimiento ilimitada** con su médico de cabecera + 20% OFF en exámenes/procedimientos. |

**Por qué `$24.990/mes` es el techo duro:** Sobre los `$25.000 CLP/mes`, el tutor responsable en Chile compara directo con **Pawer (`$15.362–$25.326/mes`)** o **Cacttus (`$26.100+/mes`)**, que además cubren **urgencias y hospitalización**. Una membresía preventiva pura sin seguro de catástrofe pierde atractivo si supera ese techo.

**Regla para tu negocio:** LazoVet **NO cobra ni promete esta membresía a nombre propio** hoy. En la web de la clínica, el módulo de membresía debe ser **opcional y configurable por cada veterinario** (el médico elige si activarla, el precio y las coberturas con sus propios insumos, y el dinero va directo al veterinario).

---

## 4. ¿Cuánto Cobrar a los Veterinarios? (Benchmarks de Mercado Chile + Propuesta Rentable)

### 4.1 Lo que Pagan Hoy los Veterinarios y Profesionales de Salud en Chile

| Competidor | Categoría | Precio Real de Mercado (CLP / mes) |
| :--- | :--- | :---: |
| **PawZone / Wirevet** (básico → avanzado) | Software veterinario Chile | `$22.900` → `$59.990 – $79.900` |
| **VetLink / GestiónVeterinaria.cl / PetCore** | Software veterinario Chile | `$24.990 – $29.990 + IVA` (`~$29.740 – $35.690` final) |
| **AgendaPro** | Agenda salud/vet Chile | `$25.000 – $60.000+` |
| **Encuadrado** *(referente #1 independientes en Chile)* | Agenda + pagos + gestión | **Esencial `0,6 UF + IVA` (`~$29.638`)** · **Pro `1 UF + IVA` (`~$49.396`)** · **Avanzado `3 UF + IVA` (`~$148.190`)** |
| **VetPraxis** | Software vet nube + IA | `~$30 – $100+ USD` (`~$30.900 – $103.000+`) |
| **Co.Vet / Scribenote / VetRec** *(globales)* | **Solo** AI Scribe SOAP (sin agenda ni portal) | **`$49 – $99 USD/mes` (`~$50.400 – $101.900 CLP/mes`) por médico** |

**Lectura clave de mercado:**
Tus precios anteriores (`$14.990` / `$29.990`) estaban **muy subvalorados**: un veterinario independiente en Chile ya está acostumbrado a pagar **`$25.000 – $35.000 CLP/mes`** solo por agenda/fichas *sin inteligencia artificial*, y las herramientas de dictado SOAP con IA en el mundo parten en **`~$50.000 CLP/mes`**. Cobrar `$14.990` no te hace vender más rápido; te resta credibilidad clínica y destruye tu rentabilidad si das soporte.

### 4.2 Propuesta de Planes de Suscripción Realistas y Rentables para LazoVet

Con un costo tecnológico de apenas **`$250 – $1.500 CLP/mes`** por clínica (usando Groq + Email Brevo + QR 24h):

| Plan B2B LazoVet | Público Exacto | Precio Lista Mercado | Oferta Lanzamiento 7 Días *(Primeros 5–10 Fundadores)* | Qué Incluye (Limpio y Sostenible) | Margen Bruto Tech Estimado |
| :--- | :--- | :---: | :---: | :--- | :---: |
| **1. Independiente Pro** | Veterinario a domicilio, telemedicina o consulta individual | **`$29.990 CLP/mes`**<br>*(Anual: `$299.900/año` = 2 meses gratis)* | **`$19.990 CLP/mes`** *(congelado 12 meses)* **o** **`$49.990` por 3 meses (Piloto Trimestral)** | Portal Marca Blanca (`?vet=slug`), Pre-triaje web, **Dictado SOAP IA** (hasta 150 fichas/mes), Recetas PDF con firma manuscrita, Carné Digital OTP para sus tutores, Recordatorios Email `$0` + Bandeja `$0` WhatsApp, QR de consulta y Ley N° 21.719 (DPA + backups AES-256). | **~95%** (`~$18.500 – $28.500` limpios antes de impuestos) |
| **2. Clínica / Multi-Box** | Clínica física pequeña (recepción + 2 a 5 médicos) | **`$59.990 CLP/mes`**<br>*(Anual: `$599.900/año`)* | **`$44.990 CLP/mes`** *(congelado 12 meses)* | Todo lo de Independiente **+** hasta 400 fichas IA/mes, flujo Recepción → Box Médico de Turno, fichas inmutables + adendas + bitácora auditoría, Epicrisis longitudinal IA, **Motor de Membresías configurable por la clínica** y Biblioteca de láminas educativas. | **~94%** (`~$42.000 – $56.000` limpios antes de impuestos) |
| **Add-on: Bot WhatsApp Cloud API** | Solo clínicas que quieran automatización oficial Meta | **`+$24.990 CLP/mes`** + Setup único `$45.000` *(incluye 1.000 msgs servicio 24h + 250 Utility)* | No ofrecer en el Sprint de 7 días *(para no ahogarte en soporte Meta)* | Conexión dedicada WhatsApp Cloud API + alertas automáticas fuera de 24h (excedente Utility se recarga al costo). | **~75–80%** |

**Matemática estilo Tim Ferriss (poco volumen, caja real rápida):**
- Con el plan viejo (`$14.990` + 14 días gratis) en 7 días entraban **`$0`**.
- Con el **Piloto Fundador Trimestral (`$49.990` por 3 meses, garantía de devolución 14 días si no ahorra tiempo)**: cerrar solo **3 veterinarios esta semana** = **`$149.970 CLP` en caja inmediata** (cubre tu VPS Hetzner por **más de 2 años** y te da validación real con dinero sobre la mesa!).
- A mediano plazo, **20 independientes (`$29.990`) + 10 clínicas (`$59.990`) = `$1.199.700 CLP/mes`** con solo 30 cuentas (manejable por 1 persona con soporte asíncrono) y costo de infraestructura + IA por debajo de **`$40.000 CLP/mes`**.

---

## 5. Herramientas, Ejemplos en GitHub y Skills Encontradas (Para tu Decisión: Global vs. Solo Proyecto)

Auditando `/home/ashasasha/vet/skills-lock.json`, hoy **solo tienes skills técnicas de frontend** (`accessibility`, `core-web-vitals`, `frontend-design`, `performance`, `threejs`, `web-design-guidelines`). **No tienes ninguna skill comercial (pricing, ventas, CRO, copywriting de conversión).**

*No instalé nada aún para que tú elijas qué cargar y dónde:*

### A. Skills de Agente Recomendadas (GitHub — Gratis)

| Skill / Repositorio | Qué Aporta Exactamente | ¿Dónde Recomiendo Cargarla? |
| :--- | :--- | :--- |
| **1. `coreyhaines31/marketingskills`** *(Top recomendada)* — skills puntuales:<br>• `pricing-strategy`<br>• `sales-enablement`<br>• `page-cro`<br>• `copywriting` | Frameworks reales de pricing SaaS (anchoring, packaging, value metrics), guiones de venta, manejo de objeciones, one-pagers y copy de conversión para landing pages sin sonar a IA. Se instala por skill puntual vía `npx skills add coreyhaines31/marketingskills --skill <nombre>`. | **GLOBAL** (`~/.gemini/config/skills/`) — porque te sirve tanto para **LazoVet** como para vender mejor en **Fiverr / Upwork** y tu portafolio B2B. |
| **2. `shalintripathi/saas-marketing-agents`** | Suite B2B SaaS especializada en PMM, Pricing y Pre-sales que marca explícitamente `[NEEDS INPUT]` en lugar de inventar métricas. | **SOLO PROYECTO LazoVet** *(opcional, en Fase 2; ahora es muy grande y con los 4 skills de `coreyhaines31` es más liviano y rápido).* |
| **3. `VoltAgent/awesome-agent-skills`** | Catálogo curado de +1.000 skills open-source. | **NO instalar** — usar solo como biblioteca de consulta cuando necesitemos una skill específica. |

### B. Plugin del Agent Marketplace
- **Semrush (`antigravity-plugins-partners/plugin/semrush`):** Útil más adelante si haces SEO y quieres investigar búsquedas en Chile (ej. *"software veterinario chile"*). **No es urgente para vender en 7 días** por contacto directo.

### C. Repositorios Open-Source en GitHub y Herramientas que Aceleran LazoVet (Sin Reescribir Código)

| Repositorio / Herramienta | Qué es y Cómo Aprovecharlo |
| :--- | :--- |
| **`evangauer/openvpm`** *(GitHub)* | Sistema PIMS veterinario open-source moderno (portal cliente, citas, pagos, SOAP notes y agentes IA). **Uso:** NO migrar código (LazoVet ya está vivo en FastAPI); sí usar como **referencia visual y de flujos clínicos** cuando rediseñemos módulos. |
| **`hlmitecnologia/vetessence`** y **`oldauntie/ababu`** *(GitHub)* | ERPs veterinarios open-source con módulos de historia clínica, farmacia, teleconsulta y vacunas. **Uso:** Referencia funcional para el plan Multi-Box en Fase 2. |
| **`pjborowiecki/ARKA-Veterinary-Clinic-Page-and-Appointment-Booking-System`** *(GitHub)* | Plantilla limpia de landing + agenda veterinaria. **Uso:** Inspiración de simplicidad de reserva en 3 pasos. |
| **`Awesome-Veterinary-Practice-Management`** *(GitHub)* | Directorio curado de estándares veterinarios (SOAP, FHIR R4 vet, competidores). |
| **Tu propio `n8n` en Hetzner (`n8n_app`, `$0`)** | **Acelerador inmediato para tus 7 días:** Podemos armar un mini-CRM automático de ventas (lista de veterinarios contactados + recordatorio de seguimiento a los 2 días + Scorecard semanal a tu Telegram con Sebastián) sin pagar HubSpot ni Pipedrive. |

---

## 6. Tus 3 Decisiones Rápidas para Arrancar el Día 1

1. **Skills:** ¿Cargamos los 4 skills tácticos de `coreyhaines31/marketingskills` (`pricing-strategy`, `sales-enablement`, `page-cro`, `copywriting`) a **nivel Global**?
2. **Precios y Membresía en la Web:** ¿Actualizamos la portada para mostrar los **precios realistas (`$29.990` / `$59.990` con oferta Fundadores)** y sacamos/ocultamos la promesa fija de **`Membresía $8.990`** dejándola como *"Planes Preventivos configurables por tu clínica"*?
3. **Nombre de marca:** ¿Quieres que revisemos disponibilidad `.cl` / alternativas frente a `co.vet` ahora, o vendemos los primeros 3 pilotos bajo el nombre actual para validar caja en 7 días y luego formalizamos marca + dominio `.cl` con esa misma plata?
