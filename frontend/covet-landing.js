import gsap from 'gsap';
import { get3DMascotUrl } from './pet-silhouettes.js';

const COVET_PLANS = [
  {
    id: 'LOW_COST',
    name: 'Piloto Fundadores (3 meses)',
    shortName: 'Piloto 3 Meses',
    badge: 'Cupo Fundadores',
    price: '$54.990',
    priceUnit: 'pago único · 3 meses',
    founderPrice: '$54.990',
    founderSub: 'Equivale a $18.330/mes · Garantía 14 días',
    capacityLabel: 'Hasta 150 fichas / mes',
    capacityPct: 48,
    hoursSaved: '~8 h/semana',
    tagline: 'Acceso completo por 3 meses para veterinari@s independientes con garantía de devolución de 14 días.',
    phoneBadge: '● Portal + SOAP IA',
    phoneHasMem: false,
    features: [
      'Portal 100% marca blanca (tu nombre, colores y enlace propio)',
      'Dictado clínico SOAP asistido por IA y Recetas PDF firmadas',
      'Carné Digital 24/7 por OTP y recordatorios por correo $0 + Bandeja $0',
      'Cumplimiento Ley N° 21.719 (DPA y respaldo cifrado AES-256)',
    ],
    previewModules: ['Marca Blanca', 'SOAP IA', 'Recetas PDF', 'Carné 24/7', 'Ley 21.719'],
  },
  {
    id: 'PRO_WHITE_LABEL',
    name: 'Plan Independiente Pro',
    shortName: 'Independiente Pro',
    badge: 'Más elegido',
    price: '$29.990',
    priceUnit: 'CLP / mes (tarifa lista)',
    founderPrice: '$19.990',
    founderSub: 'Fundadores (primeros 5) · Garantía 14 días',
    capacityLabel: 'Hasta 150 fichas / mes',
    capacityPct: 72,
    hoursSaved: '~10 h/semana',
    tagline: 'Para veterinari@s a domicilio, telemedicina o consulta propia que quieren terminar su jornada sin fichas pendientes.',
    phoneBadge: '● Marca Blanca 24/7',
    phoneHasMem: false,
    features: [
      'Pre-triaje y agenda web simple sin apps para tus tutores',
      'Dictado clínico SOAP con IA + Recetas PDF con tu firma manuscrita',
      'Carné Digital 24/7 por OTP, correo automático $0 y Bandeja $0 WhatsApp',
      'Respaldo diario cifrado AES-256 y Contrato DPA Ley N° 21.719',
    ],
    previewModules: ['Marca Blanca', 'SOAP IA', 'Recetas PDF', 'Recordatorios', 'AES-256'],
  },
  {
    id: 'CLINICA_MULTI',
    name: 'Plan Clínica / Equipo',
    shortName: 'Clínica / Equipo',
    badge: 'Equipos',
    price: '$54.990',
    priceUnit: 'CLP / mes (tarifa lista)',
    founderPrice: '$39.990',
    founderSub: 'Fundadores · Garantía 14 días',
    capacityLabel: 'Hasta 400 fichas / mes',
    capacityPct: 100,
    hoursSaved: '~20+ h/semana',
    tagline: 'Para pequeñas clínicas con recepción y médicos de turno: admisión colaborativa, trazabilidad legal y biblioteca educativa.',
    phoneBadge: '● Clínica & Equipo',
    phoneHasMem: false,
    features: [
      'Todo lo del Plan Independiente Pro (hasta 400 fichas IA/mes)',
      'Flujo Recepción → Médico de Turno en vivo con bitácora inmutable',
      'Fichas protegidas con adendas fechadas y Epicrisis longitudinal IA',
      'Biblioteca de láminas educativas y soporte de puesta en marcha',
    ],
    previewModules: ['Recepción → Box', 'SOAP IA', 'Auditoría', 'Epicrisis IA', 'Láminas'],
  },
];

const STUDIO_JARS = [
  { key: 'salvia', name: 'Salvia LazoVet', primary: '#4a7c59', soft: '#e5f2e9' },
  { key: 'teal', name: 'Teal Clínico', primary: '#0d9488', soft: '#e2f5f3' },
  { key: 'lavanda', name: 'Lavanda Calma', primary: '#7c6fa6', soft: '#eeeaf8' },
  { key: 'terracota', name: 'Terracota', primary: '#c46d5e', soft: '#faeae7' },
  { key: 'oceano', name: 'Azul Marino', primary: '#35668c', soft: '#e5eff7' },
];

const STUDIO_MASCOTS = [
  { key: 'gato', label: 'Gato' },
  { key: 'perro', label: 'Perro' },
  { key: 'pato', label: 'Pato' },
];


// Recoloreo selectivo del uniforme (preserva pelaje, ojos y bata blanca)
const MASCOT_SCRUB_HUES = {
  gato:  { ranges: [[80, 185]],             minS: 0.18, minL: 0.10, maxL: 0.90, minY: 0.30, maxY: 1.00 },
  perro: { ranges: [[275, 359]],            minS: 0.20, minL: 0.12, maxL: 0.88, minY: 0.44, maxY: 0.98 },
  pato:  { ranges: [[295, 359], [0, 8]],    minS: 0.20, minL: 0.12, maxL: 0.88, minY: 0.42, maxY: 0.92 },
};
const mascotRecolorCache = new Map();

function hexToHsl(hex) {
  const clean = String(hex || '#4a7c59').replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(h + 1 / 3) * 255),
    Math.round(hue2rgb(h) * 255),
    Math.round(hue2rgb(h - 1 / 3) * 255),
  ];
}

function getHueMatchWeight(h, ranges, feather = 12) {
  let best = 0;
  for (const [minH, maxH] of ranges) {
    if (h < minH || h > maxH) continue;
    let w = 1;
    if (minH > 0 && h < minH + feather) w = Math.min(w, (h - minH) / feather);
    if (maxH < 359 && h > maxH - feather) w = Math.min(w, (maxH - h) / feather);
    if (w > best) best = w;
  }
  return Math.max(0, Math.min(1, best));
}

function getRecoloredMascotUrl(speciesKey, jar) {
  const baseUrl = get3DMascotUrl(speciesKey);
  const rule = MASCOT_SCRUB_HUES[speciesKey];
  if (!baseUrl || !rule || !jar || !jar.primary) return Promise.resolve(baseUrl);

  const cacheKey = `${speciesKey}:${jar.key}`;
  if (mascotRecolorCache.has(cacheKey)) {
    return Promise.resolve(mascotRecolorCache.get(cacheKey));
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        const [targetH, targetS] = hexToHsl(jar.primary);
        const minRow = Math.floor(canvas.height * (rule.minY ?? 0));
        const maxRow = Math.ceil(canvas.height * (rule.maxY ?? 1));

        for (let y = minRow; y < maxRow; y++) {
          const rowOff = y * canvas.width * 4;
          for (let x = 0; x < canvas.width; x++) {
            const i = rowOff + x * 4;
            if (d[i + 3] < 20) continue;
            const [h, s, l] = rgbToHsl(d[i], d[i + 1], d[i + 2]);
            if (s < rule.minS || l < rule.minL || l > rule.maxL) continue;

            const w = getHueMatchWeight(h, rule.ranges, 12);
            if (w <= 0) continue;

            const newS = Math.max(0.18, Math.min(0.88, s * 0.65 + targetS * 0.55));
            const [nr, ng, nb] = hslToRgb(targetH, newS, l);
            d[i]     = Math.round(d[i]     * (1 - w) + nr * w);
            d[i + 1] = Math.round(d[i + 1] * (1 - w) + ng * w);
            d[i + 2] = Math.round(d[i + 2] * (1 - w) + nb * w);
          }
        }

        ctx.putImageData(imgData, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        mascotRecolorCache.set(cacheKey, dataUrl);
        resolve(dataUrl);
      } catch (_) {
        resolve(baseUrl);
      }
    };
    img.onerror = () => resolve(baseUrl);
    img.src = baseUrl;
  });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLogoSvg(size = 'hero', uid = 'main') {
  const cls = size === 'mini' ? 'covet-logo-svg covet-logo-svg--mini' : 'covet-logo-svg covet-logo-svg--hero';
  const showSub = size !== 'mini';
  const vb = showSub ? '0 0 420 142' : '0 0 260 84';
  return `
    <svg class="${cls}" viewBox="${vb}" role="img" aria-label="LazoVet — Para veterinarios y tutores" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="covetGrad-${uid}" x1="0%" y1="30%" x2="100%" y2="70%">
          <stop offset="0%" class="covet-grad-stop-1" />
          <stop offset="52%" class="covet-grad-stop-2" />
          <stop offset="100%" class="covet-grad-stop-3" />
        </linearGradient>
      </defs>
      <text x="${showSub ? 210 : 130}" y="${showSub ? 82 : 60}" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-weight="600"
        font-size="${showSub ? 84 : 52}" letter-spacing="-1.5" fill="url(#covetGrad-${uid})">LazoVet</text>
      ${showSub ? `<text x="210" y="122" text-anchor="middle"
        font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="400"
        font-size="25" letter-spacing="0.2" class="covet-logo-sub">Para veterinarios y tutores</text>` : ''}
    </svg>
  `;
}

function flyToTarget(fromEl, toEl, contentHtml, onArrive) {
  if (!fromEl || !toEl) {
    if (onArrive) onArrive();
    return;
  }
  const fromRect = fromEl.getBoundingClientRect();
  const toRect = toEl.getBoundingClientRect();
  const ghost = document.createElement('div');
  ghost.className = 'covet-fly-ghost';
  ghost.innerHTML = contentHtml;
  ghost.style.left = `${fromRect.left + fromRect.width / 2}px`;
  ghost.style.top = `${fromRect.top + fromRect.height / 2}px`;
  document.body.appendChild(ghost);

  const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
  const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);

  gsap.to(ghost, {
    x: dx,
    y: dy,
    scale: 0.72,
    opacity: 0.25,
    duration: 0.42,
    ease: 'power2.inOut',
    onComplete: () => {
      ghost.remove();
      if (onArrive) onArrive();
    },
  });
}

export function initCovetLanding({ apiBase = '' } = {}) {
  const root = document.getElementById('covet-landing-root');
  if (!root) return;

  document.body.classList.add('covet-landing-active');
  document.title = 'LazoVet — Para veterinarios y tutores';
  root.classList.remove('hidden');
  root.setAttribute('data-lenis-prevent', '');

  const catUrl = get3DMascotUrl('gato');
  const savedDark =
    localStorage.getItem('covet_landing_theme') === 'dark' ||
    localStorage.getItem('covet_app_theme') === 'dark' ||
    document.body.classList.contains('theme-dark');

  let activePanel = 'cover';
  let selectedPlanId = 'PRO_WHITE_LABEL';
  let selectedJar = STUDIO_JARS[0];
  let selectedMascot = 'gato';
  let previewClinicName = 'Tu Clínica Veterinaria';

  function applyTheme(isDark) {
    document.body.classList.toggle('theme-dark', isDark);
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    try {
      localStorage.setItem('covet_landing_theme', isDark ? 'dark' : 'light');
      localStorage.setItem('covet_app_theme', isDark ? 'dark' : 'light');
    } catch (_) {}
    root.querySelectorAll('.js-covet-theme-toggle').forEach((btn) => {
      btn.textContent = isDark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
      btn.title = isDark ? 'Modo claro' : 'Modo oscuro';
    });
  }

  root.innerHTML = `
    <div class="covet-stage" id="covet-stage">
      <!-- ==================== PORTADA PRINCIPAL (/) ==================== -->
      <section class="covet-cover" id="covet-cover" aria-label="Presentación LazoVet">
        <div class="covet-cover-topbar">
          <button type="button" class="covet-theme-btn js-covet-theme-toggle" aria-label="Cambiar tema">🌙</button>
        </div>

        <div class="covet-watermark" aria-hidden="true">LAZOVET</div>

        <div class="covet-cover-center">
          <button type="button" class="covet-dir-arrow covet-dir-arrow--left" id="btn-covet-go-tutor" aria-label="Tutor — Ir a la vista de tutores">
            <span class="covet-arrow-icon covet-arrow-icon--left" aria-hidden="true">←</span>
            <span class="covet-arrow-label">Tutor</span>
          </button>

          <div class="covet-hero-core" id="covet-hero-core">
            <div class="covet-cat-wrap" id="covet-cat-wrap">
              ${catUrl
                ? `<img src="${catUrl}" alt="Mascota LazoVet" class="covet-cat-img" id="covet-cat-img" draggable="false" />`
                : '<div class="covet-cat-fallback">🐱</div>'}
              <div class="covet-cat-shadow" id="covet-cat-shadow"></div>
            </div>
            <div class="covet-brand-lockup">
              ${getLogoSvg('hero', 'cover')}
            </div>
          </div>

          <button type="button" class="covet-dir-arrow covet-dir-arrow--right" id="btn-covet-go-vet" aria-label="Vet — Ir a la vista de veterinarios">
            <span class="covet-arrow-label">Vet</span>
            <span class="covet-arrow-icon covet-arrow-icon--right" aria-hidden="true">→</span>
          </button>
        </div>

        <div class="covet-mobile-arrows">
          <button type="button" class="covet-dir-arrow covet-dir-arrow--left js-go-tutor" aria-label="Tutor — Ir a la vista de tutores">
            <span class="covet-arrow-icon covet-arrow-icon--left" aria-hidden="true">←</span>
            <span class="covet-arrow-label">Tutor</span>
          </button>
          <button type="button" class="covet-dir-arrow covet-dir-arrow--right js-go-vet" aria-label="Vet — Ir a la vista de veterinarios">
            <span class="covet-arrow-label">Vet</span>
            <span class="covet-arrow-icon covet-arrow-icon--right">→</span>
          </button>
        </div>
      </section>

      <!-- ==================== VISTA VETERINARIOS (DERECHA) ==================== -->
      <section class="covet-panel covet-panel--vet hidden" id="covet-panel-vet" data-lenis-prevent aria-label="LazoVet para Veterinarios">
        <header class="covet-panel-header">
          <div class="covet-header-left">
            <button type="button" class="covet-back-btn js-back-cover" aria-label="Volver al inicio">←<span class="cv-hide-mobile"> Inicio</span></button>
            <div class="covet-header-logo">${getLogoSvg('mini', 'vet')}</div>
          </div>
          <div class="covet-header-right">
            <a href="/?view=vet" class="covet-login-pill"><span class="cv-hide-mobile">Ya tengo cuenta → Entrar al </span>Portal Clínico<span class="cv-only-mobile"> →</span></a>
            <button type="button" class="covet-theme-btn js-covet-theme-toggle" aria-label="Cambiar tema">🌙</button>
          </div>
        </header>

        <div class="covet-panel-container">
          <div class="covet-panel-hero">
            <span class="covet-pill">✨ SOFTWARE CLÍNICO IA · VETERINARI@S</span>
            <h1>Arma tu portal clínico en vivo y despídete de pasar fichas de noche</h1>
            <p>Dicta tu consulta por voz, entrega la Receta PDF firmada y activa recordatorios automáticos para tus tutores con tu propia marca.</p>
          </div>

          <!-- Estudio creativo de 3 columnas (Frascos/Planes + Celular en vivo + Mascotas/Detalles) -->
          <div class="cv-studio-grid">
            <!-- Columna 1: Planes + Frascos de color -->
            <div class="cv-studio-col">
              <div class="cv-studio-card cv-card-plans">
                <div class="cv-studio-label">Elige tu flujo y plan</div>
                <div class="covet-flow-head">
                  <span style="font-size:0.82rem; color:var(--cv-muted);">Pacientes / mes</span>
                  <span class="covet-flow-badge" id="covet-flow-badge">Hasta 250 / mes</span>
                </div>
                <input type="range" id="covet-flow-range" min="1" max="3" step="1" value="2" class="covet-flow-slider" aria-label="Volumen mensual de pacientes" />
                <div class="cv-plans-stack" id="covet-plans-grid"></div>
              </div>

              <div class="cv-studio-card cv-card-colors">
                <div class="cv-studio-label">🎨 Prueba tu color de marca</div>
                <div class="cv-jars-row" id="cv-studio-jars"></div>
              </div>
            </div>

            <!-- Columna 2: Celular Interactivo en Vivo -->
            <div class="cv-studio-phone-col">
              <div class="cv-clinic-name-wrap">
                <input type="text" id="cv-preview-clinic-input" class="cv-clinic-name-input"
                  value="Tu Clínica Veterinaria" maxlength="34"
                  placeholder="Escribe el nombre de tu clínica..." aria-label="Nombre de tu clínica para vista previa" />
              </div>

              <div class="cv-live-phone" id="cv-live-phone">
                <div class="cv-phone-splash" id="cv-phone-splash"></div>
                <div class="cv-phone-notch"></div>

                <div class="cv-phone-topbar" id="cv-phone-topbar">
                  <span class="cv-phone-doc" id="cv-phone-doc">Tu Clínica Veterinaria</span>
                  <span class="cv-phone-pill" id="cv-phone-badge">● Marca Blanca 24/7</span>
                </div>

                <div class="cv-phone-body">
                  <div class="cv-phone-bubble">
                    Hola, soy el asistente de <strong id="cv-phone-bubble-doc">Tu Clínica Veterinaria</strong>
                  </div>

                  <div class="cv-phone-mascot-stage" id="cv-phone-mascot-stage">
                    <img src="${catUrl || ''}" alt="Mascota en vista previa" class="cv-phone-mascot-img" id="cv-phone-mascot-img" />
                  </div>

                  <div class="cv-phone-modules" id="cv-phone-modules"></div>

                  <div class="cv-phone-channels">
                    <div class="cv-phone-chan"><span>🎙️</span><small>Dictar SOAP</small></div>
                    <div class="cv-phone-chan"><span>💬</span><small>Escribir...</small></div>
                  </div>

                  <div class="cv-phone-mem-pill" id="cv-phone-mem-pill">
                    <span>📄 Recetas PDF & Carné 24/7</span>
                    <span class="cv-phone-mem-tag">Activo</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Columna 3: Mascotas 3D + Resumen en vivo + CTA 14 días -->
            <div class="cv-studio-col">
              <div class="cv-studio-card cv-card-mascots">
                <div class="cv-studio-label">🐾 Elige tu mascota 3D</div>
                <div class="cv-mascots-row" id="cv-studio-mascots"></div>
              </div>

              <div class="cv-studio-card cv-plan-summary-card" id="covet-plan-live-card">
                <div class="cv-sum-head">
                  <span class="covet-live-kicker" id="covet-live-badge">Más elegido</span>
                  <h2 id="covet-live-title">Plan Pro White-Label</h2>
                  <p id="covet-live-tagline"></p>
                </div>

                <div class="cv-sum-price-strip">
                  <div>
                    <small>Precio Fundadores</small>
                    <strong id="covet-live-founder-price">$19.990</strong>
                    <span id="covet-live-founder-sub">Primeros 5 · Garantía 14 días</span>
                  </div>
                  <div class="cv-sum-divider"></div>
                  <div>
                    <small>Tarifa lista</small>
                    <strong id="covet-live-price">$29.990</strong>
                    <span id="covet-live-price-unit">CLP / mes</span>
                  </div>
                </div>

                <div class="cv-meter-wrap">
                  <div class="cv-meter-meta">
                    <span id="covet-live-cap">Hasta 150 fichas / mes</span>
                    <strong id="covet-live-hours">Ahorra ~10 h/semana</strong>
                  </div>
                  <div class="covet-meter-track"><div class="covet-meter-fill" id="covet-live-meter"></div></div>
                </div>

                <ul class="covet-live-features" id="covet-live-features"></ul>

                <button type="button" class="covet-btn-primary cv-full-btn" id="btn-open-vet-trial-form">
                  ✨ Reservar mi cupo Fundador
                </button>
              </div>
            </div>
          </div>

          <!-- Formulario de activación Fundadores (desplegable suave) -->
          <form class="covet-lead-form cv-studio-card hidden" id="form-vet-trial-lead">
            <h3 style="margin:0;">🚀 Activa tu portal con tarifa Fundadores</h3>
            <p class="covet-form-hint">Quedará reservada tu configuración (<strong id="vet-lead-summary-label">Plan Independiente Pro</strong>). Activación por Transferencia Directa ($0 comisión) o MercadoPago, con garantía de devolución de 14 días si no te ahorra horas reales.</p>
            <div class="covet-form-grid">
              <input type="text" id="vet-lead-name" aria-label="Tu nombre o nombre de clínica" placeholder="Tu nombre o nombre de clínica *" required />
              <input type="email" id="vet-lead-email" aria-label="Correo electrónico profesional" placeholder="Correo electrónico *" required />
              <input type="tel" id="vet-lead-phone" aria-label="WhatsApp profesional" placeholder="WhatsApp (+569...) *" required />
              <input type="text" id="vet-lead-city" aria-label="Comuna o Región opcional" placeholder="Comuna / Región (opcional)" />
            </div>
            <div class="covet-form-actions">
              <button type="submit" class="covet-btn-primary" id="btn-submit-vet-lead">Solicitar activación Fundador</button>
            </div>
            <div class="covet-form-feedback hidden" id="vet-lead-feedback"></div>
          </form>

          <footer class="covet-panel-footer">
            <a href="/privacidad.html">Política de Privacidad (Ley N° 21.719)</a>
            <span>·</span>
            <a href="/terminos.html">Condiciones del Servicio</a>
          </footer>
        </div>
      </section>

      <!-- ==================== VISTA TUTORES (IZQUIERDA) ==================== -->
      <section class="covet-panel covet-panel--tutor hidden" id="covet-panel-tutor" data-lenis-prevent aria-label="LazoVet para Tutores">
        <header class="covet-panel-header">
          <div class="covet-header-left">
            <button type="button" class="covet-back-btn js-back-cover" aria-label="Volver al inicio">←<span class="cv-hide-mobile"> Inicio</span></button>
            <div class="covet-header-logo">${getLogoSvg('mini', 'tutor')}</div>
          </div>
          <div class="covet-header-right">
            <button type="button" class="covet-switch-side-btn js-go-vet"><span class="cv-hide-mobile">¿Eres veterinari@?</span><span class="cv-only-mobile">Soy Vet</span> →</button>
            <button type="button" class="covet-theme-btn js-covet-theme-toggle" aria-label="Cambiar tema">🌙</button>
          </div>
        </header>

        <div class="covet-panel-container">
          <div class="covet-panel-hero">
            <span class="covet-pill">🐾 Para Tutores de Mascotas</span>
            <h1>La salud de tu mascota ordenada, segura y siempre contigo</h1>
            <p>Carné digital e historial clínico 24/7, recetas en PDF y recordatorios automáticos de vacunas y desparasitación junto a veterinarios de la red LazoVet.</p>
          </div>

          <div class="covet-tutor-highlight">
            <div>
              <span class="covet-live-kicker">Cuidado Continuo · Incluido vía tu Veterinari@</span>
              <h2>Tu Carné Clínico <small>siempre contigo</small></h2>
              <ul class="covet-live-features">
                <li>Carné e Historial Clínico 24/7 con acceso privado por código OTP</li>
                <li>Recetas e indicaciones médicas en PDF legibles y sin dudas en casa</li>
                <li>Recordatorios automáticos de vacunas, antiparasitarios y controles</li>
                <li>Planes preventivos opcionales definidos directamente por tu clínica tratante</li>
              </ul>
            </div>
          </div>

          <!-- Opción A: Veterinarios activos + Recomendar -->
          <div class="covet-tutor-block">
            <div class="covet-block-head">
              <h3>🏥 Veterinarios disponibles hoy en LazoVet</h3>
              <p>Si ya te atiendes con una clínica de nuestra red, entra directo a su portal:</p>
            </div>
            <div class="covet-clinics-grid" id="covet-public-clinics-grid">
              <div class="covet-clinic-skeleton">Cargando clínicas activas...</div>
            </div>

            <div class="covet-recommend-card">
              <div>
                <strong>¿Tu veterinari@ de confianza aún no usa LazoVet?</strong>
                <p>Compártele el enlace por WhatsApp para que conozca la plataforma y pueda sumarse a la red.</p>
              </div>
              <a class="covet-btn-secondary" id="btn-recommend-vet-wa" target="_blank" rel="noopener" href="#">
                📲 Recomendar LazoVet a mi veterinari@
              </a>
            </div>
          </div>

          <!-- Opción B: Lista de espera Red CoVet -->
          <div class="covet-tutor-block">
            <div class="covet-block-head">
              <h3>🌿 Avísame cuando haya veterinarios en mi comuna</h3>
              <p>Déjanos tu comuna y te avisaremos en cuanto sumemos médicos veterinarios cerca de ti.</p>
            </div>
            <form class="covet-lead-form" id="form-tutor-waitlist" style="margin-top:0.5rem; padding-top:0; border-top:none;">
              <div class="covet-form-grid">
                <input type="text" id="tutor-lead-name" aria-label="Tu nombre" placeholder="Tu nombre *" required />
                <input type="tel" id="tutor-lead-phone" aria-label="Tu WhatsApp" placeholder="Tu WhatsApp (+569...) *" required />
                <input type="email" id="tutor-lead-email" aria-label="Tu correo electrónico" placeholder="Tu correo electrónico *" required />
                <input type="text" id="tutor-lead-city" aria-label="Tu comuna o región" placeholder="Comuna / Región *" required />
              </div>
              <div class="covet-form-actions">
                <button type="submit" class="covet-btn-primary" id="btn-submit-tutor-lead">
                  🐾 Unirme a la lista de espera
                </button>
              </div>
              <div class="covet-form-feedback hidden" id="tutor-lead-feedback"></div>
            </form>
          </div>

          <footer class="covet-panel-footer">
            <a href="/privacidad.html">Política de Privacidad (Ley N° 21.719)</a>
            <span>·</span>
            <a href="/terminos.html">Condiciones del Servicio</a>
          </footer>
        </div>
      </section>
    </div>
  `;

  applyTheme(savedDark);

  root.querySelectorAll('.js-covet-theme-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(!document.body.classList.contains('theme-dark'));
    });
  });

  // Animación orgánica del gatito (misma dinámica suave que CoVet)
  const catImg = document.getElementById('covet-cat-img');
  const catShadow = document.getElementById('covet-cat-shadow');
  if (catImg) {
    gsap.to(catImg, {
      y: -10,
      scaleY: 1.028,
      scaleX: 0.985,
      rotation: 1.1,
      duration: 2.2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }
  if (catShadow) {
    gsap.to(catShadow, {
      scaleX: 0.86,
      opacity: 0.24,
      duration: 2.2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  // Transiciones 3D Portada <-> Vet / Tutor
  const coverEl = document.getElementById('covet-cover');
  const vetEl = document.getElementById('covet-panel-vet');
  const tutorEl = document.getElementById('covet-panel-tutor');

  function openPanel(target) {
    if (target === activePanel) return;
    activePanel = target;

    if (target === 'cover') {
      [vetEl, tutorEl].forEach((p) => {
        if (!p.classList.contains('hidden')) {
          gsap.to(p, {
            opacity: 0,
            xPercent: p === vetEl ? 8 : -8,
            duration: 0.26,
            ease: 'power2.in',
            onComplete: () => p.classList.add('hidden'),
          });
        }
      });
      coverEl.classList.remove('hidden');
      gsap.fromTo(
        coverEl,
        { opacity: 0, scale: 0.94, rotateY: 0, xPercent: 0 },
        { opacity: 1, scale: 1, rotateY: 0, xPercent: 0, duration: 0.4, ease: 'power3.out' }
      );
      try { window.history.replaceState({}, '', '/'); } catch (_) {}
      return;
    }

    const isVet = target === 'vet';
    const nextEl = isVet ? vetEl : tutorEl;
    const otherEl = isVet ? tutorEl : vetEl;

    otherEl.classList.add('hidden');
    if (!coverEl.classList.contains('hidden')) {
      gsap.to(coverEl, {
        opacity: 0,
        xPercent: isVet ? -16 : 16,
        rotateY: isVet ? -18 : 18,
        scale: 0.92,
        duration: 0.34,
        ease: 'power2.inOut',
        onComplete: () => {
          coverEl.classList.add('hidden');
          gsap.set(coverEl, { clearProps: 'transform' });
        },
      });
    }

    nextEl.classList.remove('hidden');
    nextEl.scrollTop = 0;
    gsap.fromTo(
      nextEl,
      { opacity: 0, xPercent: isVet ? 12 : -12, rotateY: isVet ? 8 : -8 },
      { opacity: 1, xPercent: 0, rotateY: 0, duration: 0.44, ease: 'power3.out', clearProps: 'transform' }
    );
    try { window.history.replaceState({}, '', isVet ? '/#vet' : '/#tutor'); } catch (_) {}
  }

  document.getElementById('btn-covet-go-vet')?.addEventListener('click', () => openPanel('vet'));
  document.getElementById('btn-covet-go-tutor')?.addEventListener('click', () => openPanel('tutor'));
  root.querySelectorAll('.js-go-vet').forEach((b) => b.addEventListener('click', () => openPanel('vet')));
  root.querySelectorAll('.js-go-tutor').forEach((b) => b.addEventListener('click', () => openPanel('tutor')));
  root.querySelectorAll('.js-back-cover').forEach((b) => b.addEventListener('click', () => openPanel('cover')));

  // Arrastre / swipe en portada
  let dragStartX = null;
  let dragDeltaX = 0;
  const heroCore = document.getElementById('covet-hero-core');

  coverEl?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragStartX = e.clientX;
    dragDeltaX = 0;
  });
  coverEl?.addEventListener('pointermove', (e) => {
    if (dragStartX === null || activePanel !== 'cover') return;
    dragDeltaX = e.clientX - dragStartX;
    const clamped = Math.max(-120, Math.min(120, dragDeltaX));
    if (heroCore) gsap.set(heroCore, { x: clamped * 0.35, rotateY: clamped * 0.14 });
  });
  function finishDrag() {
    if (dragStartX === null) return;
    const dx = dragDeltaX;
    dragStartX = null;
    dragDeltaX = 0;
    if (heroCore) gsap.to(heroCore, { x: 0, rotateY: 0, duration: 0.34, ease: 'power2.out' });
    if (dx <= -65) openPanel('vet');
    else if (dx >= 65) openPanel('tutor');
  }
  coverEl?.addEventListener('pointerup', finishDrag);
  coverEl?.addEventListener('pointercancel', finishDrag);

  // Gesto táctil para volver al inicio desde Vet o Tutor
  function bindPanelSwipeBack(panelEl, returnDir) {
    if (!panelEl) return;
    let sx = null;
    let sy = null;
    let axis = null;
    let lastDx = 0;

    function isInteractiveTarget(target) {
      return !!(target && target.closest && target.closest('input, textarea, select, button, a, label'));
    }

    function startGesture(x, y, target) {
      if (isInteractiveTarget(target)) {
        sx = null;
        return;
      }
      sx = x;
      sy = y;
      axis = null;
      lastDx = 0;
    }

    function moveGesture(x, y) {
      if (sx === null || sy === null || activePanel === 'cover') return;
      const dx = x - sx;
      const dy = y - sy;
      if (!axis) {
        if (Math.abs(dx) < 14 && Math.abs(dy) < 14) return;
        axis = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
      }
      if (axis !== 'x') return;

      const validDir = returnDir === 'right' ? dx > 0 : dx < 0;
      if (!validDir) {
        lastDx = 0;
        gsap.set(panelEl, { x: 0 });
        return;
      }
      lastDx = Math.max(-150, Math.min(150, dx));
      gsap.set(panelEl, { x: lastDx * 0.32 });
    }

    function endGesture() {
      if (sx === null) return;
      const triggered =
        axis === 'x' &&
        ((returnDir === 'right' && lastDx >= 68) || (returnDir === 'left' && lastDx <= -68));
      sx = null;
      sy = null;
      axis = null;
      lastDx = 0;

      if (triggered) {
        gsap.set(panelEl, { clearProps: 'x' });
        openPanel('cover');
      } else {
        gsap.to(panelEl, { x: 0, duration: 0.22, ease: 'power2.out', clearProps: 'transform' });
      }
    }

    // Pantallas táctiles reales (Android / iOS)
    panelEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startGesture(e.touches[0].clientX, e.touches[0].clientY, e.target);
    }, { passive: true });
    panelEl.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      moveGesture(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    panelEl.addEventListener('touchend', endGesture, { passive: true });
    panelEl.addEventListener('touchcancel', endGesture, { passive: true });

    // Arrastre con mouse (útil en escritorio / modo responsivo)
    panelEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      startGesture(e.clientX, e.clientY, e.target);
    });
    panelEl.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      moveGesture(e.clientX, e.clientY);
    });
    panelEl.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'mouse') return;
      endGesture();
    });
    panelEl.addEventListener('pointercancel', (e) => {
      if (e.pointerType !== 'mouse') return;
      endGesture();
    });
  }

  // Vet está a la derecha -> deslizar hacia la derecha regresa al inicio
  bindPanelSwipeBack(vetEl, 'right');
  // Tutor está a la izquierda -> deslizar hacia la izquierda regresa al inicio
  bindPanelSwipeBack(tutorEl, 'left');

  // ==================== ESTUDIO INTERACTIVO EN VIVO (VISTA VET) ====================
  const livePhone = document.getElementById('cv-live-phone');
  const phoneSplash = document.getElementById('cv-phone-splash');
  const phoneTopbar = document.getElementById('cv-phone-topbar');
  const phoneDoc = document.getElementById('cv-phone-doc');
  const phoneBubbleDoc = document.getElementById('cv-phone-bubble-doc');
  const phoneBadge = document.getElementById('cv-phone-badge');
  const phoneMascotImg = document.getElementById('cv-phone-mascot-img');
  const phoneMascotStage = document.getElementById('cv-phone-mascot-stage');
  const phoneModules = document.getElementById('cv-phone-modules');
  const phoneMemPill = document.getElementById('cv-phone-mem-pill');
  const clinicInput = document.getElementById('cv-preview-clinic-input');

  const plansGrid = document.getElementById('covet-plans-grid');
  const flowRange = document.getElementById('covet-flow-range');
  const flowBadge = document.getElementById('covet-flow-badge');
  const jarsRow = document.getElementById('cv-studio-jars');
  const mascotsRow = document.getElementById('cv-studio-mascots');

  const liveBadge = document.getElementById('covet-live-badge');
  const liveTitle = document.getElementById('covet-live-title');
  const liveTagline = document.getElementById('covet-live-tagline');
  const livePrice = document.getElementById('covet-live-price');
  const liveCap = document.getElementById('covet-live-cap');
  const liveMeter = document.getElementById('covet-live-meter');
  const liveHours = document.getElementById('covet-live-hours');
  const liveFeatures = document.getElementById('covet-live-features');
  const leadSummaryLabel = document.getElementById('vet-lead-summary-label');

  if (phoneMascotImg) {
    gsap.to(phoneMascotImg, {
      y: -6,
      duration: 1.9,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  function triggerPhoneSplash(color) {
    if (!phoneSplash || !livePhone) return;
    phoneSplash.style.background = color;
    gsap.fromTo(
      phoneSplash,
      { scale: 0, opacity: 0.48 },
      { scale: 3.2, opacity: 0, duration: 0.62, ease: 'power2.out' }
    );
    gsap.fromTo(livePhone, { scale: 0.975 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
  }

  let mascotRenderSeq = 0;
  function refreshPreviewMascot(animatePop = false) {
    if (!phoneMascotImg) return;
    const seq = ++mascotRenderSeq;
    getRecoloredMascotUrl(selectedMascot, selectedJar).then((resolvedUrl) => {
      if (seq !== mascotRenderSeq || !resolvedUrl) return;
      phoneMascotImg.src = resolvedUrl;
      if (animatePop) {
        gsap.fromTo(phoneMascotImg, { scale: 0.76 }, { scale: 1, duration: 0.42, ease: 'back.out(1.7)' });
      }
    });
  }

  function applyPhonePalette(jar, animate = true) {
    selectedJar = jar;
    if (livePhone) {
      livePhone.style.setProperty('--phone-primary', jar.primary);
      livePhone.style.setProperty('--phone-soft', jar.soft);
    }
    if (phoneTopbar) phoneTopbar.style.background = jar.primary;
    refreshPreviewMascot(false);
    if (animate) triggerPhoneSplash(jar.primary);
    jarsRow?.querySelectorAll('.cv-jar-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.jarKey === jar.key);
    });
  }

  if (jarsRow) {
    jarsRow.innerHTML = STUDIO_JARS.map((j) => `
      <button type="button" class="cv-jar-btn ${j.key === selectedJar.key ? 'is-active' : ''}" data-jar-key="${j.key}" title="${escapeHtml(j.name)}">
        <span class="cv-jar-swatch" style="background:${j.primary};"></span>
        <small>${escapeHtml(j.name.split(' ')[0])}</small>
      </button>
    `).join('');
    jarsRow.querySelectorAll('.cv-jar-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const jar = STUDIO_JARS.find((j) => j.key === btn.dataset.jarKey);
        if (!jar) return;
        flyToTarget(
          btn,
          livePhone,
          `<span class="cv-fly-drop" style="background:${jar.primary};"></span>`,
          () => applyPhonePalette(jar, true)
        );
      });
    });
  }

  if (mascotsRow) {
    mascotsRow.innerHTML = STUDIO_MASCOTS.map((m) => {
      const url = get3DMascotUrl(m.key);
      return `
        <button type="button" class="cv-mascot-btn ${m.key === selectedMascot ? 'is-active' : ''}" data-mascot-key="${m.key}">
          ${url ? `<img src="${url}" alt="${escapeHtml(m.label)}" />` : `<span>🐾</span>`}
          <small>${escapeHtml(m.label)}</small>
        </button>
      `;
    }).join('');
    mascotsRow.querySelectorAll('.cv-mascot-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.mascotKey;
        const url = get3DMascotUrl(key);
        if (!url || !phoneMascotImg) return;
        selectedMascot = key;
        mascotsRow.querySelectorAll('.cv-mascot-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        flyToTarget(
          btn,
          phoneMascotStage,
          `<img src="${url}" style="width:46px;height:46px;object-fit:contain;" />`,
          () => {
            refreshPreviewMascot(true);
          }
        );
      });
    });
  }

  clinicInput?.addEventListener('input', () => {
    previewClinicName = clinicInput.value.trim() || 'Tu Clínica Veterinaria';
    if (phoneDoc) phoneDoc.textContent = previewClinicName;
    if (phoneBubbleDoc) phoneBubbleDoc.textContent = previewClinicName;
  });

  function renderPlanStudio(planId, sourceEl = null) {
    selectedPlanId = planId;
    const idx = Math.max(0, COVET_PLANS.findIndex((p) => p.id === planId));
    const plan = COVET_PLANS[idx];

    if (flowRange) flowRange.value = String(idx + 1);
    if (flowBadge) flowBadge.textContent = plan.capacityLabel;

    if (plansGrid) {
      plansGrid.innerHTML = COVET_PLANS.map((p) => `
        <button type="button" class="cv-plan-pill-card ${p.id === plan.id ? 'is-selected' : ''}" data-plan-id="${p.id}">
          <div class="cv-plan-pill-top">
            <strong>${escapeHtml(p.shortName)}</strong>
            <span class="covet-plan-badge">${escapeHtml(p.badge)}</span>
          </div>
          <div class="cv-plan-pill-bottom">
            <span class="cv-plan-pill-price">${escapeHtml(p.founderPrice || p.price)}${p.id === 'LOW_COST' ? ' (3m)' : '/mes'}</span>
            <small>${escapeHtml(p.capacityLabel)}</small>
          </div>
        </button>
      `).join('');
      plansGrid.querySelectorAll('.cv-plan-pill-card').forEach((card) => {
        card.addEventListener('click', () => renderPlanStudio(card.dataset.planId, card));
      });
    }

    const updatePhoneAndSummary = () => {
      const liveFounderPrice = document.getElementById('covet-live-founder-price');
      const liveFounderSub = document.getElementById('covet-live-founder-sub');
      const livePriceUnit = document.getElementById('covet-live-price-unit');
      if (liveBadge) liveBadge.textContent = plan.badge;
      if (liveTitle) liveTitle.textContent = plan.name;
      if (liveTagline) liveTagline.textContent = plan.tagline;
      if (liveFounderPrice) liveFounderPrice.textContent = plan.founderPrice || plan.price;
      if (liveFounderSub) liveFounderSub.textContent = plan.founderSub || 'Garantía 14 días';
      if (livePrice) livePrice.textContent = plan.price;
      if (livePriceUnit) livePriceUnit.textContent = plan.priceUnit || 'CLP / mes';
      if (liveCap) liveCap.textContent = plan.capacityLabel;
      if (liveHours) liveHours.textContent = `Ahorra ${plan.hoursSaved}`;
      if (liveMeter) liveMeter.style.width = `${plan.capacityPct}%`;
      if (leadSummaryLabel) leadSummaryLabel.textContent = `${plan.name} · Color ${selectedJar.name}`;
      if (liveFeatures) liveFeatures.innerHTML = plan.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
      if (phoneBadge) phoneBadge.textContent = plan.phoneBadge;
      if (phoneModules) {
        phoneModules.innerHTML = plan.previewModules
          .map((m) => `<span class="cv-phone-mod-chip">✓ ${escapeHtml(m)}</span>`)
          .join('');
      }
      if (phoneMemPill) {
        phoneMemPill.classList.remove('is-muted');
        phoneMemPill.innerHTML = '<span>📄 Recetas PDF & Carné 24/7</span><span class="cv-phone-mem-tag">Activo</span>';
      }
      if (livePhone && sourceEl) {
        triggerPhoneSplash(selectedJar.primary);
      }
    };

    if (sourceEl && livePhone) {
      flyToTarget(
        sourceEl,
        livePhone,
        `<span class="cv-fly-chip">✨ ${escapeHtml(plan.shortName)}</span>`,
        updatePhoneAndSummary
      );
    } else {
      updatePhoneAndSummary();
    }
  }

  flowRange?.addEventListener('input', () => {
    const idx = Math.max(0, Math.min(2, Number(flowRange.value) - 1));
    renderPlanStudio(COVET_PLANS[idx].id, null);
    triggerPhoneSplash(selectedJar.primary);
  });

  applyPhonePalette(selectedJar, false);
  renderPlanStudio(selectedPlanId, null);

  // Formulario prueba 14 días (Vet)
  const btnOpenVetForm = document.getElementById('btn-open-vet-trial-form');
  const formVetTrial = document.getElementById('form-vet-trial-lead');
  const vetFeedback = document.getElementById('vet-lead-feedback');

  btnOpenVetForm?.addEventListener('click', () => {
    formVetTrial?.classList.remove('hidden');
    const nameInput = document.getElementById('vet-lead-name');
    if (nameInput && !nameInput.value && previewClinicName !== 'Tu Clínica Veterinaria') {
      nameInput.value = previewClinicName;
    }
    formVetTrial?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    nameInput?.focus();
  });

  formVetTrial?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-vet-lead');
    const plan = COVET_PLANS.find((p) => p.id === selectedPlanId) || COVET_PLANS[1];
    const payload = {
      tipo: 'vet_trial_14d',
      nombre: document.getElementById('vet-lead-name')?.value?.trim() || '',
      email: document.getElementById('vet-lead-email')?.value?.trim() || '',
      telefono: document.getElementById('vet-lead-phone')?.value?.trim() || '',
      comuna: document.getElementById('vet-lead-city')?.value?.trim() || '',
      plan_interes: `${plan.id}|${selectedJar.key}|${selectedMascot}`,
    };
    if (btn) { btn.disabled = true; btn.textContent = 'Enviando solicitud...'; }
    try {
      await fetch(`${apiBase}/api/v1/covet/public/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (_) {}
    const waText = encodeURIComponent(
      `Hola! Quiero activar mi cupo Fundador del ${plan.name} (${plan.founderPrice || plan.price}). Clínica: ${payload.nombre} (${payload.email}). Color: ${selectedJar.name}, Mascota: ${selectedMascot}.`
    );
    if (vetFeedback) {
      vetFeedback.classList.remove('hidden');
      vetFeedback.innerHTML = `
        <strong>✓ ¡Solicitud registrada!</strong> Guardamos tu configuración del <strong>${escapeHtml(plan.name)}</strong>.
        <div style="margin-top:0.65rem;">
          <a class="covet-btn-secondary" target="_blank" rel="noopener" href="https://wa.me/56958083908?text=${waText}">
            💬 Coordinar activación por WhatsApp
          </a>
        </div>
      `;
    }
    if (btn) { btn.disabled = false; btn.textContent = 'Solicitar activación Fundador'; }
  });

  // ==================== VISTA TUTOR ====================
  const recBtn = document.getElementById('btn-recommend-vet-wa');
  if (recBtn) {
    const shareUrl = window.location.origin;
    const msg = encodeURIComponent(
      `Hola doc! Conocí LazoVet (${shareUrl}), una plataforma chilena donde los tutores tenemos el carné digital 24/7 y recordatorios de vacunas, y los veterinarios tienen agenda + fichas con IA. ¡Ojalá puedas sumarte!`
    );
    recBtn.href = `https://wa.me/?text=${msg}`;
  }

  async function loadPublicClinics() {
    const grid = document.getElementById('covet-public-clinics-grid');
    if (!grid) return;
    try {
      const res = await fetch(`${apiBase}/api/v1/covet/public/clinicas`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const clinics = Array.isArray(data.clinicas) ? data.clinicas : [];
      if (!clinics.length) {
        grid.innerHTML = '<div class="covet-clinic-empty">Pronto verás aquí las clínicas adheridas en tu región.</div>';
        return;
      }
      grid.innerHTML = clinics.map((c) => `
        <a class="covet-clinic-card" href="/?vet=${encodeURIComponent(c.slug)}&view=client">
          <strong>${escapeHtml(c.nombre)}</strong>
          <span>${escapeHtml(c.subtitulo || 'Atención veterinaria con Carné Digital 24/7')}</span>
          <em>Ir al portal de esta clínica →</em>
        </a>
      `).join('');
    } catch (_) {
      grid.innerHTML = '<div class="covet-clinic-empty">Estamos actualizando el directorio de clínicas. Puedes unirte a la lista abajo.</div>';
    }
  }
  loadPublicClinics();

  const formTutor = document.getElementById('form-tutor-waitlist');
  const tutorFeedback = document.getElementById('tutor-lead-feedback');
  formTutor?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-tutor-lead');
    const payload = {
      tipo: 'tutor_waitlist',
      nombre: document.getElementById('tutor-lead-name')?.value?.trim() || '',
      telefono: document.getElementById('tutor-lead-phone')?.value?.trim() || '',
      email: document.getElementById('tutor-lead-email')?.value?.trim() || '',
      comuna: document.getElementById('tutor-lead-city')?.value?.trim() || '',
      plan_interes: 'RED_TUTORES_CARNET',
    };
    if (btn) { btn.disabled = true; btn.textContent = 'Registrando...'; }
    try {
      await fetch(`${apiBase}/api/v1/covet/public/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (_) {}
    if (tutorFeedback) {
      tutorFeedback.classList.remove('hidden');
      tutorFeedback.innerHTML = '<strong>✓ ¡Te anotamos en la Red LazoVet!</strong> Te avisaremos por WhatsApp y correo apenas tengamos veterinarios disponibles en tu comuna.';
    }
    formTutor.reset();
    if (btn) { btn.disabled = false; btn.textContent = '🐾 Unirme a la lista de espera'; }
  });

  if (window.location.hash === '#vet') openPanel('vet');
  else if (window.location.hash === '#tutor') openPanel('tutor');
}
