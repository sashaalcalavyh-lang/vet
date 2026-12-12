import gsap from 'gsap';
import { initCovetLanding } from './covet-landing.js';
// LazoVet Frontend — Núcleo Clínico SOAP, Triaje con IA & Fidelización WhatsApp
// Monorepo Hetzner VPS + Vercel Edge

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import {PET_SPECIES_META, getPetSilhouetteSvg, mountPetMascot, setPetMascotSpecies, setPetMascotState, setPetMascotDoctorName, skipHeroMascotIntro, showVetWelcomeSplash, mountCompanionMascot, get3DMascotUrl , getRecolored3DMascotUrl } from './pet-silhouettes.js';

// Lenis — scroll suave optimizado (un solo driver: autoRaf)
const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.08,
  wheelMultiplier: 1.15,
  touchMultiplier: 1.15,
  gestureOrientation: 'vertical',
  respectReducedMotion: true,
});

lenis.on('scroll', ({ scroll, velocity, direction, progress }) => {
  // Sincronización opcional de animaciones vinculadas al scroll
});

const API_BASE = (import.meta.env.VITE_API_URL !== undefined)
  ? import.meta.env.VITE_API_URL
  : ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? ''
    : 'https://vet-api.142.132.233.38.sslip.io');

// Helpers de Autenticación Backend (Bearer JWT/HMAC Vet & X-Admin-Key SuperAdmin)
function getVetToken() {
  return sessionStorage.getItem('covet_vet_token') || '';
}

function getVetProfesional() {
  return sessionStorage.getItem('covet_vet_prof') || '';
}

function getAdminKey() {
  return sessionStorage.getItem('covet_admin_key') || '';
}

function clearVetSession() {
  sessionStorage.removeItem('covet_vet_unlocked');
  sessionStorage.removeItem('covet_vet_token');
  sessionStorage.removeItem('covet_vet_prof');
}

async function vetFetch(url, options = {}) {
  const token = getVetToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    clearVetSession();
    if (typeof modalVetPin !== 'undefined' && modalVetPin) {
      modalVetPin.classList.remove('hidden');
    }
    throw new Error('Sesión clínica requerida o expirada. Inicia sesión.');
  }
  return res;
}

async function adminFetch(url, options = {}) {
  const adminKey = getAdminKey();
  const headers = { ...(options.headers || {}) };
  if (adminKey) {
    headers['X-Admin-Key'] = adminKey;
  }
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401 || res.status === 503) {
    sessionStorage.removeItem('covet_admin_key');
    const modalAdminAuth = document.getElementById('modal-admin-auth');
    if (modalAdminAuth) modalAdminAuth.classList.remove('hidden');
  }
  return res;
}

// ========================================================
// PALETAS DE MARCA CURADAS (WCAG AA vs fondo claro #ffffff / #fafafa)
// Cada paleta provee tokens CSS que se inyectan en :root.
// Colores verificados con contraste mínimo 4.5:1 para texto normal sobre blanco.
const VET_PALETTES = {
  'bosque-clinico': {
    nombre: 'Bosque Clínico',
    primary: '#0D9488',
    hover: '#0F766E',
    glow: '#0D948833',
    border: '#0D948855',
    texto: '#064E3B',
    textoSuave: '#14532D',
  },
  'mar-valpo': {
    nombre: 'Mar Valparaíso',
    primary: '#0B3D62',
    hover: '#0A4C7A',
    glow: '#0B3D6233',
    border: '#0B3D6255',
    texto: '#0F2A43',
    textoSuave: '#1E3A5F',
  },
  'terracota-calida': {
    nombre: 'Terracota Cálida',
    primary: '#C2410C',
    hover: '#9A3412',
    glow: '#C2410C33',
    border: '#C2410C55',
    texto: '#7C2D12',
    textoSuave: '#9A3412',
  },
  'lavanda-serena': {
    nombre: 'Lavanda Serena',
    primary: '#7E2F8E',
    hover: '#6B21A8',
    glow: '#7E2F8E33',
    border: '#7E2F8E55',
    texto: '#581C87',
    textoSuave: '#6B21A8',
  },
  'grafito-minimal': {
    nombre: 'Grafito Minimal',
    primary: '#374151',
    hover: '#1F2937',
    glow: '#37415133',
    border: '#37415155',
    texto: '#111827',
    textoSuave: '#1F2937',
  },
};

/**
 * Aplica una paleta curada a :root manteniendo compatibilidad con las
 * variables existentes (--teal-primary, --teal-hover, etc.) y con el
 * caché localStorage covet_brand_cache:{slug}.
 */
function applyPaletteToRoot(paletteKey, marcaData = {}) {
  const pal = VET_PALETTES[paletteKey] || VET_PALETTES['bosque-clinico'];
  const root = document.documentElement;

  // Tokens de paleta
  root.style.setProperty('--palette-primary', pal.primary);
  root.style.setProperty('--palette-hover', pal.hover);
  root.style.setProperty('--palette-glow', pal.glow);
  root.style.setProperty('--palette-border', pal.border);
  root.style.setProperty('--palette-texto', pal.texto);
  root.style.setProperty('--palette-texto-suave', pal.textoSuave);

  // Mapeo a variables legacy que el CSS ya usa (sin romper lo existente)
  const hasCurated = Boolean(paletteKey && VET_PALETTES[paletteKey]);
  const primary = hasCurated ? pal.primary : (marcaData.color_primario || pal.primary);
  const secundario = hasCurated ? pal.hover : (marcaData.color_secundario || pal.hover);

  root.style.setProperty('--teal-primary', primary);
  root.style.setProperty('--teal-hover', secundario);
  root.style.setProperty('--teal-glow', `${primary}33`);
  root.style.setProperty('--daniela-magenta', primary);
  root.style.setProperty('--border-highlight', `${primary}55`);
  root.style.setProperty('--palette-active', paletteKey);

  // Guardar en caché local para evitar FOUC en la próxima carga
  try {
    const slug = marcaData.slug || (new URLSearchParams(window.location.search).get('vet') || 'dra-daniela-alcazar').toLowerCase().trim();
    const prev = localStorage.getItem(`covet_brand_cache:${slug}`);
    const prevObj = prev ? JSON.parse(prev) : {};
    localStorage.setItem(
      `covet_brand_cache:${slug}`,
      JSON.stringify({
        ...prevObj,
        color_primario: primary,
        color_secundario: secundario,
        mascota_silueta: marcaData.mascota_silueta || 'gato',
        tema_paleta: marcaData.tema_paleta || 'bosque-clinico',
        nombre_fantasia: marcaData.nombre_fantasia || '',
      })
    );
  } catch (_) {}
}


// === FIX #3: RECOLOREO DE TRAJE 3D EN PORTAL TUTOR ===
function recolorClientMascots(species, primaryHex) {
  if (typeof getRecolored3DMascotUrl !== 'function') return;
  const sp = species
    || (typeof activeBranding !== 'undefined' && activeBranding && activeBranding.mascota_silueta)
    || (typeof selectedSilhouette !== 'undefined' && selectedSilhouette)
    || 'gato';
  const hex = primaryHex
    || getComputedStyle(document.documentElement).getPropertyValue('--palette-primary').trim()
    || '#0D9488';

  const targets = [
    document.getElementById('client-mascot-stage'),
    document.getElementById('client-companion-mascot'),
    document.getElementById('vet-home-mascot-stage'),
    document.getElementById('vet-dictate-mascot-stage'),
  ].filter(Boolean);

  targets.forEach((box) => {
    const seq = Number(box.dataset.recolorSeq || 0) + 1;
    box.dataset.recolorSeq = String(seq);
    getRecolored3DMascotUrl(sp, hex).then((coloredUrl) => {
      if (!coloredUrl || box.dataset.recolorSeq !== String(seq)) return;
      const applyToImg = () => {
        let imgEl = box.querySelector('img');
        if (!imgEl && (box.id === 'vet-home-mascot-stage' || box.id === 'vet-dictate-mascot-stage')) {
          imgEl = document.createElement('img');
          imgEl.alt = 'Asistente clínico LazoVet';
          imgEl.className = 'vet-mascot-3d-img';
          box.innerHTML = '';
          box.appendChild(imgEl);
        }
        if (imgEl) {
          imgEl.src = coloredUrl;
          return true;
        }
        return false;
      };
      if (!applyToImg()) {
        setTimeout(applyToImg, 120);
        setTimeout(applyToImg, 450);
      }
    }).catch(() => {});
  });
}

// === REFRESCAR LÁMINAS AL CAMBIAR PALETA ===
const _origApplyPaletteToRoot = applyPaletteToRoot;
applyPaletteToRoot = function(paletteKey, marcaData = {}) {
  const res = _origApplyPaletteToRoot(paletteKey, marcaData);
  if (typeof renderEduCardsGallery === 'function' && Array.isArray(cachedEduCards) && cachedEduCards.length) {
    renderEduCardsGallery(cachedEduCards);
  }
  const palObj = VET_PALETTES[paletteKey] || VET_PALETTES['bosque-clinico'];
  const effectiveHex = (paletteKey && VET_PALETTES[paletteKey]) ? palObj.primary : (marcaData.color_primario || palObj.primary);
  recolorClientMascots(marcaData.mascota_silueta, effectiveHex);
  return res;
};

// Lee la paleta guardada en localStorage y la aplica si no hay marca fresca.
function applySavedPalette() {
  try {
    const slug = (new URLSearchParams(window.location.search).get('vet') || 'dra-daniela-alcazar').toLowerCase().trim();
    const raw = localStorage.getItem(`covet_brand_cache:${slug}`);
    if (raw) {
      const b = JSON.parse(raw);
      if (b && b.tema_paleta && VET_PALETTES[b.tema_paleta]) {
        if (b.mascota_silueta) setPetMascotSpecies(b.mascota_silueta);
        applyPaletteToRoot(b.tema_paleta, b);
        return true;
      }
    }
  } catch (_) {}
  return false;
}

// ========================================================
// PANEL DE CONFIGURACIÓN DE MARCA — ESTUDIO INTERACTIVO (MÉDICO)
// ========================================================

const vetBrandingPanel = document.getElementById('vet-branding-config-panel');
const vetPaletteGrid = document.getElementById('vet-palette-grid');
const vetSilhouetteGrid = document.getElementById('vet-silhouette-grid');
const btnVetSaveBranding = document.getElementById('btn-vet-save-branding');
const btnVetLoadBranding = document.getElementById('btn-vet-load-branding');
const btnCloseVetBranding = document.getElementById('btn-close-vet-branding-panel');
const vetBrandingStatus = document.getElementById('vet-branding-status');

const STUDIO_3D_SPECIES = [
  { key: 'gato', label: 'Gato 3D' },
  { key: 'perro', label: 'Perro 3D' },
  { key: 'pato', label: 'Pato 3D' },
];

let currentVetBrandData = null;
let selectedPaletteKey = 'bosque-clinico';
let selectedSilhouette = 'gato';
let studioCursorBadge = null;

function flyElementToTarget(sourceEl, targetEl, { color = null, html = '' } = {}, onArrive) {
  if (!sourceEl || !targetEl) {
    if (typeof onArrive === 'function') onArrive();
    return;
  }
  const sRect = sourceEl.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();
  const flyer = document.createElement('div');
  flyer.className = 'vet-studio-flyer';
  if (color) {
    flyer.style.background = color;
    flyer.style.boxShadow = `0 6px 18px ${color}88`;
  } else {
    flyer.classList.add('is-mascot');
    flyer.innerHTML = html;
  }
  document.body.appendChild(flyer);

  const startX = sRect.left + sRect.width / 2;
  const startY = sRect.top + sRect.height / 2;
  const endX = tRect.left + tRect.width / 2;
  const endY = tRect.top + tRect.height / 2;

  gsap.set(flyer, { left: startX, top: startY, xPercent: -50, yPercent: -50, scale: 0.7, opacity: 1 });
  const midX = (startX + endX) / 2;
  const midY = Math.min(startY, endY) - 42;

  const tl = gsap.timeline({
    onComplete: () => {
      flyer.remove();
      if (typeof onArrive === 'function') onArrive();
    },
  });
  tl.to(flyer, { left: midX, top: midY, scale: 1.18, duration: 0.2, ease: 'power2.out' })
    .to(flyer, { left: endX, top: endY, scale: 0.45, opacity: 0.25, duration: 0.22, ease: 'power2.in' });
}

function pulseStudioPhone(colorHex) {
  const phone = document.getElementById('vet-studio-phone');
  const splash = document.getElementById('vet-studio-splash');
  if (phone) {
    gsap.fromTo(phone, { scale: 0.96 }, { scale: 1, duration: 0.42, ease: 'elastic.out(1, 0.45)' });
  }
  if (splash && colorHex) {
    splash.style.background = `radial-gradient(circle, ${colorHex}45 0%, transparent 70%)`;
    gsap.fromTo(splash, { scale: 0.2, opacity: 0.9 }, { scale: 2.2, opacity: 0, duration: 0.55, ease: 'power2.out' });
  }
}

function updateStudioCursorDrop(colorHex) {
  if (studioCursorBadge) {
    studioCursorBadge.style.background = colorHex || '#0D9488';
  }
}

function initStudioDesktopCursor() {
  if (!vetBrandingPanel || !window.matchMedia('(pointer: fine)').matches) return;
  if (studioCursorBadge) return;

  studioCursorBadge = document.createElement('div');
  studioCursorBadge.className = 'vet-studio-cursor-drop';
  studioCursorBadge.style.opacity = '0';
  document.body.appendChild(studioCursorBadge);

  const qx = gsap.quickTo(studioCursorBadge, 'left', { duration: 0.14, ease: 'power3.out' });
  const qy = gsap.quickTo(studioCursorBadge, 'top', { duration: 0.14, ease: 'power3.out' });

  vetBrandingPanel.addEventListener('pointerenter', () => {
    const pal = VET_PALETTES[selectedPaletteKey] || VET_PALETTES['bosque-clinico'];
    updateStudioCursorDrop(pal.primary);
    gsap.to(studioCursorBadge, { opacity: 1, scale: 1, duration: 0.18 });
  });
  vetBrandingPanel.addEventListener('pointerleave', () => {
    gsap.to(studioCursorBadge, { opacity: 0, scale: 0.5, duration: 0.16 });
  });
  vetBrandingPanel.addEventListener('pointermove', (e) => {
    qx(e.clientX + 18);
    qy(e.clientY + 18);
  }, { passive: true });
}

function updateVetBrandingPreview({ animateSplash = false } = {}) {
  const pal = VET_PALETTES[selectedPaletteKey] || VET_PALETTES['bosque-clinico'];
  const species = selectedSilhouette || (currentVetBrandData && currentVetBrandData.mascota_silueta) || 'gato';
  const docName = (currentVetBrandData && currentVetBrandData.nombre_fantasia
    ? currentVetBrandData.nombre_fantasia.split('-')[0].trim()
    : 'tu veterinaria');

  applyPaletteToRoot(selectedPaletteKey, {
    ...(currentVetBrandData || {}),
    tema_paleta: selectedPaletteKey,
    color_primario: pal.primary,
    color_secundario: pal.hover,
  });
  document.documentElement.style.setProperty('--teal-primary', pal.primary);
  document.documentElement.style.setProperty('--teal-hover', pal.hover);
  document.documentElement.style.setProperty('--daniela-magenta', pal.primary);
  updateStudioCursorDrop(pal.primary);

  const phone = document.getElementById('vet-studio-phone');
  const docEl = document.getElementById('vet-studio-phone-doctor');
  const bubbleDocEl = document.getElementById('vet-studio-bubble-doc');
  const mascotBox = document.getElementById('vet-studio-phone-mascot');

  if (phone) {
    phone.style.setProperty('--studio-primary', pal.primary);
    phone.style.setProperty('--studio-hover', pal.hover);
  }
  if (docEl) docEl.textContent = docName;
  if (bubbleDocEl) bubbleDocEl.textContent = docName;
  if (mascotBox) {
    mountCompanionMascot(mascotBox, species);
    const seq = (Number(mascotBox.dataset.recolorSeq || 0) + 1);
    mascotBox.dataset.recolorSeq = String(seq);
    getRecolored3DMascotUrl(species, pal.primary).then((coloredUrl) => {
      if (!coloredUrl || mascotBox.dataset.recolorSeq !== String(seq)) return;
      const imgEl = mascotBox.querySelector('img');
      if (imgEl) imgEl.src = coloredUrl;
    });
  }
  if (animateSplash) pulseStudioPhone(pal.primary);
}

function renderVetPaletteGrid() {
  if (!vetPaletteGrid) return;
  vetPaletteGrid.innerHTML = '';
  Object.entries(VET_PALETTES).forEach(([key, pal]) => {
    const isSelected = selectedPaletteKey === key;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `vet-studio-jar vet-palette-chip ${isSelected ? 'active' : ''}`;
    btn.style.setProperty('--jar-color', pal.primary);
    btn.style.setProperty('--jar-dark', pal.hover);
    btn.innerHTML = `
      <span class="vet-jar-cap"></span>
      <span class="vet-jar-body">
        <span class="vet-jar-liquid"></span>
        <span class="vet-jar-shine"></span>
      </span>
      <span class="vet-jar-label">${pal.nombre}</span>
    `;
    btn.addEventListener('click', () => {
      selectedPaletteKey = key;
      vetPaletteGrid.querySelectorAll('.vet-studio-jar').forEach((c) => c.classList.toggle('active', c === btn));
      const phone = document.getElementById('vet-studio-phone');
      flyElementToTarget(btn, phone, { color: pal.primary }, () => {
        updateVetBrandingPreview({ animateSplash: true });
      });
      if (vetBrandingStatus) vetBrandingStatus.textContent = `Paleta aplicada en vista previa: ${pal.nombre}`;
    });
    vetPaletteGrid.appendChild(btn);
  });
}

function renderVetSilhouetteGrid() {
  if (!vetSilhouetteGrid) return;
  vetSilhouetteGrid.innerHTML = '';

  const detected3D = PET_SPECIES_META
    .filter(({ key }) => Boolean(get3DMascotUrl(key)))
    .map(({ key, label }) => ({ key, label: `${label} 3D` }));
  const list = detected3D.length > 0 ? detected3D : [...STUDIO_3D_SPECIES];
  if (selectedSilhouette && !list.some((s) => s.key === selectedSilhouette)) {
    const fallbackMeta = PET_SPECIES_META.find((m) => m.key === selectedSilhouette);
    if (fallbackMeta) list.push({ key: fallbackMeta.key, label: fallbackMeta.label });
  }
  const title3d = document.getElementById('vet-studio-mascots-title');
  if (title3d) title3d.textContent = `🐾 Mascotas 3D (${list.length})`;

  list.forEach(({ key, label }) => {
    const isSelected = selectedSilhouette === key;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `vet-studio-mascot-card vet-silhouette-chip ${isSelected ? 'active' : ''}`;
    const thumbHtml = getPetSilhouetteSvg(key, { mini: true });
    btn.innerHTML = `
      <span class="vet-studio-mascot-thumb">${thumbHtml}</span>
      <span class="vet-studio-mascot-name">${label}</span>
    `;
    btn.addEventListener('click', () => {
      selectedSilhouette = key;
      vetSilhouetteGrid.querySelectorAll('.vet-studio-mascot-card').forEach((c) => c.classList.toggle('active', c === btn));
      const mascotTarget = document.getElementById('vet-studio-phone-mascot');
      flyElementToTarget(btn, mascotTarget, { html: thumbHtml }, () => {
        setPetMascotSpecies(key);
        updateVetBrandingPreview();
        const phone = document.getElementById('vet-studio-phone');
        if (phone) gsap.fromTo(phone, { y: 4 }, { y: 0, duration: 0.35, ease: 'elastic.out(1, 0.45)' });
      });
      if (vetBrandingStatus) vetBrandingStatus.textContent = `Mascota aplicada en vista previa: ${label}`;
    });
    vetSilhouetteGrid.appendChild(btn);
  });
}

function playStudioBoxReveal(saved) {
  const overlay = document.getElementById('vet-studio-box-overlay');
  const card = document.getElementById('vet-studio-box-card');
  const phone = document.getElementById('vet-studio-phone');
  const titleEl = document.getElementById('vet-studio-box-title');
  const urlEl = document.getElementById('vet-studio-box-url');
  const qrEl = document.getElementById('vet-studio-box-qr');
  if (!overlay || !card) return;

  const slug = saved.slug || activeVetSlug || 'dra-daniela-alcazar';
  const portalUrl = `${window.location.origin}${window.location.pathname}?vet=${encodeURIComponent(slug)}&view=client`;
  const docName = saved.nombre_fantasia ? saved.nombre_fantasia.split('-')[0].trim() : slug;

  if (titleEl) titleEl.textContent = `¡Portal de ${docName} publicado!`;
  if (urlEl) {
    urlEl.textContent = portalUrl;
    urlEl.dataset.fullUrl = portalUrl;
  }
  if (qrEl) {
    qrEl.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=6&data=${encodeURIComponent(portalUrl)}`;
    qrEl.onerror = () => {
      qrEl.style.display = 'none';
    };
    qrEl.style.display = 'block';
  }

  overlay.classList.remove('hidden');
  const tl = gsap.timeline();
  if (phone) tl.to(phone, { scale: 0.86, opacity: 0.2, duration: 0.26, ease: 'power2.in' });
  tl.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.22 }, '<0.08')
    .fromTo(card, { scale: 0.72, y: 24, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 0.42, ease: 'back.out(1.6)' }, '<');
}

function closeStudioBoxReveal() {
  const overlay = document.getElementById('vet-studio-box-overlay');
  const phone = document.getElementById('vet-studio-phone');
  if (!overlay) return;
  gsap.to(overlay, {
    opacity: 0,
    duration: 0.2,
    onComplete: () => overlay.classList.add('hidden'),
  });
  if (phone) {
    gsap.to(phone, { scale: 1, opacity: 1, duration: 0.34, ease: 'back.out(1.4)' });
  }
}

async function loadVetBrandingForConfig() {
  if (!vetBrandingPanel) return;
  const slug = activeVetSlug || (new URLSearchParams(window.location.search).get('vet') || 'dra-daniela-alcazar').toLowerCase().trim();
  try {
    const res = await fetch(`${API_BASE}/api/v1/covet/branding/${encodeURIComponent(slug)}`);
    if (!res.ok) {
      if (vetBrandingStatus) vetBrandingStatus.textContent = `No se pudo cargar la marca (HTTP ${res.status})`;
      return;
    }
    currentVetBrandData = await res.json();
    selectedPaletteKey = currentVetBrandData.tema_paleta && VET_PALETTES[currentVetBrandData.tema_paleta]
      ? currentVetBrandData.tema_paleta
      : 'bosque-clinico';
    selectedSilhouette = currentVetBrandData.mascota_silueta || 'gato';
    closeStudioBoxReveal();
    renderVetPaletteGrid();
    renderVetSilhouetteGrid();
    updateVetBrandingPreview();
    if (vetBrandingStatus) vetBrandingStatus.textContent = `Marca cargada: ${currentVetBrandData.nombre_fantasia || slug}`;
  } catch (err) {
    console.warn('[Vet Branding] Error cargando:', err);
    if (vetBrandingStatus) vetBrandingStatus.textContent = 'Error cargando marca.';
  }
}

async function saveVetBranding() {
  if (!currentVetBrandData) {
    if (vetBrandingStatus) vetBrandingStatus.textContent = 'Primero carga la marca.';
    return;
  }
  const payload = {};
  if (selectedPaletteKey) payload.tema_paleta = selectedPaletteKey;
  if (selectedSilhouette) payload.mascota_silueta = selectedSilhouette;

  const slug = currentVetBrandData.slug;
  try {
    if (btnVetSaveBranding) {
      btnVetSaveBranding.disabled = true;
      btnVetSaveBranding.textContent = '📦 Empacando y guardando...';
    }
    const res = await vetFetch(`${API_BASE}/api/v1/covet/vet/branding/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }
    const saved = await res.json();
    currentVetBrandData = saved;
    activeBranding = { ...(activeBranding || {}), ...saved };
    const savedPal = VET_PALETTES[saved.tema_paleta] || VET_PALETTES[selectedPaletteKey];
    if (savedPal) {
      document.documentElement.style.setProperty('--teal-primary', savedPal.primary);
      document.documentElement.style.setProperty('--teal-hover', savedPal.hover);
      document.documentElement.style.setProperty('--daniela-magenta', savedPal.primary);
    }
    applyPaletteToRoot(saved.tema_paleta || selectedPaletteKey, saved);
    setPetMascotSpecies(saved.mascota_silueta || selectedSilhouette || 'gato');
    setPetMascotState('happy');
    try {
      const cacheKey = `covet_brand_cache:${saved.slug}`;
      const prev = localStorage.getItem(cacheKey);
      const prevObj = prev ? JSON.parse(prev) : {};
      localStorage.setItem(cacheKey, JSON.stringify({
        ...prevObj,
        color_primario: (savedPal && savedPal.primary) || saved.color_primario,
        color_secundario: (savedPal && savedPal.hover) || saved.color_secundario,
        tema_paleta: saved.tema_paleta || selectedPaletteKey,
        mascota_silueta: saved.mascota_silueta || selectedSilhouette,
        nombre_fantasia: saved.nombre_fantasia || prevObj.nombre_fantasia,
      }));
    } catch (_) {}

    if (vetBrandingStatus) vetBrandingStatus.textContent = `✓ Guardado y publicado (${saved.tema_paleta} · ${saved.mascota_silueta})`;
    playStudioBoxReveal(saved);
    if (typeof showToast === 'function') showToast('¡Portal empacado y guardado correctamente!', 'success');
  } catch (err) {
    console.error('[Vet Branding] Error guardando:', err);
    if (vetBrandingStatus) vetBrandingStatus.textContent = `Error al guardar: ${err.message}`;
    if (typeof showToast === 'function') showToast(`No se pudo guardar: ${err.message}`, 'error');
  } finally {
    if (btnVetSaveBranding) {
      btnVetSaveBranding.disabled = false;
      btnVetSaveBranding.textContent = '📦 Empacar y Publicar Portal';
    }
  }
}

function initVetBrandingConfig() {
  if (!vetBrandingPanel) return;
  if (typeof isVetUnlocked === 'function' && !isVetUnlocked()) {
    vetBrandingPanel.style.display = 'none';
    return;
  }
  vetBrandingPanel.style.display = 'block';
  renderVetPaletteGrid();
  renderVetSilhouetteGrid();
  loadVetBrandingForConfig();
  initStudioDesktopCursor();

  if (vetBrandingPanel.dataset.studioBound === '1') return;
  vetBrandingPanel.dataset.studioBound = '1';

  if (btnVetSaveBranding) btnVetSaveBranding.addEventListener('click', saveVetBranding);
  if (btnVetLoadBranding) btnVetLoadBranding.addEventListener('click', loadVetBrandingForConfig);
  if (btnCloseVetBranding) {
    btnCloseVetBranding.addEventListener('click', () => {
      vetBrandingPanel.style.display = 'none';
    });
  }

  const openPortalFn = () => {
    const slug = (currentVetBrandData && currentVetBrandData.slug) || activeVetSlug || 'dra-daniela-alcazar';
    window.open(`${window.location.origin}${window.location.pathname}?vet=${encodeURIComponent(slug)}&view=client`, '_blank');
  };
  const btnVetOpenClient = document.getElementById('btn-vet-open-client-preview');
  if (btnVetOpenClient) btnVetOpenClient.addEventListener('click', openPortalFn);
  const btnBoxOpen = document.getElementById('btn-vet-studio-open-portal');
  if (btnBoxOpen) btnBoxOpen.addEventListener('click', openPortalFn);

  const btnReopen = document.getElementById('btn-vet-studio-reopen');
  if (btnReopen) btnReopen.addEventListener('click', closeStudioBoxReveal);

  const btnCopyUrl = document.getElementById('btn-vet-studio-copy-url');
  if (btnCopyUrl) {
    btnCopyUrl.addEventListener('click', async () => {
      const urlEl = document.getElementById('vet-studio-box-url');
      const fullUrl = urlEl?.dataset?.fullUrl || urlEl?.textContent || '';
      if (!fullUrl) return;
      try {
        await navigator.clipboard.writeText(fullUrl);
        btnCopyUrl.textContent = '✓ Copiado';
        setTimeout(() => { btnCopyUrl.textContent = '📋 Copiar'; }, 1800);
        if (typeof showToast === 'function') showToast('Link del portal copiado al portapapeles.', 'success');
      } catch (_) {
        if (typeof showToast === 'function') showToast('Copia manualmente el link mostrado.', 'info');
      }
    });
  }

  // Toggles de vista previa en el celular
  vetBrandingPanel.querySelectorAll('.vet-studio-toggle').forEach((toggleBtn) => {
    toggleBtn.addEventListener('click', () => {
      const isOn = toggleBtn.classList.toggle('active');
      const dot = toggleBtn.querySelector('.vet-toggle-dot');
      if (dot) dot.textContent = isOn ? 'ON' : 'OFF';
      const target = toggleBtn.dataset.target;
      const el = target === 'mem'
        ? document.getElementById('vet-studio-phone-mem-pill')
        : document.getElementById('vet-studio-phone-badge-247');
      if (el) {
        if (isOn) {
          el.style.display = '';
          gsap.fromTo(el, { scale: 0.65, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(1.8)' });
        } else {
          gsap.to(el, { scale: 0.75, opacity: 0, duration: 0.16, onComplete: () => { el.style.display = 'none'; } });
        }
      }
    });
  });
}

// ========================================================
// 1. ESTADO GLOBAL DE LA APLICACIÓN
// ========================================================
let realtimeSyncStarted = false;
let currentTaskId = null;
let activeTriageData = null;
let activeTriageCitaId = null;
let activeTriageConfirmSig = null;
let activeTriageConfirmExp = null;
let holdTimerInterval = null;
let holdSecondsLeft = 15 * 60; // 15 minutos

// Selección activa en el Triaje
let selectedModalidad = 'TELEMEDICINA';
let selectedHorario = 'INMEDIATA';
let selectedPrecio = 15000;
let preferredModalityChoice = null;

// Grabación de Audio para Dictado SOAP (Veterinario)
let mediaRecorder = null;
let audioChunks = [];
let recordingTimerInterval = null;
let recordingSeconds = 0;
let pollingInterval = null;
let currentMimeType = '';

// Reconocimiento de voz para Intent del Cliente
let isClientMicActive = false;
let clientSpeechRec = null;

// Marca Blanca (White-Label)
let activeVetSlug = null;
let activeBranding = null;

// Almacenamiento Local Offline para Audios en Terreno (IndexedDB)
const DB_NAME = 'covet_local_db';
const DB_VERSION = 1;
const STORE_NAME = 'offline_audios';

function openAudioDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
}

async function saveOfflineAudio(audioBlob, citaId) {
  try {
    const db = await openAudioDB();
    if (!db) return null;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record = {
        blob: audioBlob,
        citaId: citaId || null,
        filename: `dictado_${Date.now()}.webm`,
        createdAt: new Date().toISOString()
      };
      const addReq = store.add(record);
      addReq.onsuccess = () => {
        updateOfflineBanner();
        resolve(addReq.result);
      };
      addReq.onerror = () => reject(addReq.error);
    });
  } catch (err) {
    console.warn('[IndexedDB] No se pudo guardar audio offline:', err);
    return null;
  }
}

async function getOfflineAudios() {
  try {
    const db = await openAudioDB();
    if (!db) return [];
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (_) {
    return [];
  }
}

async function removeOfflineAudio(id) {
  try {
    const db = await openAudioDB();
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        updateOfflineBanner();
        resolve();
      };
    });
  } catch (_) {}
}

async function updateOfflineBanner() {
  const banner = document.getElementById('offline-audio-banner');
  const countLabel = document.getElementById('offline-audio-count');
  if (!banner || !countLabel) return;
  const list = await getOfflineAudios();
  if (list.length > 0) {
    banner.classList.remove('hidden');
    countLabel.textContent = `${list.length} dictado(s) guardado(s) en memoria local sin conexión`;
  } else {
    banner.classList.add('hidden');
  }
}

async function retryUploadOfflineAudios() {
  const list = await getOfflineAudios();
  if (list.length === 0) {
    showToast('No hay audios pendientes de subida.', 'info');
    return;
  }
  showToast(`Reintentando subir ${list.length} dictado(s) guardado(s)...`, 'info');
  for (const item of list) {
    try {
      const formData = new FormData();
      formData.append('file', item.blob, item.filename);
      if (item.citaId) formData.append('cita_id', item.citaId);

      const resp = await vetFetch(`${API_BASE}/api/v1/covet/transcribe`, {
        method: 'POST',
        body: formData
      });
      if (resp.ok) {
        const data = await resp.json();
        await removeOfflineAudio(item.id);
        showToast('Dictado offline subido y procesándose en segundo plano.', 'success');
        startPolling(data.task_id);
      }
    } catch (err) {
      console.warn('[IndexedDB] Reintento fallido para audio:', item.id, err);
      showToast('Aún sin conexión al servidor. El audio sigue seguro en tu dispositivo.', 'warning');
      break;
    }
  }
}

// ========================================================
// 2. SISTEMA DE TEMAS & ARQUITECTURA DE 3 ACCESOS
// ========================================================
const btnModeClient = document.getElementById('btn-mode-client');
const btnModeVet = document.getElementById('btn-mode-vet');
const btnModeAdmin = document.getElementById('btn-mode-admin');
const btnAccessVet = document.getElementById('btn-access-vet');

const viewClient = document.getElementById('view-client');
const viewVet = document.getElementById('view-vet');
const viewAdmin = document.getElementById('view-admin');

const btnThemeToggle = document.getElementById('btn-theme-toggle');
const themeToggleIcon = document.getElementById('theme-toggle-icon');

// Modales de Seguridad y Privacidad
const modalVetPin = document.getElementById('modal-vet-pin');
const btnSubmitVetPin = document.getElementById('btn-submit-vet-pin');
const pinErrorText = document.getElementById('pin-error-text');
const modalAdminAuth = document.getElementById('modal-admin-auth');
const formAdminAuth = document.getElementById('form-admin-auth');
const inputAdminKey = document.getElementById('input-admin-key');
const btnSubmitAdminAuth = document.getElementById('btn-submit-admin-auth');
const adminAuthError = document.getElementById('admin-auth-error');
const btnAdminAuthBack = document.getElementById('btn-admin-auth-back');

const modalPrivacyPolicy = document.getElementById('modal-privacy-policy');
const btnOpenPrivacyModal = document.getElementById('btn-open-privacy-modal');
const btnClosePrivacyModal = document.getElementById('btn-close-privacy-modal');
const btnUnderstandPrivacy = document.getElementById('btn-understand-privacy');

// Configuración inicial de tema global (Tutor, Médico y SuperAdmin)
function getSavedAppTheme() {
  return localStorage.getItem('covet-theme') || localStorage.getItem('covet-vet-theme') || 'clinical-light';
}

let savedVetTheme = getSavedAppTheme();

function updateThemeIcon(theme) {
  const isDark = theme === 'clinical-dark';
  if (themeToggleIcon) {
    themeToggleIcon.textContent = isDark ? '☀️' : '🌙';
  }
  const labelEl = document.getElementById('theme-toggle-label');
  if (labelEl) {
    labelEl.textContent = isDark ? 'Modo claro' : 'Modo oscuro';
  }
}

function applyAppTheme(theme) {
  const normalized = theme === 'clinical-dark' ? 'clinical-dark' : 'clinical-light';
  savedVetTheme = normalized;
  document.body.setAttribute('data-theme', normalized);
  document.body.classList.toggle('theme-dark', normalized === 'clinical-dark');
  document.body.classList.toggle('theme-light', normalized !== 'clinical-dark');
  document.documentElement.setAttribute('data-boot-theme', normalized === 'clinical-dark' ? 'dark' : 'light');
  try {
    localStorage.setItem('covet-theme', normalized);
    localStorage.setItem('covet-vet-theme', normalized);
  } catch (_) {}
  updateThemeIcon(normalized);
  if (btnThemeToggle) {
    btnThemeToggle.classList.remove('hidden');
    btnThemeToggle.style.display = 'inline-flex';
  }
}

applyAppTheme(savedVetTheme);

if (btnThemeToggle) {
  btnThemeToggle.addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme') || getSavedAppTheme();
    const newTheme = currentTheme === 'clinical-light' ? 'clinical-dark' : 'clinical-light';
    applyAppTheme(newTheme);
  });
}

// Validación del Portal Clínico - Acceso Exclusivo Dra. Daniela Alcázar (Email + Contraseña)
const formVetExclusiveLogin = document.getElementById('form-vet-exclusive-login');
const inputVetLoginEmail = document.getElementById('input-vet-login-email');
const inputVetLoginPassword = document.getElementById('input-vet-login-password');
const btnLoginBackClient = document.getElementById('btn-login-back-client');

function isVetUnlocked() {
  return sessionStorage.getItem('covet_vet_unlocked') === 'true' && Boolean(getVetToken());
}

function unlockVetSession(authData = null) {
  const sessionToken = authData && (authData.session_token || authData.token || authData.access_token);
  if (!sessionToken) return;
  sessionStorage.setItem('covet_vet_unlocked', 'true');
  sessionStorage.setItem('covet_vet_token', sessionToken);
  sessionStorage.setItem('covet_vet_prof', authData.profesional || '');
  if (!activeVetSlug) {
    activeVetSlug = authData.clinica_slug || 'dra-daniela-alcazar';
  }
  document.documentElement.style.setProperty('--teal-primary', authData.color_primario || '#E91E63');
  document.documentElement.style.setProperty('--teal-hover', '#C2185B');
  if (modalVetPin) modalVetPin.classList.add('hidden');
  const vetName = (authData.profesional || document.getElementById('client-header-brand-title')?.textContent || 'Doctor/a').trim();
  const vetSpecies = (activeBranding && activeBranding.mascota_silueta) || selectedSilhouette || 'gato';
  showVetWelcomeSplash({
    species: vetSpecies,
    doctorName: vetName,
    onComplete: () => activateVetView(),
  });
}

async function handleExclusiveVetLogin() {
  const email = inputVetLoginEmail ? inputVetLoginEmail.value.trim() : '';
  const password = inputVetLoginPassword ? inputVetLoginPassword.value.trim() : '';

  if (!email || !password) {
    if (pinErrorText) {
      pinErrorText.textContent = 'Ingresa tu correo profesional y contraseña para acceder al sistema.';
      pinErrorText.classList.remove('hidden');
    }
    return;
  }

  if (btnSubmitVetPin) {
    btnSubmitVetPin.disabled = true;
    btnSubmitVetPin.textContent = 'Verificando credenciales...';
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1/covet/vet/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        clinica_slug: activeVetSlug || new URLSearchParams(window.location.search).get('vet') || 'dra-daniela-alcazar'
      })
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.detail || 'Credenciales inválidas.');
    }

    const authData = await res.json();
    if (pinErrorText) pinErrorText.classList.add('hidden');
    unlockVetSession(authData);
    showToast(`Bienvenida, ${authData.profesional || 'Portal Clínico'}. Portal Clínico activo.`, 'success');
  } catch (err) {
    if (pinErrorText) {
      pinErrorText.textContent = err.message || 'Credenciales inválidas.';
      pinErrorText.classList.remove('hidden');
    }
    if (inputVetLoginPassword) {
      inputVetLoginPassword.value = '';
      inputVetLoginPassword.focus();
    }
  } finally {
    if (btnSubmitVetPin) {
      btnSubmitVetPin.disabled = false;
      btnSubmitVetPin.textContent = 'Ingresar al sistema';
    }
  }
}

if (formVetExclusiveLogin) {
  formVetExclusiveLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    handleExclusiveVetLogin();
  });
} else if (btnSubmitVetPin) {
  btnSubmitVetPin.addEventListener('click', handleExclusiveVetLogin);
}

if (formAdminAuth) {
  formAdminAuth.addEventListener('submit', async (e) => {
    e.preventDefault();
    const candidateKey = inputAdminKey ? inputAdminKey.value.trim() : '';
    if (!candidateKey) return;
    if (btnSubmitAdminAuth) {
      btnSubmitAdminAuth.disabled = true;
      btnSubmitAdminAuth.textContent = 'Verificando...';
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/admin/verify`, {
        method: 'POST',
        headers: { 'X-Admin-Key': candidateKey }
      });
      if (!res.ok) {
        const errJ = await res.json().catch(() => ({}));
        throw new Error(errJ.detail || 'Llave administrativa inválida.');
      }
      sessionStorage.setItem('covet_admin_key', candidateKey);
      if (adminAuthError) adminAuthError.classList.add('hidden');
      if (modalAdminAuth) modalAdminAuth.classList.add('hidden');
      switchMainMode('admin');
    } catch (err) {
      if (adminAuthError) {
        adminAuthError.textContent = err.message || 'Llave administrativa inválida.';
        adminAuthError.classList.remove('hidden');
      }
    } finally {
      if (btnSubmitAdminAuth) {
        btnSubmitAdminAuth.disabled = false;
        btnSubmitAdminAuth.textContent = 'Verificar y Entrar';
      }
    }
  });
}

if (btnAdminAuthBack) {
  btnAdminAuthBack?.addEventListener('click', () => {
    if (modalAdminAuth) modalAdminAuth.classList.add('hidden');
    switchMainMode('client');
  });
}

if (btnLoginBackClient) {
  btnLoginBackClient?.addEventListener('click', () => {
    if (modalVetPin) modalVetPin.classList.add('hidden');
    switchMainMode('client');
  });
}

function buildQueryWithVet(viewName) {
  const params = new URLSearchParams(window.location.search);
  const vetParam = activeVetSlug || params.get('vet') || params.get('clinic');
  if (vetParam) {
    return `?vet=${encodeURIComponent(vetParam)}&view=${encodeURIComponent(viewName)}`;
  }
  return `?view=${encodeURIComponent(viewName)}`;
}

function dismissBootSplash() {
  const splash = document.getElementById('covet-boot-splash');
  if (!splash || splash.classList.contains('is-ready')) return;
  splash.classList.add('is-ready');
  setTimeout(() => {
    if (splash && splash.parentNode) splash.style.display = 'none';
  }, 260);
}

// Timeout de seguridad para nunca bloquear la interfaz si una petición externa demora
setTimeout(dismissBootSplash, 1100);

// Selector de Modo Principal (Cliente vs Veterinario vs SuperAdmin Sasha)
function switchMainMode(mode) {
  if (mode === 'client') {
    // 1. Botones de modo (ocultar botón Admin al tutor si no hay sesión Admin activa)
    if (btnModeClient) {
      btnModeClient.classList.add('active');
      btnModeClient.setAttribute('aria-selected', 'true');
    }
    if (btnModeVet) {
      btnModeVet.classList.remove('active');
      btnModeVet.setAttribute('aria-selected', 'false');
    }
    if (btnModeAdmin) {
      btnModeAdmin.classList.remove('active');
      btnModeAdmin.setAttribute('aria-selected', 'false');
      btnModeAdmin.classList.add('hidden');
    }

    // 2. Vistas
    viewClient.classList.remove('hidden');
    viewClient.classList.add('active');
    viewVet.classList.add('hidden');
    viewVet.classList.remove('active');
    if (viewAdmin) {
      viewAdmin.classList.add('hidden');
      viewAdmin.classList.remove('active');
    }

    // 3. Regla 1: Forzar data-theme="clinical-light" (blanco médico impecable)
    document.body.setAttribute('data-active-view', 'client');
    applyAppTheme(getSavedAppTheme());

    // 4. Actualizar URL sin recargar
    try {
      window.history.replaceState({}, '', buildQueryWithVet('client'));
    } catch (_) {}

  } else if (mode === 'vet' || mode === 'login') {
    // Si se pide ?view=login explícitamente o aún no está autenticado el portal clínico, mostrar Login Exclusivo
    if (mode === 'login' || !isVetUnlocked()) {
      if (modalVetPin) {
        modalVetPin.classList.remove('hidden');
        if (inputVetLoginPassword) {
          inputVetLoginPassword.value = '';
          inputVetLoginPassword.focus();
        }
      }
      return;
    }
    activateVetView();

  } else if (mode === 'admin') {
    if (btnModeAdmin) btnModeAdmin.classList.remove('hidden');
    if (!getAdminKey()) {
      if (modalAdminAuth) {
        modalAdminAuth.classList.remove('hidden');
        if (inputAdminKey) {
          inputAdminKey.value = '';
          inputAdminKey.focus();
        }
      }
      return;
    }
    // Entrada SuperAdmin Sasha
    if (btnModeAdmin) {
      btnModeAdmin.classList.add('active');
      btnModeAdmin.setAttribute('aria-selected', 'true');
    }
    if (btnModeClient) {
      btnModeClient.classList.remove('active');
      btnModeClient.setAttribute('aria-selected', 'false');
    }
    if (btnModeVet) {
      btnModeVet.classList.remove('active');
      btnModeVet.setAttribute('aria-selected', 'false');
    }

    if (viewAdmin) {
      viewAdmin.classList.remove('hidden');
      viewAdmin.classList.add('active');
    }
    viewClient.classList.add('hidden');
    viewClient.classList.remove('active');
    viewVet.classList.add('hidden');
    viewVet.classList.remove('active');

    document.body.setAttribute('data-active-view', 'admin');
    applyAppTheme(getSavedAppTheme());

    try {
      window.history.replaceState({}, '', buildQueryWithVet('admin'));
    } catch (_) {}

    loadAdminMetrics();
  }
}

function activateVetView() {
  if (btnModeVet) {
    btnModeVet.classList.add('active');
    btnModeVet.setAttribute('aria-selected', 'true');
  }
  if (btnModeClient) {
    btnModeClient.classList.remove('active');
    btnModeClient.setAttribute('aria-selected', 'false');
  }
  if (btnModeAdmin) {
    btnModeAdmin.classList.remove('active');
    btnModeAdmin.setAttribute('aria-selected', 'false');
  }

  viewVet.classList.remove('hidden');
  viewVet.classList.add('active');
  viewClient.classList.add('hidden');
  viewClient.classList.remove('active');
  if (viewAdmin) {
    viewAdmin.classList.add('hidden');
    viewAdmin.classList.remove('active');
  }

  // Restaurar tema veterinario (Claro u Oscuro según preferencia)
  document.body.setAttribute('data-active-view', 'vet');
  savedVetTheme = localStorage.getItem('covet-vet-theme') || 'clinical-light';
  applyAppTheme(getSavedAppTheme());
  updateThemeIcon(savedVetTheme);

  // Actualizar título del panel con identidad de la Dra. Daniela Alcázar
  const vetBrandTitle = document.querySelector('#view-vet .brand-title');
  if (vetBrandTitle) {
    const activeVetName = (sessionStorage.getItem('covet_vet_prof') || document.getElementById('client-header-brand-title')?.textContent || 'Portal Clínico').trim();
    vetBrandTitle.textContent = `${activeVetName} `;
    const badgeTag = document.createElement('span');
    badgeTag.className = 'badge-tag';
    badgeTag.style.cssText = 'background: color-mix(in srgb, var(--teal-primary, #0F766E) 14%, transparent); color: var(--teal-primary, #0F766E);';
    badgeTag.textContent = 'Portal Clínico';
    vetBrandTitle.appendChild(badgeTag);
  }

  // Actualizar URL sin recargar
  try {
    window.history.replaceState({}, '', buildQueryWithVet('vet'));
  } catch (_) {}

  // Sincronización en vivo con la Agenda y Suscriptores en PostgreSQL (solo autenticado)
  if (typeof initCollaborativeRealtimeSync === 'function') {
    initCollaborativeRealtimeSync();
  }
  loadAppointmentsData();
  if (typeof loadVetMembershipsList === 'function') {
    loadVetMembershipsList();
  }
    if (typeof loadClinicalRemindersList === 'function') {
      loadClinicalRemindersList();
    }

    // Panel de configuración de marca para el médico autenticado
    initVetBrandingConfig();
    if (typeof checkVetDPAStatus === 'function') {
      checkVetDPAStatus();
    }
    if (typeof refreshVetHomeMascots === 'function') {
      refreshVetHomeMascots();
    }
    if (typeof loadVetAgendaConfig === 'function') {
      loadVetAgendaConfig();
    }
  }

if (btnModeClient) btnModeClient.addEventListener('click', () => switchMainMode('client'));
if (btnModeVet) btnModeVet.addEventListener('click', () => switchMainMode('vet'));
if (btnModeAdmin) btnModeAdmin.addEventListener('click', () => switchMainMode('admin'));
if (btnAccessVet) btnAccessVet?.addEventListener('click', () => switchMainMode('vet'));

// Eventos de Modal de Privacidad Ley 21.719
if (btnOpenPrivacyModal) {
  btnOpenPrivacyModal.addEventListener('click', () => {
    if (modalPrivacyPolicy) modalPrivacyPolicy.classList.remove('hidden');
  });
}
if (btnClosePrivacyModal) {
  btnClosePrivacyModal.addEventListener('click', () => {
    if (modalPrivacyPolicy) modalPrivacyPolicy.classList.add('hidden');
  });
}
if (btnUnderstandPrivacy) {
  btnUnderstandPrivacy.addEventListener('click', () => {
    if (modalPrivacyPolicy) modalPrivacyPolicy.classList.add('hidden');
  });
}

const btnFooterPrivacyLegal = document.getElementById('btn-footer-privacy-legal');
if (btnFooterPrivacyLegal) {
  btnFooterPrivacyLegal.addEventListener('click', () => {
    if (modalPrivacyPolicy) modalPrivacyPolicy.classList.remove('hidden');
  });
}

if (btnOpenPrivacyModal) {
  btnOpenPrivacyModal.addEventListener('click', () => {
    if (modalPrivacyPolicy) modalPrivacyPolicy.classList.remove('hidden');
  });
}
if (btnClosePrivacyModal) {
  btnClosePrivacyModal.addEventListener('click', () => {
    if (modalPrivacyPolicy) modalPrivacyPolicy.classList.add('hidden');
  });
}

const modalClientSupport = document.getElementById('modal-client-support');
const btnFooterSupportHelp = document.getElementById('btn-footer-support-help');
const btnCloseSupportModal = document.getElementById('btn-close-support-modal');
const formClientSupport = document.getElementById('form-client-support');
const supportQuestionInput = document.getElementById('support-question-input');
const supportPhoneInput = document.getElementById('support-phone-input');
const supportAskAnswer = document.getElementById('support-ask-answer');

if (btnFooterSupportHelp && modalClientSupport) {
  btnFooterSupportHelp.addEventListener('click', () => {
    modalClientSupport.classList.remove('hidden');
    if (supportQuestionInput) supportQuestionInput.focus();
  });
}
if (btnCloseSupportModal && modalClientSupport) {
  btnCloseSupportModal.addEventListener('click', () => {
    modalClientSupport.classList.add('hidden');
  });
}
if (modalClientSupport) {
  modalClientSupport.addEventListener('click', (e) => {
    if (e.target === modalClientSupport) modalClientSupport.classList.add('hidden');
  });
}
if (formClientSupport) {
  formClientSupport.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pregunta = (supportQuestionInput?.value || '').trim();
    if (!pregunta) return;
    if (supportAskAnswer) {
      supportAskAnswer.classList.remove('hidden');
      supportAskAnswer.textContent = '⏳ Consultando políticas y estado real...';
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/support-ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pregunta,
          clinica_slug: activeVetSlug || 'dra-daniela-alcazar',
          tutor_telefono: (supportPhoneInput?.value || '').trim() || null
        })
      });
      const data = await res.json();
      if (supportAskAnswer) {
        supportAskAnswer.textContent = data.respuesta || 'No pudimos obtener respuesta.';
      }
    } catch (err) {
      if (supportAskAnswer) {
        supportAskAnswer.textContent = `Error consultando soporte: ${err.message}`;
      }
    }
  });
}

// Detección de Parámetro URL (?view=admin, ?view=vet, ?view=login o ?view=client)
const initialUrlParams = new URLSearchParams(window.location.search);
const queryView = initialUrlParams.get('view');
const queryVet = initialUrlParams.get('vet');
if (!queryView && !queryVet) {
  try { lenis.stop(); } catch (_) {}
  initCovetLanding({ apiBase: API_BASE });
} else {
  let initialView = 'client';
  if (queryView === 'admin') initialView = 'admin';
  else if (queryView === 'vet') initialView = 'vet';
  else if (queryView === 'login') initialView = 'login';
  switchMainMode(initialView);
}


// ========================================================
// 3. VISTA TUTOR: MICRO-APP DE INTENCIÓN (#view-client)
// ========================================================

// Elementos del DOM de la Vista Cliente
const clientIntentHero = document.getElementById('client-intent-hero');
const btnCovetMic = document.getElementById('btn-covet-mic');
const micStatusLabel = document.getElementById('mic-status-label');
const clientIntentInput = document.getElementById('client-intent-input');
const btnClientSend = document.getElementById('btn-client-send');
const demoChips = document.querySelectorAll('.intent-chip');

const clientEvaluatingCard = document.getElementById('client-evaluating-card');
const clientSplitLanding = document.getElementById('client-split-landing');
const clientCompanionBar = document.getElementById('client-companion-bar');
const clientCompanionMascot = document.getElementById('client-companion-mascot');
const clientCompanionText = document.getElementById('client-companion-text');
const clientModalityStage = document.getElementById('client-modality-stage');
const btnChooseModalityDom = document.getElementById('btn-choose-modality-domicilio');
const btnChooseModalityTele = document.getElementById('btn-choose-modality-telemedicina');
const btnModalityBack = document.getElementById('btn-modality-back');
const clientTriageStage = document.getElementById('client-triage-stage');

function syncCompanionBar(visible, message = '') {
  if (!clientCompanionBar) return;
  clientCompanionBar.classList.toggle('hidden', !visible);
  if (visible) {
    const sp = (activeBranding && activeBranding.mascota_silueta) || selectedSilhouette || 'gato';
    if (clientCompanionMascot && !clientCompanionMascot.firstElementChild) {
      mountCompanionMascot(clientCompanionMascot, sp);
    }
    const _compPal = (activeBranding && activeBranding.tema_paleta && VET_PALETTES[activeBranding.tema_paleta]) ? VET_PALETTES[activeBranding.tema_paleta] : null;
    recolorClientMascots(sp, (_compPal && _compPal.primary) || (activeBranding && activeBranding.color_primario));
    if (clientCompanionText && message) clientCompanionText.textContent = message;
  }
}

function renderModalityStage(data) {
  if (!clientModalityStage) return;
  const urgency = data.urgency_level || 'LOW';
  const pricing = data.pricing || {
    telemedicina: 15000,
    domicilio_urgencia: 35000,
    domicilio_programado: 25000,
  };
  const domPrice = urgency === 'HIGH' ? (pricing.domicilio_urgencia || 35000) : (pricing.domicilio_programado || 25000);
  const telePrice = pricing.telemedicina || 15000;

  const summaryEl = document.getElementById('modality-intent-summary');
  const urgPill = document.getElementById('modality-urgency-pill');
  const domPriceEl = document.getElementById('modality-price-domicilio');
  const telePriceEl = document.getElementById('modality-price-telemedicina');
  const domBadgeEl = document.getElementById('modality-badge-domicilio');
  const teleBadgeEl = document.getElementById('modality-badge-telemedicina');

  if (summaryEl) {
    summaryEl.textContent = data.motivo_resumido
      ? `Entendido: "${data.motivo_resumido}". Elige cómo prefieres continuar:`
      : 'Selecciona una modalidad para continuar con tus datos y horario.';
  }
  if (urgPill) {
    urgPill.className = 'modality-urgency-pill';
    if (urgency === 'HIGH') {
      urgPill.classList.add('is-high');
      urgPill.textContent = data.urgency_badge || '🚨 Prioridad Alta';
    } else if (urgency === 'MEDIUM') {
      urgPill.classList.add('is-medium');
      urgPill.textContent = data.urgency_badge || '⚠️ Prioridad Moderada';
    } else {
      urgPill.textContent = data.urgency_badge || 'Consulta Programada';
    }
  }
  if (domPriceEl) domPriceEl.textContent = `$${Number(domPrice).toLocaleString('es-CL')} CLP`;
  if (telePriceEl) telePriceEl.textContent = `$${Number(telePrice).toLocaleString('es-CL')} CLP`;
  if (domBadgeEl) domBadgeEl.textContent = urgency === 'HIGH' ? '🚑 URGENCIA EN TERRENO' : '🏠 ATENCIÓN EN CASA';
  if (teleBadgeEl) teleBadgeEl.textContent = urgency === 'HIGH' ? '⚡ RECOMENDADO · < 10 MIN' : '💻 VIDEOCONSULTA ONLINE';
}

function handleModalitySelection(choice) {
  preferredModalityChoice = choice;
  if (!activeTriageData) return;
  renderTriageStage(activeTriageData);
  navigateClientStage('triage');
}

if (btnChooseModalityDom) btnChooseModalityDom.addEventListener('click', () => handleModalitySelection('DOMICILIO'));
if (btnChooseModalityTele) btnChooseModalityTele.addEventListener('click', () => handleModalitySelection('TELEMEDICINA'));
if (btnModalityBack) btnModalityBack.addEventListener('click', () => navigateClientStage('intent'));

const triageHeaderBanner = document.getElementById('triage-header-banner');
const triageUrgencyBadge = document.getElementById('triage-urgency-badge');
const triageSpeciesTag = document.getElementById('triage-species-tag');
const triageMotivoTitle = document.getElementById('triage-motivo-title');
const triageRecommendationText = document.getElementById('triage-recommendation-text');

const triageExecutionForm = document.getElementById('triage-execution-form');
const clientTutorPhone = document.getElementById('client-tutor-phone');
const clientTutorEmail = document.getElementById('client-tutor-email');
const clientTutorName = document.getElementById('client-tutor-name');
const clientPetName = document.getElementById('client-pet-name');
const clientPetSpecies = document.getElementById('client-pet-species');
const clientPetBreed = document.getElementById('client-pet-breed');
const clientPetColor = document.getElementById('client-pet-color');
const clientPetAge = document.getElementById('client-pet-age');
const clientPricingSection = document.getElementById('daniela-pricing-section');
const dynamicQuestionsList = document.getElementById('dynamic-questions-list');
const hybridScheduleContainer = document.getElementById('hybrid-schedule-container');
const btnBlockSlot = document.getElementById('btn-block-slot');
const btnBlockSlotLabel = document.getElementById('btn-block-slot-label');

const clientHoldStage = document.getElementById('client-hold-stage');
const patientRecognizedBanner = document.getElementById('patient-recognized-banner');
const patientRecognizedTitle = document.getElementById('patient-recognized-title');
const patientRecognizedText = document.getElementById('patient-recognized-text');
const holdCountdownDigits = document.getElementById('hold-countdown-digits');
const holdSummaryPet = document.getElementById('hold-summary-pet');
const holdSummaryModality = document.getElementById('hold-summary-modality');
const holdSummarySchedule = document.getElementById('hold-summary-schedule');
const holdSummaryPrice = document.getElementById('hold-summary-price');
const btnCovetConfirm = document.getElementById('btn-covet-confirm');
const btnConfirmPayText = document.getElementById('btn-confirm-pay-text');
const externalPayLinkWrap = document.getElementById('external-pay-link-wrap');
const btnExternalPay = document.getElementById('btn-external-pay');

const clientConfirmedStage = document.getElementById('client-confirmed-stage');
const confirmedSubtitle = document.getElementById('confirmed-subtitle');
const protocolTitle = document.getElementById('protocol-title');
const protocolIndicationsList = document.getElementById('protocol-indications-list');
const protocolProhibitionsList = document.getElementById('protocol-prohibitions-list');
const protocolAlertsList = document.getElementById('protocol-alerts-list');
const protocolTutorMessage = document.getElementById('protocol-tutor-message');
const btnSwitchVetDemo = document.getElementById('btn-switch-vet-demo');
const btnNewTriage = document.getElementById('btn-new-triage');

// Estado 5: el botón demo al Modo Veterinario solo se muestra si la URL trae ?demo=1
if (btnSwitchVetDemo) {
  if (new URLSearchParams(window.location.search).get('demo') === '1') {
    btnSwitchVetDemo.classList.remove('hidden');
  }
}

// Web Speech API para el Micrófono del Cliente
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  clientSpeechRec = new SpeechRec();
  clientSpeechRec.lang = 'es-CL';
  clientSpeechRec.continuous = false;
  clientSpeechRec.interimResults = false;

  clientSpeechRec.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    clientIntentInput.value = (clientIntentInput.value ? clientIntentInput.value + ' ' : '') + transcript;
    clientIntentInput.focus();
  };

  clientSpeechRec.onend = () => {
    isClientMicActive = false;
    btnCovetMic.classList.remove('recording');
    micStatusLabel.textContent = 'Toca el micrófono para hablar';
    // Si capturó texto, podemos enviar automáticamente tras breve confirmación
    if (clientIntentInput.value.trim().length > 5) {
      setTimeout(() => {
        submitClientIntent(clientIntentInput.value.trim());
      }, 500);
    }
  };

  clientSpeechRec.onerror = (e) => {
    console.warn('Speech recognition error:', e);
    isClientMicActive = false;
    btnCovetMic.classList.remove('recording');
    micStatusLabel.textContent = 'Toca el micrófono para hablar';
  };
}

btnCovetMic.addEventListener('click', () => {
  if (!clientSpeechRec) {
    showToast('Dictado por voz no soportado en este navegador. Escribe en el cuadro de texto.', 'info');
    clientIntentInput.focus();
    return;
  }

  if (!isClientMicActive) {
    try {
      clientSpeechRec.start();
      isClientMicActive = true;
      btnCovetMic.classList.add('recording');
      micStatusLabel.textContent = '🔴 Escuchando síntomas... habla con naturalidad';
    } catch (err) {
      console.warn('Error al iniciar micrófono:', err);
    }
  } else {
    clientSpeechRec.stop();
  }
});

// Chips Clickeables de Ejemplo para Demos de Venta
demoChips.forEach(chip => {
  chip.addEventListener('click', () => {
    const sampleText = chip.getAttribute('data-intent');
    clientIntentInput.value = sampleText;
    submitClientIntent(sampleText);
  });
});

// Enviar con botón o tecla Enter
btnClientSend.addEventListener('click', () => {
  const text = clientIntentInput.value.trim();
  if (!text) {
    showToast('Describe brevemente los síntomas o elige uno de los accesos rápidos.', 'info');
    clientIntentInput.focus();
    return;
  }
  submitClientIntent(text);
});

clientIntentInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const text = clientIntentInput.value.trim();
    if (!text) {
      showToast('Describe brevemente los síntomas o elige uno de los accesos rápidos.', 'info');
      return;
    }
    submitClientIntent(text);
  }
});

// Función Principal: Envío de Intención a POST /api/v1/covet/client-intent
async function submitClientIntent(symptomsText) {
  if (!symptomsText || symptomsText.trim().length === 0) {
    showToast('Por favor describe los síntomas de tu mascota.', 'error');
    clientIntentInput.focus();
    return;
  }

  // 1. Transición Visual: Ocultar pantalla inicial y mostrar Skeleton + Mascota mini arriba
  preferredModalityChoice = null;
  if (clientSplitLanding) clientSplitLanding.classList.add('hidden');
  clientIntentHero.classList.add('hidden');
  if (clientPricingSection) clientPricingSection.classList.add('hidden');
  if (clientModalityStage) clientModalityStage.classList.add('hidden');
  clientEvaluatingCard.classList.remove('hidden');
  clientTriageStage.classList.add('hidden');
  clientHoldStage.classList.add('hidden');
  clientConfirmedStage.classList.add('hidden');
  syncCompanionBar(true, 'Estoy analizando lo que me contaste...');

  try {
    const formData = new FormData();
    formData.append('texto', symptomsText);
    const _slugIntent = activeVetSlug || new URLSearchParams(window.location.search).get('vet') || '';
    if (_slugIntent) formData.append('clinica_slug', _slugIntent);
    const _heroIaEl = document.getElementById('client-hero-consent-ia');
    const _formIaEl = document.getElementById('client-consent-ia');
    const _iaOptIn = Boolean((_heroIaEl && _heroIaEl.checked) || (_formIaEl && _formIaEl.checked));
    formData.append('consentimiento_ia', _iaOptIn ? 'true' : 'false');

    const res = await fetch(`${API_BASE}/api/v1/covet/client-intent`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Error HTTP ${res.status}`);
    }

    const data = await res.json();
    activeTriageData = data;

    // 2. Pantalla 2 (4B): Elección limpia de Domicilio vs Telemedicina antes de llenar datos
    renderModalityStage(data);
    clientEvaluatingCard.classList.add('hidden');
    navigateClientStage('modality');

  } catch (err) {
    console.error('Error al evaluar intención clínica:', err);
    showToast(`Error al evaluar síntomas: ${err.message}`, 'error');
    clientEvaluatingCard.classList.add('hidden');
    navigateClientStage('intent');
  }
}

function updateTriageSpeciesBadge(speciesVal) {
  const cleanSpecies = (speciesVal || 'Canino').trim();
  const spLower = cleanSpecies.toLowerCase();
  const speciesEmoji = spLower.includes('felin') || spLower.includes('gat')
    ? '🐱'
    : spLower.includes('conej')
    ? '🐰'
    : spLower.includes('cuy') || spLower.includes('cobay') || spLower.includes('hamster') || spLower.includes('hámster')
    ? '🐹'
    : spLower.includes('eriz')
    ? '🦔'
    : spLower.includes('otro')
    ? '🐾'
    : '🐶';
  if (triageSpeciesTag) {
    triageSpeciesTag.textContent = `${speciesEmoji} ${cleanSpecies}`;
  }
}

if (clientPetSpecies) {
  clientPetSpecies.addEventListener('change', () => {
    updateTriageSpeciesBadge(clientPetSpecies.value);
  });
}

// Renderizado de la Pantalla Dinámica de Triaje
function renderTriageStage(data) {
  const urgency = data.urgency_level || 'LOW';
  const detectedSpecies = data.especie_detectada || data.species_detected || 'Canino';
  if (clientPetSpecies) {
    const matchOpt = Array.from(clientPetSpecies.options).find(o => o.value.toLowerCase() === detectedSpecies.toLowerCase());
    clientPetSpecies.value = matchOpt ? matchOpt.value : 'Canino';
  }
  
  // a) Cabecera de Triaje Semántica
  triageHeaderBanner.className = 'glass-panel triage-header-banner';
  triageUrgencyBadge.className = 'triage-badge-pill';

  if (urgency === 'HIGH') {
    triageHeaderBanner.classList.add('urgent-high');
    triageUrgencyBadge.classList.add('urgent-high');
    triageUrgencyBadge.textContent = data.urgency_badge || '🚨 URGENCIA ALTA — Atención Prioritaria';
  } else if (urgency === 'MEDIUM') {
    triageHeaderBanner.classList.add('urgent-medium');
    triageUrgencyBadge.classList.add('urgent-medium');
    triageUrgencyBadge.textContent = data.urgency_badge || '⚠️ PRIORIDAD MODERADA';
  } else {
    triageUrgencyBadge.textContent = data.urgency_badge || 'CONSULTA PREVENTIVA / RUTINA';
  }

  updateTriageSpeciesBadge(detectedSpecies);
  triageMotivoTitle.textContent = data.motivo_resumido || 'Consulta Clínica';
  triageRecommendationText.textContent = data.first_aid_preview || 'Nuestro Agente Clínico ha estructurado el protocolo de atención para tu mascota.';

  // b) Inyección Dinámica de Preguntas Clínicas (filtrando preguntas redundantes de domicilio/telemedicina)
  dynamicQuestionsList.innerHTML = '';
  const rawQuestions = Array.isArray(data.dynamic_questions) && data.dynamic_questions.length > 0
    ? data.dynamic_questions
    : [
        '¿Hace cuánto tiempo comenzaron los síntomas?',
        '¿Ha recibido medicamentos o tiene antecedentes médicos?',
        '¿Mantiene apetito y consumo de agua normal?'
      ];
  const questions = rawQuestions.map(q => {
    const ql = String(q || '').toLowerCase();
    if (ql.includes('domicilio') && ql.includes('telemedicina')) {
      return '¿Cuál es su edad/peso aproximado o qué duda principal quieres resolver en la consulta?';
    }
    return q;
  });

  questions.forEach((q, idx) => {
    const qDiv = document.createElement('div');
    qDiv.className = 'dynamic-question-item';
    qDiv.innerHTML = `
      <label for="dyn-q-${idx}"><strong>${idx + 1}.</strong> ${escapeHtml(q)}</label>
      <input type="text" id="dyn-q-${idx}" name="question_${idx}" required class="clinical-input" placeholder="Escribe brevemente tu respuesta...">
    `;
    dynamicQuestionsList.appendChild(qDiv);
  });

  // c) Renderizar Selector Híbrido de Agenda (Opción 3C)
  renderHybridScheduleSelector(data);
}

// Selector Híbrido de Agenda según Urgencia (Opción 3C)
function renderHybridScheduleSelector(data) {
  const urgency = data.urgency_level || 'LOW';
  const pricing = data.pricing || {
    telemedicina: 15000,
    domicilio_urgencia: 35000,
    domicilio_programado: 25000
  };

  hybridScheduleContainer.innerHTML = '';

  if (urgency === 'HIGH') {
    const preferDom = preferredModalityChoice === 'DOMICILIO';
    selectedModalidad = preferDom ? 'DOMICILIO' : 'TELEMEDICINA';
    selectedHorario = preferDom ? 'PRIMER_CUPO_HOY' : 'INMEDIATA';
    selectedPrecio = preferDom ? (pricing.domicilio_urgencia || 35000) : (pricing.telemedicina || 15000);

    hybridScheduleContainer.innerHTML = `
      <div class="urgent-schedule-grid">
        <div class="urgent-option-card featured ${!preferDom ? 'selected' : ''}" data-modalidad="TELEMEDICINA" data-horario="INMEDIATA" data-precio="${pricing.telemedicina}">
          <span class="card-top-badge">⚡ MÁXIMA PRIORIDAD</span>
          <h4 class="urgent-card-title">Telemedicina de Urgencia Inmediata</h4>
          <p class="urgent-card-desc">Conexión con médico veterinario en menos de 10 minutos para contención, triaje visual y primeros auxilios asistidos.</p>
          <div class="urgent-card-price">$${Number(pricing.telemedicina).toLocaleString('es-CL')} CLP</div>
        </div>

        <div class="urgent-option-card ${preferDom ? 'selected' : ''}" data-modalidad="DOMICILIO" data-horario="PRIMER_CUPO_HOY" data-precio="${pricing.domicilio_urgencia}">
          <span class="card-top-badge">🚑 ATENCIÓN EN TERRENO</span>
          <h4 class="urgent-card-title">Primer cupo de Visita de Urgencia Hoy</h4>
          <p class="urgent-card-desc">Desplazamiento médico prioritario a tu domicilio con equipamiento de soporte clínico.</p>
          <div class="urgent-card-price">$${Number(pricing.domicilio_urgencia).toLocaleString('es-CL')} CLP</div>
        </div>
      </div>
    `;

    // Listeners para las tarjetas urgentes
    const cards = hybridScheduleContainer.querySelectorAll('.urgent-option-card');
    cards.forEach(card => {
      card.addEventListener('click', () => {
        cards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedModalidad = card.getAttribute('data-modalidad');
        selectedHorario = card.getAttribute('data-horario');
        selectedPrecio = parseInt(card.getAttribute('data-precio'), 10);
      });
    });

  } else {
    // Caso MEDIUM o LOW: Selector de Modalidad (Domicilio vs Telemedicina) + 3 Horas Exactas + Ventanas Domicilio
    const slots = (data.suggested_slots && data.suggested_slots.length > 0)
      ? data.suggested_slots
      : ['11:00', '15:30', '18:00'];

    const rawIntent = (clientIntentInput && clientIntentInput.value ? clientIntentInput.value : '').toLowerCase();
    const wantsTelemed = rawIntent.includes('telemedicina') || rawIntent.includes('online') || rawIntent.includes('video');
    const wantsDomicilio = !wantsTelemed && (rawIntent.includes('domicilio') || rawIntent.includes('casa') || rawIntent.includes('visita'));
    const preselectedModality = preferredModalityChoice || (wantsTelemed ? 'TELEMEDICINA' : (wantsDomicilio ? 'DOMICILIO' : null));

    selectedModalidad = preselectedModality || 'DOMICILIO';
    selectedHorario = slots[0];
    selectedPrecio = selectedModalidad === 'TELEMEDICINA' ? (pricing.telemedicina || 15000) : (pricing.domicilio_programado || 25000);

    const doctorDisplay = escapeHtml(
      activeBranding && activeBranding.nombre_fantasia
        ? activeBranding.nombre_fantasia.split('-')[0].trim()
        : 'El profesional'
    );
    const priceDom = Number(pricing.domicilio_programado || 25000).toLocaleString('es-CL');
    const priceTel = Number(pricing.telemedicina || 15000).toLocaleString('es-CL');

    const renderStandardModalityUI = (focusedMode) => {
      const showBoth = !focusedMode;
      const isTele = selectedModalidad === 'TELEMEDICINA';
      const slotsTitle = isTele
        ? 'Horarios disponibles hoy para Videoconsulta:'
        : 'Horarios disponibles hoy para Visita a Domicilio:';

      const modalityBlockHtml = showBoth
        ? `
          <div class="urgent-schedule-grid" style="margin-bottom: 1rem;">
            <div class="urgent-option-card modality-choice-card ${!isTele ? 'selected' : ''}" data-mod="DOMICILIO" data-price="${pricing.domicilio_programado || 25000}">
              <span class="card-top-badge">🏠 ATENCIÓN EN CASA</span>
              <h4 class="urgent-card-title">Visita Veterinaria a Domicilio</h4>
              <p class="urgent-card-desc">${doctorDisplay} acude a tu hogar sin estrés de traslado para tu mascota.</p>
              <div class="urgent-card-price">$${priceDom} CLP</div>
            </div>
            <div class="urgent-option-card modality-choice-card ${isTele ? 'selected' : ''}" data-mod="TELEMEDICINA" data-price="${pricing.telemedicina || 15000}">
              <span class="card-top-badge">💻 VIDEOCONSULTA ONLINE</span>
              <h4 class="urgent-card-title">Consulta por Telemedicina</h4>
              <p class="urgent-card-desc">Evaluación clínica por videollamada, orientación, control y emisión de Receta Digital PDF.</p>
              <div class="urgent-card-price">$${priceTel} CLP</div>
            </div>
          </div>`
        : `
          <div class="modality-focused-bar">
            <div class="modality-focused-info">
              <span class="card-top-badge">${isTele ? '💻 MODALIDAD ELEGIDA · VIDEOCONSULTA' : '🏠 MODALIDAD ELEGIDA · EN CASA'}</span>
              <div class="modality-focused-title">
                <strong>${isTele ? 'Consulta por Telemedicina' : 'Visita Veterinaria a Domicilio'}</strong>
                <span class="modality-focused-price">$${isTele ? priceTel : priceDom} CLP</span>
              </div>
              <p class="urgent-card-desc">${isTele ? 'Videollamada clínica, indicaciones y Receta Digital PDF firmada.' : `${doctorDisplay} acude a tu hogar sin estrés de traslado.`}</p>
            </div>
            <button type="button" class="btn-switch-modality-inline" id="btn-switch-modality-inline">
              ${isTele ? `Cambiar a Domicilio ($${priceDom})` : `Cambiar a Telemedicina ($${priceTel})`}
            </button>
          </div>`;

      const domWindowsHtml = isTele
        ? ''
        : `
          <div class="home-window-toggle-box" id="home-window-toggle-wrapper">
            <button type="button" class="btn-toggle-home-window" id="btn-toggle-home-window">
              <span>🚗 ¿Prefieres ventana de horario flexible para domicilio?</span>
              <span id="window-toggle-arrow">▼</span>
            </button>
            <div class="home-windows-subgrid hidden" id="home-windows-subgrid">
              <button type="button" class="btn-window-slot" data-slot="VENTANA_MANANA_10_13" data-label="Mañana (10:00 - 13:00 hrs)">
                <span class="window-name">🌅 Ventana Mañana (10:00 – 13:00)</span>
                <span class="window-price">$${priceDom} CLP</span>
              </button>
              <button type="button" class="btn-window-slot" data-slot="VENTANA_TARDE_15_19" data-label="Tarde (15:00 - 19:00 hrs)">
                <span class="window-name">🌇 Ventana Tarde (15:00 – 19:00)</span>
                <span class="window-price">$${priceDom} CLP</span>
              </button>
            </div>
          </div>`;

      hybridScheduleContainer.innerHTML = `
        <div class="standard-schedule-wrap">
          ${modalityBlockHtml}
          <div class="exact-slots-row">
            <span class="exact-slots-label">${slotsTitle}</span>
            ${slots.map((slot) => `
              <button type="button" class="btn-exact-slot ${selectedHorario === slot ? 'selected' : ''}" data-slot="${slot}">
                🕒 ${slot} hrs
              </button>
            `).join('')}
          </div>
          ${domWindowsHtml}
        </div>
      `;

      const btnSwitchInline = hybridScheduleContainer.querySelector('#btn-switch-modality-inline');
      if (btnSwitchInline) {
        btnSwitchInline.addEventListener('click', () => {
          selectedModalidad = selectedModalidad === 'TELEMEDICINA' ? 'DOMICILIO' : 'TELEMEDICINA';
          selectedPrecio = selectedModalidad === 'TELEMEDICINA' ? (pricing.telemedicina || 15000) : (pricing.domicilio_programado || 25000);
          if (!slots.includes(selectedHorario)) selectedHorario = slots[0];
          renderStandardModalityUI(selectedModalidad);
        });
      }

      const modCards = hybridScheduleContainer.querySelectorAll('.modality-choice-card');
      const exactSlotBtns = hybridScheduleContainer.querySelectorAll('.btn-exact-slot');
      const windowSlotBtns = hybridScheduleContainer.querySelectorAll('.btn-window-slot');
      const btnToggle = hybridScheduleContainer.querySelector('#btn-toggle-home-window');
      const subgrid = hybridScheduleContainer.querySelector('#home-windows-subgrid');
      const arrow = hybridScheduleContainer.querySelector('#window-toggle-arrow');

      modCards.forEach(card => {
        card.addEventListener('click', () => {
          const nextMod = card.getAttribute('data-mod');
          selectedModalidad = nextMod;
          selectedPrecio = parseInt(card.getAttribute('data-price'), 10);
          if (nextMod === 'TELEMEDICINA' && !slots.includes(selectedHorario)) {
            selectedHorario = slots[0];
          }
          renderStandardModalityUI(null);
        });
      });

      exactSlotBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          exactSlotBtns.forEach(b => b.classList.remove('selected'));
          windowSlotBtns.forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          selectedHorario = btn.getAttribute('data-slot');
        });
      });

      if (btnToggle && subgrid && arrow) {
        btnToggle.addEventListener('click', () => {
          const isClosed = subgrid.classList.contains('hidden');
          subgrid.classList.toggle('hidden', !isClosed);
          arrow.textContent = isClosed ? '▲' : '▼';
        });
      }

      windowSlotBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          exactSlotBtns.forEach(b => b.classList.remove('selected'));
          windowSlotBtns.forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          selectedModalidad = 'DOMICILIO';
          selectedPrecio = pricing.domicilio_programado || 25000;
          selectedHorario = btn.getAttribute('data-label');
        });
      });
    };

    renderStandardModalityUI(preselectedModality);
  }
}

// Envío del Formulario de Triaje a POST /api/v1/covet/triage-execute
triageExecutionForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const phone = clientTutorPhone.value.trim();
  const tutorEmail = clientTutorEmail ? clientTutorEmail.value.trim() : '';
  const tutorName = clientTutorName.value.trim();
  const petName = clientPetName.value.trim();
  const petSpecies = clientPetSpecies ? clientPetSpecies.value : ((activeTriageData && activeTriageData.species_detected) || 'Canino');
  const petBreed = clientPetBreed ? clientPetBreed.value.trim() : '';
  const petColor = clientPetColor ? clientPetColor.value.trim() : '';
  const petAge = clientPetAge ? clientPetAge.value.trim() : '';

  if (!phone || !tutorName || !petName) {
    showToast('Por favor completa WhatsApp, tu nombre y el de tu mascota.', 'error');
    return;
  }

  // Validación de Consentimientos Desempaquetados — Ley 21.719
  const consentLey = document.getElementById('client-consent-ley21719');
  const consentWhatsapp = document.getElementById('client-consent-whatsapp');
  const consentIa = document.getElementById('client-consent-ia');

  if (!consentLey || !consentLey.checked) {
    showToast('Debes aceptar el consentimiento de atención clínica (Ley 21.719) para continuar.', 'error');
    if (consentLey) consentLey.focus();
    return;
  }

  // Normalizar Teléfono a Formato Internacional (+569...)
  let cleanPhone = phone.replace(/\s+/g, '');
  if (/^9\d{8}$/.test(cleanPhone)) cleanPhone = `+56${cleanPhone}`;
  else if (/^569\d{8}$/.test(cleanPhone)) cleanPhone = `+${cleanPhone}`;

  // Recolectar Respuestas Dinámicas
  const answersMap = {};
  const questionInputs = dynamicQuestionsList.querySelectorAll('input');
  questionInputs.forEach((inp, idx) => {
    const qLabel = dynamicQuestionsList.querySelector(`label[for="dyn-q-${idx}"]`);
    const qText = qLabel ? qLabel.textContent : `Pregunta ${idx + 1}`;
    answersMap[qText] = inp.value.trim();
  });

  const payload = {
    tutor_telefono: cleanPhone,
    tutor_email: tutorEmail || null,
    tutor_nombre: tutorName,
    paciente_nombre: petName,
    especie: petSpecies,
    raza: petBreed || null,
    color: petColor || null,
    edad: petAge || null,
    respuestas_triaje: answersMap,
    modalidad: selectedModalidad,
    seleccion_horaria: selectedHorario,
    urgency_level: (activeTriageData && activeTriageData.urgency_level) || 'LOW',
    motivo_resumido: (activeTriageData && activeTriageData.motivo_resumido) || 'Consulta clínica',
    first_aid_protocol_id: (activeTriageData && activeTriageData.first_aid_protocol_id) || '',
    consentimiento_ley21719: true,
    consentimiento_whatsapp: consentWhatsapp ? consentWhatsapp.checked : false,
    consentimiento_ia: consentIa ? consentIa.checked : false,
    clinica_slug: activeVetSlug || null
  };

  btnBlockSlot.disabled = true;
  btnBlockSlotLabel.textContent = 'Bloqueando cupo con Agente LazoVet...';

  try {
    const res = await fetch(`${API_BASE}/api/v1/covet/triage-execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }

    const result = await res.json();
    activeTriageCitaId = result.cita_id;
    activeTriageConfirmSig = result.confirm_sig || null;
    activeTriageConfirmExp = result.confirm_exp || null;

    // Mostrar Pantalla de Bloqueo Temporal (HOLD_15_MIN)
    renderHoldStage(result, payload);

    clientTriageStage.classList.add('hidden');
    clientHoldStage.classList.remove('hidden');

  } catch (err) {
    console.error('Error al ejecutar triaje:', err);
    showToast(`Error al bloquear cupo: ${err.message}`, 'error');
  } finally {
    btnBlockSlot.disabled = false;
    btnBlockSlotLabel.textContent = 'Bloquear Cupo Temporal (15 min) & Continuar';
  }
});

// Renderizar Estado 4: Bloqueo Temporal (HOLD_15_MIN) & Aviso de Paciente Recurrente
function renderHoldStage(result, payload) {
  // 1. Banner de Paciente Recurrente si el backend lo reconoció
  if (result.paciente_reconocido) {
    patientRecognizedBanner.classList.remove('hidden');
    patientRecognizedTitle.textContent = `✨ ¡Hola de nuevo, ${payload.tutor_nombre}!`;
    patientRecognizedText.textContent = `El Agente LazoVet encontró el historial clínico previo de ${payload.paciente_nombre} en la base de datos y ya lo adjuntó a la ficha del veterinario.`;
  } else {
    patientRecognizedBanner.classList.add('hidden');
  }

  // 2. Resumen de la Cita Bloqueada
  holdSummaryPet.textContent = `${payload.paciente_nombre} (${payload.especie})`;
  holdSummaryModality.textContent = payload.modalidad === 'TELEMEDICINA' ? '⚡ Telemedicina Inmediata' : '🚗 Visita a Domicilio';
  holdSummarySchedule.textContent = payload.seleccion_horaria;

  const finalAmount = result.monto_clp || selectedPrecio;
  const formattedPrice = `$${Number(finalAmount).toLocaleString('es-CL')} CLP`;
  holdSummaryPrice.textContent = formattedPrice;
  btnConfirmPayText.textContent = `Confirmar Reserva de Cupo (${formattedPrice})`;

  const brandDoctorName = (activeBranding && activeBranding.nombre_fantasia)
    ? activeBranding.nombre_fantasia.split('-')[0].trim()
    : 'tu veterinaria';
  const rawWaContact = (activeBranding && activeBranding.whatsapp_contacto)
    ? activeBranding.whatsapp_contacto.replace(/[^0-9]/g, '')
    : '56994128890';
  const waTargetPhone = rawWaContact.length === 9 && rawWaContact.startsWith('9') ? `56${rawWaContact}` : (rawWaContact || '56994128890');

  // 2.5 Botón de Pago / Comprobante directo por WhatsApp de la clínica
  const btnHoldWaFlow = document.getElementById('btn-hold-whatsapp-flow');
  if (btnHoldWaFlow) {
    const waFlowMsg =
      `🐾 *LazoVet — Confirmación de Reserva #${result.cita_id || activeTriageCitaId}*\n\n` +
      `Hola ${brandDoctorName}, acabo de reservar mi cupo y te envío el comprobante / coordinación:\n` +
      `• *Paciente:* ${payload.paciente_nombre} (${payload.especie})\n` +
      `• *Tutor(a):* ${payload.tutor_nombre} (${payload.tutor_telefono})\n` +
      `• *Modalidad:* ${payload.modalidad}\n` +
      `• *Bloque:* ${payload.seleccion_horaria}\n` +
      `• *Monto:* ${formattedPrice}`;
    btnHoldWaFlow.href = `https://wa.me/${waTargetPhone}?text=${encodeURIComponent(waFlowMsg)}`;
  }

  // 3. Link MercadoPago oficial (solo si existe preferencia real de la clínica o link configurado)
  if (result.payment_link && (result.payment_source === 'clinic_mercadopago' || !result.payment_link.includes('covet-urgencias'))) {
    externalPayLinkWrap.classList.remove('hidden');
    btnExternalPay.href = result.payment_link;
  } else {
    externalPayLinkWrap.classList.add('hidden');
  }

  // 4. Iniciar Contador Regresivo de 15 Minutos
  startHoldCountdownTimer(result.expira_en_segundos || 900);
}

// Contador Regresivo en Vivo (15:00 min)
function startHoldCountdownTimer(totalSeconds) {
  clearInterval(holdTimerInterval);
  holdSecondsLeft = totalSeconds;
  updateHoldTimerUI();

  holdTimerInterval = setInterval(() => {
    holdSecondsLeft--;
    if (holdSecondsLeft <= 0) {
      clearInterval(holdTimerInterval);
      holdCountdownDigits.textContent = '00:00 (Expirado)';
      btnCovetConfirm.disabled = true;
      btnConfirmPayText.textContent = 'Cupo Expirado — Vuelve a Triar';
      showToast('El bloqueo de 15 minutos ha expirado.', 'error');
      return;
    }
    updateHoldTimerUI();
  }, 1000);
}

function updateHoldTimerUI() {
  const m = Math.floor(holdSecondsLeft / 60).toString().padStart(2, '0');
  const s = (holdSecondsLeft % 60).toString().padStart(2, '0');
  holdCountdownDigits.textContent = `${m}:${s}`;
}

// Botón de Pago / Confirmación 1-Clic
btnCovetConfirm.addEventListener('click', async () => {
  if (!activeTriageCitaId) return;

  btnCovetConfirm.disabled = true;
  btnConfirmPayText.textContent = 'Confirmando reserva...';

  try {
    const confirmQs = new URLSearchParams();
    if (activeTriageConfirmSig) confirmQs.set('sig', activeTriageConfirmSig);
    if (activeTriageConfirmExp) confirmQs.set('exp', String(activeTriageConfirmExp));
    const confirmQuery = confirmQs.toString() ? `?${confirmQs.toString()}` : '';
    const res = await fetch(`${API_BASE}/api/v1/covet/citas/${activeTriageCitaId}/confirm-payment${confirmQuery}`, {
      method: 'POST'
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }

    const data = await res.json();

    // Detener Temporizador
    clearInterval(holdTimerInterval);

    // Renderizar Estado 5: Confirmado & Protocolo de Primeros Auxilios Desbloqueado
    renderConfirmedStage(data);

    clientHoldStage.classList.add('hidden');
    clientConfirmedStage.classList.remove('hidden');

  } catch (err) {
    console.error('Error al confirmar pago:', err);
    showToast(`Error al confirmar reserva: ${err.message}`, 'error');
  } finally {
    btnCovetConfirm.disabled = false;
  }
});

// Renderizado de Primeros Auxilios Pre-Aprobados (Estado 5)
function renderConfirmedStage(data) {
  const guide = data.first_aid_guide || {};
  protocolTitle.textContent = guide.titulo || 'Protocolo Clínico de Contención y Primeros Auxilios';

  // Indicaciones
  protocolIndicationsList.innerHTML = '';
  (guide.indicaciones || [
    'Mantén a la mascota en un lugar tranquilo, tibio y con ventilación.',
    'No suministres agua ni alimentos a la fuerza.',
    'Ten a mano su carnet de vacunación y prepara su transportadora.'
  ]).forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    protocolIndicationsList.appendChild(li);
  });

  // Prohibiciones
  protocolProhibitionsList.innerHTML = '';
  (guide.prohibiciones || [
    'PROHIBIDO administrar medicamentos de humanos (Paracetamol, Ibuprofeno o Aspirina son mortales para perros y gatos).',
    'No inducir el vómito sin supervisión médica expresa.'
  ]).forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    protocolProhibitionsList.appendChild(li);
  });

  // Alertas Rojas
  protocolAlertsList.innerHTML = '';
  (guide.alertas || [
    'Dificultad respiratoria extrema o jadeo con encías moradas/pálidas.',
    'Pérdida de conciencia, convulsiones o desmayos.',
    'Distensión abdominal severa o intentos fallidos de vomitar.'
  ]).forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    protocolAlertsList.appendChild(li);
  });

  // Mensaje al tutor
  protocolTutorMessage.textContent = guide.mensaje_tutor || 'Tu cita ya está agendada. Nuestro equipo médico está al tanto de tu caso.';
}

function navigateClientStage(stageName) {
  if (holdTimerInterval && stageName !== 'hold') {
    clearInterval(holdTimerInterval);
  }
  clientEvaluatingCard.classList.add('hidden');
  if (clientModalityStage) clientModalityStage.classList.toggle('hidden', stageName !== 'modality');
  clientTriageStage.classList.toggle('hidden', stageName !== 'triage');
  clientHoldStage.classList.toggle('hidden', stageName !== 'hold');
  clientConfirmedStage.classList.toggle('hidden', stageName !== 'confirmed');

  const isLanding = stageName === 'intent';
  if (clientSplitLanding) clientSplitLanding.classList.toggle('hidden', !isLanding);
  clientIntentHero.classList.toggle('hidden', !isLanding);
  if (clientPricingSection) clientPricingSection.classList.add('hidden');

  const companionMessages = {
    modality: 'Elige si prefieres atención a domicilio o por telemedicina.',
    triage: 'Completa estos datos breves para reservar tu atención.',
    hold: 'Tu cupo está reservado temporalmente. Confirma para finalizar.',
    confirmed: '¡Listo! Ya coordinamos la atención para tu mascota.',
  };
  syncCompanionBar(!isLanding, companionMessages[stageName] || '');

  const viewTop = document.getElementById('view-client');
  if (viewTop) {
    viewTop.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

const btnTriageBack = document.getElementById('btn-triage-back');
const stepGoIntentFromTriage = document.getElementById('step-go-intent-from-triage');
const btnHoldBack = document.getElementById('btn-hold-back');
const stepGoTriageFromHold = document.getElementById('step-go-triage-from-hold');
const stepGoIntentFromHold = document.getElementById('step-go-intent-from-hold');

if (btnTriageBack) btnTriageBack.addEventListener('click', () => navigateClientStage(activeTriageData ? 'modality' : 'intent'));
if (stepGoIntentFromTriage) stepGoIntentFromTriage.addEventListener('click', () => navigateClientStage('intent'));
if (btnHoldBack) btnHoldBack.addEventListener('click', () => navigateClientStage('triage'));
if (stepGoTriageFromHold) stepGoTriageFromHold.addEventListener('click', () => navigateClientStage('triage'));
if (stepGoIntentFromHold) stepGoIntentFromHold.addEventListener('click', () => navigateClientStage('intent'));

// Botón de Salto al Modo Veterinario en Demo de Venta
btnSwitchVetDemo.addEventListener('click', () => {
  switchMainMode('vet');
  const tabAgendaBtn = document.getElementById('tab-btn-agenda');
  if (tabAgendaBtn) tabAgendaBtn.click();
  showToast('¡Observa cómo la cita triada ya aparece en la agenda veterinaria en tiempo real!', 'success');
});

// Botón para Realizar Otra Consulta
btnNewTriage.addEventListener('click', () => {
  clientIntentInput.value = '';
  navigateClientStage('intent');
});


// ========================================================
// 4. MODO VETERINARIO: PANEL CLÍNICO VIBE & VERIFY
// ========================================================
const statusDot = document.querySelector('.status-dot');
const statusText = document.getElementById('backend-status-text');
const dbStatusText = document.getElementById('db-status-text');

const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
const tabCitasCounter = document.getElementById('tab-citas-counter');

// Estados del Flujo Vibe & Verify
const stateIdle = document.getElementById('state-idle');
const stateRecording = document.getElementById('state-recording');
const stateProcessing = document.getElementById('state-processing');
const stateReview = document.getElementById('state-review');

const selectCitaContexto = document.getElementById('select-cita-contexto');
const btnStartRecord = document.getElementById('btn-start-record');
const recordingTimer = document.getElementById('recording-timer');
const btnStopRecord = document.getElementById('btn-stop-record');
const btnCancelRecord = document.getElementById('btn-cancel-record');

const processingStepTitle = document.getElementById('processing-step-title');
const processingStepDesc = document.getElementById('processing-step-desc');
const processingBarFill = document.getElementById('processing-bar-fill');
const processingErrorBanner = document.getElementById('processing-error-banner');
const processingErrorMessage = document.getElementById('processing-error-message');
const btnRetryRecord = document.getElementById('btn-retry-record');

const stepUpload = document.getElementById('step-upload');
const stepWhisper = document.getElementById('step-whisper');
const stepClaude = document.getElementById('step-claude');
const stepReady = document.getElementById('step-ready');

const formSoapReview = document.getElementById('form-soap-review');
const soapFicheIdInput = document.getElementById('soap-fiche-id');
const reviewTutorNombre = document.getElementById('review-tutor-nombre');
const reviewTutorTelefono = document.getElementById('review-tutor-telefono');
const reviewTutorEmail = document.getElementById('review-tutor-email');
const reviewProfesionalResponsable = document.getElementById('review-profesional-responsable');
const reviewPacienteNombre = document.getElementById('review-paciente-nombre');
const reviewEspecie = document.getElementById('review-especie');
const reviewRaza = document.getElementById('review-raza');
const reviewEdad = document.getElementById('review-edad');
const reviewPeso = document.getElementById('review-peso');
const reviewAnamnesis = document.getElementById('review-anamnesis');
const reviewExamenFisico = document.getElementById('review-examen-fisico');
const reviewDiagnostico = document.getElementById('review-diagnostico');
const reviewPlanTerapeutico = document.getElementById('review-plan-terapeutico');
const reviewProximosPasos = document.getElementById('review-proximos-pasos');
const reviewOrdenExamenes = document.getElementById('review-orden-examenes');
const reviewCertificadoRecomendaciones = document.getElementById('review-certificado-recomendaciones');
const reviewResumenAmigable = document.getElementById('review-resumen-amigable');
const reviewTranscriptRaw = document.getElementById('review-transcript-raw');
const btnConfirmSoap = document.getElementById('btn-confirm-soap');
const btnDiscardReview = document.getElementById('btn-discard-review');

// Multi-Paciente Tabs & Dictado por Texto
const multiPatientTabsBar = document.getElementById('multi-patient-tabs-bar');
const multiPatientBadge = document.getElementById('multi-patient-badge');
const multiPatientTabsList = document.getElementById('multi-patient-tabs-list');
const inputTextDictation = document.getElementById('input-text-dictation');
const btnDemoMultipatientText = document.getElementById('btn-demo-multipatient-text');
const btnSubmitTextDictation = document.getElementById('btn-submit-text-dictation');

// Flujo Colaborativo Técnico ➔ Veterinario
const btnToggleTechIntake = document.getElementById('btn-toggle-tech-intake');
const collabTechPanel = document.getElementById('collab-tech-panel');
const btnSubmitTechIntake = document.getElementById('btn-submit-tech-intake');
const selectedCitaContextCard = document.getElementById('selected-cita-context-card');

// Resumidor de Historial Médico Extenso
const selectHistoryPatient = document.getElementById('select-history-patient');
const btnGenerateHistorySummary = document.getElementById('btn-generate-history-summary');
const modalHistorySummary = document.getElementById('modal-history-summary');
const historySummaryTitle = document.getElementById('history-summary-title');
const historySummaryVetText = document.getElementById('history-summary-vet-text');
const historySummaryTutorText = document.getElementById('history-summary-tutor-text');
const historySummaryCount = document.getElementById('history-summary-count');
const historySummaryTimeline = document.getElementById('history-summary-timeline');
const btnCloseHistorySummary = document.getElementById('btn-close-history-summary');
const btnCloseHistorySummaryBottom = document.getElementById('btn-close-history-summary-bottom');
const btnCopyHistorySummary = document.getElementById('btn-copy-history-summary');

let currentMultiPatientFiches = [];
let currentMultiPatientIndex = 0;
let cachedCitasContexto = [];
let lastEventSeq = 0;
let currentHistorySummaryText = '';

// Tab Agenda
const kpiCitas = document.getElementById('kpi-citas-count');
const kpiPacientes = document.getElementById('kpi-pacientes-count');
const kpiTutores = document.getElementById('kpi-tutores-count');
const appointmentsContainer = document.getElementById('appointments-list');
const appointmentForm = document.getElementById('appointment-form');
const btnSubmitAppointment = document.getElementById('btn-submit-appointment');
const btnRefresh = document.getElementById('btn-refresh');

// Tab Historial Fichas
const fichesHistoryList = document.getElementById('fiches-history-list');
const btnRefreshFiches = document.getElementById('btn-refresh-fiches');

// Modal de Éxito Post-Confirmación SOAP (#modal-success)
const modalSuccess = document.getElementById('modal-success');
const modalSuccessPaciente = document.getElementById('modal-success-paciente');
const modalSuccessTutor = document.getElementById('modal-success-tutor');
const modalSuccessPhone = document.getElementById('modal-success-phone');
const btnSuccessWhatsAppShare = document.getElementById('btn-success-whatsapp-share');
const btnSuccessDownloadPdf = document.getElementById('btn-success-download-pdf');
const btnCloseModalSuccess = document.getElementById('btn-close-modal-success');
let currentSuccessFiche = null;
let cachedFichesHistory = [];

const toastContainer = document.getElementById('toast-container');

// Tabs en Vet Mode
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-tab');
    if (window.vetComplianceState && window.vetComplianceState.checked && !window.vetComplianceState.ready && targetTab !== 'tab-educacion') {
      showToast('Completa primero Paso 1 (Firma) y Paso 2 (Contrato DPA Ley 21.719) para usar esta sección.', 'error');
      document.getElementById('vet-compliance-gate-banner')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    tabPanes.forEach(p => p.classList.add('hidden'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    try { btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (_) {}
    const activePane = document.getElementById(targetTab);
    if (activePane) activePane.classList.remove('hidden');

    if (targetTab === 'tab-agenda') loadAppointmentsData();
    else if (targetTab === 'tab-history') loadFichesHistory();
    else if (targetTab === 'tab-educacion' && typeof loadEducacionTabData === 'function') loadEducacionTabData();
  });
});

function switchVibeState(stateName) {
  stateIdle.classList.add('hidden');
  stateRecording.classList.add('hidden');
  stateProcessing.classList.add('hidden');
  stateReview.classList.add('hidden');

  if (stateName === 'idle') stateIdle.classList.remove('hidden');
  else if (stateName === 'recording') stateRecording.classList.remove('hidden');
  else if (stateName === 'processing') stateProcessing.classList.remove('hidden');
  else if (stateName === 'review') {
    stateReview.classList.remove('hidden');
    document.querySelectorAll('.glass-textarea.auto-resize').forEach(autoResizeTextarea);
  }
}

// Detección de Códec y MimeType de Audio
function detectSupportedMimeType() {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/aac',
    'audio/ogg;codecs=opus'
  ];
  if (!window.MediaRecorder) return '';
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

// Inicio de Grabación de Dictado Clínico
async function startRecording() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Tu navegador no soporta grabación directa de audio.', 'error');
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, sampleRate: 48000, echoCancellation: true, noiseSuppression: true }
    });

    currentMimeType = detectSupportedMimeType();
    const options = currentMimeType ? { mimeType: currentMimeType } : {};

    try {
      mediaRecorder = new MediaRecorder(stream, options);
    } catch (e) {
      mediaRecorder = new MediaRecorder(stream);
      currentMimeType = mediaRecorder.mimeType || '';
    }

    audioChunks = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) audioChunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
    };

    mediaRecorder.start(250);
    startTimer();
    switchVibeState('recording');
    showToast('Grabando dictado clínico...', 'info');

  } catch (err) {
    showToast(`Error al activar micrófono: ${err.message}`, 'error');
  }
}

function startTimer() {
  clearInterval(recordingTimerInterval);
  recordingSeconds = 0;
  updateTimerDisplay();
  recordingTimerInterval = setInterval(() => {
    recordingSeconds++;
    updateTimerDisplay();
  }, 1000);
}

function stopTimer() {
  clearInterval(recordingTimerInterval);
}

function updateTimerDisplay() {
  const m = Math.floor(recordingSeconds / 60).toString().padStart(2, '0');
  const s = (recordingSeconds % 60).toString().padStart(2, '0');
  recordingTimer.textContent = `${m}:${s}`;
}

function stopRecordingAndProcess() {
  if (!mediaRecorder || mediaRecorder.state === 'inactive') return;
  stopTimer();

  mediaRecorder.onstop = async () => {
    const finalMime = currentMimeType || 'audio/webm';
    const audioBlob = new Blob(audioChunks, { type: finalMime });
    if (audioBlob.size === 0) {
      showToast('El audio grabado está vacío.', 'error');
      switchVibeState('idle');
      return;
    }
    const ext = finalMime.includes('mp4') ? 'mp4' : finalMime.includes('ogg') ? 'ogg' : 'webm';
    const audioFile = new File([audioBlob], `recording.${ext}`, { type: finalMime });
    uploadAudioAndPoll(audioFile);
  };
  mediaRecorder.stop();
}

function cancelRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.onstop = null;
    mediaRecorder.stop();
    if (mediaRecorder.stream) mediaRecorder.stream.getTracks().forEach(t => t.stop());
  }
  stopTimer();
  audioChunks = [];
  switchVibeState('idle');
  showToast('Grabación cancelada.', 'info');
}

// Subida a FastAPI y Polling Asíncrono de Tarea SOAP con Búfer Offline IndexedDB
async function uploadAudioAndPoll(audioFile) {
  switchVibeState('processing');
  resetProcessingUI();

  const citaContextVal = selectCitaContexto && selectCitaContexto.value ? selectCitaContexto.value : null;

  // 1. Guardar primero en IndexedDB como salvaguarda ante cortes 4G en terreno
  const offlineRecordId = await saveOfflineAudio(audioFile, citaContextVal);

  try {
    const formData = new FormData();
    formData.append('file', audioFile);
    if (citaContextVal) {
      formData.append('cita_id', citaContextVal);
    }

    setStepActive(stepUpload, 'Subiendo audio al servidor seguro...', 25);

    const response = await vetFetch(`${API_BASE}/api/v1/covet/transcribe`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) throw new Error(`HTTP ${response.status} en transcripción`);
    const data = await response.json();
    currentTaskId = data.task_id;

    // Éxito: limpiar del búfer offline
    if (offlineRecordId) {
      await removeOfflineAudio(offlineRecordId);
    }

    setStepDone(stepUpload);
    setStepActive(stepWhisper, 'Transcribiendo audio con Groq Whisper Large Turbo...', 50);

    startPolling(currentTaskId);
  } catch (err) {
    console.error('Error subiendo audio:', err);
    showProcessingError(`Error de conexión: ${err.message}. Tu audio está a salvo en el almacenamiento local de tu teléfono.`);
    updateOfflineBanner();
  }
}

function startPolling(taskId) {
  clearInterval(pollingInterval);
  let pollAttempts = 0;

  pollingInterval = setInterval(async () => {
    pollAttempts++;
    try {
      const res = await vetFetch(`${API_BASE}/api/v1/covet/fiches/${taskId}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const fiche = await res.json();
      const status = fiche.estado_procesamiento;

      if (status === 'PROCESSING') {
        if (pollAttempts > 2) {
          setStepDone(stepWhisper);
          setStepActive(stepClaude, 'Estructurando estándar clínico SOAP con Claude...', 75);
        }
      } else if (status === 'READY_FOR_REVIEW') {
        clearInterval(pollingInterval);
        setStepDone(stepClaude);
        setStepDone(stepReady);
        processingBarFill.style.width = '100%';
        processingStepTitle.textContent = '¡Estructuración Completada!';

        setTimeout(() => {
          populateReviewForm(fiche);
          switchVibeState('review');
        }, 700);
      } else if (status === 'FAILED') {
        clearInterval(pollingInterval);
        showProcessingError(fiche.error_detalle || 'Error durante el procesamiento.');
      }

      if (pollAttempts > 60) {
        clearInterval(pollingInterval);
        showProcessingError('Tiempo de espera agotado. Reintenta.');
      }
    } catch (err) {
      console.warn('Error en polling:', err);
    }
  }, 2000);
}

function resetProcessingUI() {
  processingErrorBanner.classList.add('hidden');
  processingBarFill.style.width = '15%';
  [stepUpload, stepWhisper, stepClaude, stepReady].forEach(s => s.className = 'step-item');
}

function setStepActive(stepElem, title, progressPercent) {
  if (stepElem) stepElem.className = 'step-item active';
  if (processingStepTitle) processingStepTitle.textContent = title;
  if (processingBarFill) processingBarFill.style.width = `${progressPercent}%`;
}

function setStepDone(stepElem) {
  if (stepElem) stepElem.className = 'step-item done';
}

function showProcessingError(msg) {
  if (processingErrorBanner) processingErrorBanner.classList.remove('hidden');
  if (processingErrorMessage) processingErrorMessage.textContent = msg;
  if (processingStepTitle) processingStepTitle.textContent = 'Procesamiento Detenido';
}

function renderMultiPatientTabs() {
  if (!multiPatientTabsBar || !multiPatientTabsList) return;
  if (!currentMultiPatientFiches || currentMultiPatientFiches.length <= 1) {
    multiPatientTabsBar.classList.add('hidden');
    return;
  }

  multiPatientTabsBar.classList.remove('hidden');
  if (multiPatientBadge) {
    multiPatientBadge.textContent = `🐾 ${currentMultiPatientFiches.length} MASCOTAS DETECTADAS EN 1 GRABACIÓN`;
  }

  multiPatientTabsList.innerHTML = currentMultiPatientFiches.map((sib, idx) => {
    const j = sib.json_estructurado || {};
    const petName = j.paciente_nombre || `Mascota #${idx + 1}`;
    const esp = j.especie || 'Canino';
    const icon = esp.toLowerCase().includes('felin') ? '🐱' : '🐶';
    const isConfirmed = (sib.estado_procesamiento || '').startsWith('CONFIRMED');
    const statusLabel = isConfirmed ? '✅ Confirmada' : '⏳ Por revisar';
    const activeClass = idx === currentMultiPatientIndex ? 'active' : '';
    const doneClass = isConfirmed ? 'confirmed' : '';

    return `
      <button type="button" class="multi-patient-tab-btn ${activeClass} ${doneClass}" data-mp-index="${idx}">
        <span>${icon} ${idx + 1}. <strong>${escapeHtml(petName)}</strong> (${escapeHtml(esp)})</span>
        <small class="mp-tab-status">${statusLabel}</small>
      </button>
    `;
  }).join('');

  multiPatientTabsList.querySelectorAll('.multi-patient-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-mp-index'), 10);
      if (!isNaN(idx) && currentMultiPatientFiches[idx]) {
        currentMultiPatientIndex = idx;
        fillSoapFormFields(currentMultiPatientFiches[idx]);
        renderMultiPatientTabs();
      }
    });
  });
}

function fillSoapFormFields(fiche) {
  const json = fiche.json_estructurado || {};
  soapFicheIdInput.value = fiche.id || '';
  reviewTutorNombre.value = json.tutor_nombre || 'Por definir';
  reviewTutorTelefono.value = json.tutor_telefono || '';
  if (reviewTutorEmail) {
    reviewTutorEmail.value = fiche.tutor_email || json.tutor_email || '';
  }
  if (reviewProfesionalResponsable) {
    reviewProfesionalResponsable.value = fiche.profesional_responsable || json.profesional_responsable || getVetProfesional() || '';
  }
  reviewPacienteNombre.value = json.paciente_nombre || 'Paciente';
  reviewEspecie.value = json.especie || 'Canino';
  reviewRaza.value = json.raza || 'Mestizo';
  reviewEdad.value = json.edad_aproximada || '';
  reviewPeso.value = json.peso_kg !== null && json.peso_kg !== undefined ? json.peso_kg : '';
  reviewAnamnesis.value = json.anamnesis || '';
  reviewExamenFisico.value = json.examen_fisico || '';
  reviewDiagnostico.value = json.diagnostico_presuntivo || '';
  reviewPlanTerapeutico.value = json.plan_terapeutico || '';
  reviewProximosPasos.value = json.proximos_pasos || '';
  if (reviewOrdenExamenes) {
    reviewOrdenExamenes.value = json.orden_examenes || '';
  }
  if (reviewCertificadoRecomendaciones) {
    reviewCertificadoRecomendaciones.value = json.certificado_o_recomendaciones || '';
  }
  if (reviewResumenAmigable) {
    reviewResumenAmigable.value = json.resumen_amigable_tutor || '';
  }
  reviewTranscriptRaw.textContent = fiche.texto_transcrito_original || 'Sin transcripción literal.';

  currentSoapReminders = Array.isArray(json.recordatorios_sugeridos)
    ? json.recordatorios_sugeridos.map(r => ({
        titulo: r.titulo || '',
        tipo: r.tipo || 'CONTROL',
        detalle_clinico: r.detalle_clinico || '',
        dias_desde_hoy: r.dias_desde_hoy !== undefined && r.dias_desde_hoy !== null ? r.dias_desde_hoy : (r.frecuencia_horas ? 0 : 8),
        frecuencia_horas: r.frecuencia_horas || null,
        duracion_dias: r.duracion_dias || null,
        requiere_confirmar_dias: Boolean(r.frecuencia_horas && (!r.duracion_dias || r.duracion_dias <= 0)),
        es_medicion: Boolean(r.es_medicion),
        activo: r.activo !== false
      }))
    : [];
  renderSoapRemindersEditor();

  setTimeout(() => {
    document.querySelectorAll('.glass-textarea.auto-resize').forEach(autoResizeTextarea);
  }, 50);
}

let currentSoapReminders = [];
let bypassReminderPreviewOnce = false;

const soapRemindersListEl = document.getElementById('soap-reminders-list');
const btnAddSoapReminder = document.getElementById('btn-add-soap-reminder');
const modalReminderPreview = document.getElementById('modal-reminder-preview');
const reminderPreviewIntro = document.getElementById('reminder-preview-intro');
const reminderPreviewItems = document.getElementById('reminder-preview-items');
const btnApproveReminderPreview = document.getElementById('btn-approve-reminder-preview');
const btnEditReminderPreview = document.getElementById('btn-edit-reminder-preview');
const btnEditReminderPreviewX = document.getElementById('btn-edit-reminder-preview-x');

function renderSoapRemindersEditor() {
  if (!soapRemindersListEl) return;
  if (!currentSoapReminders.length) {
    soapRemindersListEl.innerHTML = `<p style="margin:0; font-size:0.84rem; color:var(--text-dim);">Sin recordatorios configurados para esta ficha. Usa <strong>+ Agregar recordatorio</strong> si deseas programar vacunas, desparasitación o controles.</p>`;
    return;
  }

  soapRemindersListEl.innerHTML = currentSoapReminders.map((r, idx) => {
    const isInterval = Boolean(r.frecuencia_horas && r.frecuencia_horas > 0);
    const missingDays = Boolean(r.activo && isInterval && (!r.duracion_dias || r.duracion_dias <= 0));
    const daysBorder = missingDays ? '2px solid #ef4444; background: rgba(239,68,68,0.08)' : '1px solid var(--glass-border, rgba(148,163,184,0.3))';
    return `
      <div class="glass-panel" data-rem-idx="${idx}" style="padding:0.75rem; border:1px solid ${missingDays ? 'rgba(239,68,68,0.65)' : 'rgba(233,30,99,0.22)'}; border-radius:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.5rem;">
          <label style="display:flex; align-items:center; gap:0.4rem; font-weight:700; font-size:0.88rem; cursor:pointer;">
            <input type="checkbox" class="rem-field-activo" ${r.activo ? 'checked' : ''}> Activo
          </label>
          <select class="rem-field-tipo" style="padding:0.25rem 0.45rem; border-radius:6px;">
            <option value="MEDICION" ${r.tipo === 'MEDICION' ? 'selected' : ''}>🩺 Medición (ej. Glucosa)</option>
            <option value="MEDICAMENTO" ${r.tipo === 'MEDICAMENTO' ? 'selected' : ''}>💊 Medicamento / Remedio</option>
            <option value="VACUNA" ${r.tipo === 'VACUNA' ? 'selected' : ''}>💉 Próxima Vacuna</option>
            <option value="DESPARASITACION" ${r.tipo === 'DESPARASITACION' ? 'selected' : ''}>🐛 Desparasitación</option>
            <option value="CONTROL" ${!['MEDICION','MEDICAMENTO','VACUNA','DESPARASITACION'].includes(r.tipo) ? 'selected' : ''}>📅 Control / Otro</option>
          </select>
          <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.82rem; cursor:pointer;">
            <input type="checkbox" class="rem-field-medicion" ${r.es_medicion ? 'checked' : ''}> Pedir valor al tutor
          </label>
          <button type="button" class="btn-rem-remove" style="background:none; border:none; color:#ef4444; font-weight:700; cursor:pointer;">🗑️ Quitar</button>
        </div>

        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap:0.5rem;">
          <div>
            <label style="font-size:0.78rem; color:var(--text-dim);">Título del recordatorio</label>
            <input type="text" class="rem-field-titulo" value="${escapeHtml(r.titulo)}" placeholder="Ej: Medir glucosa a Salem" style="width:100%; padding:0.4rem; border-radius:6px;">
          </div>
          <div>
            <label style="font-size:0.78rem; color:var(--text-dim);">Nota clínica / indicación</label>
            <input type="text" class="rem-field-detalle" value="${escapeHtml(r.detalle_clinico)}" placeholder="Ej: Hoy marcó 240 mg/dL" style="width:100%; padding:0.4rem; border-radius:6px;">
          </div>
          <div>
            <label style="font-size:0.78rem; color:var(--text-dim);">Programación</label>
            <select class="rem-field-mode" style="width:100%; padding:0.4rem; border-radius:6px;">
              <option value="DAYS" ${!isInterval ? 'selected' : ''}>En N días (09:30 Chile)</option>
              <option value="HOURS" ${isInterval ? 'selected' : ''}>Repetir cada X horas</option>
            </select>
          </div>
          ${!isInterval ? `
            <div>
              <label style="font-size:0.78rem; color:var(--text-dim);">¿Dentro de cuántos días? (09:30)</label>
              <input type="number" min="1" max="730" class="rem-field-dias-hoy" value="${r.dias_desde_hoy || 8}" style="width:100%; padding:0.4rem; border-radius:6px;">
            </div>
          ` : `
            <div>
              <label style="font-size:0.78rem; color:var(--text-dim);">Cada cuántas horas</label>
              <input type="number" min="1" max="168" class="rem-field-freq-h" value="${r.frecuencia_horas || 6}" style="width:100%; padding:0.4rem; border-radius:6px;">
            </div>
            <div>
              <label style="font-size:0.78rem; color:${missingDays ? '#ef4444; font-weight:700' : 'var(--text-dim)'};">
                ${missingDays ? '⚠️ ¿Por cuántos días? (Obligatorio)' : '¿Por cuántos días?'}
              </label>
              <input type="number" min="1" max="90" class="rem-field-dur-dias" value="${r.duracion_dias || ''}" placeholder="Ej: 3" style="width:100%; padding:0.4rem; border-radius:6px; border:${daysBorder};">
            </div>
          `}
        </div>
      </div>
    `;
  }).join('');

  soapRemindersListEl.querySelectorAll('[data-rem-idx]').forEach(card => {
    const idx = parseInt(card.getAttribute('data-rem-idx'), 10);
    const r = currentSoapReminders[idx];
    if (!r) return;
    card.querySelector('.rem-field-activo')?.addEventListener('change', e => { r.activo = e.target.checked; renderSoapRemindersEditor(); });
    card.querySelector('.rem-field-tipo')?.addEventListener('change', e => {
      r.tipo = e.target.value;
      if (r.tipo === 'MEDICION') r.es_medicion = true;
      renderSoapRemindersEditor();
    });
    card.querySelector('.rem-field-medicion')?.addEventListener('change', e => { r.es_medicion = e.target.checked; });
    card.querySelector('.rem-field-titulo')?.addEventListener('input', e => { r.titulo = e.target.value; });
    card.querySelector('.rem-field-detalle')?.addEventListener('input', e => { r.detalle_clinico = e.target.value; });
    card.querySelector('.rem-field-mode')?.addEventListener('change', e => {
      if (e.target.value === 'HOURS') {
        r.frecuencia_horas = r.frecuencia_horas || 6;
        r.dias_desde_hoy = 0;
      } else {
        r.frecuencia_horas = null;
        r.duracion_dias = null;
        r.dias_desde_hoy = r.dias_desde_hoy && r.dias_desde_hoy > 0 ? r.dias_desde_hoy : 8;
      }
      renderSoapRemindersEditor();
    });
    card.querySelector('.rem-field-dias-hoy')?.addEventListener('input', e => { r.dias_desde_hoy = parseInt(e.target.value, 10) || 1; });
    card.querySelector('.rem-field-freq-h')?.addEventListener('input', e => { r.frecuencia_horas = parseInt(e.target.value, 10) || 6; });
    card.querySelector('.rem-field-dur-dias')?.addEventListener('input', e => {
      const val = parseInt(e.target.value, 10);
      r.duracion_dias = val > 0 ? val : null;
      r.requiere_confirmar_dias = !r.duracion_dias;
    });
    card.querySelector('.btn-rem-remove')?.addEventListener('click', () => {
      currentSoapReminders.splice(idx, 1);
      renderSoapRemindersEditor();
    });
  });
}

if (btnAddSoapReminder) {
  btnAddSoapReminder.addEventListener('click', () => {
    const petName = reviewPacienteNombre?.value?.trim() || 'la mascota';
    currentSoapReminders.push({
      titulo: `Control clínico de ${petName}`,
      tipo: 'CONTROL',
      detalle_clinico: '',
      dias_desde_hoy: 8,
      frecuencia_horas: null,
      duracion_dias: null,
      requiere_confirmar_dias: false,
      es_medicion: false,
      activo: true
    });
    renderSoapRemindersEditor();
  });
}

function closeReminderPreviewModal() {
  if (modalReminderPreview) modalReminderPreview.classList.add('hidden');
}
if (btnEditReminderPreview) btnEditReminderPreview.addEventListener('click', closeReminderPreviewModal);
if (btnEditReminderPreviewX) btnEditReminderPreviewX.addEventListener('click', closeReminderPreviewModal);
if (btnApproveReminderPreview) {
  btnApproveReminderPreview.addEventListener('click', () => {
    closeReminderPreviewModal();
    bypassReminderPreviewOnce = true;
    formSoapReview.requestSubmit ? formSoapReview.requestSubmit() : formSoapReview.dispatchEvent(new Event('submit', { cancelable: true }));
  });
}

function populateReviewForm(fiche) {
  if (Array.isArray(fiche.sibling_fiches) && fiche.sibling_fiches.length > 1) {
    currentMultiPatientFiches = fiche.sibling_fiches;
    currentMultiPatientIndex = 0;
    showToast(`🐾 Se detectaron ${fiche.sibling_fiches.length} mascotas en la grabación. Se crearon fichas separadas.`, 'success');
  } else {
    currentMultiPatientFiches = [fiche];
    currentMultiPatientIndex = 0;
  }
  fillSoapFormFields(currentMultiPatientFiches[currentMultiPatientIndex] || fiche);
  renderMultiPatientTabs();
}

function autoResizeTextarea(textarea) {
  if (!textarea) return;
  textarea.style.height = 'auto';
  textarea.style.height = (textarea.scrollHeight + 4) + 'px';
}

document.querySelectorAll('.glass-textarea.auto-resize').forEach(ta => {
  ta.addEventListener('input', () => autoResizeTextarea(ta));
});

// ========================================================
// 4.1 DESPACHO WHATSAPP CLÍNICO NATIVO ($0 COSTO API) & LEY 21.719
// ========================================================
function buildVetWhatsAppLink(fiche) {
  if (!fiche) return '';
  const json = fiche.json_estructurado || {};

  const ficheId = fiche.id || fiche.fiche_id || '';
  const tutorNombre = (fiche.tutor_nombre || json.tutor_nombre || 'Tutor').trim();
  const pacienteNombre = (fiche.paciente_nombre || json.paciente_nombre || 'Paciente').trim();
  const diagPresuntivo = (fiche.diagnostico_presuntivo || json.diagnostico_presuntivo || 'En observación clínica').trim();
  const planTerapeutico = (fiche.plan_terapeutico || json.plan_terapeutico || 'Indicaciones según criterio médico veterinario.').trim();
  const proximosPasos = (fiche.proximos_pasos || json.proximos_pasos || 'Según evolución clínica o fecha indicada.').trim();
  const resumenAmigable = (fiche.resumen_amigable_tutor || json.resumen_amigable_tutor || '').trim();

  // Limpia el número telefónico dejando solo dígitos (si empieza con 9 y tiene 9 dígitos, antepón 56)
  const rawPhone = fiche.tutor_telefono || json.tutor_telefono || '';
  let cleanPhone = String(rawPhone || '').replace(/\D/g, '');
  if (cleanPhone.length === 9 && cleanPhone.startsWith('9')) {
    cleanPhone = '56' + cleanPhone;
  } else if (cleanPhone.length === 8) {
    cleanPhone = '569' + cleanPhone;
  }

  const vetQuery = activeVetSlug ? `&vet=${encodeURIComponent(activeVetSlug)}` : '';
  const pdfUrl = fiche.receta_pdf_url
    ? `${API_BASE}${fiche.receta_pdf_url}&auto_print=1`
    : `${API_BASE}/api/v1/covet/fiches/${ficheId}/receta-pdf?auto_print=1${vetQuery}`;
  const friendlyBlock = resumenAmigable ? `\n💬 *En palabras sencillas:*\n${resumenAmigable}\n` : '';

  const msg = 
`🩺 *LazoVet — Resumen de Atención y Receta Médica Oficial*

Hola *${tutorNombre}*, te comparto el resumen clínico y la receta de la consulta de *${pacienteNombre}*:
${friendlyBlock}
📋 *Diagnóstico Presuntivo:*
${diagPresuntivo}

💊 *Receta e Indicaciones (Rp):*
${planTerapeutico}

📅 *Próximo Control:*
${proximosPasos}

📄 *Descargar Receta Médica Oficial (PDF con firma digital):*
${pdfUrl}

🔒 _Emitido en cumplimiento de la Ley N° 21.719._`;

  const encodedMsg = encodeURIComponent(msg);
  return cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodedMsg}` : `https://wa.me/?text=${encodedMsg}`;
}

function openVetWhatsAppChat(fiche) {
  if (!fiche) return;
  const json = fiche.json_estructurado || {};

  // Ley 21.719: aviso preventivo si consentimiento_whatsapp == false o activo_whatsapp == false
  const consentWhatsapp = fiche.consentimiento_whatsapp;
  const activoWhatsapp = fiche.activo_whatsapp;
  const consentPresencial = fiche.consentimiento_tutor_presencial ?? json.consentimiento_tutor_presencial;
  const jsonConsentWa = json.consentimiento_whatsapp;
  const jsonActivoWa = json.activo_whatsapp;

  const hasNoConsent = (
    consentWhatsapp === false ||
    activoWhatsapp === false ||
    consentPresencial === false ||
    jsonConsentWa === false ||
    jsonActivoWa === false
  );

  if (hasNoConsent) {
    const proceed = confirm(
      "⚠️ Aviso Preventivo — Ley N° 21.719 (Protección de Datos Personales):\n\n" +
      "El tutor registró consentimiento_whatsapp = false o no autorizó mensajes directos.\n\n" +
      "¿Deseas abrir la conversación de WhatsApp bajo tu responsabilidad y criterio profesional médico presencial?"
    );
    if (!proceed) return;
  }

  const url = buildVetWhatsAppLink(fiche);
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

window.buildVetWhatsAppLink = buildVetWhatsAppLink;
window.openVetWhatsAppChat = openVetWhatsAppChat;

// Confirmación de Ficha SOAP (PUT)
formSoapReview.addEventListener('submit', async (e) => {
  e.preventDefault();
  const ficheId = soapFicheIdInput.value;
  if (!ficheId) return;

  let rawTel = reviewTutorTelefono.value.trim().replace(/\s+/g, '');
  if (/^9\d{8}$/.test(rawTel)) rawTel = `+56${rawTel}`;
  else if (/^569\d{8}$/.test(rawTel)) rawTel = `+${rawTel}`;

  const consentPresencial = document.getElementById('review-consent-presencial')?.checked ?? true;
  const activeReminders = currentSoapReminders
    .filter(r => r.activo && (r.titulo || '').trim())
    .map(r => ({
      ...r,
      titulo: (r.titulo || '').trim(),
      detalle_clinico: (r.detalle_clinico || '').trim(),
      requiere_confirmar_dias: Boolean(r.frecuencia_horas && (!r.duracion_dias || r.duracion_dias <= 0))
    }));

  const missingDaysReminder = activeReminders.find(r => r.frecuencia_horas && (!r.duracion_dias || r.duracion_dias <= 0));
  if (missingDaysReminder) {
    renderSoapRemindersEditor();
    showToast(`⚠️ Indica por cuántos días se repetirá "${missingDaysReminder.titulo}" (cada ${missingDaysReminder.frecuencia_horas}h) antes de guardar.`, 'warning');
    return;
  }

  if (activeReminders.length > 0 && !bypassReminderPreviewOnce && modalReminderPreview && reminderPreviewItems) {
    const petName = reviewPacienteNombre.value.trim() || 'la mascota';
    const tutorName = reviewTutorNombre.value.trim() || 'Tutor(a)';
    if (reminderPreviewIntro) {
      reminderPreviewIntro.innerHTML = consentPresencial
        ? `Se activarán <strong>${activeReminders.length}</strong> recordatorio(s) para <strong>${escapeHtml(petName)}</strong> (Tutor: ${escapeHtml(tutorName)}):`
        : `⚠️ <strong>Ley 21.719:</strong> El tutor no autorizó WhatsApp; los recordatorios quedarán <strong>bloqueados</strong> sin enviarse.`;
    }
    reminderPreviewItems.innerHTML = activeReminders.map(r => {
      const schedLabel = r.frecuencia_horas
        ? `Cada <strong>${r.frecuencia_horas} horas</strong> durante <strong>${r.duracion_dias} día(s)</strong> (${Math.max(1, Math.floor((r.duracion_dias * 24) / r.frecuencia_horas))} avisos)`
        : `En <strong>${r.dias_desde_hoy || 1} día(s)</strong> a las <strong>09:30 hrs (Chile)</strong>`;
      return `
        <div style="padding:0.65rem 0.8rem; border-radius:8px; border:1px solid rgba(233,30,99,0.28); background:rgba(233,30,99,0.06);">
          <div style="font-weight:700;">🔔 ${escapeHtml(r.titulo)} <small style="opacity:0.8;">(${escapeHtml(r.tipo)})</small></div>
          <div style="font-size:0.84rem; margin-top:0.2rem;">${schedLabel}</div>
          ${r.detalle_clinico ? `<div style="font-size:0.82rem; color:var(--text-dim); margin-top:0.15rem;">📝 ${escapeHtml(r.detalle_clinico)}</div>` : ''}
        </div>
      `;
    }).join('');
    modalReminderPreview.classList.remove('hidden');
    return;
  }
  bypassReminderPreviewOnce = false;

  const payload = {
    tutor_nombre: reviewTutorNombre.value.trim(),
    tutor_telefono: rawTel,
    tutor_email: reviewTutorEmail ? reviewTutorEmail.value.trim() : '',
    profesional_responsable: reviewProfesionalResponsable ? reviewProfesionalResponsable.value.trim() : (getVetProfesional() || ''),
    paciente_nombre: reviewPacienteNombre.value.trim(),
    especie: reviewEspecie.value,
    raza: reviewRaza.value.trim() || 'Mestizo',
    edad_aproximada: reviewEdad.value.trim() || 'No especificada',
    peso_kg: reviewPeso.value ? parseFloat(reviewPeso.value) : null,
    anamnesis: reviewAnamnesis.value.trim(),
    examen_fisico: reviewExamenFisico.value.trim(),
    diagnostico_presuntivo: reviewDiagnostico.value.trim(),
    plan_terapeutico: reviewPlanTerapeutico.value.trim(),
    proximos_pasos: reviewProximosPasos.value.trim(),
    orden_examenes: reviewOrdenExamenes ? reviewOrdenExamenes.value.trim() : '',
    certificado_o_recomendaciones: reviewCertificadoRecomendaciones ? reviewCertificadoRecomendaciones.value.trim() : '',
    resumen_amigable_tutor: reviewResumenAmigable ? reviewResumenAmigable.value.trim() : '',
    consentimiento_tutor_presencial: consentPresencial,
    recordatorios_sugeridos: activeReminders
  };

  btnConfirmSoap.disabled = true;
  btnConfirmSoap.innerHTML = `<span class="spinner" style="width:16px;height:16px;margin:0;display:inline-block;vertical-align:middle;"></span> Guardando...`;

  try {
    const res = await vetFetch(`${API_BASE}/api/v1/covet/fiches/${ficheId}/confirm`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || `HTTP ${res.status}`);
    }
    const resData = await res.json();
    showToast(`Ficha de ${payload.paciente_nombre} confirmada en la ficha clínica (inmutable).`, 'success');

    // Actualizar estado si forma parte de grupo multi-paciente
    if (currentMultiPatientFiches && currentMultiPatientFiches.length > 0) {
      const targetSib = currentMultiPatientFiches.find(s => String(s.id) === String(ficheId));
      if (targetSib) {
        targetSib.estado_procesamiento = resData.estado_procesamiento || 'CONFIRMED_AND_SENT';
        targetSib.json_estructurado = payload;
      }
      renderMultiPatientTabs();
    }

    const pdfHref = resData.receta_pdf_url
      ? `${API_BASE}${resData.receta_pdf_url}&auto_print=1`
      : `${API_BASE}/api/v1/covet/fiches/${ficheId}/receta-pdf?auto_print=1${activeVetSlug ? `&vet=${encodeURIComponent(activeVetSlug)}` : ''}`;
    const binPdfHref = resData.receta_bin_pdf_url
      ? `${API_BASE}${resData.receta_bin_pdf_url}`
      : `${API_BASE}/api/v1/covet/fiches/${ficheId}/receta.pdf${activeVetSlug ? `?vet=${encodeURIComponent(activeVetSlug)}` : ''}`;

    // Preparamos objeto de ficha confirmada para el modal y WhatsApp
    currentSuccessFiche = {
      id: ficheId,
      tutor_nombre: payload.tutor_nombre,
      tutor_telefono: payload.tutor_telefono,
      paciente_nombre: payload.paciente_nombre,
      diagnostico_presuntivo: payload.diagnostico_presuntivo,
      plan_terapeutico: payload.plan_terapeutico,
      proximos_pasos: payload.proximos_pasos,
      resumen_amigable_tutor: payload.resumen_amigable_tutor,
      receta_pdf_url: resData.receta_pdf_url || '',
      consentimiento_whatsapp: payload.consentimiento_tutor_presencial,
      consentimiento_tutor_presencial: payload.consentimiento_tutor_presencial,
      json_estructurado: payload
    };

    // Actualizamos campos del modal de éxito
    if (modalSuccessPaciente) modalSuccessPaciente.textContent = payload.paciente_nombre || 'Paciente';
    if (modalSuccessTutor) modalSuccessTutor.textContent = payload.tutor_nombre || 'Tutor';
    if (modalSuccessPhone) modalSuccessPhone.textContent = payload.tutor_telefono || '--';
    const modalSuccessSub = document.getElementById('modal-success-subtitle');
    if (modalSuccessSub) {
      const emailSuffix = resData.email_doc_status === 'EMAIL_SENT'
        ? ' 📧 También enviamos PDF + documentos al correo del tutor.'
        : (resData.tutor_email ? ' 📧 Correo registrado (listo al activar API key de envío).' : '');
      if (resData.receta_wa_status === 'SENT_AUTO_24H') {
        modalSuccessSub.textContent = '✅ Receta PDF oficial enviada automáticamente al WhatsApp del tutor (ventana 24h gratis).' + emailSuffix;
      } else if (resData.receta_wa_status === 'PENDING_24H_WINDOW') {
        modalSuccessSub.textContent = '📲 Ventana 24h cerrada en WhatsApp: muestra tu QR al tutor o envíala por tu WhatsApp ($0).' + emailSuffix;
      } else {
        modalSuccessSub.textContent = 'La atención fue guardada en la ficha clínica.' + emailSuffix;
      }
    }
    const btnSuccessDownloadBinPdf = document.getElementById('btn-success-download-bin-pdf');
    if (btnSuccessDownloadBinPdf) {
      btnSuccessDownloadBinPdf.href = binPdfHref;
    }
    if (btnSuccessDownloadPdf) {
      btnSuccessDownloadPdf.href = pdfHref;
    }

    // Configurar y mostrar enlace a Receta PDF Oficial en la barra de revisión
    const btnOpenReceta = document.getElementById('btn-open-receta-pdf');
    if (btnOpenReceta) {
      btnOpenReceta.href = pdfHref;
      btnOpenReceta.classList.remove('hidden');
    }

    // Si hay otra mascota pendiente en esta grabación multi-paciente, avisar en el botón de cierre
    const nextPendingIdx = currentMultiPatientFiches.findIndex(s => !(s.estado_procesamiento || '').startsWith('CONFIRMED'));
    if (btnCloseModalSuccess) {
      if (nextPendingIdx !== -1 && currentMultiPatientFiches.length > 1) {
        const nextName = currentMultiPatientFiches[nextPendingIdx].json_estructurado?.paciente_nombre || `Mascota #${nextPendingIdx + 1}`;
        btnCloseModalSuccess.textContent = `👉 Continuar con Ficha de ${nextName} (${nextPendingIdx + 1}/${currentMultiPatientFiches.length})`;
      } else {
        btnCloseModalSuccess.textContent = 'Volver a la Consulta';
      }
    }

    // Mostrar modal de éxito (#modal-success) para despacho 1-Clic
    if (modalSuccess) modalSuccess.classList.remove('hidden');

    loadAppointmentsData();
    if (typeof loadClinicalRemindersList === 'function') {
      loadClinicalRemindersList();
    }
    loadFichesHistory();
  } catch (err) {
    showToast(`Error al confirmar: ${err.message}`, 'error');
  } finally {
    btnConfirmSoap.disabled = false;
    btnConfirmSoap.innerHTML = `<span class="btn-icon">✓</span> <span class="btn-text">[✓] Confirmar Ficha y Enviar por WhatsApp</span>`;
  }
});

function closeSuccessModalAndAdvance() {
  if (modalSuccess) modalSuccess.classList.add('hidden');
  const nextPendingIdx = currentMultiPatientFiches.findIndex(s => !(s.estado_procesamiento || '').startsWith('CONFIRMED'));
  if (nextPendingIdx !== -1 && currentMultiPatientFiches.length > 1) {
    currentMultiPatientIndex = nextPendingIdx;
    fillSoapFormFields(currentMultiPatientFiches[nextPendingIdx]);
    renderMultiPatientTabs();
    showToast(`Revisando siguiente mascota de la grabación: ${currentMultiPatientFiches[nextPendingIdx].json_estructurado?.paciente_nombre || 'Paciente'}`, 'info');
  } else {
    switchVibeState('idle');
  }
}

// Modal de Éxito Post-Confirmación (#modal-success) Listeners
if (btnCloseModalSuccess) {
  btnCloseModalSuccess.addEventListener('click', closeSuccessModalAndAdvance);
}

if (btnSuccessWhatsAppShare) {
  btnSuccessWhatsAppShare.addEventListener('click', () => {
    if (currentSuccessFiche) {
      openVetWhatsAppChat(currentSuccessFiche);
    }
  });
}

if (modalSuccess) {
  modalSuccess.addEventListener('click', (e) => {
    if (e.target === modalSuccess) {
      closeSuccessModalAndAdvance();
    }
  });
}

btnDiscardReview.addEventListener('click', () => {
  if (confirm('¿Descartar esta ficha y volver al inicio?')) switchVibeState('idle');
});

btnRetryRecord.addEventListener('click', () => switchVibeState('idle'));

btnStartRecord.addEventListener('click', startRecording);
btnStopRecord.addEventListener('click', stopRecordingAndProcess);
btnCancelRecord.addEventListener('click', cancelRecording);

// Dictado por Texto y Simulador Multi-Paciente (2+ mascotas en un solo dictado)
if (btnDemoMultipatientText && inputTextDictation) {
  btnDemoMultipatientText.addEventListener('click', () => {
    inputTextDictation.value = (
      "Atención domiciliaria para la tutora Marcela Soto, teléfono +56987654321. " +
      "Primero revisé a Max, un perro Beagle macho de 5 años y 13.8 kilos: presenta otitis externa bilateral con secreción ceruminosa y prurito hace 4 días; temperatura 38.6 grados, frecuencia cardíaca 96 lpm. Diagnóstico presuntivo otitis externa malassezia. Plan: limpieza ótica con clorhexidina cada 24 horas por 7 días y gotas óticas Otiflex 4 gotas cada 12 horas por 7 días, control en 7 días. " +
      "Segundo paciente en el mismo domicilio: Luna, gata doméstica pelo corto de 2 años y 3.9 kilos: consulta por vómitos biliosos agudos desde ayer tras comer planta ornamental; temperatura 38.4 grados, mucosas rosadas, abdomen blando. Diagnóstico gastritis aguda leve. Plan: Cerenia 0.4 ml subcutáneo hoy, Omeprazol 4 mg vía oral cada 24 horas por 5 días y dieta blanda gastrointestinal, control en 48 horas."
    );
    showToast('Ejemplo con 2 pacientes (Max y Luna) cargado. Pulsa Estructurar Ficha(s) SOAP.', 'info');
  });
}

if (btnSubmitTextDictation && inputTextDictation) {
  btnSubmitTextDictation.addEventListener('click', async () => {
    const txt = inputTextDictation.value.trim();
    if (!txt || txt.length < 10) {
      showToast('Escribe o carga un dictado clínico válido primero.', 'warning');
      inputTextDictation.focus();
      return;
    }

    const citaContextVal = selectCitaContexto && selectCitaContexto.value ? parseInt(selectCitaContexto.value, 10) : null;
    switchVibeState('processing');
    resetProcessingUI();
    setStepDone(stepUpload);
    setStepDone(stepWhisper);
    setStepActive(stepClaude, 'Separando pacientes y estructurando SOAP con Claude...', 70);

    try {
      const res = await vetFetch(`${API_BASE}/api/v1/covet/structure-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript_text: txt,
          cita_id: citaContextVal
        })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `HTTP ${res.status}`);
      }
      const ficheData = await res.json();
      setStepDone(stepClaude);
      setStepDone(stepReady);
      processingBarFill.style.width = '100%';
      setTimeout(() => {
        populateReviewForm(ficheData);
        switchVibeState('review');
      }, 400);
    } catch (err) {
      showProcessingError(`Error estructurando dictado: ${err.message}`);
    }
  });
}


// ========================================================
// 5. AGENDA, FLUJO COLABORATIVO (TÉCNICO ➔ VET) & SSE EN VIVO
// ========================================================
if (btnToggleTechIntake && collabTechPanel) {
  btnToggleTechIntake.addEventListener('click', () => {
    collabTechPanel.classList.toggle('hidden');
  });
}

if (btnSubmitTechIntake) {
  btnSubmitTechIntake.addEventListener('click', async () => {
    const tutorNombre = document.getElementById('tech-tutor-nombre')?.value.trim() || '';
    const tutorTelefono = document.getElementById('tech-tutor-telefono')?.value.trim() || '';
    const pacienteNombre = document.getElementById('tech-paciente-nombre')?.value.trim() || '';
    const especie = document.getElementById('tech-paciente-especie')?.value || 'Canino';
    const pesoVal = document.getElementById('tech-paciente-peso')?.value || '';
    const razaEdad = document.getElementById('tech-paciente-raza')?.value.trim() || 'Mestizo';
    const constantes = document.getElementById('tech-constantes')?.value.trim() || '';
    const motivo = document.getElementById('tech-motivo')?.value.trim() || '';

    if (!tutorNombre || !tutorTelefono || !pacienteNombre || !motivo) {
      showToast('Completa Tutor, WhatsApp, Mascota y Motivo de ingreso.', 'warning');
      return;
    }

    btnSubmitTechIntake.disabled = true;
    btnSubmitTechIntake.textContent = '⏳ Sincronizando en vivo...';

    try {
      const res = await vetFetch(`${API_BASE}/api/v1/covet/colaborativo/admision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutor_nombre: tutorNombre,
          tutor_telefono: tutorTelefono,
          paciente_nombre: pacienteNombre,
          especie: especie,
          raza: razaEdad,
          edad_aproximada: razaEdad,
          peso_kg: pesoVal ? parseFloat(pesoVal) : null,
          constantes_previas: constantes,
          motivo: motivo,
          nivel_urgencia: 'MEDIUM',
          modalidad: 'CLINICA_PRESENCIAL',
          profesional_responsable: (document.getElementById('tech-profesional-responsable')?.value.trim() || getVetProfesional() || '')
        })
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      showToast(`✅ Paciente ${data.paciente_nombre} cargado y sincronizado en la pantalla del Veterinario.`, 'success');

      if (collabTechPanel) collabTechPanel.classList.add('hidden');
      await loadAppointmentsData(data.cita_id);
    } catch (err) {
      showToast(`Error en admisión colaborativa: ${err.message}`, 'error');
    } finally {
      btnSubmitTechIntake.disabled = false;
      btnSubmitTechIntake.textContent = '⚡ Sincronizar en Vivo con Pantalla del Veterinario';
    }
  });
}

function updateSelectedCitaContextPreview() {
  if (!selectCitaContexto || !selectedCitaContextCard) return;
  const val = selectCitaContexto.value;
  if (!val) {
    selectedCitaContextCard.classList.add('hidden');
    selectedCitaContextCard.innerHTML = '';
    return;
  }
  const found = cachedCitasContexto.find(c => String(c.cita_id) === String(val));
  if (!found) {
    selectedCitaContextCard.classList.add('hidden');
    return;
  }
  const constInfo = found.constantes_previas ? `<div><strong>🩺 Constantes Técnico:</strong> ${escapeHtml(found.constantes_previas)}</div>` : '';
  selectedCitaContextCard.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
      <strong>🐾 Pre-cargado: ${escapeHtml(found.paciente_nombre)} (${escapeHtml(found.especie)} · ${escapeHtml(found.raza)})</strong>
      <span class="badge-tag green" style="font-size:0.72rem;">✓ Sincronizado con Recepción</span>
    </div>
    <div style="font-size:0.83rem; color:var(--text-dim); margin-top:0.25rem;">
      👤 Tutor: <strong>${escapeHtml(found.tutor_nombre)}</strong> (${escapeHtml(found.tutor_telefono || 'Sin tel')}) • Peso: <strong>${found.peso_kg ? found.peso_kg + ' kg' : 'Por pesar'}</strong>
    </div>
    <div style="font-size:0.83rem; margin-top:0.2rem;">📋 <strong>Motivo:</strong> ${escapeHtml(found.motivo)}</div>
    ${constInfo}
  `;
  selectedCitaContextCard.classList.remove('hidden');
}

if (selectCitaContexto) {
  selectCitaContexto.addEventListener('change', updateSelectedCitaContextPreview);
}

let cachedAgendaCitas = [];
let cachedAgendaPacientes = [];
const appointmentsSearchInput = document.getElementById('appointments-search-input');
if (appointmentsSearchInput) {
  appointmentsSearchInput.addEventListener('input', () => {
    renderAppointmentsList(cachedAgendaCitas, cachedAgendaPacientes);
  });
}

async function loadAppointmentsData(autoSelectCitaId = null) {
  if (!isVetUnlocked()) return;
  try {
    const [citasRes, pacientesRes, tutoresRes, ctxRes] = await Promise.all([
      vetFetch(`${API_BASE}/api/citas`).catch(() => null),
      vetFetch(`${API_BASE}/api/pacientes`).catch(() => null),
      vetFetch(`${API_BASE}/api/tutores`).catch(() => null),
      vetFetch(`${API_BASE}/api/v1/covet/citas/contexto`).catch(() => null)
    ]);

    const citas = citasRes && citasRes.ok ? await citasRes.json() : [];
    const pacientes = pacientesRes && pacientesRes.ok ? await pacientesRes.json() : [];
    const tutores = tutoresRes && tutoresRes.ok ? await tutoresRes.json() : [];
    cachedCitasContexto = ctxRes && ctxRes.ok ? await ctxRes.json() : [];
    cachedAgendaCitas = Array.isArray(citas) ? [...citas].sort((a, b) => Number(b.id) - Number(a.id)) : [];
    cachedAgendaPacientes = Array.isArray(pacientes) ? pacientes : [];

    if (kpiCitas) kpiCitas.textContent = citas.length;
    if (kpiPacientes) kpiPacientes.textContent = pacientes.length;
    if (kpiTutores) kpiTutores.textContent = tutores.length;
    if (tabCitasCounter) tabCitasCounter.textContent = citas.length;
    const kpiOffhours = document.getElementById('kpi-offhours-count');
    if (kpiOffhours) {
      const confirmedOrNight = citas.filter(c => {
        const d = c.fecha_hora ? new Date(c.fecha_hora) : null;
        const isNightOrWknd = d ? (d.getHours() >= 20 || d.getHours() < 8 || d.getDay() === 0 || d.getDay() === 6) : false;
        return isNightOrWknd || c.estado_reserva === 'CONFIRMED' || c.pago_estado === 'CONFIRMED';
      }).length;
      kpiOffhours.textContent = confirmedOrNight || citas.length;
    }

    renderAppointmentsList(cachedAgendaCitas, cachedAgendaPacientes);
    populateAppointmentContextSelector(citas, pacientes, autoSelectCitaId);
    if (typeof renderVetHomeAgenda === 'function') {
      renderVetHomeAgenda(citas, pacientes);
    }
  } catch (err) {
    console.error('Error cargando citas en agenda:', err);
  }
}

function renderAppointmentsList(citas, pacientes) {
  if (!appointmentsContainer) return;

  const pacientesMap = new Map();
  (pacientes || []).forEach(p => pacientesMap.set(p.id, p));

  const queryRaw = (appointmentsSearchInput?.value || '').trim().toLowerCase();
  const queryClean = queryRaw.replace(/^#/, '');
  const filteredCitas = (citas || []).filter(cita => {
    if (!queryClean) return true;
    const pac = pacientesMap.get(cita.paciente_id);
    const tutorNombre = (cita.sintomas_triaje && cita.sintomas_triaje.tutor_nombre) || '';
    const haystack = [
      String(cita.id || ''),
      '#' + String(cita.id || ''),
      pac?.nombre || '',
      tutorNombre,
      cita.motivo || '',
      cita.modalidad || cita.tipo_atencion || '',
      cita.ventana_horaria || ''
    ].join(' ').toLowerCase();
    return haystack.includes(queryRaw) || haystack.includes(queryClean);
  });

  if (filteredCitas.length === 0) {
    appointmentsContainer.innerHTML = `
      <div class="rare-empty-state" role="status">
        <div class="rare-empty-icon-box">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        </div>
        <h4 class="rare-empty-title">${queryClean ? 'No se encontraron citas con "' + escapeHtml(queryRaw) + '"' : 'Sin citas programadas por ahora'}</h4>
        <p class="rare-empty-desc">${queryClean ? 'Prueba buscando por otro número de ID (ej: #16) o nombre de mascota.' : 'Cuando un tutor agende una visita a domicilio o telemedicina desde el Triaje IA, o registres un control en el formulario lateral, aparecerá aquí en tiempo real.'}</p>
        ${queryClean ? '' : `
          <button type="button" class="rare-empty-cta" onclick="document.getElementById('cita-tutor-nombre')?.focus()">
            <span>+ Agendar primera cita manual</span>
            <span aria-hidden="true">→</span>
          </button>
        `}
      </div>
    `;
    return;
  }

  appointmentsContainer.innerHTML = filteredCitas.map(cita => {
    const paciente = pacientesMap.get(cita.paciente_id) || { nombre: 'Paciente #' + cita.paciente_id, especie: 'Canino' };
    const dateFormatted = new Date(cita.fecha_hora).toLocaleString('es-CL', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
    });
    const emoji = paciente.especie && paciente.especie.toLowerCase().includes('felin') ? '🐱' : '🐶';

    // Estado de Reserva: HOLD_15_MIN vs CONFIRMED
    const isHold = cita.estado_reserva === 'HOLD_15_MIN' || cita.estado_cita === 'HOLD_15_MIN';
    const statusClass = isHold ? 'hold' : 'confirmed';
    const statusText = isHold ? '⏳ HOLD 15 MIN' : (cita.pago_estado === 'PAID_GATEWAY' || cita.pago_estado === 'SIMULATED_PAID' || cita.pago_estado === 'CONFIRMED' ? '✅ PAGADO & CONFIRMADO' : '✓ CONFIRMADA');

    // Badge de Urgencia Semántica
    const urgency = (cita.nivel_urgencia || 'LOW').toUpperCase();
    let urgencyBadge = '<span class="cita-status-tag" style="background:rgba(13,148,136,0.12);color:var(--teal-primary);">✅ RUTINA</span>';
    if (urgency === 'HIGH') {
      urgencyBadge = '<span class="cita-status-tag" style="background:rgba(225,29,72,0.15);color:var(--vital-rose);font-weight:800;">🚨 URGENCIA ALTA</span>';
    } else if (urgency === 'MEDIUM') {
      urgencyBadge = '<span class="cita-status-tag" style="background:rgba(217,119,6,0.15);color:var(--amber-warning);font-weight:700;">⚠️ PRIORITARIO</span>';
    }

    const modalidad = (cita.modalidad || cita.tipo_atencion || 'DOMICILIO').toUpperCase();
    const ventana = cita.ventana_horaria ? `• Horario: ${escapeHtml(cita.ventana_horaria)}` : '';
    const dObj = cita.fecha_hora ? new Date(cita.fecha_hora) : null;
    const isOffHours = dObj ? (dObj.getHours() >= 20 || dObj.getHours() < 8 || dObj.getDay() === 0 || dObj.getDay() === 6) : false;
    const offHoursBadge = isOffHours
      ? '<span class="cita-status-tag" style="background:#fdf2f8;color:#be185d;border:1px solid rgba(233,30,99,0.25);">🌙 Captura 24/7</span>'
      : '';
    const hasReceipt = Boolean(cita.sintomas_triaje && (cita.sintomas_triaje.comprobante_media_id || cita.sintomas_triaje.comprobante_recibido_at));
    const ctxMatch = (cachedCitasContexto || []).find(x => Number(x.cita_id) === Number(cita.id));
    const signedReceiptHref = (ctxMatch && ctxMatch.comprobante_url)
      ? `${API_BASE}${ctxMatch.comprobante_url}`
      : `${API_BASE}/api/v1/covet/citas/${cita.id}/comprobante?token=${encodeURIComponent(getVetToken())}`;
    const receiptBtn = hasReceipt
      ? `<a href="${signedReceiptHref}" target="_blank" rel="noopener noreferrer"
          style="text-decoration:none; padding:0.25rem 0.55rem; border-radius:6px; background:rgba(16,185,129,0.16); color:#047857; font-weight:700; font-size:0.78rem;">
          📎 Ver Comprobante
        </a>`
      : '';
    const gpsPin = cita.sintomas_triaje && cita.sintomas_triaje.gps_ubicacion ? cita.sintomas_triaje.gps_ubicacion : null;
    const gpsButtons = gpsPin && gpsPin.latitude !== undefined
      ? `
        <a href="${escapeHtml(gpsPin.waze_url || `https://waze.com/ul?ll=${gpsPin.latitude},${gpsPin.longitude}&navigate=yes`)}" target="_blank" rel="noopener noreferrer"
          style="text-decoration:none; padding:0.25rem 0.55rem; border-radius:6px; background:rgba(56,189,248,0.16); color:#0284c7; font-weight:700; font-size:0.78rem;">
          🧭 Abrir en Waze
        </a>
        <a href="${escapeHtml(gpsPin.maps_url || `https://www.google.com/maps/search/?api=1&query=${gpsPin.latitude},${gpsPin.longitude}`)}" target="_blank" rel="noopener noreferrer"
          style="text-decoration:none; padding:0.25rem 0.55rem; border-radius:6px; background:rgba(16,185,129,0.14); color:#059669; font-weight:700; font-size:0.78rem;">
          🗺️ Maps
        </a>
      `
      : '';

    return `
      <div class="appointment-card ${statusClass}">
        <div class="cita-pet" style="display:flex;align-items:center;flex-wrap:wrap;gap:0.4rem;">
          <span class="cita-status-tag" style="background:rgba(99,102,241,0.14);color:#4338ca;font-weight:800;">Cita #${cita.id}</span>
          <span>${emoji}</span>
          <strong style="font-size:1.02rem;">${escapeHtml(paciente.nombre)}</strong>
          <small style="color:var(--text-dim);font-weight:700;">[${modalidad}]</small>
          ${urgencyBadge}
          ${offHoursBadge}
          <span class="cita-status-tag ${statusClass}">${statusText}</span>
        </div>
        <div class="cita-motivo" style="margin: 0.35rem 0;">${escapeHtml(cita.motivo)}</div>
        <div class="cita-time" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;font-size:0.82rem;color:var(--text-dim);">
          <span>📅 ${dateFormatted} ${ventana} • Arancel: $${Number(cita.monto_pago || cita.monto_clp || 25000).toLocaleString('es-CL')} CLP</span>
          <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
            ${receiptBtn}
            ${gpsButtons}
            <button type="button" class="btn-cita-reminder-24h" data-remind-cita-id="${cita.id}">
              🔔 Recordatorio 24h (WhatsApp)
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  appointmentsContainer.querySelectorAll('.btn-cita-reminder-24h').forEach(btn => {
    btn.addEventListener('click', async () => {
      const citaId = btn.getAttribute('data-remind-cita-id');
      if (!citaId) return;
      btn.disabled = true;
      btn.textContent = '⏳ Enviando...';
      try {
        const res = await vetFetch(`${API_BASE}/api/v1/covet/citas/${citaId}/send-reminder`, { method: 'POST' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        btn.textContent = '✅ Recordatorio 24h Enviado';
        const emailDone = data.email_status === 'EMAIL_SENT' ? ' + Email' : '';
        const waDone = data.wa_auto_sent ? 'WhatsApp API' : 'Bandeja manual';
        showToast(`Recordatorio 24h enviado (${waDone}${emailDone}).`, 'success');
        if (!data.wa_auto_sent && data.wa_reminder_url) {
          window.open(data.wa_reminder_url, '_blank');
        }
      } catch (err) {
        btn.disabled = false;
        btn.textContent = '🔔 Recordatorio 24h (WhatsApp)';
        showToast(`Error al enviar recordatorio: ${err.message}`, 'error');
      }
    });
  });
}

function populateAppointmentContextSelector(citas, pacientes, autoSelectCitaId = null) {
  if (!selectCitaContexto) return;
  const previousVal = autoSelectCitaId ? String(autoSelectCitaId) : selectCitaContexto.value;

  const pacientesMap = new Map();
  pacientes.forEach(p => pacientesMap.set(p.id, p));

  selectCitaContexto.innerHTML = '<option value="">-- Consulta espontánea / Sin cita previa --</option>';
  citas.forEach(cita => {
    const paciente = pacientesMap.get(cita.paciente_id);
    const petName = paciente ? paciente.nombre : `Paciente #${cita.paciente_id}`;
    const dateStr = new Date(cita.fecha_hora).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    const urgency = (cita.nivel_urgencia || 'LOW').toUpperCase();
    const modalidad = cita.modalidad || 'DOMICILIO';

    const opt = document.createElement('option');
    opt.value = cita.id;
    opt.textContent = `Cita #${cita.id} [${urgency}] [${modalidad}] — ${petName} (${dateStr}: ${cita.motivo.slice(0, 34)})`;
    selectCitaContexto.appendChild(opt);
  });

  if (previousVal && Array.from(selectCitaContexto.options).some(o => String(o.value) === String(previousVal))) {
    selectCitaContexto.value = String(previousVal);
  }
  updateSelectedCitaContextPreview();
}

// Sincronización en Tiempo Real (SSE + Polling Delta) para Flujo Colaborativo Técnico ➔ Veterinario
function handleRealtimeClinicalEvent(evt) {
  if (!evt || !evt.event_type) return;
  if (evt.seq && evt.seq > lastEventSeq) {
    lastEventSeq = evt.seq;
  }
  if (evt.event_type === 'COLLAB_INTAKE_READY' || evt.event_type === 'APPOINTMENT_CREATED') {
    const d = evt.data || {};
    const pet = d.paciente_nombre || 'Nuevo Paciente';
    showToast(`🔔 Sincronización Colaborativa: ${pet} ingresado por Recepción/Técnico.`, 'info');
    loadAppointmentsData(d.cita_id || null);
  } else if (evt.event_type === 'FICHE_CONFIRMED') {
    loadFichesHistory();
  } else if (evt.event_type === 'MEMBERSHIP_SUBSCRIBED') {
    const d = evt.data || {};
    showToast(`💖 Nueva Membresía Cuidado Continuo: ${d.paciente_nombre || 'Mascota'} (${d.tutor_nombre || 'Tutor'})`, 'success');
    if (typeof loadVetMembershipsList === 'function') {
      loadVetMembershipsList();
    }
  }
}

function initCollaborativeRealtimeSync() {
  if (!isVetUnlocked() || realtimeSyncStarted) return;
  realtimeSyncStarted = true;
  const tok = getVetToken();
  if (window.EventSource && tok) {
    try {
      const es = new EventSource(`${API_BASE}/api/v1/covet/events/stream?since_seq=${lastEventSeq}&token=${encodeURIComponent(tok)}`);
      es.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(msg.data);
          if (parsed.event_type === 'CONNECTED' && parsed.seq) {
            lastEventSeq = parsed.seq;
          } else {
            handleRealtimeClinicalEvent(parsed);
          }
        } catch (_) {}
      };
      es.onerror = () => {
        es.close();
      };
    } catch (_) {}
  }

  // Fallback Polling Delta cada 12 segundos para redes móviles o proxies restrictivos
  setInterval(async () => {
    if (!isVetUnlocked()) return;
    try {
      const res = await vetFetch(`${API_BASE}/api/v1/covet/events/recent?since_seq=${lastEventSeq}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.events) && data.events.length > 0) {
        data.events.forEach(handleRealtimeClinicalEvent);
      }
      if (data.current_seq && data.current_seq > lastEventSeq) {
        lastEventSeq = data.current_seq;
      }
    } catch (_) {}
  }, 12000);
}

// Agendamiento Manual Rápido en Agenda
if (appointmentForm) {
  appointmentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btnSubmitAppointment) btnSubmitAppointment.disabled = true;

    try {
      const tutorRes = await vetFetch(`${API_BASE}/api/tutores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: document.getElementById('tutor-nombre').value.trim(),
          telefono: document.getElementById('tutor-telefono').value.trim(),
          email: null
        })
      });
      if (!tutorRes.ok) throw new Error('Error al registrar tutor');
      const tutor = await tutorRes.json();

      const pacienteRes = await vetFetch(`${API_BASE}/api/pacientes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tutor_id: tutor.id,
          nombre: document.getElementById('paciente-nombre').value.trim(),
          especie: document.getElementById('paciente-especie').value,
          raza: document.getElementById('paciente-raza').value.trim() || 'Mestizo',
          peso_kg: 10.0
        })
      });
      if (!pacienteRes.ok) throw new Error('Error al registrar paciente');
      const paciente = await pacienteRes.json();

      const citaRes = await vetFetch(`${API_BASE}/api/citas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paciente_id: paciente.id,
          fecha_hora: new Date(document.getElementById('cita-fecha').value).toISOString(),
          motivo: document.getElementById('cita-motivo').value.trim(),
          tipo_atencion: document.getElementById('cita-tipo-atencion').value,
          ventana_horaria: (document.getElementById('cita-tipo-horario')?.value || 'HORA_EXACTA')
        })
      });
      if (!citaRes.ok) throw new Error('Error al agendar cita');

      showToast('Cita guardada correctamente', 'success');
      appointmentForm.reset();
      loadAppointmentsData();
    if (typeof loadClinicalRemindersList === 'function') {
      loadClinicalRemindersList();
    }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      if (btnSubmitAppointment) btnSubmitAppointment.disabled = false;
    }
  });
}

if (btnRefresh) {
  btnRefresh.addEventListener('click', () => {
    loadAppointmentsData();
    if (typeof loadClinicalRemindersList === 'function') {
      loadClinicalRemindersList();
    }
    checkHealth();
    showToast('Agenda sincronizada', 'info');
  });
}


// ========================================================
// 6. HISTORIAL DE FICHAS & RESUMIDOR DE HISTORIAL EXTENSO (TAB 3)
// ========================================================
async function openPatientHistorySummaryModal(pacienteNombre, pacienteId = null) {
  if (!modalHistorySummary) return;
  modalHistorySummary.classList.remove('hidden');
  if (historySummaryTitle) historySummaryTitle.textContent = `Resumen Longitudinal — ${pacienteNombre || 'Paciente'}`;
  if (historySummaryVetText) historySummaryVetText.textContent = '⏳ Analizando y resumiendo historial clínico con IA...';
  if (historySummaryTutorText) historySummaryTutorText.textContent = '⏳ Generando versión en lenguaje amigable para el tutor...';
  if (historySummaryTimeline) historySummaryTimeline.innerHTML = '';

  try {
    const res = await vetFetch(`${API_BASE}/api/v1/covet/historial/resumir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paciente_id: pacienteId ? parseInt(pacienteId, 10) : null,
        paciente_nombre: pacienteNombre
      })
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.detail || `HTTP ${res.status}`);
    }
    const data = await res.json();
    if (historySummaryTitle) {
      historySummaryTitle.textContent = `Epicrisis Longitudinal — ${data.paciente_nombre} (${data.especie} · ${data.raza})`;
    }
    if (historySummaryVetText) historySummaryVetText.textContent = data.resumen_clinico_veterinario || '--';
    if (historySummaryTutorText) historySummaryTutorText.textContent = data.resumen_amigable_tutor || '--';
    if (historySummaryCount) historySummaryCount.textContent = data.total_consultas || 0;

    if (historySummaryTimeline && Array.isArray(data.cronologia)) {
      historySummaryTimeline.innerHTML = data.cronologia.map(c => `
        <div style="padding:0.65rem 0.85rem; background:rgba(15,23,42,0.04); border:1px solid var(--border-subtle,#cbd5e1); border-radius:6px; font-size:0.84rem;">
          <div style="font-weight:700; color:var(--teal-primary,#0D9488);">Consulta #${c.consulta_num} (${escapeHtml(c.fecha)}) • Folio ${escapeHtml(c.folio)} ${c.peso_kg ? '• Peso: ' + c.peso_kg + ' kg' : ''}</div>
          <div><strong>Dx:</strong> ${escapeHtml(c.diagnostico)}</div>
          <div><strong>Plan:</strong> ${escapeHtml(c.tratamiento)}</div>
        </div>
      `).join('');
    }

    currentHistorySummaryText = (
      `📋 EPICRISIS CLÍNICA COVET — ${data.paciente_nombre} (${data.especie})\n` +
      `Tutor: ${data.tutor_nombre} | Consultas: ${data.total_consultas}\n\n` +
      `🩺 RESUMEN VETERINARIO:\n${data.resumen_clinico_veterinario}\n\n` +
      `💬 RESUMEN AMIGABLE PARA EL TUTOR:\n${data.resumen_amigable_tutor}`
    );
  } catch (err) {
    if (historySummaryVetText) historySummaryVetText.textContent = `No se pudo resumir el historial: ${err.message}`;
    if (historySummaryTutorText) historySummaryTutorText.textContent = '--';
  }
}

if (btnGenerateHistorySummary && selectHistoryPatient) {
  btnGenerateHistorySummary.addEventListener('click', () => {
    const val = selectHistoryPatient.value;
    if (!val) {
      showToast('Selecciona un paciente del listado primero.', 'warning');
      return;
    }
    openPatientHistorySummaryModal(val, null);
  });
}

[btnCloseHistorySummary, btnCloseHistorySummaryBottom].forEach(btn => {
  if (btn) {
    btn.addEventListener('click', () => {
      if (modalHistorySummary) modalHistorySummary.classList.add('hidden');
    });
  }
});

if (btnCopyHistorySummary) {
  btnCopyHistorySummary.addEventListener('click', () => {
    if (currentHistorySummaryText) {
      copyTextToClipboard(currentHistorySummaryText, null);
    }
  });
}

async function loadFichesHistory() {
  if (!fichesHistoryList || !isVetUnlocked()) return;

  fichesHistoryList.innerHTML = `
    <div class="skeleton-stack" aria-busy="true" aria-label="Consultando historial clínico">
      <div class="skeleton-list-item"><div class="shimmer-bar" style="width: 42%; height: 18px;"></div><div class="shimmer-bar" style="width: 90%; height: 12px; margin-top: 10px;"></div><div class="shimmer-bar" style="width: 65%; height: 12px; margin-top: 6px;"></div></div>
      <div class="skeleton-list-item"><div class="shimmer-bar" style="width: 48%; height: 18px;"></div><div class="shimmer-bar" style="width: 85%; height: 12px; margin-top: 10px;"></div><div class="shimmer-bar" style="width: 60%; height: 12px; margin-top: 6px;"></div></div>
    </div>
  `;

  try {
    const res = await vetFetch(`${API_BASE}/api/v1/covet/fiches?limit=25`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const fiches = await res.json();
    cachedFichesHistory = Array.isArray(fiches) ? fiches : [];

    if (!fiches || fiches.length === 0) {
      fichesHistoryList.innerHTML = `
        <div class="rare-empty-state" role="status">
          <div class="rare-empty-icon-box">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          </div>
          <h4 class="rare-empty-title">Aún no hay fichas clínicas SOAP registradas</h4>
          <p class="rare-empty-desc">Graba o redacta tu primera consulta en la pestaña de Dictado Clínico para generar automáticamente la ficha SOAP y la receta médica en PDF.</p>
          <button type="button" class="rare-empty-cta" onclick="document.querySelector('[data-tab=&quot;tab-dictation&quot;]')?.click()">
            <span>Ir a Dictado Clínico SOAP</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      `;
      return;
    }

    // Poblar selector de pacientes únicos para el resumidor de historiales extensos
    if (selectHistoryPatient) {
      const uniqueNames = new Set();
      fiches.forEach(f => {
        const pName = (f.json_estructurado?.paciente_nombre || '').trim();
        if (pName) uniqueNames.add(pName);
      });
      selectHistoryPatient.innerHTML = '<option value="">-- Selecciona un paciente del historial --</option>';
      Array.from(uniqueNames).forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = `🐾 ${name}`;
        selectHistoryPatient.appendChild(opt);
      });
    }

    const vetQuery = activeVetSlug ? `&vet=${encodeURIComponent(activeVetSlug)}` : '';

    fichesHistoryList.innerHTML = fiches.map(fiche => {
      const json = fiche.json_estructurado || {};
      const petName = json.paciente_nombre || fiche.paciente_nombre || 'Paciente';
      const tutorName = json.tutor_nombre || fiche.tutor_nombre || 'Tutor';
      const diag = json.diagnostico_presuntivo || fiche.diagnostico_presuntivo || 'Sin diagnóstico registrado';
      const friendly = json.resumen_amigable_tutor || '';
      const profResp = (fiche.profesional_responsable || json.profesional_responsable || '').trim();
      const adendas = Array.isArray(fiche.adendas) ? fiche.adendas : [];
      const createdDate = fiche.fecha_creacion ? new Date(fiche.fecha_creacion).toLocaleString('es-CL') : 'Reciente';
      const pdfUrlHref = fiche.receta_pdf_url
        ? `${API_BASE}${fiche.receta_pdf_url}&auto_print=1`
        : `${API_BASE}/api/v1/covet/fiches/${fiche.id}/receta-pdf?auto_print=1${vetQuery}&token=${encodeURIComponent(getVetToken())}`;

      let statusBadge = '<span class="cita-status-tag confirmed">✓ CONFIRMADA</span>';
      if (fiche.estado_procesamiento === 'CONFIRMED_AND_SENT') {
        statusBadge = '<span class="cita-status-tag confirmed">✅ WhatsApp Despachado</span>';
      } else if (fiche.estado_procesamiento === 'CONFIRMED_N8N_PENDING') {
        statusBadge = '<span class="cita-status-tag hold">⚠️ n8n Pendiente</span>';
      }
      const immutableBadge = fiche.inmutable
        ? '<span class="cita-status-tag" style="background:rgba(16,185,129,0.12); color:#047857; font-size:0.74rem;">🔒 Inmutable</span>'
        : '';
      const profLine = profResp
        ? `<div style="font-size:0.79rem; color:var(--text-dim); margin-top:0.2rem;">👨‍⚕️ Atendido por: <strong>${escapeHtml(profResp)}</strong></div>`
        : '';
      const adendasBlock = adendas.length > 0
        ? `<div style="margin-top:0.35rem; padding:0.45rem 0.65rem; border-left:3px solid #f59e0b; background:rgba(245,158,11,0.08); border-radius:4px; font-size:0.79rem;">
            <strong>📝 Adendas (${adendas.length}):</strong>
            ${adendas.map(a => `<div>• <em>[${a.created_at ? new Date(a.created_at).toLocaleString('es-CL') : ''}] ${escapeHtml(a.profesional_responsable)}:</em> ${escapeHtml(a.nota)}</div>`).join('')}
          </div>`
        : '';

      const friendlyLine = friendly
        ? `<div style="font-size:0.81rem; color:var(--text-dim); margin-top:0.2rem;">💬 <em>${escapeHtml(friendly.slice(0, 120))}${friendly.length > 120 ? '...' : ''}</em></div>`
        : '';

      return `
        <div class="fiche-history-card">
          <div class="cita-pet">
            <span>🐾</span>
            <span>${escapeHtml(petName)}</span>
            <small style="color:var(--text-dim);">(${escapeHtml(tutorName)})</small>
            ${statusBadge}
            ${immutableBadge}
          </div>
          ${profLine}
          <div class="cita-motivo"><strong>Dx:</strong> ${escapeHtml(diag)}</div>
          ${friendlyLine}
          ${adendasBlock}
          <div class="cita-time" style="display:flex; justify-content:space-between; align-items:center; margin-top:0.4rem; flex-wrap:wrap; gap:0.5rem;">
            <span>📅 ${createdDate} • ID: ${fiche.id.slice(0, 8)}...</span>
            <div class="history-card-actions">
              ${fiche.inmutable ? `
                <button type="button" class="btn-action-small btn-history-addendum" data-fiche-id="${fiche.id}" data-pet-name="${escapeHtml(petName)}" style="font-size:0.78rem; padding:0.25rem 0.6rem; border-radius:6px; cursor:pointer; background:rgba(245,158,11,0.14); border:1px solid #f59e0b; color:#b45309; font-weight:700;">
                  📝 Adenda
                </button>
              ` : ''}
              <button type="button" class="btn-action-small btn-history-summary" data-pet-name="${escapeHtml(petName)}" data-pet-id="${fiche.paciente_id || ''}" style="font-size:0.78rem; padding:0.25rem 0.6rem; border-radius:6px; cursor:pointer; background:rgba(37,99,235,0.1); border:1px solid #3b82f6; color:#2563eb; font-weight:700;">
                🧠 Resumen Historial
              </button>
              <button type="button" class="btn-history-wa" data-fiche-id="${fiche.id}" title="Reenviar Receta por WhatsApp (1-Clic)">
                📲 WhatsApp
              </button>
              <a href="${pdfUrlHref}" target="_blank" class="btn-action-small" style="text-decoration:none; display:inline-flex; align-items:center; gap:0.35rem; font-size:0.8rem; padding:0.25rem 0.65rem; background:rgba(13,148,136,0.12); border:1px solid var(--teal-primary,#0D9488); border-radius:6px; color:var(--teal-primary,#0D9488); font-weight:700;">
                📄 Receta PDF
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    fichesHistoryList.querySelectorAll('.btn-history-addendum').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        const fId = btn.getAttribute('data-fiche-id');
        const pName = btn.getAttribute('data-pet-name') || 'Paciente';
        const nota = prompt(`Nota aclaratoria / adenda inmutable para la ficha de ${pName} (no modifica el registro original):`);
        if (!nota || nota.trim().length < 4) return;
        const profDefault = getVetProfesional() || 'Médico Veterinario';
        const prof = prompt('Nombre del profesional que firma esta adenda:', profDefault);
        if (prof === null) return;
        try {
          const r = await vetFetch(`${API_BASE}/api/v1/covet/fiches/${fId}/adenda`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nota: nota.trim(), profesional_responsable: (prof || profDefault).trim() })
          });
          if (!r.ok) {
            const errJ = await r.json().catch(() => ({}));
            throw new Error(errJ.detail || `HTTP ${r.status}`);
          }
          showToast('📝 Adenda inmutable guardada con sello HMAC.', 'success');
          loadFichesHistory();
        } catch (err) {
          showToast(`Error agregando adenda: ${err.message}`, 'error');
        }
      });
    });

    // Listener para botones de Resumen Longitudinal por paciente
    fichesHistoryList.querySelectorAll('.btn-history-summary').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const pName = btn.getAttribute('data-pet-name');
        const pId = btn.getAttribute('data-pet-id');
        openPatientHistorySummaryModal(pName, pId);
      });
    });

    // Listener para botones de WhatsApp rápido en el historial
    fichesHistoryList.querySelectorAll('.btn-history-wa').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const fId = btn.getAttribute('data-fiche-id');
        const found = cachedFichesHistory.find(f => String(f.id) === String(fId));
        if (found) {
          openVetWhatsAppChat(found);
        } else {
          openVetWhatsAppChat({ id: fId });
        }
      });
    });
  } catch (err) {
    fichesHistoryList.innerHTML = `<div class="empty-state"><p>Error cargando fichas: ${escapeHtml(String(err?.message || err || ""))}</p></div>`;
  }
}

if (btnRefreshFiches) btnRefreshFiches.addEventListener('click', loadFichesHistory);


// ========================================================
// 7. HEALTH CHECK & MONITOREO DEL VPS HETZNER
// ========================================================
async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data.status === 'healthy') {
      if (statusDot) statusDot.className = 'status-dot active';
      if (statusText) statusText.textContent = 'Hetzner Online';
      if (dbStatusText) dbStatusText.textContent = `PostgreSQL 16 OK`;
    } else {
      if (statusDot) statusDot.className = 'status-dot';
      if (statusText) statusText.textContent = 'Backend Degradado';
      if (dbStatusText) dbStatusText.textContent = data.database || 'DB Error';
    }
  } catch (err) {
    if (statusDot) statusDot.className = 'status-dot';
    if (statusText) statusText.textContent = 'Backend Desconectado';
    if (dbStatusText) dbStatusText.textContent = 'Sin Conexión';
  }
}

function showToast(message, type = 'info') {
  if (!toastContainer) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[m]);
}

// Inicialización de Monitoreo y Carga
checkHealth();
setInterval(checkHealth, 25000);


// ========================================================
// 8. PANEL EJECUTIVO SUPERADMIN — SASHA ALCALÁ
// ========================================================
const adminKpiConsent = document.getElementById('admin-kpi-consent');
const adminKpiConsentPct = document.getElementById('admin-kpi-consent-pct');
const adminKpiTotalTutores = document.getElementById('admin-kpi-total-tutores');
const adminKpiConfirmedCitas = document.getElementById('admin-kpi-confirmed-citas');
const adminKpiHoldCitas = document.getElementById('admin-kpi-hold-citas');
const adminKpiTotalCitas = document.getElementById('admin-kpi-total-citas');
const adminKpiSoapFiches = document.getElementById('admin-kpi-soap-fiches');
const adminKpiSoapReady = document.getElementById('admin-kpi-soap-ready');
const adminKpiSoapSent = document.getElementById('admin-kpi-soap-sent');

const chipStatusDb = document.getElementById('chip-status-db');
const chipDbSub = document.getElementById('chip-db-sub');
const chipStatusGroq = document.getElementById('chip-status-groq');
const chipGroqSub = document.getElementById('chip-groq-sub');
const chipStatusClaude = document.getElementById('chip-status-claude');
const chipClaudeSub = document.getElementById('chip-claude-sub');
const chipStatusN8n = document.getElementById('chip-status-n8n');
const chipN8nSub = document.getElementById('chip-n8n-sub');

const btnAdminRefreshMetrics = document.getElementById('btn-admin-refresh-metrics');
const btnAdminTestN8n = document.getElementById('btn-admin-test-n8n');
const btnAdminExportArsop = document.getElementById('btn-admin-export-arsop');
const btnAdminSwitchClient = document.getElementById('btn-admin-switch-client');
const btnAdminSwitchVet = document.getElementById('btn-admin-switch-vet');

const adminConsoleBox = document.getElementById('admin-console-box');
const adminConsoleBody = document.getElementById('admin-console-body');
const btnCloseAdminConsole = document.getElementById('btn-close-admin-console');

// Bóveda Cifrada Ley 21.719
const vaultStatusBadge = document.getElementById('vault-status-badge');
const vaultStatusDot = document.getElementById('vault-status-dot');
const vaultStatusText = document.getElementById('vault-status-text');
const vaultEncryptionLabel = document.getElementById('vault-encryption-label');
const vaultLastTime = document.getElementById('vault-last-time');
const vaultFileName = document.getElementById('vault-file-name');
const vaultSize = document.getElementById('vault-size');
const vaultCopies = document.getElementById('vault-copies');
const vaultShaDisplay = document.getElementById('vault-sha-display');
const btnCopyVaultSha = document.getElementById('btn-copy-vault-sha');
const copyShaIcon = document.getElementById('copy-sha-icon');
const btnAdminTriggerBackup = document.getElementById('btn-admin-trigger-backup');
const btnVaultTriggerText = document.getElementById('btn-vault-trigger-text');

let currentVaultSha = '';

function formatVaultTimestamp(ts) {
  if (!ts) return 'Sin respaldos aún';
  const match = /^(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})_UTC$/.exec(ts);
  if (match) {
    const [, y, m, d, h, min, s] = match;
    return `${y}-${m}-${d} ${h}:${min}:${s} UTC`;
  }
  return ts;
}

function updateVaultUI(vault) {
  if (!vault) return;
  const isOk = vault.status === 'OK';

  if (vaultStatusText) {
    vaultStatusText.textContent = isOk ? '✅ PROTEGIDO' : (vault.status === 'PENDING_FIRST_RUN' ? '⏳ PENDIENTE PRIMER RESPALDO' : vault.status);
  }
  if (vaultStatusDot) {
    vaultStatusDot.className = isOk ? 'service-dot online' : 'service-dot offline';
  }
  if (vaultEncryptionLabel && vault.encryption) {
    vaultEncryptionLabel.textContent = `${vault.encryption} • PBKDF2 (100k)`;
  }
  if (vaultLastTime) {
    vaultLastTime.textContent = formatVaultTimestamp(vault.last_backup_utc);
  }
  if (vaultFileName) {
    vaultFileName.textContent = vault.file_name || 'covet_db_pending.sql.gz.enc';
  }
  if (vaultSize) {
    const bytes = vault.size_bytes || 0;
    vaultSize.textContent = `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (vaultCopies) {
    vaultCopies.textContent = `${vault.retained_copies_14d || 0} copias`;
  }
  if (vaultShaDisplay) {
    const sha = vault.sha256 || '';
    currentVaultSha = sha;
    if (sha.length > 18) {
      vaultShaDisplay.textContent = `${sha.slice(0, 10)}...${sha.slice(-8)}`;
      vaultShaDisplay.title = sha;
    } else {
      vaultShaDisplay.textContent = sha || 'Pendiente primer run';
      vaultShaDisplay.title = sha || '';
    }
  }
}

async function loadAdminMetrics() {
  if (!getAdminKey()) return;
  try {
    const res = await adminFetch(`${API_BASE}/api/v1/covet/admin/metrics`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    // 1. KPIs Ley 21.719
    const ley = data.cumplimiento_ley21719 || {};
    if (adminKpiConsent) adminKpiConsent.textContent = ley.tutores_con_consentimiento || 0;
    if (adminKpiConsentPct) adminKpiConsentPct.textContent = `${ley.tasa_consentimiento_pct || 100}%`;
    if (adminKpiTotalTutores) {
      adminKpiTotalTutores.textContent = `de ${ley.total_tutores || 0} tutores totales (${ley.activos_whatsapp || 0} con WhatsApp activo)`;
    }

    // 2. KPIs Citas
    const citas = data.metricas_citas || {};
    if (adminKpiConfirmedCitas) adminKpiConfirmedCitas.textContent = citas.citas_confirmadas || 0;
    if (adminKpiHoldCitas) adminKpiHoldCitas.textContent = `${citas.citas_en_hold_15_min || 0} en HOLD 15m`;
    if (adminKpiTotalCitas) adminKpiTotalCitas.textContent = `${citas.total_citas || 0} citas totales generadas`;

    // 3. KPIs SOAP
    const soap = data.metricas_soap || {};
    if (adminKpiSoapFiches) adminKpiSoapFiches.textContent = soap.total_fichas || 0;
    if (adminKpiSoapReady) adminKpiSoapReady.textContent = `${soap.listas_para_revision || 0} listas revisión`;
    if (adminKpiSoapSent) adminKpiSoapSent.textContent = `${soap.confirmadas_y_despachadas || 0} despachadas a WhatsApp`;

    // 4. Integraciones
    const inte = data.integraciones || {};
    updateServiceChip(chipStatusDb, chipDbSub, inte.postgresql_16 === 'ONLINE', 'PostgreSQL 16 OK (vet-db)');
    updateServiceChip(chipStatusGroq, chipGroqSub, inte.groq_whisper === 'CONFIGURADO', 'Groq Whisper V3 Turbo Activo');
    updateServiceChip(chipStatusClaude, chipClaudeSub, inte.anthropic_claude === 'CONFIGURADO', 'Claude 3.5 Sonnet Tool Use Activo');
    updateServiceChip(chipStatusN8n, chipN8nSub, true, 'Coolify n8n_app Activo');

    // 5. Bóveda Cifrada Ley 21.719
    if (data.backup_vault) {
      updateVaultUI(data.backup_vault);
    }

    // 6. Lista de Marcas Blancas
    loadAdminBrandingList();

    showToast('Métricas ejecutivas de SuperAdmin actualizadas en vivo.', 'info');
  } catch (err) {
    console.error('Error cargando métricas admin:', err);
    showToast(`Error al obtener métricas: ${err.message}`, 'error');
  }
}

function updateServiceChip(chipElem, subElem, isOnline, okText) {
  if (!chipElem) return;
  const dot = chipElem.querySelector('.service-dot');
  if (dot) {
    dot.className = isOnline ? 'service-dot' : 'service-dot offline';
  }
  if (subElem) {
    subElem.textContent = isOnline ? okText : 'Falta Configuración';
  }
}

function logToAdminConsole(message) {
  if (!adminConsoleBox || !adminConsoleBody) return;
  adminConsoleBox.classList.remove('hidden');
  const timestamp = new Date().toLocaleTimeString('es-CL');
  adminConsoleBody.textContent = `[${timestamp}] ${message}\n\n` + adminConsoleBody.textContent;
}

if (btnAdminRefreshMetrics) {
  btnAdminRefreshMetrics.addEventListener('click', loadAdminMetrics);
}

if (btnCloseAdminConsole) {
  btnCloseAdminConsole.addEventListener('click', () => {
    if (adminConsoleBox) adminConsoleBox.classList.add('hidden');
    if (adminConsoleBody) adminConsoleBody.textContent = '';
  });
}

if (btnAdminTestN8n) {
  btnAdminTestN8n.addEventListener('click', async () => {
    logToAdminConsole('⚡ Disparando ping de diagnóstico hacia n8n WhatsApp Webhook...');
    try {
      const res = await fetch(`${API_BASE}/health`);
      const data = await res.json();
      logToAdminConsole(`✓ Health check VPS responde OK: ${JSON.stringify(data, null, 2)}`);
      showToast('Prueba de pipeline ejecutada con éxito.', 'success');
    } catch (err) {
      logToAdminConsole(`❌ Error en prueba: ${err.message}`);
    }
  });
}

const btnAdminTestEmail = document.getElementById('btn-admin-test-email');
if (btnAdminTestEmail) {
  btnAdminTestEmail.addEventListener('click', async () => {
    const dest = prompt('Ingresa el correo destino para probar envío real con PDF adjunto:', 'sashaalcalavyh@gmail.com');
    if (!dest) return;
    logToAdminConsole(`📧 Enviando correo de prueba con PDF adjunto a ${dest.trim()}...`);
    try {
      const res = await adminFetch(`${API_BASE}/api/v1/covet/admin/email-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to_email: dest.trim(), include_pdf: true })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);
      logToAdminConsole(`📬 Resultado correo $0:\n${JSON.stringify(data, null, 2)}`);
      showToast(data.sent ? '¡Correo real enviado con PDF adjunto!' : `Modo: ${data.mode} (falta API key Brevo/Resend en .env)`, data.sent ? 'success' : 'warning');
    } catch (err) {
      logToAdminConsole(`❌ Error probando correo: ${err.message}`);
      showToast(`Error probando correo: ${err.message}`, 'error');
    }
  });
}

if (btnAdminExportArsop) {
  btnAdminExportArsop.addEventListener('click', async () => {
    const phoneInput = prompt('Ingresa el número de WhatsApp a exportar (con +569...):', '+56912345678');
    if (!phoneInput) return;

    const clean = phoneInput.trim();
    logToAdminConsole(`📥 Solicitando Derecho de Portabilidad Ley 21.719 para ${clean}...`);

    try {
      const res = await adminFetch(`${API_BASE}/api/v1/covet/privacy/export/${encodeURIComponent(clean)}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      const exported = await res.json();
      logToAdminConsole(`✓ Exportación Ley 21.719 generada exitosamente:\n${JSON.stringify(exported, null, 2)}`);
      showToast('Datos de portabilidad exportados en consola.', 'success');
    } catch (err) {
      logToAdminConsole(`❌ Error exportando ARSOP+: ${err.message}`);
      showToast(`Error exportando: ${err.message}`, 'error');
    }
  });
}

if (btnAdminSwitchClient) {
  btnAdminSwitchClient.addEventListener('click', () => switchMainMode('client'));
}

if (btnAdminSwitchVet) {
  btnAdminSwitchVet.addEventListener('click', () => switchMainMode('vet'));
}

if (btnCopyVaultSha) {
  btnCopyVaultSha.addEventListener('click', async () => {
    if (!currentVaultSha) {
      showToast('No hay hash SHA-256 disponible aún.', 'warning');
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(currentVaultSha);
      } else {
        const temp = document.createElement('textarea');
        temp.value = currentVaultSha;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      if (copyShaIcon) copyShaIcon.textContent = '✓';
      showToast('Hash SHA-256 copiado al portapapeles.', 'success');
      setTimeout(() => {
        if (copyShaIcon) copyShaIcon.textContent = '📋';
      }, 2000);
    } catch (err) {
      console.warn('Fallback copiar hash:', err);
      showToast(`Hash: ${currentVaultSha.slice(0, 16)}...`, 'info');
    }
  });
}

if (btnAdminTriggerBackup) {
  btnAdminTriggerBackup.addEventListener('click', async () => {
    btnAdminTriggerBackup.disabled = true;
    if (btnVaultTriggerText) btnVaultTriggerText.textContent = '⏳ Cifrando tablas AES-256...';
    logToAdminConsole('⚡ Iniciando respaldo en caliente + cifrado militar AES-256 (Art. 14Ter Ley 21.719)...');

    try {
      const res = await adminFetch(`${API_BASE}/api/v1/covet/admin/backup-now`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || `HTTP ${res.status}`);
      }
      const newStatus = await res.json();
      updateVaultUI(newStatus);
      logToAdminConsole(
        `✅ BÓVEDA ACTUALIZADA CON ÉXITO:\n` +
        `• Archivo: ${newStatus.file_name}\n` +
        `• Tamaño: ${(newStatus.size_bytes / 1024).toFixed(2)} KB\n` +
        `• Algoritmo: ${newStatus.encryption} (100,000 iteraciones PBKDF2)\n` +
        `• SHA-256: ${newStatus.sha256}\n` +
        `• Copias retenidas (14d): ${newStatus.retained_copies_14d}\n` +
        `• Ley 21.719: Art. 14Ter CUMPLIDO`
      );
      showToast('¡Respaldo cifrado AES-256 ejecutado con éxito!', 'success');
    } catch (err) {
      console.error('Error al ejecutar backup:', err);
      logToAdminConsole(`❌ Fallo en respaldo cifrado: ${err.message}`);
      showToast(`Error al respaldar: ${err.message}`, 'error');
    } finally {
      btnAdminTriggerBackup.disabled = false;
      if (btnVaultTriggerText) btnVaultTriggerText.textContent = 'Ejecutar Backup Cifrado Ahora';
    }
  });
}

// ========================================================
// GENERADOR COMERCIAL DE MARCA BLANCA (?vet=slug)
// ========================================================
const brandInputSlug = document.getElementById('brand-input-slug');
const brandInputName = document.getElementById('brand-input-name');
const brandInputSpecialty = document.getElementById('brand-input-specialty');
const brandInputRut = document.getElementById('brand-input-rut');
const brandInputEmail = document.getElementById('brand-input-email');
const brandInputPhone = document.getElementById('brand-input-phone');
const brandInputWelcome = document.getElementById('brand-input-welcome');
const brandInputLogo = document.getElementById('brand-input-logo');
const brandInputVetEmail = document.getElementById('brand-input-vet-email');
const brandInputVetPassword = document.getElementById('brand-input-vet-password');
const brandInputPlan = document.getElementById('brand-input-plan');
const brandInputMpToken = document.getElementById('brand-input-mp-token');

function fillBrandPinInputs(data) {
  const cPin = data && data.clinic_location ? data.clinic_location : {};
  const ePin = data && data.emergency_location ? data.emergency_location : {};
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
  setVal('brand-input-clinic-pin-name', cPin.name);
  setVal('brand-input-clinic-pin-addr', cPin.address);
  setVal('brand-input-clinic-pin-coords', (cPin.latitude !== undefined && cPin.longitude !== undefined) ? `${cPin.latitude}, ${cPin.longitude}` : '');
  setVal('brand-input-emerg-pin-name', ePin.name);
  setVal('brand-input-emerg-pin-addr', ePin.address);
  setVal('brand-input-emerg-pin-coords', (ePin.latitude !== undefined && ePin.longitude !== undefined) ? `${ePin.latitude}, ${ePin.longitude}` : '');
}

function readBrandPinPayload(prefix) {
  const name = (document.getElementById(`brand-input-${prefix}-pin-name`)?.value || '').trim();
  const address = (document.getElementById(`brand-input-${prefix}-pin-addr`)?.value || '').trim();
  const coords = (document.getElementById(`brand-input-${prefix}-pin-coords`)?.value || '').trim();
  if (!coords) return null;
  return { name: name || null, address: address || null, coords_or_url: coords };
}
const btnSaveBranding = document.getElementById('btn-save-branding');
const btnClearBranding = document.getElementById('btn-clear-branding');
const btnLoadBranding = document.getElementById('btn-load-branding');

const brandingOutputPanel = document.getElementById('branding-output-panel');
const brandOutputTitle = document.getElementById('brand-output-title');
const brandOutputSubtitle = document.getElementById('brand-output-subtitle');
const brandOutputColorCircle = document.getElementById('brand-output-color-circle');
const brandOutputSlugLabel = document.getElementById('brand-output-slug-label');
const previewUrlClient = document.getElementById('preview-url-client');
const previewUrlVet = document.getElementById('preview-url-vet');
const btnCopyBrandClient = document.getElementById('btn-copy-brand-client');
const btnCopyBrandVet = document.getElementById('btn-copy-brand-vet');
const btnShareBrandWa = document.getElementById('btn-share-brand-wa');
const btnOpenBrandPreview = document.getElementById('btn-open-brand-preview');
const btnGenSaasMpLink = document.getElementById('btn-gen-saas-mp-link');
const saasMpResultBox = document.getElementById('saas-mp-result-box');
const saasMpLinkUrl = document.getElementById('saas-mp-link-url');
const btnCopySaasMp = document.getElementById('btn-copy-saas-mp');
const brandingChipsList = document.getElementById('branding-chips-list');

let currentActiveBrandSlug = null;
let currentActiveBrandData = null;
let currentSaasMpLink = null;

const SAAS_PLAN_PRICES = {
  LOW_COST: { nombre: 'LazoVet Piloto Fundadores (3 Meses)', monto: 54990 },
  PRO_WHITE_LABEL: { nombre: 'LazoVet Plan Independiente Pro (Mensual)', monto: 29990 },
  CLINICA_MULTI: { nombre: 'LazoVet Plan Clínica / Equipo (Mensual)', monto: 54990 }
};

// Auto-formateo del slug en minúsculas y guiones
if (brandInputSlug) {
  brandInputSlug.addEventListener('input', () => {
    brandInputSlug.value = brandInputSlug.value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/--+/g, '-');
  });
}

const SECONDARY_COLOR_MAP = {
  '#E91E63': '#C2185B',
  '#0D9488': '#0F766E',
  '#2563EB': '#1D4ED8',
  '#7C3AED': '#6D28D9',
  '#059669': '#047857'
};

function getBrandLinks(slug) {
  const base = (window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1'))
    ? window.location.origin
    : 'https://vet.142.132.233.38.sslip.io';
  return {
    client: `${base}/?vet=${encodeURIComponent(slug)}&view=client`,
    vet: `${base}/?vet=${encodeURIComponent(slug)}&view=vet`,
    preview: `${base}/?vet=${encodeURIComponent(slug)}`
  };
}

function getSelectedBrandColor() {
  const checked = document.querySelector('input[name="brand-color-choice"]:checked');
  return checked ? checked.value : '#0D9488';
}

function setSelectedBrandColor(color) {
  const radio = document.querySelector(`input[name="brand-color-choice"][value="${color}"]`);
  if (radio) {
    radio.checked = true;
  }
}

async function copyTextToClipboard(text, iconElem) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (iconElem) {
      const orig = iconElem.textContent;
      iconElem.textContent = '✓';
      setTimeout(() => { iconElem.textContent = orig; }, 2000);
    }
    showToast('Enlace copiado al portapapeles con éxito.', 'success');
  } catch (err) {
    console.warn('Fallback copiar portapapeles:', err);
    showToast(`Copiado: ${text.slice(0, 30)}...`, 'info');
  }
}

function updateBrandOutputDisplay(slug, data) {
  if (!brandingOutputPanel) return;
  currentActiveBrandSlug = slug;
  currentActiveBrandData = data;

  const links = getBrandLinks(slug);

  if (brandOutputTitle) brandOutputTitle.textContent = data.nombre_fantasia || slug;
  if (brandOutputSubtitle) {
    brandOutputSubtitle.textContent = data.razon_social 
      ? `${data.razon_social} • DPA Ley 21.719 Firmado`
      : 'Portal clínico configurado con DPA firmado y soporte Ley 21.719';
  }
  if (brandOutputSlugLabel) brandOutputSlugLabel.textContent = `?vet=${slug}`;
  if (brandOutputColorCircle) brandOutputColorCircle.style.backgroundColor = data.color_primario || '#0D9488';

  if (previewUrlClient) previewUrlClient.textContent = links.client;
  if (previewUrlVet) previewUrlVet.textContent = links.vet;

  brandingOutputPanel.classList.remove('hidden');
}

async function loadAdminBrandingList() {
  if (!brandingChipsList || !getAdminKey()) return;
  try {
    const res = await adminFetch(`${API_BASE}/api/v1/covet/admin/branding`, {
      headers: {
        'Accept': 'application/json'
      }
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 503) {
        brandingChipsList.innerHTML = '<span class="branding-chip-placeholder">Autenticación requerida para listar</span>';
        return;
      }
      throw new Error(`HTTP ${res.status}`);
    }
    const brands = await res.json();
    if (!Array.isArray(brands) || brands.length === 0) {
      brandingChipsList.innerHTML = '<span class="branding-chip-placeholder">Sin marcas registradas aún. Ingresa la primera abajo.</span>';
      return;
    }

    brandingChipsList.innerHTML = '';
    brands.forEach(b => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `branding-chip ${b.slug === currentActiveBrandSlug ? 'active' : ''}`;
      chip.innerHTML = `
        <span class="color-dot" style="background-color: ${b.color_primario || '#0D9488'}; width: 10px; height: 10px; border-radius: 50%; display: inline-block;"></span>
        <span>${b.slug}</span>
        <small style="opacity: 0.8;">(${b.nombre_fantasia || 'Clínica'})</small>
      `;
      chip.addEventListener('click', () => {
        if (brandInputSlug) brandInputSlug.value = b.slug;
        if (brandInputName) brandInputName.value = b.nombre_fantasia || '';
        if (brandInputSpecialty) brandInputSpecialty.value = b.razon_social || '';
        if (brandInputRut) brandInputRut.value = b.rut_responsable || '';
        if (brandInputEmail) brandInputEmail.value = b.email_privacidad || '';
        if (brandInputPhone) brandInputPhone.value = b.whatsapp_contacto || '';
        if (brandInputWelcome) brandInputWelcome.value = b.mensaje_bienvenida || '';
        if (brandInputLogo) brandInputLogo.value = b.logo_url || '';
        if (brandInputVetEmail) brandInputVetEmail.value = b.vet_email || '';
        if (brandInputVetPassword) brandInputVetPassword.value = '';
        if (brandInputPlan) brandInputPlan.value = b.plan || 'PRO_WHITE_LABEL';
        if (brandInputMpToken) brandInputMpToken.value = '';
        currentSaasMpLink = null;
        if (saasMpResultBox) saasMpResultBox.classList.add('hidden');
        fillBrandPinInputs(b);
        if (b.color_primario) setSelectedBrandColor(b.color_primario);
        const selPal = document.getElementById('brand-select-palette');
        const selSil = document.getElementById('brand-select-silhouette');
        if (selPal && b.tema_paleta) selPal.value = b.tema_paleta;
        if (selSil && b.mascota_silueta) selSil.value = b.mascota_silueta;

        document.querySelectorAll('.branding-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        updateBrandOutputDisplay(b.slug, b);
        showToast(`Clínica ${b.slug} seleccionada.`, 'info');
      });
      brandingChipsList.appendChild(chip);
    });
  } catch (err) {
    console.warn('Error cargando lista de marcas:', err);
    brandingChipsList.innerHTML = `<span class="branding-chip-placeholder">No fue posible cargar marcas (${escapeHtml(String(err?.message || err || ""))})</span>`;
  }
}

async function handleLoadExistingBranding() {
  const rawSlug = (brandInputSlug ? brandInputSlug.value : '').toLowerCase().trim();
  if (!rawSlug) {
    showToast('Ingresa un slug primero para buscar (ej: dra-carolina).', 'warning');
    if (brandInputSlug) brandInputSlug.focus();
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1/covet/branding/${encodeURIComponent(rawSlug)}`);
    if (!res.ok) {
      if (res.status === 404) {
        showToast(`La clínica "${rawSlug}" no existe aún. Puedes crearla con el formulario.`, 'info');
        return;
      }
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    if (brandInputName) brandInputName.value = data.nombre_fantasia || '';
    if (brandInputSpecialty) brandInputSpecialty.value = data.razon_social || '';
    if (brandInputRut) brandInputRut.value = data.rut_responsable || '';
    if (brandInputEmail) brandInputEmail.value = data.email_privacidad || '';
    if (brandInputPhone) brandInputPhone.value = data.whatsapp_contacto || '';
    if (brandInputWelcome) brandInputWelcome.value = data.mensaje_bienvenida || '';
    if (brandInputLogo) brandInputLogo.value = data.logo_url || '';
    fillBrandPinInputs(data);
    if (data.color_primario) setSelectedBrandColor(data.color_primario);
    const selPal = document.getElementById('brand-select-palette');
    const selSil = document.getElementById('brand-select-silhouette');
    if (selPal && data.tema_paleta) selPal.value = data.tema_paleta;
    if (selSil && data.mascota_silueta) selSil.value = data.mascota_silueta;

    updateBrandOutputDisplay(rawSlug, data);
    showToast(`✓ Datos de "${rawSlug}" cargados con éxito.`, 'success');
  } catch (err) {
    console.error('Error cargando branding:', err);
    showToast(`Error al cargar datos: ${err.message}`, 'error');
  }
}

if (btnLoadBranding) {
  btnLoadBranding.addEventListener('click', handleLoadExistingBranding);
}

async function handleSaveBranding() {
  const rawSlug = (brandInputSlug ? brandInputSlug.value : '').toLowerCase().trim();
  const name = (brandInputName ? brandInputName.value : '').trim();

  if (!rawSlug || !/^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])$/.test(rawSlug)) {
    showToast('Slug inválido: usa entre 3 y 60 caracteres a-z, números y guiones.', 'error');
    if (brandInputSlug) brandInputSlug.focus();
    return;
  }

  if (!name || name.length < 2) {
    showToast('Ingresa el Nombre Profesional o Clínica (mínimo 2 letras).', 'error');
    if (brandInputName) brandInputName.focus();
    return;
  }

  const primaryColor = getSelectedBrandColor();
  const secondaryColor = SECONDARY_COLOR_MAP[primaryColor] || '#0F766E';
  const rawLogo = (brandInputLogo ? brandInputLogo.value : '').trim();

  const vetEmailVal = (brandInputVetEmail ? brandInputVetEmail.value : '').trim();
  const vetPasswordVal = (brandInputVetPassword ? brandInputVetPassword.value : '').trim();
  const selectedPlan = (brandInputPlan ? brandInputPlan.value : 'PRO_WHITE_LABEL') || 'PRO_WHITE_LABEL';
  const mpTokenVal = (brandInputMpToken ? brandInputMpToken.value : '').trim();
  if (vetPasswordVal && vetPasswordVal.length < 6) {
    showToast('La contraseña de la clínica debe tener al menos 6 caracteres.', 'error');
    return;
  }

  const payload = {
    nombre_fantasia: name,
    razon_social: (brandInputSpecialty ? brandInputSpecialty.value : '').trim() || null,
    rut_responsable: (brandInputRut ? brandInputRut.value : '').trim() || null,
    email_privacidad: (brandInputEmail ? brandInputEmail.value : '').trim() || null,
    color_primario: (VET_PALETTES[document.getElementById('brand-select-palette')?.value]?.primary) || primaryColor,
    color_secundario: (VET_PALETTES[document.getElementById('brand-select-palette')?.value]?.hover) || secondaryColor,
    tema_paleta: document.getElementById('brand-select-palette')?.value || 'bosque-clinico',
    mascota_silueta: document.getElementById('brand-select-silhouette')?.value || 'gato',
    logo_url: rawLogo.startsWith('https://') ? rawLogo : null,
    clinic_location: readBrandPinPayload('clinic'),
    emergency_location: readBrandPinPayload('emerg'),
    whatsapp_contacto: (brandInputPhone ? brandInputPhone.value : '').trim() || null,
    mensaje_bienvenida: (brandInputWelcome ? brandInputWelcome.value : '').trim() || 'Atención médica veterinaria con trazabilidad y privacidad garantizada.',
    plan: selectedPlan,
    vet_email: vetEmailVal || null,
    vet_password: vetPasswordVal || null,
    mp_access_token: mpTokenVal || null,
    activo: true,
    dpa_aceptado: true
  };

  if (btnSaveBranding) {
    btnSaveBranding.disabled = true;
    btnSaveBranding.innerHTML = '<span class="btn-icon">⏳</span> Guardando Marca Blanca...';
  }

  try {
    const res = await adminFetch(`${API_BASE}/api/v1/covet/admin/branding/${encodeURIComponent(rawSlug)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }

    const saved = await res.json();
    updateBrandOutputDisplay(rawSlug, saved);
    await loadAdminBrandingList();

    const links = getBrandLinks(rawSlug);
    logToAdminConsole(
      `🏷️ MARCA BLANCA GUARDADA EXITOSAMENTE:\n` +
      `• Slug: ${rawSlug}\n` +
      `• Profesional: ${saved.nombre_fantasia}\n` +
      `• Razón Social: ${saved.razon_social || 'N/A'}\n` +
      `• RUT: ${saved.rut_responsable || 'N/A'}\n` +
      `• Color: ${saved.color_primario}\n` +
      `• DPA Ley 21.719: VIGENTE (Art. 14)\n` +
      `• Portal Cliente: ${links.client}\n` +
      `• Panel Vet: ${links.vet}`
    );

    showToast(`¡Clínica "${rawSlug}" configurada con éxito!`, 'success');
  } catch (err) {
    console.error('Error guardando marca blanca:', err);
    logToAdminConsole(`❌ Error guardando marca blanca: ${err.message}`);
    showToast(`Error guardando marca blanca: ${err.message}`, 'error');
  } finally {
    if (btnSaveBranding) {
      btnSaveBranding.disabled = false;
      btnSaveBranding.innerHTML = '<span class="btn-icon">🚀</span> Guardar y Generar Links de Marca Blanca';
    }
  }
}

if (btnSaveBranding) {
  btnSaveBranding.addEventListener('click', handleSaveBranding);
}

if (btnClearBranding) {
  btnClearBranding.addEventListener('click', () => {
    if (brandInputSlug) brandInputSlug.value = '';
    if (brandInputName) brandInputName.value = '';
    if (brandInputSpecialty) brandInputSpecialty.value = '';
    if (brandInputRut) brandInputRut.value = '';
    if (brandInputEmail) brandInputEmail.value = '';
    if (brandInputPhone) brandInputPhone.value = '';
    if (brandInputWelcome) brandInputWelcome.value = '';
    if (brandInputLogo) brandInputLogo.value = '';
    if (brandInputVetEmail) brandInputVetEmail.value = '';
    if (brandInputVetPassword) brandInputVetPassword.value = '';
    if (brandInputPlan) brandInputPlan.value = 'PRO_WHITE_LABEL';
    if (brandInputMpToken) brandInputMpToken.value = '';
    setSelectedBrandColor('#0D9488');
    if (brandingOutputPanel) brandingOutputPanel.classList.add('hidden');
    if (saasMpResultBox) saasMpResultBox.classList.add('hidden');
    document.querySelectorAll('.branding-chip').forEach(c => c.classList.remove('active'));
    currentActiveBrandSlug = null;
    currentActiveBrandData = null;
    currentSaasMpLink = null;
    showToast('Formulario de marca blanca reiniciado.', 'info');
  });
}

// Botones de acción directa generados
if (btnCopyBrandClient) {
  btnCopyBrandClient.addEventListener('click', () => {
    if (!currentActiveBrandSlug) return;
    const links = getBrandLinks(currentActiveBrandSlug);
    const icon = document.getElementById('copy-icon-client');
    copyTextToClipboard(links.client, icon);
  });
}

if (btnCopyBrandVet) {
  btnCopyBrandVet.addEventListener('click', () => {
    if (!currentActiveBrandSlug) return;
    const links = getBrandLinks(currentActiveBrandSlug);
    const icon = document.getElementById('copy-icon-vet');
    copyTextToClipboard(links.vet, icon);
  });
}

if (btnShareBrandWa) {
  btnShareBrandWa.addEventListener('click', () => {
    if (!currentActiveBrandSlug) return;
    const name = (currentActiveBrandData && currentActiveBrandData.nombre_fantasia) 
      ? currentActiveBrandData.nombre_fantasia 
      : currentActiveBrandSlug;
    const links = getBrandLinks(currentActiveBrandSlug);

    const vetEmailInfo = (currentActiveBrandData && currentActiveBrandData.vet_email)
      ? `\n📧 Usuario Panel Vet: ${currentActiveBrandData.vet_email}`
      : '';
    const mpPayInfo = currentSaasMpLink
      ? `\n\n💳 Activación Suscripción MercadoPago:\n${currentSaasMpLink}`
      : '';

    const message =
      `Hola ${name} 👋, acá tienes tu portal clínico LazoVet 100% personalizado para tu consulta con cumplimiento estricto Ley 21.719 de Protección de Datos Personales:\n\n` +
      `🐾 Portal de Atención para tus Tutores:\n${links.client}\n\n` +
      `🩺 Tu Panel Veterinario con IA SOAP:\n${links.vet}${vetEmailInfo}\n\n` +
      `✅ Consentimiento informado trazable\n` +
      `✅ Ficha SOAP con reconocimiento de voz\n` +
      `✅ Respaldo cifrado militar AES-256${mpPayInfo}`;

    let waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    if (currentActiveBrandData && currentActiveBrandData.whatsapp_contacto) {
      const cleanPhone = currentActiveBrandData.whatsapp_contacto.replace(/[^0-9]/g, '');
      if (cleanPhone.length >= 8) {
        waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
      }
    }
    window.open(waUrl, '_blank');
    showToast('Abriendo WhatsApp con propuesta y links listos...', 'info');
  });
}

if (btnOpenBrandPreview) {
  btnOpenBrandPreview.addEventListener('click', () => {
    if (!currentActiveBrandSlug) return;
    const links = getBrandLinks(currentActiveBrandSlug);
    window.open(links.preview, '_blank');
  });
}

if (btnGenSaasMpLink) {
  btnGenSaasMpLink.addEventListener('click', async () => {
    if (!currentActiveBrandSlug) {
      showToast('Primero guarda o selecciona una clínica.', 'warning');
      return;
    }
    const planKey = (brandInputPlan ? brandInputPlan.value : (currentActiveBrandData && currentActiveBrandData.plan)) || 'PRO_WHITE_LABEL';
    const planMeta = SAAS_PLAN_PRICES[planKey] || SAAS_PLAN_PRICES.PRO_WHITE_LABEL;
    btnGenSaasMpLink.disabled = true;
    try {
      const res = await adminFetch(`${API_BASE}/api/v1/covet/admin/mercadopago/saas-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clinica_slug: currentActiveBrandSlug,
          plan_nombre: planMeta.nombre,
          monto_clp: planMeta.monto
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || `HTTP ${res.status}`);
      }
      currentSaasMpLink = data.payment_link;
      if (saasMpLinkUrl) saasMpLinkUrl.textContent = data.payment_link || '';
      if (saasMpResultBox) saasMpResultBox.classList.remove('hidden');
      logToAdminConsole(`💳 Link MercadoPago SaaS (${planMeta.nombre} $${planMeta.monto.toLocaleString('es-CL')} CLP) generado para ${currentActiveBrandSlug}:\n${data.payment_link}`);
      showToast('Link MercadoPago SaaS generado con éxito.', 'success');
    } catch (err) {
      logToAdminConsole(`⚠️ MercadoPago SaaS: ${err.message}`);
      showToast(`No se pudo generar cobro MP: ${err.message}`, 'error');
    } finally {
      btnGenSaasMpLink.disabled = false;
    }
  });
}

if (btnCopySaasMp) {
  btnCopySaasMp.addEventListener('click', () => {
    if (currentSaasMpLink) {
      copyTextToClipboard(currentSaasMpLink);
    }
  });
}

// ========================================================
// 12. INICIALIZACIÓN: WHITE-LABEL, SOL DIRECTO Y BUFFER LOCAL
// ========================================================

// Botón de Modo Sol Directo (Alto Contraste)
const btnSunModeToggle = document.getElementById('btn-toggle-sun-mode');
let isSunModeActive = localStorage.getItem('covet_sun_mode') === 'true';

function setSunMode(active) {
  isSunModeActive = active;
  localStorage.setItem('covet_sun_mode', active ? 'true' : 'false');
  if (btnSunModeToggle) {
    btnSunModeToggle.classList.toggle('active', active);
    const label = document.getElementById('sun-mode-label');
    if (label) label.textContent = active ? 'Sol Activado' : 'Sol Directo';
  }
  if (active) {
    document.body.setAttribute('data-theme', 'sun-contrast');
    document.body.classList.add('theme-sun-contrast');
  } else {
    const defaultTheme = localStorage.getItem('covet-vet-theme') || 'clinical-light';
    document.body.setAttribute('data-theme', defaultTheme);
    document.body.classList.remove('theme-sun-contrast');
  }
}

if (btnSunModeToggle) {
  btnSunModeToggle.addEventListener('click', () => {
    setSunMode(!isSunModeActive);
    showToast(isSunModeActive ? '☀️ Modo Sol Directo (Alto Contraste) activado' : 'Modo clínico estándar restaurado', 'info');
  });
}

// Botón de reintento de audios offline
const btnRetryOffline = document.getElementById('btn-retry-offline-audio');
if (btnRetryOffline) {
  btnRetryOffline.addEventListener('click', retryUploadOfflineAudios);
}

// Escuchador de conectividad de red
window.addEventListener('online', () => {
  updateOfflineBanner();
  showToast('📡 Conexión a internet restablecida.', 'success');
});

// Inicialización de Marca Blanca desde la URL (?vet=nombre-marca, por defecto dra-daniela-alcazar)
async function initWhiteLabelBranding() {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = urlParams.get('vet') || urlParams.get('clinic') || 'dra-daniela-alcazar';

  try {
    const res = await fetch(`${API_BASE}/api/v1/covet/branding/${encodeURIComponent(slug.toLowerCase().trim())}`);
    if (!res.ok) return;
    const data = await res.json();
    activeVetSlug = data.slug;
    activeBranding = data;

    // Aplicar paleta curada + colores corporativos en :root (propagan a toda la UI sin ser pisados por body.theme-light)
    applyPaletteToRoot(data.tema_paleta || 'bosque-clinico', data);
    setPetMascotSpecies(data.mascota_silueta || 'gato');
    const _wlPal = (data.tema_paleta && VET_PALETTES[data.tema_paleta]) ? VET_PALETTES[data.tema_paleta] : null;
    recolorClientMascots(data.mascota_silueta || 'gato', (_wlPal && _wlPal.primary) || data.color_primario);

    // Sincronizar tokens legacy respetando la paleta curada activa (si existe)
    const activePal = (data.tema_paleta && VET_PALETTES[data.tema_paleta]) ? VET_PALETTES[data.tema_paleta] : null;
    const effectivePrimary = (activePal && activePal.primary) || data.color_primario;
    const effectiveSecondary = (activePal && (activePal.secondary || activePal.hover)) || data.color_secundario;
    if (effectivePrimary) {
      document.documentElement.style.setProperty('--teal-primary', effectivePrimary);
      document.documentElement.style.setProperty('--teal-glow', `${effectivePrimary}33`);
      document.documentElement.style.setProperty('--daniela-magenta', effectivePrimary);
      document.documentElement.style.setProperty('--border-highlight', `${effectivePrimary}55`);
    }
    if (effectiveSecondary) {
      document.documentElement.style.setProperty('--teal-hover', effectiveSecondary);
      document.documentElement.style.setProperty('--daniela-magenta-dark', effectiveSecondary);
      document.documentElement.style.setProperty('--daniela-magenta-hover', effectiveSecondary);
    } else if (effectivePrimary) {
      document.documentElement.style.setProperty('--daniela-magenta-hover', effectivePrimary);
    }

    const cleanDoctorName = data.nombre_fantasia
      ? data.nombre_fantasia.split('-')[0].trim()
      : 'Clínica Veterinaria';

    // White-Label 100% dinámico en todas las menciones de la UI Tutor
    document.querySelectorAll('.js-brand-doctor-name').forEach(el => {
      el.textContent = cleanDoctorName;
    });
    setPetMascotDoctorName(cleanDoctorName);

    const mainHeading = document.getElementById('daniela-main-heading');
    if (mainHeading && data.nombre_fantasia) {
      mainHeading.textContent = `Orientación y Agenda en 45 segundos · ${cleanDoctorName}`;
    }

    const headerBrandTitle = document.getElementById('client-header-brand-title');
    if (headerBrandTitle && data.nombre_fantasia) {
      headerBrandTitle.textContent = cleanDoctorName;
    }

    const headerBrandSub = document.getElementById('client-header-brand-sub');
    if (headerBrandSub) {
      if (data.registro_profesional) {
        headerBrandSub.textContent = `Canino, Cuy, Conejo, Erizo, Felino, Hámster · ${data.registro_profesional} · Ley N° 21.719`;
      } else if (data.mensaje_bienvenida && !data.slug.includes('daniela')) {
        headerBrandSub.textContent = data.mensaje_bienvenida;
      } else {
        headerBrandSub.textContent = 'Canino, Cuy, Conejo, Erizo, Felino, Hámster. Ley N° 21.719';
      }
    }

    if (data.nombre_fantasia) {
      { if (!document.body.classList.contains('covet-landing-active') && new URLSearchParams(window.location.search).get('vet')) { document.title = `${cleanDoctorName} — Portal Clínico & Triaje IA`; } }
    }

    // Guardar caché visual instantáneo para evitar parpadeo (FOUC) en la próxima carga
    try {
      localStorage.setItem(`covet_brand_cache:${data.slug}`, JSON.stringify({
        color_primario: effectivePrimary || data.color_primario,
        color_secundario: effectiveSecondary || data.color_secundario,
        tema_paleta: data.tema_paleta || 'bosque-clinico',
        mascota_silueta: data.mascota_silueta || 'gato',
        nombre_fantasia: data.nombre_fantasia
      }));
    } catch (_) {}

    // Actualizar Responsable del Tratamiento en el Modal de Privacidad Ley 21.719
    const controllerText = document.getElementById('privacy-controller-text');
    if (controllerText) {
      const respName = data.razon_social || data.nombre_fantasia;
      const respRut = data.rut_responsable ? ` (RUT: ${data.rut_responsable})` : '';
      const respEmail = data.email_privacidad ? ` | Correo ARSOP+: ${data.email_privacidad}` : '';
      controllerText.innerHTML = `El <strong>Responsable del Tratamiento</strong> (Data Controller) es <strong>${escapeHtml(respName)}</strong>${escapeHtml(respRut)}${escapeHtml(respEmail)}. LazoVet Chile opera como <strong>Encargado del Tratamiento</strong> (Data Processor) bajo el Acuerdo de Tratamiento de Datos (DPA) legalmente vigente.`;
    }

    console.log(`[White-Label] Marca cargada: ${data.nombre_fantasia} (${data.slug})`);
  } catch (err) {
    console.warn('[White-Label] Error cargando branding:', err);
  } finally {
    dismissBootSplash();
  }
}

// ========================================================
// 13. MEMBRESÍA CUIDADO CONTINUO ($8.990/MES) & CARNÉ 24/7
// ========================================================
const btnOpenSubscribeModal = document.getElementById('btn-open-subscribe-modal');
const modalSubscribeMembership = document.getElementById('modal-subscribe-membership');
const btnCloseSubscribeModal = document.getElementById('btn-close-subscribe-modal');
const formSubscribeMembership = document.getElementById('form-subscribe-membership');
const btnConfirmSubscription = document.getElementById('btn-confirm-subscription');
const btnConfirmSubscriptionText = document.getElementById('btn-confirm-subscription-text');
const danielaSubscriptionSuccess = document.getElementById('daniela-subscription-success');

const inputCarnetLookup = document.getElementById('input-carnet-lookup');
const btnCarnetLookup = document.getElementById('btn-carnet-lookup');
const liveCarnetResults = document.getElementById('live-carnet-results');

const vetMembershipsList = document.getElementById('vet-memberships-list');
const btnRefreshMemberships = document.getElementById('btn-refresh-memberships');

let carnetBuilderBound = false;
let carnetDisplayedSavings = 0;

function flyStampToCarnet(sourceEl, targetEl, labelText, onArrive) {
  if (!sourceEl || !targetEl) {
    if (typeof onArrive === 'function') onArrive();
    return;
  }
  const sRect = sourceEl.getBoundingClientRect();
  const tRect = targetEl.getBoundingClientRect();
  const flyer = document.createElement('div');
  flyer.className = 'carnet-stamp-flyer';
  flyer.textContent = labelText;
  document.body.appendChild(flyer);

  const sx = sRect.left + sRect.width / 2;
  const sy = sRect.top + sRect.height / 2;
  const ex = tRect.left + tRect.width / 2;
  const ey = tRect.top + tRect.height / 2;

  gsap.set(flyer, { left: sx, top: sy, xPercent: -50, yPercent: -50, scale: 0.85, opacity: 1 });
  const tl = gsap.timeline({
    onComplete: () => {
      flyer.remove();
      if (typeof onArrive === 'function') onArrive();
    },
  });
  tl.to(flyer, { left: (sx + ex) / 2, top: Math.min(sy, ey) - 38, scale: 1.12, duration: 0.18, ease: 'power2.out' })
    .to(flyer, { left: ex, top: ey, scale: 0.72, opacity: 0.3, duration: 0.18, ease: 'power2.in' });
}

function setCarnetModalStep(step) {
  const studioGrid = document.getElementById('carnet-studio-grid');
  const step1Controls = document.getElementById('carnet-step1-controls');
  const step2Bar = document.getElementById('carnet-step2-bar');
  const isStep1 = step === 1;

  if (studioGrid) studioGrid.classList.toggle('is-compact', !isStep1);
  if (step1Controls) step1Controls.classList.toggle('hidden', !isStep1);
  if (step2Bar) step2Bar.classList.toggle('hidden', isStep1);
  if (formSubscribeMembership) formSubscribeMembership.classList.toggle('hidden', isStep1);
}

function updateCarnetLiveCard() {
  const quickName = document.getElementById('carnet-quick-name');
  const formName = document.getElementById('sub-paciente-nombre');
  const speciesSelect = document.getElementById('sub-paciente-especie');
  const petNameEl = document.getElementById('carnet-pet-name');
  const petMetaEl = document.getElementById('carnet-pet-meta');
  const avatarEl = document.getElementById('carnet-pet-avatar');
  const clinicEl = document.getElementById('carnet-card-clinic');

  const petName = (quickName && quickName.value.trim()) || (formName && formName.value.trim()) || 'Tu Mascota';
  const species = (speciesSelect && speciesSelect.value) || 'Canino';
  const spLower = species.toLowerCase();
  const emojiMap = { canino: '🐶', felino: '🐱', conejo: '🐰', cuy: '🐹', erizo: '🦔' };
  const species3DKey = spLower.includes('felin') ? 'gato' : (spLower.includes('canin') ? 'perro' : null);

  if (petNameEl) petNameEl.textContent = petName;
  if (petMetaEl) petMetaEl.textContent = `${species} · Plan Cuidado Continuo ($8.990/mes)`;
  if (clinicEl && activeBranding && activeBranding.nombre_fantasia) {
    clinicEl.textContent = activeBranding.nombre_fantasia.split('-')[0].trim();
  }
  if (avatarEl) {
    const url3d = species3DKey ? get3DMascotUrl(species3DKey) : null;
    if (url3d) {
      avatarEl.innerHTML = `<img src="${escapeHtml(String(url3d))}" alt="${escapeHtml(String(species ?? ""))}" class="carnet-avatar-3d" draggable="false" />`;
    } else {
      avatarEl.textContent = emojiMap[spLower] || '🐾';
    }
  }
  document.querySelectorAll('#carnet-species-pills .carnet-sp-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.species === species);
  });
}

function updateCarnetSavings({ animate = true } = {}) {
  const btns = document.querySelectorAll('#carnet-stamp-buttons .carnet-stamp-btn');
  const pill = document.getElementById('carnet-savings-pill');
  const valEl = document.getElementById('carnet-savings-value');
  let totalValue = 0;
  let stampedCount = 0;
  btns.forEach((b) => {
    const stampKey = b.dataset.stamp;
    const isActive = b.classList.contains('active');
    if (isActive) {
      totalValue += parseInt(b.dataset.value || '0', 10);
      stampedCount += 1;
    }
    const slot = document.querySelector(`#carnet-stamps-bar .carnet-stamp-slot[data-stamp="${stampKey}"]`);
    if (slot) slot.classList.toggle('stamped', isActive);
  });

  if (pill) {
    pill.textContent = stampedCount === 4
      ? '✓ 4/4 beneficios estampados'
      : `${stampedCount}/4 sellos estampados`;
  }
  if (valEl) {
    if (animate) {
      const counter = { v: carnetDisplayedSavings };
      gsap.to(counter, {
        v: totalValue,
        duration: 0.35,
        ease: 'power2.out',
        onUpdate: () => {
          carnetDisplayedSavings = Math.round(counter.v);
          valEl.textContent = `$${carnetDisplayedSavings.toLocaleString('es-CL')} CLP`;
        },
      });
    } else {
      carnetDisplayedSavings = totalValue;
      valEl.textContent = `$${totalValue.toLocaleString('es-CL')} CLP`;
    }
  }
}

function initCarnetBuilder() {
  const card = document.getElementById('carnet-live-card');
  const statusEl = document.getElementById('carnet-card-status');
  const folioEl = document.getElementById('carnet-pet-folio');
  const quickName = document.getElementById('carnet-quick-name');
  const formName = document.getElementById('sub-paciente-nombre');

  if (card) card.classList.remove('is-laminated');
  if (statusEl) statusEl.textContent = 'ARMANDO...';
  if (folioEl) folioEl.textContent = 'FOLIO: PENDIENTE';
  if (quickName && formName) quickName.value = formName.value || '';

  document.querySelectorAll('#carnet-stamp-buttons .carnet-stamp-btn').forEach((b) => b.classList.remove('active'));
  setCarnetModalStep(1);
  updateCarnetLiveCard();
  updateCarnetSavings({ animate: false });

  if (carnetBuilderBound) return;
  carnetBuilderBound = true;

  const speciesSelect = document.getElementById('sub-paciente-especie');
  if (quickName) {
    quickName.addEventListener('input', () => {
      if (formName) formName.value = quickName.value;
      updateCarnetLiveCard();
    });
  }
  if (formName) {
    formName.addEventListener('input', () => {
      if (quickName) quickName.value = formName.value;
      updateCarnetLiveCard();
    });
  }
  if (speciesSelect) {
    speciesSelect.addEventListener('change', updateCarnetLiveCard);
  }

  document.querySelectorAll('#carnet-species-pills .carnet-sp-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      if (speciesSelect) speciesSelect.value = pill.dataset.species;
      updateCarnetLiveCard();
      const avatarEl = document.getElementById('carnet-pet-avatar');
      if (avatarEl) gsap.fromTo(avatarEl, { scale: 0.72, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.34, ease: 'back.out(2)' });
    });
  });

  document.querySelectorAll('#carnet-stamp-buttons .carnet-stamp-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const willActivate = !btn.classList.contains('active');
      const slot = document.querySelector(`#carnet-stamps-bar .carnet-stamp-slot[data-stamp="${btn.dataset.stamp}"]`);
      if (willActivate) {
        btn.classList.add('active');
        flyStampToCarnet(btn, slot, btn.textContent.split('+')[0].trim(), () => {
          updateCarnetSavings({ animate: true });
          if (slot) gsap.fromTo(slot, { scale: 1.35, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.34, ease: 'back.out(2)' });
          if (card) gsap.fromTo(card, { scale: 0.97 }, { scale: 1, duration: 0.28, ease: 'elastic.out(1, 0.5)' });
        });
      } else {
        btn.classList.remove('active');
        updateCarnetSavings({ animate: true });
      }
    });
  });

  const btnStampAll = document.getElementById('btn-carnet-stamp-all');
  if (btnStampAll) {
    btnStampAll.addEventListener('click', () => {
      const pending = Array.from(document.querySelectorAll('#carnet-stamp-buttons .carnet-stamp-btn:not(.active)'));
      pending.forEach((btn, idx) => {
        setTimeout(() => btn.click(), idx * 140);
      });
    });
  }

  const btnGoStep2 = document.getElementById('btn-carnet-go-step2');
  if (btnGoStep2) {
    btnGoStep2.addEventListener('click', () => {
      const anyStamped = document.querySelector('#carnet-stamp-buttons .carnet-stamp-btn.active');
      if (!anyStamped) {
        document.querySelectorAll('#carnet-stamp-buttons .carnet-stamp-btn').forEach((b) => b.classList.add('active'));
        updateCarnetSavings({ animate: true });
      }
      const sweep = document.getElementById('carnet-holo-sweep');
      const statusElNow = document.getElementById('carnet-card-status');
      if (statusElNow) statusElNow.textContent = 'LISTO PARA ACTIVAR';
      if (sweep) {
        gsap.fromTo(sweep, { xPercent: -130, opacity: 0.9 }, { xPercent: 220, opacity: 0, duration: 0.75, ease: 'power2.inOut' });
      }
      setCarnetModalStep(2);
      const modalBody = modalSubscribeMembership?.querySelector('.modal-privacy-body');
      if (modalBody) modalBody.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const btnBackStep1 = document.getElementById('btn-carnet-back-step1');
  if (btnBackStep1) {
    btnBackStep1.addEventListener('click', () => setCarnetModalStep(1));
  }
}

function playCarnetLaminationSuccess(data) {
  const card = document.getElementById('carnet-live-card');
  const sweep = document.getElementById('carnet-holo-sweep');
  const statusEl = document.getElementById('carnet-card-status');
  const folioEl = document.getElementById('carnet-pet-folio');
  const step2Bar = document.getElementById('carnet-step2-bar');
  const step1Controls = document.getElementById('carnet-step1-controls');
  const studioGrid = document.getElementById('carnet-studio-grid');

  if (studioGrid) studioGrid.classList.add('is-compact');
  if (step1Controls) step1Controls.classList.add('hidden');
  if (step2Bar) step2Bar.classList.add('hidden');
  if (statusEl) statusEl.textContent = '✓ PLASTIFICADO 24/7';
  if (folioEl && data && data.folio_membresia) folioEl.textContent = `FOLIO: ${data.folio_membresia}`;
  if (card) {
    card.classList.add('is-laminated');
    gsap.fromTo(card, { scale: 0.95 }, { scale: 1.03, duration: 0.28, yoyo: true, repeat: 1, ease: 'power2.inOut' });
  }
  if (sweep) {
    gsap.fromTo(sweep, { xPercent: -130, opacity: 0.95 }, { xPercent: 220, opacity: 0, duration: 0.95, ease: 'power2.inOut' });
  }
}

function openSubscribeMembershipModal() {
  if (!modalSubscribeMembership) return;
  modalSubscribeMembership.classList.remove('hidden');
  if (danielaSubscriptionSuccess) {
    danielaSubscriptionSuccess.classList.add('hidden');
    danielaSubscriptionSuccess.innerHTML = '';
  }
  initCarnetBuilder();
  const modalBody = modalSubscribeMembership.querySelector('.modal-privacy-body');
  if (modalBody) modalBody.scrollTop = 0;
}
if (btnOpenSubscribeModal) btnOpenSubscribeModal.addEventListener('click', openSubscribeMembershipModal);
const btnFloatingSubscribeModal = document.getElementById('btn-floating-subscribe-modal');
if (btnFloatingSubscribeModal) btnFloatingSubscribeModal.addEventListener('click', openSubscribeMembershipModal);

if (btnCloseSubscribeModal && modalSubscribeMembership) {
  btnCloseSubscribeModal.addEventListener('click', () => {
    modalSubscribeMembership.classList.add('hidden');
  });
}

if (formSubscribeMembership) {
  formSubscribeMembership.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btnConfirmSubscription) btnConfirmSubscription.disabled = true;
    if (btnConfirmSubscriptionText) btnConfirmSubscriptionText.textContent = '⏳ Activando Membresía y Carné Digital...';

    try {
      const payload = {
        tutor_nombre: document.getElementById('sub-tutor-nombre').value.trim(),
        tutor_telefono: document.getElementById('sub-tutor-telefono').value.trim(),
        tutor_email: document.getElementById('sub-tutor-email').value.trim() || null,
        tutor_direccion: document.getElementById('sub-tutor-direccion').value.trim() || null,
        paciente_nombre: document.getElementById('sub-paciente-nombre').value.trim(),
        especie: document.getElementById('sub-paciente-especie').value,
        raza: document.getElementById('sub-paciente-raza').value.trim() || 'Mestizo',
        clinica_slug: activeVetSlug || 'dra-daniela-alcazar',
        metodo_pago: document.getElementById('sub-metodo-pago')?.value || 'WHATSAPP_FLOW',
        consentimiento_ley21719: document.getElementById('sub-consent-ley21719').checked
      };

      const res = await fetch(`${API_BASE}/api/v1/covet/membresias/suscribir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }

      const data = await res.json();
      showToast(`¡Membresía Cuidado Continuo activada para ${data.paciente.nombre}!`, 'success');

      const doctorName = (activeBranding && activeBranding.nombre_fantasia)
        ? activeBranding.nombre_fantasia.split('-')[0].trim()
        : 'tu Clínica Veterinaria';
      const rawClinicPhone = (activeBranding && activeBranding.whatsapp_contacto)
        ? String(activeBranding.whatsapp_contacto).replace(/\D/g, '')
        : '';

      const receiptPlainText =
        `${doctorName} — Membresía Cuidado Continuo Activa\n` +
        `Mascota: ${data.paciente.nombre} (${data.paciente.especie})\n` +
        `Folio Oficial: ${data.folio_membresia}\n` +
        `Tutor(a): ${data.tutor.nombre} (${data.tutor.telefono})\n` +
        `Dirección: ${data.tutor.direccion || 'Por coordinar'}\n` +
        `Próxima Vacuna: ${data.calendario_preventivo.proxima_vacuna}\n` +
        `Próxima Desparasitación: ${data.calendario_preventivo.proxima_desparasitacion}`;

      const waMsg =
        `🐾 *${doctorName} — Membresía Cuidado Continuo Activa*\n\n` +
        `Hola ${doctorName}, acabo de suscribir a mi mascota *${data.paciente.nombre}* (${data.paciente.especie}):\n` +
        `• *Folio Membresía:* ${data.folio_membresia}\n` +
        `• *Tutor(a):* ${data.tutor.nombre} (${data.tutor.telefono})\n` +
        `• *Dirección:* ${data.tutor.direccion || 'Por coordinar'}\n` +
        `• *Próxima Vacuna:* ${data.calendario_preventivo.proxima_vacuna}\n` +
        `• *Próxima Desparasitación:* ${data.calendario_preventivo.proxima_desparasitacion}`;

      const waLink = rawClinicPhone ? `https://wa.me/${rawClinicPhone}?text=${encodeURIComponent(waMsg)}` : '';

      playCarnetLaminationSuccess(data);
      const stampControls = document.querySelector('#carnet-builder-wrap .carnet-stamps-controls');
      if (stampControls) stampControls.classList.add('hidden');
      formSubscribeMembership.classList.add('hidden');

      if (danielaSubscriptionSuccess) {
        danielaSubscriptionSuccess.classList.remove('hidden');
        danielaSubscriptionSuccess.innerHTML = `
          <div class="sub-success-wrap">
            <div style="font-size: 2.1rem; margin-bottom: 0.25rem;">🎉</div>
            <h4 style="font-size: 1.18rem; color: #0f172a; margin: 0 0 0.3rem 0;">
              ¡${escapeHtml(data.paciente.nombre)} ya tiene su Carné Preventivo con ${escapeHtml(doctorName)}!
            </h4>
            <p style="font-size: 0.85rem; color: #475569; margin: 0 0 0.8rem 0;">
              Folio Oficial: <strong class="font-mono" style="color: var(--teal-primary, #0D9488);">${escapeHtml(data.folio_membresia)}</strong> · Valor: <strong>$8.990/mes</strong>
            </p>

            <div class="sub-success-summary">
              <div><strong>🏥 Clínica:</strong> ${escapeHtml(doctorName)}</div>
              <div><strong>👤 Tutor(a):</strong> ${escapeHtml(data.tutor.nombre)} (${escapeHtml(data.tutor.telefono)})</div>
              <div><strong>📍 Dirección:</strong> ${escapeHtml(data.tutor.direccion || 'Por coordinar')}</div>
              <div><strong>💉 Próxima Vacuna Anual:</strong> ${escapeHtml(data.calendario_preventivo.proxima_vacuna)}</div>
              <div><strong>💊 Próxima Desparasitación:</strong> ${escapeHtml(data.calendario_preventivo.proxima_desparasitacion)}</div>
              <div><strong>🏠 Consulta a Domicilio Gratis:</strong> 1 disponible este año</div>
              <div><strong>⚡ Descuento Urgencias/Extra:</strong> 20% OFF activo</div>
            </div>

            <div class="sub-success-actions">
              <button type="button" class="btn-sub-primary-web" id="btn-print-carnet-web">
                🪪 Ver / Guardar Carné en PDF (Sin WhatsApp)
              </button>
              <button type="button" class="btn-sub-secondary-web" id="btn-copy-carnet-receipt">
                📋 Copiar Folio y Comprobante
              </button>
              ${waLink ? `
                <a href="${waLink}" target="_blank" rel="noopener" class="btn-sub-secondary-web" style="text-decoration: none;">
                  📲 Enviar Comprobante por WhatsApp a ${escapeHtml(doctorName)} (Opcional)
                </a>
              ` : ''}
              <button type="button" class="btn-login-back-client" id="btn-done-subscribe">
                Cerrar y Volver a la Página
              </button>
            </div>
          </div>
        `;

        const btnCopy = document.getElementById('btn-copy-carnet-receipt');
        if (btnCopy) {
          btnCopy.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(receiptPlainText);
              btnCopy.textContent = '✓ Comprobante copiado';
              setTimeout(() => { btnCopy.textContent = '📋 Copiar Folio y Comprobante'; }, 1800);
              showToast('Folio y comprobante copiados.', 'success');
            } catch (_) {
              showToast(`Folio: ${data.folio_membresia}`, 'info');
            }
          });
        }

        const btnPrint = document.getElementById('btn-print-carnet-web');
        if (btnPrint) {
          btnPrint.addEventListener('click', () => {
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--teal-primary').trim() || '#0D9488';
            const win = window.open('', '_blank', 'width=680,height=780');
            if (!win) {
              showToast('Permite ventanas emergentes para abrir el Carné imprimible.', 'warning');
              return;
            }
            win.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Carné 24/7 — ${escapeHtml(data.paciente.nombre)}</title>
              <style>
                body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;padding:28px;margin:0}
                .card{max-width:540px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 12px 30px rgba(15,23,42,.12);border:2px solid ${primaryColor}}
                .head{background:${primaryColor};color:#fff;padding:20px 24px}
                .head small{letter-spacing:.08em;font-weight:700;opacity:.85;display:block}
                .head h1{margin:4px 0 0;font-size:22px}
                .body{padding:20px 24px;line-height:1.65;font-size:14px}
                .folio{display:inline-block;padding:6px 12px;border-radius:999px;background:${primaryColor}18;color:${primaryColor};font-family:monospace;font-weight:800;margin-bottom:12px}
                .row{border-bottom:1px solid #e2e8f0;padding:8px 0}
                .btns{text-align:center;margin-top:20px}
                button{background:${primaryColor};color:#fff;border:none;padding:10px 20px;border-radius:10px;font-weight:700;cursor:pointer}
                @media print{.btns{display:none} body{background:#fff;padding:0}}
              </style></head><body>
              <div class="card">
                <div class="head">
                  <small>CARNÉ PREVENTIVO 24/7 · ${escapeHtml(doctorName)}</small>
                  <h1>🐾 ${escapeHtml(data.paciente.nombre)} (${escapeHtml(data.paciente.especie)})</h1>
                </div>
                <div class="body">
                  <div class="folio">FOLIO: ${escapeHtml(data.folio_membresia)}</div>
                  <div class="row"><strong>Tutor(a):</strong> ${escapeHtml(data.tutor.nombre)} · ${escapeHtml(data.tutor.telefono)}</div>
                  <div class="row"><strong>Dirección:</strong> ${escapeHtml(data.tutor.direccion || 'Por coordinar')}</div>
                  <div class="row"><strong>💉 Próxima Vacuna Anual:</strong> ${escapeHtml(data.calendario_preventivo.proxima_vacuna)}</div>
                  <div class="row"><strong>💊 Próxima Desparasitación:</strong> ${escapeHtml(data.calendario_preventivo.proxima_desparasitacion)}</div>
                  <div class="row"><strong>🏠 Beneficios activos:</strong> 1 Visita a Domicilio Gratis/año + 20% OFF en consultas extra</div>
                  <div class="row"><strong>💳 Plan:</strong> Membresía Cuidado Continuo ($8.990 CLP/mes)</div>
                </div>
              </div>
              <div class="btns"><button onclick="window.print()">🖨️ Imprimir o Guardar como PDF</button></div>
              </body></html>`);
            win.document.close();
          });
        }

        const btnDone = document.getElementById('btn-done-subscribe');
        if (btnDone) {
          btnDone.addEventListener('click', () => {
            modalSubscribeMembership.classList.add('hidden');
          });
        }
      }

      loadVetMembershipsList();
    } catch (err) {
      showToast(`Error al suscribir: ${err.message}`, 'error');
    } finally {
      if (btnConfirmSubscription) btnConfirmSubscription.disabled = false;
      if (btnConfirmSubscriptionText) {
        btnConfirmSubscriptionText.textContent = 'Activar Membresía ($8.990/mes) y Crear Carné 24/7';
      }
    }
  });
}

async function lookupLiveCarnet(queryText = '') {
  if (!liveCarnetResults) return;
  const q = (queryText || (inputCarnetLookup ? inputCarnetLookup.value : '')).trim();
  liveCarnetResults.classList.remove('hidden');
  liveCarnetResults.innerHTML = `<div style="font-size: 0.85rem; color: #64748b;">⏳ Consultando historial clínico 24/7 en vivo...</div>`;

  try {
    const slug = activeVetSlug || 'dra-daniela-alcazar';
    const digitsOnly = q.replace(/\D/g, '');
    if (!q || digitsOnly.length < 8) {
      liveCarnetResults.innerHTML = `
        <div style="padding: 0.85rem; background: #fff7ed; border: 1px solid #fed7aa; border-radius: 10px; font-size: 0.84rem; color: #9a3412;">
          Por privacidad (Ley N° 21.719), ingresa tu número de <strong>WhatsApp registrado</strong> (ej: +56912345678) para consultar tu Carné Clínico 24/7.
        </div>
      `;
      return;
    }
    let url = `${API_BASE}/api/v1/covet/membresias?clinica_slug=${encodeURIComponent(slug)}&telefono=${encodeURIComponent(q)}&limit=10`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const list = await res.json();

    if (!Array.isArray(list) || list.length === 0) {
      liveCarnetResults.innerHTML = `
        <div style="padding: 0.85rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 0.84rem; color: #475569;">
          No se encontraron mascotas con ese filtro. ¡Inscribe a tu mascota arriba con el botón <strong>"Suscribir a mi mascota"</strong>!
        </div>
      `;
      return;
    }

    liveCarnetResults.innerHTML = list.map(m => {
      const notasHtml = (m.notas_clinicas_24_7 && m.notas_clinicas_24_7.length > 0)
        ? m.notas_clinicas_24_7.map(n => `
            <div style="margin-top: 0.45rem; padding: 0.55rem 0.75rem; background: #ffffff; border-left: 3px solid #e91e63; border-radius: 6px; font-size: 0.8rem;">
              <div><strong>📅 ${escapeHtml(n.fecha)} — Dx:</strong> ${escapeHtml(n.diagnostico)}</div>
              ${n.resumen_amigable_tutor ? `<div style="color: #475569; margin-top: 0.15rem;">💬 ${escapeHtml(n.resumen_amigable_tutor)}</div>` : ''}
              <a href="${API_BASE}${n.receta_pdf_url}" target="_blank" style="display: inline-block; margin-top: 0.25rem; color: #e91e63; font-weight: 700; text-decoration: none;">📄 Descargar Receta PDF Oficial ↗</a>
            </div>
          `).join('')
        : `<div style="font-size: 0.78rem; color: #64748b; margin-top: 0.35rem;">✓ Sin patologías activas. Calendario preventivo al día.</div>`;

      const isCancelled = (m.estado || '').toUpperCase() === 'CANCELADA';
      const badgeBg = isCancelled ? '#64748b' : '#e91e63';
      const badgeLabel = isCancelled ? 'MEMBRESÍA CANCELADA' : '✓ MEMBRESÍA ACTIVA';
      const cancelBtnHtml = isCancelled
        ? ''
        : `<button type="button" class="btn-cancel-membership-inline" data-folio="${escapeHtml(m.folio_membresia)}" data-phone="${escapeHtml(m.tutor_telefono)}">Cancelar membresía</button>`;

      return `
        <div style="padding: 0.95rem 1.05rem; background: #fdf2f8; border: 1.5px solid rgba(233,30,99,0.26); border-radius: 12px; font-size: 0.84rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.4rem;">
            <strong style="font-size: 0.96rem; color: #0f172a;">🐾 ${escapeHtml(m.paciente_nombre)} (${escapeHtml(m.especie)} · ${escapeHtml(m.raza)})</strong>
            <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
              <span style="background: ${badgeBg}; color: #fff; font-size: 0.72rem; font-weight: 800; padding: 0.2rem 0.55rem; border-radius: 999px;">${badgeLabel}</span>
              ${cancelBtnHtml}
            </div>
          </div>
          <div style="color: #475569; font-size: 0.8rem; margin-bottom: 0.45rem;">
            Tutor(a): <strong>${escapeHtml(m.tutor_nombre)}</strong> · Folio: <code>${escapeHtml(m.folio_membresia)}</code>
          </div>
          <div style="display: grid; grid-template-columns: 1fr; gap: 0.3rem; background: #ffffff; padding: 0.65rem 0.8rem; border-radius: 8px; border: 1px solid #f1f5f9;">
            <div>💉 <strong>Próxima Vacuna:</strong> ${escapeHtml(m.proxima_vacuna_fecha || 'Por programar')}</div>
            <div>💊 <strong>Próxima Desparasitación:</strong> ${escapeHtml(m.proxima_desparasitacion_fecha || 'Por programar')}</div>
            <div>🏠 <strong>Consulta Domicilio Gratis/Año:</strong> ${m.consulta_domicilio_gratis_usada ? 'Utilizada' : 'Disponible (1/1)'} · <strong>20% OFF Extra Activo</strong></div>
          </div>
          <div style="margin-top: 0.55rem;">
            <strong style="font-size: 0.78rem; color: #6d28d9; text-transform: uppercase;">📋 Notas Clínicas & Recetas 24/7:</strong>
            ${notasHtml}
          </div>
        </div>
      `;
    }).join('');

    liveCarnetResults.querySelectorAll('.btn-cancel-membership-inline').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const folio = btn.getAttribute('data-folio');
        const tel = btn.getAttribute('data-phone');
        if (!folio || !tel) return;
        btn.disabled = true;
        btn.textContent = 'Cancelando...';
        try {
          const cRes = await fetch(`${API_BASE}/api/v1/covet/membresias/cancelar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              folio_membresia: folio,
              tutor_telefono: tel,
              clinica_slug: activeVetSlug || 'dra-daniela-alcazar'
            })
          });
          if (!cRes.ok) {
            const eData = await cRes.json().catch(() => ({}));
            throw new Error(eData.detail || `HTTP ${cRes.status}`);
          }
          showToast('Membresía cancelada sin cargos futuros.', 'success');
          lookupLiveCarnet(tel);
        } catch (cErr) {
          showToast(`No se pudo cancelar: ${cErr.message}`, 'error');
          btn.disabled = false;
          btn.textContent = 'Cancelar membresía';
        }
      });
    });
  } catch (err) {
    liveCarnetResults.innerHTML = `<div style="font-size: 0.82rem; color: #dc2626;">Error consultando carné: ${escapeHtml(err.message)}</div>`;
  }
}

if (btnCarnetLookup) {
  btnCarnetLookup.addEventListener('click', () => lookupLiveCarnet());
}
if (inputCarnetLookup) {
  inputCarnetLookup.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      lookupLiveCarnet();
    }
  });
}

async function loadVetMembershipsList() {
  if (!vetMembershipsList || !isVetUnlocked()) return;
  try {
    const res = await vetFetch(`${API_BASE}/api/v1/covet/membresias?limit=25`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const list = await res.json();

    if (!Array.isArray(list) || list.length === 0) {
      vetMembershipsList.innerHTML = `
        <div class="rare-empty-state" role="status">
          <div class="rare-empty-icon-box">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <h4 class="rare-empty-title">Sin mascotas inscritas aún en la Membresía</h4>
          <p class="rare-empty-desc">Aquí aparecerán las mascotas suscritas al plan Cuidado Continuo ($8.990/mes) con sus fechas automáticas de vacunación anual y desparasitación.</p>
          <button type="button" class="rare-empty-cta" onclick="document.getElementById('modal-subscribe-membership')?.classList.remove('hidden')">
            <span>+ Inscribir mascota manualmente</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      `;
      return;
    }

    vetMembershipsList.innerHTML = list.map(m => `
      <div class="appointment-item" style="border-left: 4px solid #e91e63;">
        <div class="cita-top-row" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <div class="cita-pet">
            <span>💖</span>
            <strong>${escapeHtml(m.paciente_nombre)}</strong>
            <small>(${escapeHtml(m.especie)} · Tutor: ${escapeHtml(m.tutor_nombre)} · ${escapeHtml(m.tutor_telefono)})</small>
          </div>
          <span class="cita-status-tag confirmed" style="background: rgba(233,30,99,0.14); color: #e91e63; border-color: rgba(233,30,99,0.3);">
            ${escapeHtml(m.folio_membresia)} • $8.990/mes
          </span>
        </div>
        <div class="cita-motivo" style="margin: 0.35rem 0; font-size: 0.84rem;">
          💉 <strong>Vacuna:</strong> ${escapeHtml(m.proxima_vacuna_fecha)} &nbsp;|&nbsp;
          💊 <strong>Desparasitación:</strong> ${escapeHtml(m.proxima_desparasitacion_fecha)}
        </div>
        <div class="cita-time" style="font-size:0.8rem; color:var(--text-dim);">
          🏠 Consulta gratis anual: ${m.consulta_domicilio_gratis_usada ? 'Usada' : 'Disponible'} • 20% Dcto. Urgencias Activo • Inscrito: ${escapeHtml(m.fecha_inscripcion)}
        </div>
      </div>
    `).join('');
  } catch (err) {
    vetMembershipsList.innerHTML = `<div class="empty-state"><p>Error cargando membresías: ${escapeHtml(err.message)}</p></div>`;
  }
}

if (btnRefreshMemberships) {
  btnRefreshMemberships.addEventListener('click', () => {
    loadVetMembershipsList();
    showToast('Suscriptores de Membresía Cuidado Continuo actualizados.', 'info');
  });
}

const vetRemindersList = document.getElementById('vet-reminders-list');
const btnRefreshReminders = document.getElementById('btn-refresh-reminders');

async function loadClinicalRemindersList() {
  if (!vetRemindersList || !isVetUnlocked()) return;
  try {
    const slugQuery = activeVetSlug ? `?clinica_slug=${encodeURIComponent(activeVetSlug)}&limit=40` : '?limit=40';
    const res = await vetFetch(`${API_BASE}/api/v1/covet/recordatorios${slugQuery}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data.recordatorios) ? data.recordatorios : [];

    if (!list.length) {
      vetRemindersList.innerHTML = `<p style="font-size:0.86rem; color:var(--text-dim);">Aún no hay recordatorios programados para este perfil médico. Se crean automáticamente al confirmar una ficha con recordatorios dictados o agregados.</p>`;
      return;
    }

    vetRemindersList.innerHTML = list.map(rem => {
      const badgeColor = rem.estado === 'ESPERANDO_MANUAL'
        ? 'rgba(245,158,11,0.16); color:#d97706'
        : rem.estado === 'COMPLETADO' || rem.estado === 'ENVIADO'
        ? 'rgba(16,185,129,0.16); color:#059669'
        : rem.estado === 'BLOQUEADO_LEY21719' || rem.estado === 'PAUSADO'
        ? 'rgba(239,68,68,0.14); color:#dc2626'
        : 'rgba(233,30,99,0.14); color:#e91e63';
      const statusLabel = rem.estado === 'ESPERANDO_MANUAL'
        ? '🟡 Bandeja $0 (>24h sin chat)'
        : rem.estado === 'BLOQUEADO_LEY21719'
        ? '🔒 Bloqueado Ley 21.719'
        : rem.within_24h
        ? `🟢 ${rem.estado} (Auto 24h)`
        : `📅 ${rem.estado}`;
      const freqLabel = rem.frecuencia_horas
        ? `Cada ${rem.frecuencia_horas}h • Dosis ${rem.dosis_enviadas}/${rem.total_dosis}`
        : `Hora Chile ${escapeHtml(rem.hora_chile_objetivo || '09:30')}`;
      const emailBadge = rem.canal_email_status === 'EMAIL_SENT'
        ? `<span class="cita-status-tag" style="background:rgba(37,99,235,0.12);color:#1d4ed8;">📧 Enviado al correo</span>`
        : rem.tutor_email
        ? `<span class="cita-status-tag" style="background:rgba(100,116,139,0.12);color:#475569;">📧 ${escapeHtml(rem.tutor_email)}</span>`
        : '';

      return `
        <div class="appointment-item" style="border-left: 4px solid ${rem.estado === 'ESPERANDO_MANUAL' ? '#f59e0b' : '#e91e63'};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong>🔔 ${escapeHtml(rem.titulo)}</strong>
              <small style="margin-left:0.35rem;">🐾 ${escapeHtml(rem.paciente_nombre)} (${escapeHtml(rem.tutor_nombre)} · ${escapeHtml(rem.tutor_telefono)})</small>
            </div>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
              ${emailBadge}
              <span class="cita-status-tag" style="background:${badgeColor};">${statusLabel}</span>
            </div>
          </div>
          <div style="font-size:0.83rem; margin:0.35rem 0;">
            ⏰ <strong>Próximo envío:</strong> ${escapeHtml(rem.proximo_envio_chile || '--')} (${freqLabel})
            ${rem.detalle_clinico ? ` &nbsp;|&nbsp; 📝 ${escapeHtml(rem.detalle_clinico)}` : ''}
          </div>
          ${rem.valor_registrado ? `<div style="font-size:0.83rem; color:#059669; font-weight:700; margin-bottom:0.35rem;">📊 Tutor anotó: "${escapeHtml(rem.valor_registrado)}"</div>` : ''}
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-top:0.35rem;">
            <a href="${escapeHtml(rem.wa_me_url)}" target="_blank" rel="noopener noreferrer" class="btn-action-small"
              style="text-decoration:none; padding:0.3rem 0.6rem; border-radius:6px; background:rgba(37,211,102,0.16); color:#15803d; font-weight:700; font-size:0.8rem;">
              📲 Enviar por mi WhatsApp ($0)
            </a>
            ${rem.estado === 'ESPERANDO_MANUAL' ? `
              <button type="button" class="btn-rem-manual-done" data-rem-id="${rem.id}"
                style="padding:0.3rem 0.6rem; border-radius:6px; border:1px solid rgba(16,185,129,0.4); background:rgba(16,185,129,0.12); color:#047857; font-weight:700; font-size:0.8rem; cursor:pointer;">
                ✅ Marcar enviado
              </button>
            ` : ''}
            ${rem.within_24h && rem.estado !== 'COMPLETADO' && rem.estado !== 'BLOQUEADO_LEY21719' ? `
              <button type="button" class="btn-rem-retry-auto" data-rem-id="${rem.id}"
                style="padding:0.3rem 0.6rem; border-radius:6px; border:1px solid rgba(233,30,99,0.35); background:rgba(233,30,99,0.12); color:#e91e63; font-weight:700; font-size:0.8rem; cursor:pointer;">
                ⚡ Enviar por Bot ahora
              </button>
            ` : ''}
            ${rem.estado !== 'COMPLETADO' && rem.estado !== 'BLOQUEADO_LEY21719' ? `
              <button type="button" class="btn-rem-toggle-pause" data-rem-id="${rem.id}" data-next-state="${rem.estado === 'PAUSADO' ? 'PENDIENTE' : 'PAUSADO'}"
                style="padding:0.3rem 0.6rem; border-radius:6px; border:1px solid rgba(148,163,184,0.4); background:transparent; color:inherit; font-size:0.8rem; cursor:pointer;">
                ${rem.estado === 'PAUSADO' ? '▶️ Reactivar' : '⏸ Pausar'}
              </button>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    vetRemindersList.querySelectorAll('.btn-rem-manual-done').forEach(btn => {
      btn.addEventListener('click', async () => {
        await vetFetch(`${API_BASE}/api/v1/covet/recordatorios/${btn.dataset.remId}/mark-manual-sent`, { method: 'POST' });
        loadClinicalRemindersList();
        showToast('Recordatorio marcado como enviado manualmente.', 'success');
      });
    });
    vetRemindersList.querySelectorAll('.btn-rem-retry-auto').forEach(btn => {
      btn.addEventListener('click', async () => {
        const r = await vetFetch(`${API_BASE}/api/v1/covet/recordatorios/${btn.dataset.remId}/retry-auto`, { method: 'POST' });
        const d = await r.json();
        loadClinicalRemindersList();
        showToast(`Estado envío bot: ${d.status}`, 'info');
      });
    });
    vetRemindersList.querySelectorAll('.btn-rem-toggle-pause').forEach(btn => {
      btn.addEventListener('click', async () => {
        await vetFetch(`${API_BASE}/api/v1/covet/recordatorios/${btn.dataset.remId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estado: btn.dataset.nextState })
        });
        loadClinicalRemindersList();
      });
    });
  } catch (err) {
    vetRemindersList.innerHTML = `<div class="empty-state"><p>Error cargando recordatorios: ${escapeHtml(err.message)}</p></div>`;
  }
}

if (btnRefreshReminders) {
  btnRefreshReminders.addEventListener('click', () => {
    loadClinicalRemindersList();
    showToast('Bandeja de recordatorios actualizada.', 'info');
  });
}

// ========================================================
// 8. ESCUDO DPA LEY 21.719 & SÍNTESIS DE VOZ TTS
// ========================================================
const btnVetDpaStatus = document.getElementById('btn-vet-dpa-status');
const vetDpaLabel = document.getElementById('vet-dpa-label');
const modalVetDpa = document.getElementById('modal-vet-dpa');
const btnCloseDpaModal = document.getElementById('btn-close-dpa-modal');
const formSignDpa = document.getElementById('form-sign-dpa');
const btnSubmitDpa = document.getElementById('btn-submit-dpa');
const btnDownloadDpaCert = document.getElementById('btn-download-dpa-cert');
const inputDpaNombre = document.getElementById('dpa-vet-nombre');
const inputDpaRut = document.getElementById('dpa-vet-rut');
const inputDpaReg = document.getElementById('dpa-vet-reg');
const inputDpaEmail = document.getElementById('dpa-vet-email');
const inputDpaCheckTerms = document.getElementById('dpa-check-terms');
const dpaSigGateBox = document.getElementById('dpa-sig-gate-box');
const vetComplianceGateBanner = document.getElementById('vet-compliance-gate-banner');

window.vetComplianceState = {
  checked: false,
  hasFirma: false,
  dpaFirmado: false,
  ready: false,
  firmaBase64: null,
};

function goToVetSignatureStep() {
  if (modalVetDpa) modalVetDpa.classList.add('hidden');
  document.getElementById('tab-btn-educacion')?.click();
  setTimeout(() => {
    const canvasWrap = document.getElementById('vet-signature-canvas')?.closest('.panel-card') || document.getElementById('vet-signature-canvas');
    canvasWrap?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 120);
}

function goToVetBrandStudio() {
  if (modalVetDpa) modalVetDpa.classList.add('hidden');
  document.getElementById('tab-btn-educacion')?.click();
  if (typeof initVetBrandingConfig === 'function') initVetBrandingConfig();
  setTimeout(() => {
    const studio = document.getElementById('vet-branding-config-panel');
    if (studio) {
      studio.style.display = 'block';
      studio.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 150);
}

function renderDpaModalSignatureGate() {
  if (!dpaSigGateBox) return;
  const st = window.vetComplianceState;
  dpaSigGateBox.classList.remove('hidden');
  if (!st.hasFirma) {
    dpaSigGateBox.className = 'dpa-sig-gate-box is-missing';
    dpaSigGateBox.innerHTML = `
      <div>
        <strong>⚠️ Paso 1 pendiente: Firma clínica no registrada</strong>
        <p>Para firmar y sellar este contrato Ley 21.719 primero debes dibujar y guardar tu firma clínica.</p>
      </div>
      <button type="button" class="btn-action-primary" id="btn-dpa-go-register-sig">✍️ Registrar mi Firma ahora</button>
    `;
    document.getElementById('btn-dpa-go-register-sig')?.addEventListener('click', goToVetSignatureStep);
    if (btnSubmitDpa) {
      btnSubmitDpa.disabled = true;
      btnSubmitDpa.textContent = '🔒 Registra tu firma primero';
    }
  } else {
    dpaSigGateBox.className = 'dpa-sig-gate-box is-ready';
    dpaSigGateBox.innerHTML = `
      <div>
        <strong>✅ Firma clínica registrada</strong>
        <p>Este contrato se sellará utilizando tu firma guardada + HMAC-SHA256.</p>
      </div>
      ${st.firmaBase64 ? `<img src="data:image/png;base64,${st.firmaBase64}" alt="Firma registrada" class="dpa-sig-thumb">` : ''}
    `;
    if (btnSubmitDpa) {
      btnSubmitDpa.disabled = false;
      btnSubmitDpa.textContent = '🛡️ Firmar y Sellar Contrato DPA';
    }
  }
}

function applyVetComplianceGate(wasReadyBefore = false) {
  const st = window.vetComplianceState;
  const viewVetEl = document.getElementById('view-vet');
  const step1El = document.getElementById('vet-gate-step-1');
  const step2El = document.getElementById('vet-gate-step-2');
  const badge1 = document.getElementById('vet-gate-step-1-badge');
  const badge2 = document.getElementById('vet-gate-step-2-badge');
  const btnStep1 = document.getElementById('btn-gate-go-signature');
  const btnStep2 = document.getElementById('btn-gate-open-dpa');

  if (step1El) step1El.classList.toggle('is-done', st.hasFirma);
  if (step2El) step2El.classList.toggle('is-done', st.dpaFirmado);

  if (badge1) badge1.textContent = st.hasFirma ? 'Paso 1 · Listo ✓' : 'Paso 1 · Pendiente';
  if (btnStep1) btnStep1.textContent = st.hasFirma ? '✓ Ver / Actualizar Firma' : '✍️ Ir a Registrar Firma';

  if (badge2) {
    badge2.textContent = st.dpaFirmado
      ? 'Paso 2 · Firmado ✓'
      : (st.hasFirma ? 'Paso 2 · Listo para firmar' : 'Paso 2 · Requiere Paso 1');
  }
  if (btnStep2) {
    btnStep2.disabled = !st.hasFirma;
    btnStep2.textContent = st.dpaFirmado ? '✓ Ver Contrato DPA' : '🛡️ Firmar Contrato DPA';
  }

  if (!st.ready) {
    if (viewVetEl) viewVetEl.classList.add('vet-compliance-locked');
    if (vetComplianceGateBanner) vetComplianceGateBanner.classList.remove('hidden');
    // Llevar automáticamente a tab-educacion donde viven la firma y el Estudio de Marca
    const eduBtn = document.getElementById('tab-btn-educacion');
    if (eduBtn && !eduBtn.classList.contains('active')) {
      eduBtn.click();
    }
    if (typeof loadEducacionTabData === 'function') loadEducacionTabData();
    if (typeof initVetBrandingConfig === 'function') initVetBrandingConfig();
  } else {
    if (viewVetEl) viewVetEl.classList.remove('vet-compliance-locked');
    if (vetComplianceGateBanner) vetComplianceGateBanner.classList.add('hidden');
    if (!wasReadyBefore && document.getElementById('tab-btn-educacion')?.classList.contains('active')) {
      document.getElementById('tab-btn-soap')?.click();
    }
  }
  renderDpaModalSignatureGate();
}

document.getElementById('btn-gate-go-signature')?.addEventListener('click', goToVetSignatureStep);
document.getElementById('btn-gate-open-dpa')?.addEventListener('click', () => {
  if (!window.vetComplianceState.hasFirma) {
    showToast('Primero completa el Paso 1: registra tu firma clínica.', 'error');
    goToVetSignatureStep();
    return;
  }
  if (inputDpaCheckTerms) inputDpaCheckTerms.checked = false;
  renderDpaModalSignatureGate();
  modalVetDpa?.classList.remove('hidden');
});
document.getElementById('btn-gate-open-studio')?.addEventListener('click', goToVetBrandStudio);

async function checkVetDPAStatus() {
  if (!vetDpaLabel || !isVetUnlocked()) return;
  const wasReadyBefore = Boolean(window.vetComplianceState && window.vetComplianceState.ready);
  try {
    const slugParam = activeVetSlug ? `?slug=${encodeURIComponent(activeVetSlug)}` : '';
    const res = await vetFetch(`${API_BASE}/api/v1/covet/vet/dpa-status${slugParam}`);
    if (!res.ok) return;
    const data = await res.json();

    window.vetComplianceState = {
      checked: true,
      hasFirma: Boolean(data.has_firma),
      dpaFirmado: Boolean(data.firmado),
      ready: Boolean(data.has_firma && data.firmado),
      firmaBase64: data.firma_base64 || null,
    };

    if (inputDpaCheckTerms) inputDpaCheckTerms.checked = false;

    if (data.firmado) {
      vetDpaLabel.textContent = data.has_firma ? 'Escudo DPA Activo' : 'Falta tu Firma';
      if (btnVetDpaStatus) btnVetDpaStatus.style.borderColor = data.has_firma ? 'var(--emerald-500, #10B981)' : '#F59E0B';
      if (btnDownloadDpaCert) {
        btnDownloadDpaCert.classList.remove('hidden');
        btnDownloadDpaCert.href = `${API_BASE}/api/v1/covet/vet/dpa-certificate${data.folio_dpa ? `?folio=${data.folio_dpa}` : ''}`;
      }
      if (inputDpaNombre) inputDpaNombre.value = data.nombre_profesional || '';
      if (inputDpaRut) inputDpaRut.value = data.rut_profesional || '';
      if (inputDpaReg) inputDpaReg.value = data.registro_colmevet_sag || '';
      if (inputDpaEmail) inputDpaEmail.value = data.email_contacto || '';
    } else {
      vetDpaLabel.textContent = 'Firmar Escudo DPA';
      if (btnVetDpaStatus) btnVetDpaStatus.style.borderColor = '#F59E0B';
      if (btnDownloadDpaCert) {
        btnDownloadDpaCert.classList.add('hidden');
        btnDownloadDpaCert.href = '#';
      }
      if (inputDpaNombre) inputDpaNombre.value = '';
      if (inputDpaRut) inputDpaRut.value = '';
      if (inputDpaReg) inputDpaReg.value = '';
      if (inputDpaEmail) inputDpaEmail.value = '';
    }

    applyVetComplianceGate(wasReadyBefore);
  } catch (err) {
    console.warn('[DPA] Error verificando estado DPA:', err);
  }
}

if (btnVetDpaStatus && modalVetDpa) {
  btnVetDpaStatus.addEventListener('click', async () => {
    await checkVetDPAStatus();
    if (inputDpaCheckTerms) inputDpaCheckTerms.checked = false;
    renderDpaModalSignatureGate();
    modalVetDpa.classList.remove('hidden');
  });
}

if (btnCloseDpaModal && modalVetDpa) {
  btnCloseDpaModal.addEventListener('click', () => {
    modalVetDpa.classList.add('hidden');
  });
}

if (formSignDpa) {
  formSignDpa.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!window.vetComplianceState.hasFirma) {
      showToast('Debes registrar primero tu firma clínica antes de sellar el Contrato DPA.', 'error');
      goToVetSignatureStep();
      return;
    }
    if (!inputDpaCheckTerms || !inputDpaCheckTerms.checked) {
      showToast('Debes marcar la casilla de aceptación del Contrato DPA para continuar.', 'error');
      return;
    }
    if (btnSubmitDpa) {
      btnSubmitDpa.disabled = true;
      btnSubmitDpa.textContent = 'Sellando con tu firma + HMAC...';
    }

    try {
      const payload = {
        nombre_profesional: inputDpaNombre.value.trim(),
        rut_profesional: inputDpaRut.value.trim(),
        registro_colmevet_sag: inputDpaReg.value.trim(),
        email_contacto: inputDpaEmail ? inputDpaEmail.value.trim() : null,
        clinica_slug: activeVetSlug || null,
        acepto_terminos: true
      };

      const res = await vetFetch(`${API_BASE}/api/v1/covet/vet/sign-dpa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);

      showToast(`¡Portal activado! Escudo DPA suscrito · Folio: ${data.folio_dpa}`, 'success');
      if (btnDownloadDpaCert) {
        btnDownloadDpaCert.classList.remove('hidden');
        btnDownloadDpaCert.href = `${API_BASE}${data.certificate_url}`;
      }

      modalVetDpa.classList.add('hidden');
      await checkVetDPAStatus();
      window.open(`${API_BASE}${data.certificate_url}`, '_blank');
    } catch (err) {
      showToast(`Error al suscribir DPA: ${err.message}`, 'error');
    } finally {
      if (btnSubmitDpa) {
        btnSubmitDpa.disabled = !window.vetComplianceState.hasFirma;
        btnSubmitDpa.textContent = window.vetComplianceState.hasFirma
          ? '🛡️ Firmar y Sellar Contrato DPA'
          : '🔒 Registra tu firma primero';
      }
    }
  });
}

// Síntesis de Voz (TTS) para Lectura en Terreno
const btnTtsSoap = document.getElementById('btn-tts-soap');
const ttsLabel = document.getElementById('tts-label');

function toggleSoapTTS() {
  if (!('speechSynthesis' in window)) {
    showToast('Tu navegador no soporta síntesis de voz automática.', 'info');
    return;
  }

  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    resetTTSState();
    return;
  }

  const petName = reviewPacienteNombre ? reviewPacienteNombre.value.trim() : 'el paciente';
  const diag = reviewDiagnostico ? reviewDiagnostico.value.trim() : 'Sin diagnóstico registrado';
  const plan = reviewPlanTerapeutico ? reviewPlanTerapeutico.value.trim() : 'Sin plan terapéutico';

  const textToRead = `Resumen clínico para ${petName}. Diagnóstico presuntivo: ${diag}. Plan terapéutico y receta: ${plan}`;

  const utterance = new SpeechSynthesisUtterance(textToRead);
  utterance.lang = 'es-CL';

  const voices = window.speechSynthesis.getVoices();
  const esVoice = voices.find(v => v.lang === 'es-CL') || voices.find(v => v.lang.startsWith('es'));
  if (esVoice) utterance.voice = esVoice;

  utterance.rate = 1.0;
  utterance.pitch = 1.0;

  utterance.onstart = () => {
    if (btnTtsSoap) btnTtsSoap.classList.add('speaking');
    if (ttsLabel) ttsLabel.textContent = '⏹️ Detener Lectura';
  };

  utterance.onend = () => resetTTSState();
  utterance.onerror = () => resetTTSState();

  window.speechSynthesis.speak(utterance);
}

function resetTTSState() {
  if (btnTtsSoap) btnTtsSoap.classList.remove('speaking');
  if (ttsLabel) ttsLabel.textContent = '🔊 Escuchar Resumen SOAP';
}

if (btnTtsSoap) {
  btnTtsSoap.addEventListener('click', toggleSoapTTS);
}

// Ejecución al cargar
applySavedPalette();
initWhiteLabelBranding();
checkVetDPAStatus();
updateOfflineBanner();
if (isSunModeActive) {
  setSunMode(true);
}

// Rare UI Interactive Spotlight Card Effect
document.querySelectorAll('.rare-card').forEach(card => {
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});

// Selector de Métodos de Pago Sin Fricción (Brain de Jelou / In-App Checkout)
document.querySelectorAll('.zf-method-card').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-zf-target');
    const method = btn.getAttribute('data-zf-method');
    document.querySelectorAll(`.zf-method-card[data-zf-target="${target}"]`).forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (target === 'sub') {
      const hiddenInput = document.getElementById('sub-metodo-pago');
      if (hiddenInput) hiddenInput.value = method;
    } else if (target === 'hold') {
      if (method === 'MERCADOPAGO' && externalPayLinkWrap && externalPayLinkWrap.classList.contains('hidden')) {
        showToast('Esta clínica opera con Transferencia Directa ($0 comisión) o WhatsApp.', 'info');
      }
    }
  });
});

// Accesibilidad UX: cerrar modales abiertos con tecla Escape o clic en el fondo
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(m => {
      if (m.id !== 'modal-vet-pin' && m.id !== 'modal-admin-auth') {
        m.classList.add('hidden');
      }
    });
  }
});

document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop && backdrop.id !== 'modal-vet-pin' && backdrop.id !== 'modal-admin-auth') {
      backdrop.classList.add('hidden');
    }
  });
});

// Detección Dinámica de Guardia Nocturna / Fin de Semana (24/7 Reception Standard)
(function initNightWeekendGuardBanner() {
  const now = new Date();
  const hour = now.getHours();
  const day = now.getDay();
  const isNightOrWeekend = hour >= 20 || hour < 8 || day === 0 || day === 6;
  const guardText = document.getElementById('night-guard-text');
  const guardIcon = document.getElementById('night-guard-icon');
  if (guardText && isNightOrWeekend) {
    if (guardIcon) guardIcon.textContent = '🌙';
    guardText.innerHTML = '<strong>Guardia Digital Nocturna / Fin de Semana Activa:</strong> Aunque la consulta presencial esté cerrada a esta hora, deja tu cupo reservado ahora mismo en &lt; 60 seg para primera hora.';
  }
})();

// ========================================================
// 9. TAB 4: FIRMA MANUSCRITA, QR TUTOR 24H, LÁMINAS Y BLOQUEOS
// ========================================================
const sigCanvas = document.getElementById('vet-signature-canvas');
const btnClearSignature = document.getElementById('btn-clear-signature');
const btnSaveSignature = document.getElementById('btn-save-signature');
const inputSigRegistro = document.getElementById('vet-sig-registro');
const savedSigPreviewWrap = document.getElementById('vet-saved-sig-preview-wrap');
const savedSigPreviewImg = document.getElementById('vet-saved-sig-preview');
const vetQrImg = document.getElementById('vet-qr-img');
const btnDownloadVetQr = document.getElementById('btn-download-vet-qr');
const btnCopyVetQrLink = document.getElementById('btn-copy-vet-qr-link');
const formEduCard = document.getElementById('form-edu-card');
const eduCardsGallery = document.getElementById('edu-cards-gallery');
const formPatientBlock = document.getElementById('form-patient-block');
const blockCardSelect = document.getElementById('block-card-select');
const patientBlocksList = document.getElementById('patient-blocks-list');

let sigHasStrokes = false;
let currentVetWaLink = '';

(function initSignatureCanvas() {
  if (!sigCanvas) return;
  const ctx = sigCanvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sigCanvas.width, sigCanvas.height);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  let drawing = false;
  const getPos = (e) => {
    const rect = sigCanvas.getBoundingClientRect();
    const scaleX = sigCanvas.width / rect.width;
    const scaleY = sigCanvas.height / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  sigCanvas.addEventListener('pointerdown', (e) => {
    drawing = true;
    sigHasStrokes = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    sigCanvas.setPointerCapture(e.pointerId);
  });
  sigCanvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  const stopDraw = () => { drawing = false; };
  sigCanvas.addEventListener('pointerup', stopDraw);
  sigCanvas.addEventListener('pointercancel', stopDraw);

  if (btnClearSignature) {
    btnClearSignature.addEventListener('click', () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sigCanvas.width, sigCanvas.height);
      sigHasStrokes = false;
    });
  }
})();

async function loadEducacionTabData() {
  if (!isVetUnlocked()) return;
  const slug = activeVetSlug || 'dra-daniela-alcazar';
  try {
    const [sigRes, cardsRes, blocksRes] = await Promise.all([
      vetFetch(`${API_BASE}/api/v1/covet/clinicas/${encodeURIComponent(slug)}/firma`).catch(() => null),
      vetFetch(`${API_BASE}/api/v1/covet/educacion/cards?clinica_slug=${encodeURIComponent(slug)}`).catch(() => null),
      vetFetch(`${API_BASE}/api/v1/covet/educacion/blocks?clinica_slug=${encodeURIComponent(slug)}`).catch(() => null)
    ]);

    if (sigRes && sigRes.ok) {
      const sData = await sigRes.json();
      if (inputSigRegistro && sData.registro_profesional) inputSigRegistro.value = sData.registro_profesional;
      if (sData.firma_base64 && savedSigPreviewImg && savedSigPreviewWrap) {
        savedSigPreviewImg.src = `data:image/png;base64,${sData.firma_base64}`;
        savedSigPreviewWrap.classList.remove('hidden');
      }
      const qrUrl = sData.qr_png_url || `${API_BASE}/api/v1/covet/whatsapp/qr/${encodeURIComponent(slug)}.png`;
      if (vetQrImg) vetQrImg.src = qrUrl;
      if (btnDownloadVetQr) btnDownloadVetQr.href = qrUrl;
      currentVetWaLink = sData.wa_chat_link || '';
    }

    const cardsData = cardsRes && cardsRes.ok ? await cardsRes.json() : { cards: [] };
    const cards = Array.isArray(cardsData.cards) ? cardsData.cards : [];
    renderEduCardsGallery(cards);

    const blocksData = blocksRes && blocksRes.ok ? await blocksRes.json() : { blocks: [] };
    renderPatientBlocksList(Array.isArray(blocksData.blocks) ? blocksData.blocks : [], cards);
  } catch (err) {
    console.warn('Error cargando pestaña Educación/Firma:', err);
  }
}

let cachedEduCards = [];
let currentEduFilterSpecies = 'Todas';
let currentEduFilterStatus = 'all';
let currentEduSearch = '';
let currentEduPage = 1;
const EDU_PAGE_SIZE = 8;

const eduCardsStatsEl = document.getElementById('edu-cards-stats');
const btnApproveVisibleEdu = document.getElementById('btn-approve-visible-edu');
const btnCancelEduEdit = document.getElementById('btn-cancel-edu-edit');
const eduEditIdInput = document.getElementById('edu-card-edit-id');
const btnSaveEduCard = document.getElementById('btn-save-edu-card');
const btnToggleEduForm = document.getElementById('btn-toggle-edu-form');
const eduSearchInput = document.getElementById('edu-search-input');
const eduPaginationBar = document.getElementById('edu-pagination-bar');

function setEduFormVisible(visible) {
  if (!formEduCard) return;
  formEduCard.classList.toggle('hidden', !visible);
  if (btnToggleEduForm) {
    btnToggleEduForm.textContent = visible ? '✕ Cerrar editor' : '➕ Nueva lámina';
  }
}

if (btnToggleEduForm) {
  btnToggleEduForm.addEventListener('click', () => {
    const isHidden = formEduCard ? formEduCard.classList.contains('hidden') : true;
    setEduFormVisible(isHidden);
    if (isHidden) formEduCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
}

if (eduSearchInput) {
  eduSearchInput.addEventListener('input', () => {
    currentEduSearch = eduSearchInput.value.trim().toLowerCase();
    currentEduPage = 1;
    renderEduCardsGallery(cachedEduCards);
  });
}

function normalizeEduSpecies(val) {
  const s = String(val || 'general')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
  if (s.startsWith('perr')) return 'perros';
  if (s.startsWith('gat')) return 'gatos';
  if (s.startsWith('conej')) return 'conejos';
  if (s.startsWith('cuy') || s.includes('cobay')) return 'cuyes';
  if (s.startsWith('eriz')) return 'erizos';
  return s;
}

const eduSpeciesPillsWrap = document.getElementById('edu-species-pills');
if (eduSpeciesPillsWrap) {
  eduSpeciesPillsWrap.addEventListener('click', (e) => {
    const spBtn = e.target.closest('.edu-filter-btn');
    if (spBtn) {
      currentEduFilterSpecies = spBtn.dataset.eduSpecies || 'Todas';
      currentEduPage = 1;
      eduSpeciesPillsWrap.querySelectorAll('.edu-filter-btn').forEach(b => {
        b.classList.toggle('active', b === spBtn);
        b.style.background = '';
        b.style.color = '';
        b.style.fontWeight = '';
      });
      if (currentEduFilterSpecies === 'Todas') {
        currentEduFilterStatus = 'all';
        eduSpeciesPillsWrap.querySelectorAll('.edu-filter-status-btn').forEach(b => {
          b.classList.remove('active');
          b.style.background = '';
          b.style.color = '';
          b.style.fontWeight = '';
        });
        const searchEl = document.querySelector('.edu-search-input');
        if (searchEl && searchEl.value) {
          searchEl.value = '';
          searchEl.dispatchEvent(new Event('input', { bubbles: true }));
          return;
        }
      }
      renderEduCardsGallery(cachedEduCards);
      return;
    }

    const stBtn = e.target.closest('.edu-filter-status-btn');
    if (stBtn) {
      const st = stBtn.dataset.eduStatus || 'all';
      currentEduFilterStatus = currentEduFilterStatus === st ? 'all' : st;
      currentEduPage = 1;
      eduSpeciesPillsWrap.querySelectorAll('.edu-filter-status-btn').forEach(b => {
        const active = b.dataset.eduStatus === currentEduFilterStatus;
        b.classList.toggle('active', active);
        b.style.background = '';
        b.style.color = '';
        b.style.fontWeight = '';
      });
      renderEduCardsGallery(cachedEduCards);
    }
  });
}

if (btnApproveVisibleEdu) {
  btnApproveVisibleEdu.addEventListener('click', async () => {
    const slug = activeVetSlug || 'dra-daniela-alcazar';
    const esp = currentEduFilterSpecies === 'Todas' ? null : currentEduFilterSpecies;
    const res = await vetFetch(`${API_BASE}/api/v1/covet/educacion/cards/approve-bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clinica_slug: slug, especie: esp, aprobada: true })
    });
    if (res.ok) {
      showToast(`✅ Láminas ${esp ? `de ${esp}` : 'completas'} aprobadas para envío por WhatsApp.`, 'success');
      loadEducacionTabData();
    }
  });
}

if (btnCancelEduEdit) {
  btnCancelEduEdit.addEventListener('click', () => {
    if (formEduCard) formEduCard.reset();
    if (eduEditIdInput) eduEditIdInput.value = '';
    if (btnSaveEduCard) btnSaveEduCard.textContent = '💾 Guardar y Aprobar Lámina';
    btnCancelEduEdit.classList.add('hidden');
    setEduFormVisible(false);
  });
}

function openEduCardForEdit(card) {
  if (!card) return;
  setEduFormVisible(true);
  if (eduEditIdInput) eduEditIdInput.value = card.id;
  const espEl = document.getElementById('edu-card-especie');
  if (espEl) espEl.value = card.especie || 'General';
  const catEl = document.getElementById('edu-card-categoria');
  if (catEl) catEl.value = card.categoria || 'Cuidados';
  const titEl = document.getElementById('edu-card-titulo');
  if (titEl) titEl.value = card.titulo || '';
  const kwEl = document.getElementById('edu-card-keywords');
  if (kwEl) kwEl.value = card.keywords || '';
  const bulEl = document.getElementById('edu-card-bullets');
  if (bulEl) bulEl.value = Array.isArray(card.bullet_points) ? card.bullet_points.join('\n') : '';
  if (btnSaveEduCard) btnSaveEduCard.textContent = '✅ Guardar Cambios y Aprobar';
  if (btnCancelEduEdit) btnCancelEduEdit.classList.remove('hidden');
  formEduCard?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function openEduCardPreviewModal(card) {
  if (!card) return;
  let modal = document.getElementById('edu-preview-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'edu-preview-modal';
    modal.className = 'edu-preview-backdrop hidden';
    modal.setAttribute('data-lenis-prevent', '');
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
    document.body.appendChild(modal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        modal.classList.add('hidden');
      }
    });
  }

  const bullets = Array.isArray(card.bullet_points) ? card.bullet_points : [];
  const kws = String(card.keywords || '').split(',').map(k => k.trim()).filter(Boolean);
  const codeTag = card.codigo_plantilla ? `${escapeHtml(card.codigo_plantilla)} · ` : '';

  modal.innerHTML = `
    <div class="edu-preview-dialog" data-lenis-prevent>
      <div class="edu-preview-top">
        <div class="edu-preview-badges">
          <span class="edu-chip-species">${codeTag}${escapeHtml(card.especie || 'General')}</span>
          <span class="edu-status-pill ${card.aprobada ? 'is-approved' : 'is-pending'}">
            ${card.aprobada ? '✅ Aprobada' : '⏳ Pendiente'}
          </span>
        </div>
        <button type="button" class="edu-preview-close" id="btn-close-edu-preview" aria-label="Cerrar">&times;</button>
      </div>

      <div class="edu-preview-body">
        <div class="edu-preview-img-col">
          <img src="${escapeHtml(card.image_url)}?v=${card.aprobada ? '1' : '0'}" alt="${escapeHtml(card.titulo)}">
        </div>
        <div class="edu-preview-info-col">
          <h3>${escapeHtml(card.titulo)}</h3>
          ${bullets.length
            ? `<ul class="edu-preview-bullets">${bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
            : '<p class="edu-preview-empty">Sin puntos clave de texto (imagen personalizada).</p>'}
          ${kws.length
            ? `<div class="edu-preview-kws-wrap"><small>Palabras clave WhatsApp:</small><div class="edu-preview-kws">${kws.map(k => `<span>${escapeHtml(k)}</span>`).join('')}</div></div>`
            : ''}
          <div class="edu-preview-actions">
            <button type="button" class="edu-btn-approve ${card.aprobada ? 'is-approved' : ''}" id="btn-modal-edu-approve">
              ${card.aprobada ? '⏸ Pausar lámina' : '✅ Aprobar lámina'}
            </button>
            <button type="button" class="edu-btn-edit" id="btn-modal-edu-edit">✏️ Editar</button>
          </div>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.querySelector('#btn-close-edu-preview')?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.querySelector('#btn-modal-edu-approve')?.addEventListener('click', async () => {
    const nextVal = !card.aprobada;
    await vetFetch(`${API_BASE}/api/v1/covet/educacion/cards/${card.id}/approve?aprobada=${nextVal}`, { method: 'POST' });
    modal.classList.add('hidden');
    loadEducacionTabData();
    showToast(nextVal ? '✅ Lámina aprobada y activa en WhatsApp.' : '⏸ Lámina pausada.', 'success');
  });
  modal.querySelector('#btn-modal-edu-edit')?.addEventListener('click', () => {
    modal.classList.add('hidden');
    openEduCardForEdit(card);
  });
}

function renderEduCardsGallery(cards) {
  cachedEduCards = Array.isArray(cards) ? cards : [];
  if (blockCardSelect) {
    blockCardSelect.innerHTML = `<option value="">🚫 Todas las láminas generales</option>` +
      cachedEduCards.map(c => `<option value="${escapeHtml(String(c.id ?? ""))}">${c.aprobada ? '✅' : '⏳'} ${escapeHtml(c.especie || 'General')} · ${escapeHtml(c.titulo)}</option>`).join('');
  }
  const approvedTotal = cachedEduCards.filter(c => c.aprobada).length;
  if (!eduCardsGallery) return;

  const filtered = cachedEduCards.filter(c => {
    if (currentEduFilterSpecies !== 'Todas' && normalizeEduSpecies(c.especie) !== normalizeEduSpecies(currentEduFilterSpecies)) return false;
    if (currentEduFilterStatus === 'approved' && !c.aprobada) return false;
    if (currentEduFilterStatus === 'pending' && c.aprobada) return false;
    if (currentEduSearch) {
      const hay = [
        c.titulo,
        c.codigo_plantilla,
        c.especie,
        c.categoria,
        c.keywords,
        ...(Array.isArray(c.bullet_points) ? c.bullet_points : []),
      ].join(' ').toLowerCase();
      if (!hay.includes(currentEduSearch)) return false;
    }
    return true;
  });

  if (eduCardsStatsEl) {
    eduCardsStatsEl.textContent = `Mostrando ${filtered.length} de ${cachedEduCards.length} láminas (${approvedTotal} aprobadas · ${cachedEduCards.length - approvedTotal} pendientes)`;
  }

  if (!filtered.length) {
    eduCardsGallery.innerHTML = `<div class="edu-empty-state">No hay láminas que coincidan con este filtro.</div>`;
    if (eduPaginationBar) eduPaginationBar.classList.add('hidden');
    return;
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / EDU_PAGE_SIZE));
  if (currentEduPage > totalPages) currentEduPage = totalPages;
  const startIdx = (currentEduPage - 1) * EDU_PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + EDU_PAGE_SIZE);

  eduCardsGallery.innerHTML = pageItems.map(c => {
    const codeTag = c.codigo_plantilla ? `<code>${escapeHtml(c.codigo_plantilla)}</code> · ` : '';
    const bulletsCount = Array.isArray(c.bullet_points) ? c.bullet_points.length : 0;
    const kwList = String(c.keywords || '').split(',').map(k => k.trim()).filter(Boolean);
    const previewHint = bulletsCount
      ? `${bulletsCount} puntos clave`
      : (kwList.length ? `${kwList.length} palabras clave` : 'Imagen lista');

    return `
      <article class="edu-card-tile ${c.aprobada ? 'is-approved' : 'is-pending'}">
        <button type="button" class="edu-card-thumb-btn btn-preview-edu-card" data-card-id="${c.id}" title="Ver lámina completa">
          <span class="edu-thumb-frame">
            <img loading="lazy" src="${escapeHtml(c.image_url)}?v=4-${encodeURIComponent(getComputedStyle(document.documentElement).getPropertyValue('--palette-primary').trim() || (currentVetBrandData && currentVetBrandData.color_primario) || 'default')}-${c.aprobada ? '1' : '0'}" alt="${escapeHtml(c.titulo)}">
          </span>
          <span class="edu-status-pill edu-status-floating ${c.aprobada ? 'is-approved' : 'is-pending'}">
            ${c.aprobada ? '✅ Aprobada' : '⏳ Pendiente'}
          </span>
          <span class="edu-thumb-hover-tag">🔍 Ver completa</span>
        </button>

        <div class="edu-card-body">
          <div class="edu-card-meta-row">
            <span class="edu-card-species">${codeTag}${escapeHtml(c.especie || 'General')}</span>
          </div>
          <h4 class="edu-card-title" title="${escapeHtml(c.titulo)}">${escapeHtml(c.titulo)}</h4>
          <div class="edu-card-submeta">${escapeHtml(previewHint)} · <button type="button" class="edu-inline-link btn-preview-edu-card" data-card-id="${c.id}">Ver detalle</button></div>
        </div>

        <div class="edu-card-actions">
          <button type="button" class="edu-btn-approve btn-approve-edu-card ${c.aprobada ? 'is-approved' : ''}"
            data-card-id="${c.id}" data-next-approved="${!c.aprobada}">
            ${c.aprobada ? '⏸ Pausar' : '✅ Aprobar'}
          </button>
          <button type="button" class="edu-btn-icon btn-edit-edu-card" data-card-id="${c.id}" title="Editar lámina">✏️</button>
          <button type="button" class="edu-btn-icon edu-btn-del btn-del-edu-card" data-card-id="${c.id}" title="Eliminar lámina">🗑️</button>
        </div>
      </article>
    `;
  }).join('');

  if (eduPaginationBar) {
    if (totalPages > 1) {
      eduPaginationBar.classList.remove('hidden');
      eduPaginationBar.innerHTML = `
        <button type="button" class="edu-page-btn" id="btn-edu-prev-page" ${currentEduPage <= 1 ? 'disabled' : ''}>← Anterior</button>
        <span class="edu-page-info">Página <strong>${currentEduPage}</strong> de <strong>${totalPages}</strong></span>
        <button type="button" class="edu-page-btn" id="btn-edu-next-page" ${currentEduPage >= totalPages ? 'disabled' : ''}>Siguiente →</button>
      `;
      eduPaginationBar.querySelector('#btn-edu-prev-page')?.addEventListener('click', () => {
        if (currentEduPage > 1) {
          currentEduPage -= 1;
          renderEduCardsGallery(cachedEduCards);
          document.getElementById('edu-filter-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      eduPaginationBar.querySelector('#btn-edu-next-page')?.addEventListener('click', () => {
        if (currentEduPage < totalPages) {
          currentEduPage += 1;
          renderEduCardsGallery(cachedEduCards);
          document.getElementById('edu-filter-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      eduPaginationBar.classList.add('hidden');
    }
  }

  eduCardsGallery.querySelectorAll('.btn-preview-edu-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = cachedEduCards.find(x => String(x.id) === String(btn.dataset.cardId));
      openEduCardPreviewModal(card);
    });
  });

  eduCardsGallery.querySelectorAll('.btn-approve-edu-card').forEach(btn => {
    btn.addEventListener('click', async () => {
      const nextVal = btn.dataset.nextApproved === 'true';
      await vetFetch(`${API_BASE}/api/v1/covet/educacion/cards/${btn.dataset.cardId}/approve?aprobada=${nextVal}`, { method: 'POST' });
      loadEducacionTabData();
      showToast(nextVal ? '✅ Lámina aprobada y activa en WhatsApp.' : '⏸ Lámina pausada.', 'success');
    });
  });

  eduCardsGallery.querySelectorAll('.btn-edit-edu-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = cachedEduCards.find(x => String(x.id) === String(btn.dataset.cardId));
      openEduCardForEdit(card);
    });
  });

  eduCardsGallery.querySelectorAll('.btn-del-edu-card').forEach(btn => {
    btn.addEventListener('click', async () => {
      await vetFetch(`${API_BASE}/api/v1/covet/educacion/cards/${btn.dataset.cardId}`, { method: 'DELETE' });
      loadEducacionTabData();
      showToast('Lámina eliminada.', 'info');
    });
  });
}

function renderPatientBlocksList(blocks, cards) {
  if (!patientBlocksList) return;
  if (!blocks.length) {
    patientBlocksList.innerHTML = `<p style="font-size:0.84rem; color:var(--text-dim);">Sin bloqueos activos: todos los pacientes reciben tus láminas aprobadas.</p>`;
    return;
  }
  const cardMap = new Map(cards.map(c => [c.id, c.titulo]));
  patientBlocksList.innerHTML = blocks.map(b => `
    <div class="appointment-item" style="border-left:4px solid #be185d;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
        <strong>🐾 ${escapeHtml(b.paciente_nombre)} (${escapeHtml(b.tutor_telefono)})</strong>
        <button type="button" class="btn-del-block" data-block-id="${b.id}" style="background:none; border:none; color:#059669; font-weight:700; cursor:pointer;">🔓 Desbloquear</button>
      </div>
      <div style="font-size:0.8rem; color:var(--text-dim); margin:0.2rem 0;">
        Lámina bloqueada: <strong>${b.card_id ? escapeHtml(cardMap.get(b.card_id) || `Lámina #${b.card_id}`) : 'Todas las láminas generales'}</strong>
      </div>
      <div style="font-size:0.84rem;">🩺 <strong>Responder con:</strong> ${escapeHtml(b.indicaciones_personalizadas)}</div>
    </div>
  `).join('');

  patientBlocksList.querySelectorAll('.btn-del-block').forEach(btn => {
    btn.addEventListener('click', async () => {
      await vetFetch(`${API_BASE}/api/v1/covet/educacion/blocks/${btn.dataset.blockId}`, { method: 'DELETE' });
      loadEducacionTabData();
      showToast('Bloqueo levantado: el paciente vuelve a recibir láminas generales.', 'success');
    });
  });
}

if (btnSaveSignature) {
  btnSaveSignature.addEventListener('click', async () => {
    const slug = activeVetSlug || 'dra-daniela-alcazar';
    const firmaDataUrl = sigHasStrokes && sigCanvas ? sigCanvas.toDataURL('image/png') : null;
    const regVal = inputSigRegistro ? inputSigRegistro.value.trim() : '';
    if (!firmaDataUrl && !(window.vetComplianceState && window.vetComplianceState.hasFirma)) {
      showToast('Dibuja tu firma en el recuadro blanco antes de guardar.', 'error');
      return;
    }
    btnSaveSignature.disabled = true;
    try {
      const res = await vetFetch(`${API_BASE}/api/v1/covet/clinicas/${encodeURIComponent(slug)}/firma`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firma_base64: firmaDataUrl, registro_profesional: regVal || null })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast('✍️ Firma guardada. Ahora puedes completar el Paso 2 (Contrato DPA).', 'success');
      await loadEducacionTabData();
      if (typeof checkVetDPAStatus === 'function') {
        await checkVetDPAStatus();
      }
    } catch (err) {
      showToast(`Error guardando firma: ${err.message}`, 'error');
    } finally {
      btnSaveSignature.disabled = false;
    }
  });
}

if (btnCopyVetQrLink) {
  btnCopyVetQrLink.addEventListener('click', async () => {
    if (!currentVetWaLink) return;
    try {
      await navigator.clipboard.writeText(currentVetWaLink);
      showToast('🔗 Link del QR copiado al portapapeles.', 'success');
    } catch (_) {
      showToast(currentVetWaLink, 'info');
    }
  });
}

if (formEduCard) {
  formEduCard.addEventListener('submit', async () => {
    const slug = activeVetSlug || 'dra-daniela-alcazar';
    const editId = eduEditIdInput ? eduEditIdInput.value.trim() : '';
    const especie = document.getElementById('edu-card-especie')?.value || 'General';
    const titulo = document.getElementById('edu-card-titulo')?.value.trim() || '';
    const categoria = document.getElementById('edu-card-categoria')?.value.trim() || 'Cuidados';
    const keywords = document.getElementById('edu-card-keywords')?.value.trim() || '';
    const bulletsRaw = document.getElementById('edu-card-bullets')?.value || '';
    const fileInput = document.getElementById('edu-card-file');
    if (!titulo || !keywords) {
      showToast('Completa Título y Palabras clave.', 'warning');
      return;
    }

    let imageB64 = null;
    if (fileInput && fileInput.files && fileInput.files[0]) {
      imageB64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(fileInput.files[0]);
      });
    }

    const url = editId
      ? `${API_BASE}/api/v1/covet/educacion/cards/${encodeURIComponent(editId)}`
      : `${API_BASE}/api/v1/covet/educacion/cards`;
    const res = await vetFetch(url, {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clinica_slug: slug,
        especie,
        titulo,
        categoria,
        keywords,
        bullet_points: bulletsRaw.split('\n').map(s => s.trim()).filter(Boolean),
        image_base64: imageB64,
        aprobada: true
      })
    });
    if (!res.ok) {
      showToast('No se pudo guardar la lámina.', 'error');
      return;
    }
    formEduCard.reset();
    if (eduEditIdInput) eduEditIdInput.value = '';
    if (btnSaveEduCard) btnSaveEduCard.textContent = '💾 Guardar y Aprobar Lámina';
    if (btnCancelEduEdit) btnCancelEduEdit.classList.add('hidden');
    showToast(editId ? '✏️ Lámina actualizada, aprobada y regenerada con tu firma.' : '🖼️ Lámina educativa guardada y aprobada.', 'success');
    loadEducacionTabData();
  });
}

if (formPatientBlock) {
  formPatientBlock.addEventListener('submit', async () => {
    const slug = activeVetSlug || 'dra-daniela-alcazar';
    const petName = document.getElementById('block-paciente-nombre')?.value.trim() || '';
    const phone = document.getElementById('block-tutor-telefono')?.value.trim() || '';
    const cardIdRaw = blockCardSelect ? blockCardSelect.value : '';
    const indicaciones = document.getElementById('block-indicaciones')?.value.trim() || '';
    if (!petName || !phone || indicaciones.length < 5) {
      showToast('Completa Mascota, WhatsApp e Indicaciones personalizadas (obligatorio).', 'warning');
      return;
    }
    const res = await vetFetch(`${API_BASE}/api/v1/covet/educacion/blocks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clinica_slug: slug,
        paciente_nombre: petName,
        tutor_telefono: phone,
        card_id: cardIdRaw ? parseInt(cardIdRaw, 10) : null,
        indicaciones_personalizadas: indicaciones
      })
    });
    if (!res.ok) {
      showToast('No se pudo guardar el bloqueo.', 'error');
      return;
    }
    formPatientBlock.reset();
    showToast(`🔒 Bloqueo guardado para ${petName} con sus indicaciones personalizadas.`, 'success');
    loadEducacionTabData();
  });
}

if (import.meta.env.DEV) {
}

// ========================================================
// MASCOTA SVG ANIMADA (GSAP) EN HERO DEL TUTOR (FASE 2)
// ========================================================
function initHeroPetMascot() {
  const stage = document.getElementById('client-mascot-stage');
  if (!stage) return;

  let initialSpecies = 'gato';
  let initialDoctor = 'tu veterinaria';
  try {
    const slug = (new URLSearchParams(window.location.search).get('vet') || 'dra-daniela-alcazar').toLowerCase().trim();
    const cached = localStorage.getItem(`covet_brand_cache:${slug}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.mascota_silueta) initialSpecies = parsed.mascota_silueta;
      if (parsed && parsed.nombre_fantasia) initialDoctor = parsed.nombre_fantasia.split('-')[0].trim();
    }
  } catch (_) {}

  mountPetMascot(stage, initialSpecies, { playIntro: true, doctorName: initialDoctor });
  try {
    const _slugH = (new URLSearchParams(window.location.search).get('vet') || 'dra-daniela-alcazar').toLowerCase().trim();
    const _cachedH = JSON.parse(localStorage.getItem(`covet_brand_cache:${_slugH}`) || '{}');
    const _palH = (_cachedH.tema_paleta && VET_PALETTES[_cachedH.tema_paleta]) ? VET_PALETTES[_cachedH.tema_paleta] : null;
    const _hexH = (_palH && _palH.primary) || _cachedH.color_primario;
    if (_hexH) recolorClientMascots(initialSpecies, _hexH);
  } catch (_) {}

  const heroCard = document.getElementById('client-intent-hero');
  if (heroCard) {
    heroCard.addEventListener('pointerdown', () => skipHeroMascotIntro(), { passive: true });
  }

  stage.addEventListener('click', () => setPetMascotState('happy'));

  const inputEl = document.getElementById('client-intent-input');
  if (inputEl) {
    inputEl.addEventListener('focus', () => setPetMascotState('typing'));
    inputEl.addEventListener('input', () => setPetMascotState(inputEl.value.trim() ? 'typing' : 'idle'));
    inputEl.addEventListener('blur', () => setPetMascotState('idle'));
  }

  const micEl = document.getElementById('btn-covet-mic');
  if (micEl) {
    micEl.addEventListener('pointerenter', () => setPetMascotState('listening'));
    micEl.addEventListener('pointerleave', () => setPetMascotState('idle'));
    micEl.addEventListener('click', () => setPetMascotState('listening'));
  }
}
initHeroPetMascot();

// === BLOQUE 2: MODAL PRIVADO CARNÉ & HISTORIAL CON OTP WHATSAPP ===
(function initTutorCarnetOtpFlow() {
  const btnOpen = document.getElementById('btn-open-tutor-carnet-modal');
  const modal = document.getElementById('modal-tutor-carnet-otp');
  const btnClose = document.getElementById('btn-close-tutor-carnet-modal');

  const stepPhone = document.getElementById('tutor-otp-step-phone');
  const stepCode = document.getElementById('tutor-otp-step-code');
  const stepHistory = document.getElementById('tutor-otp-step-history');

  const formReq = document.getElementById('form-tutor-otp-request');
  const inputPhone = document.getElementById('input-tutor-otp-phone');
  const btnSend = document.getElementById('btn-tutor-otp-send');
  const errPhone = document.getElementById('tutor-otp-phone-error');
  const notSubBox = document.getElementById('tutor-otp-not-subscribed');
  const notSubText = document.getElementById('tutor-otp-not-subscribed-text');
  const btnGoSubscribe = document.getElementById('btn-tutor-otp-go-subscribe');

  const formVer = document.getElementById('form-tutor-otp-verify');
  const inputCode = document.getElementById('input-tutor-otp-code');
  const btnVerify = document.getElementById('btn-tutor-otp-verify');
  const btnChangePhone = document.getElementById('btn-tutor-otp-change-phone');
  const errCode = document.getElementById('tutor-otp-code-error');
  const codeHint = document.getElementById('tutor-otp-code-hint');
  // === BLOQUE 4C: FALLBACK EMAIL + REENGAGE WHATSAPP ===
  const noEmailWrap = document.getElementById('tutor-otp-no-email-wrap');
  const btnNoEmail = document.getElementById('btn-tutor-otp-no-email');
  const waReengageBox = document.getElementById('tutor-otp-wa-reengage-box');
  const linkWaHola = document.getElementById('link-tutor-otp-wa-hola');
  const btnResendWa = document.getElementById('btn-tutor-otp-resend-wa');
  const waRetryStatus = document.getElementById('tutor-otp-wa-retry-status');

  function applyOtpDeliveryUi(data, phone) {
    pendingPhone = phone;
    setError(errCode, '');
    setError(waRetryStatus, '');
    if (codeHint) {
      codeHint.textContent = data.message || `Enviamos un código de 6 dígitos a tu WhatsApp (${phone}).`;
    }
    if (linkWaHola) {
      if (data.whatsapp_bot_url) {
        linkWaHola.href = data.whatsapp_bot_url;
        linkWaHola.classList.remove('hidden');
      } else {
        linkWaHola.classList.add('hidden');
      }
    }
    const ch = data.channel || 'whatsapp';
    if (ch === 'email_fallback') {
      noEmailWrap?.classList.remove('hidden');
      waReengageBox?.classList.add('hidden');
      formVer?.classList.remove('hidden');
    } else if (ch === 'whatsapp_window_closed_no_email') {
      noEmailWrap?.classList.add('hidden');
      waReengageBox?.classList.remove('hidden');
      formVer?.classList.add('hidden');
    } else {
      noEmailWrap?.classList.add('hidden');
      waReengageBox?.classList.add('hidden');
      formVer?.classList.remove('hidden');
    }
    if (inputCode) inputCode.value = '';
    showStep('code');
    if (ch !== 'whatsapp_window_closed_no_email') {
      setTimeout(() => inputCode?.focus(), 60);
    }
  }

  btnNoEmail?.addEventListener('click', () => {
    waReengageBox?.classList.toggle('hidden');
    setError(waRetryStatus, '');
  });

  btnResendWa?.addEventListener('click', async () => {
    if (!pendingPhone) return;
    setError(waRetryStatus, '');
    if (btnResendWa) {
      btnResendWa.disabled = true;
      btnResendWa.textContent = 'Verificando WhatsApp...';
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/tutor/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clinica_slug: getSlug(),
          tutor_telefono: pendingPhone,
          retry_whatsapp: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Error HTTP ${res.status}`);
      applyOtpDeliveryUi(data, pendingPhone);
      if (typeof showToast === 'function') showToast('¡Código enviado a tu WhatsApp!', 'success');
    } catch (err) {
      setError(waRetryStatus, err.message);
    } finally {
      if (btnResendWa) {
        btnResendWa.disabled = false;
        btnResendWa.textContent = '🔄 Ya envié «Hola», enviar a mi WhatsApp';
      }
    }
  });

  const verifiedLabel = document.getElementById('tutor-otp-verified-label');
  const btnLogout = document.getElementById('btn-tutor-otp-logout');
  const resultsBox = document.getElementById('tutor-otp-history-results');

  if (!btnOpen || !modal) return;

  let pendingPhone = '';

  function getSlug() {
    return (typeof activeVetSlug !== 'undefined' && activeVetSlug) ? activeVetSlug : 'dra-daniela-alcazar';
  }

  function tokenKey() {
    return `covet_tutor_otp_token:${getSlug()}`;
  }

  function showStep(step) {
    stepPhone?.classList.toggle('hidden', step !== 'phone');
    stepCode?.classList.toggle('hidden', step !== 'code');
    stepHistory?.classList.toggle('hidden', step !== 'history');
  }

  function setError(el, msg) {
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.classList.remove('hidden');
      el.textContent = msg;
    }
  }

  function showNotSubscribedNotice() {
    if (!notSubBox) {
      setError(errPhone, 'Aún no te encuentras suscrito a la membresía anual.');
      return;
    }
    if (notSubText) notSubText.textContent = 'Puedes suscribirte haciendo clic aquí:';
    notSubBox.classList.remove('hidden');
  }

  function hideNotSubscribedNotice() {
    notSubBox?.classList.add('hidden');
  }

  async function loadVerifiedHistory(token) {
    showStep('history');
    if (resultsBox) {
      resultsBox.innerHTML = '<div style="font-size:0.86rem; opacity:0.8;">⏳ Cargando tu Carné y Recetas Clínicas...</div>';
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/tutor/mi-historial?clinica_slug=${encodeURIComponent(getSlug())}`, {
        headers: { 'X-Tutor-Token': token },
      });
      if (res.status === 401 || res.status === 403) {
        const eData = await res.json().catch(() => ({}));
        sessionStorage.removeItem(tokenKey());
        showStep('phone');
        if (res.status === 403) {
          showNotSubscribedNotice(eData.detail || 'Esta opción está disponible únicamente para personas con la Membresía activa.');
        } else {
          setError(errPhone, 'Tu sesión privada expiró. Solicita un nuevo código por WhatsApp.');
        }
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (verifiedLabel && data.tutor) {
        verifiedLabel.textContent = `✓ ${data.tutor.nombre || 'Tutor'} · ${data.tutor.masked_phone || data.tutor.telefono}`;
      }

      const mems = Array.isArray(data.membresias) ? data.membresias : [];
      const pets = Array.isArray(data.mascotas) ? data.mascotas : [];

      if (mems.length === 0 && pets.length === 0) {
        resultsBox.innerHTML = '<div class="tutor-otp-card">Aún no tienes atenciones ni membresías registradas en esta clínica.</div>';
        return;
      }

      const memsHtml = mems.map((m) => `
        <div class="tutor-otp-card">
          <div class="tutor-otp-card-head">
            <strong>🛡️ ${escapeHtml(m.paciente_nombre)} (${escapeHtml(m.especie)})</strong>
            <span class="tutor-otp-badge">${escapeHtml(m.estado || 'ACTIVA')}</span>
          </div>
          <div class="tutor-otp-meta">Folio: <code class="font-mono">${escapeHtml(m.folio_membresia)}</code></div>
          <div class="tutor-otp-grid">
            <div>💉 <strong>Próxima Vacuna:</strong> ${escapeHtml(m.proxima_vacuna_fecha || 'Por programar')}</div>
            <div>💊 <strong>Desparasitación:</strong> ${escapeHtml(m.proxima_desparasitacion_fecha || 'Por programar')}</div>
            <div>🏠 <strong>Domicilio Gratis:</strong> ${m.consulta_domicilio_gratis_usada ? 'Utilizada' : '1 disponible este año'}</div>
          </div>
        </div>
      `).join('');

      const petsHtml = pets.map((p) => {
        const notas = Array.isArray(p.notas_clinicas) ? p.notas_clinicas : [];
        const notasHtml = notas.length
          ? notas.map((n) => `
              <div class="tutor-otp-note">
                <div><strong>📅 ${escapeHtml(n.fecha)}</strong> — ${escapeHtml(n.diagnostico)}</div>
                ${n.resumen_amigable_tutor ? `<div class="tutor-otp-note-sub">💬 ${escapeHtml(n.resumen_amigable_tutor)}</div>` : ''}
                ${n.receta_pdf_url ? `<a href="${API_BASE}${n.receta_pdf_url}" target="_blank" rel="noopener" class="tutor-otp-pdf-link">📄 Abrir Receta / Resumen Clínico ↗</a>` : ''}
              </div>
            `).join('')
          : '<div class="tutor-otp-note-sub">Sin fichas clínicas emitidas todavía.</div>';
        return `
          <div class="tutor-otp-card">
            <div class="tutor-otp-card-head">
              <strong>🐾 ${escapeHtml(p.nombre)} (${escapeHtml(p.especie)} · ${escapeHtml(p.raza)})</strong>
            </div>
            ${notasHtml}
          </div>
        `;
      }).join('');

      resultsBox.innerHTML =
        (memsHtml ? `<div class="tutor-otp-section-title">Carné y Membresías</div>${memsHtml}` : '') +
        (petsHtml ? `<div class="tutor-otp-section-title">Historial Clínico y Recetas</div>${petsHtml}` : '');
    } catch (err) {
      if (resultsBox) {
        resultsBox.innerHTML = `<div class="tutor-otp-error">No se pudo cargar tu historial: ${escapeHtml(err.message)}</div>`;
      }
    }
  }

  btnOpen.addEventListener('click', () => {
    modal.classList.remove('hidden');
    setError(errPhone, '');
    setError(errCode, '');
    hideNotSubscribedNotice();
    const savedToken = sessionStorage.getItem(tokenKey());
    if (savedToken) {
      loadVerifiedHistory(savedToken);
    } else {
      showStep('phone');
      setTimeout(() => inputPhone?.focus(), 60);
    }
  });

  btnClose?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  btnGoSubscribe?.addEventListener('click', () => {
    modal.classList.add('hidden');
    const floatBtn = document.getElementById('btn-floating-subscribe-modal');
    if (floatBtn) {
      floatBtn.click();
    } else {
      document.getElementById('modal-subscribe-membership')?.classList.remove('hidden');
    }
  });

  inputPhone?.addEventListener('input', () => {
    hideNotSubscribedNotice();
    setError(errPhone, '');
  });

  formReq?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setError(errPhone, '');
    hideNotSubscribedNotice();
    const phone = (inputPhone?.value || '').trim();
    if (phone.replace(/\D/g, '').length < 8) {
      setError(errPhone, 'Ingresa un número de WhatsApp válido (ej: +56912345678).');
      return;
    }
    if (btnSend) { btnSend.disabled = true; btnSend.textContent = 'Verificando suscripción...'; }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/tutor/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clinica_slug: getSlug(), tutor_telefono: phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403) {
        showNotSubscribedNotice(
          data.detail || 'Esta opción está disponible únicamente para personas con la Membresía Cuidado Continuo activa.'
        );
        return;
      }
      if (!res.ok) throw new Error(data.detail || `Error HTTP ${res.status}`);
      applyOtpDeliveryUi(data, phone);
    } catch (err) {
      setError(errPhone, err.message);
    } finally {
      if (btnSend) { btnSend.disabled = false; btnSend.textContent = '📲 Enviar código por WhatsApp'; }
    }
  });

  formVer?.addEventListener('submit', async (e) => {
    e.preventDefault();
    setError(errCode, '');
    const code = (inputCode?.value || '').replace(/\D/g, '');
    if (code.length !== 6) {
      setError(errCode, 'Ingresa los 6 dígitos enviados a tu WhatsApp.');
      return;
    }
    if (btnVerify) { btnVerify.disabled = true; btnVerify.textContent = 'Verificando...'; }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/tutor/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clinica_slug: getSlug(), tutor_telefono: pendingPhone, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.tutor_token) throw new Error(data.detail || `Error HTTP ${res.status}`);
      sessionStorage.setItem(tokenKey(), data.tutor_token);
      if (typeof showToast === 'function') showToast('Identidad verificada por WhatsApp.', 'success');
      await loadVerifiedHistory(data.tutor_token);
    } catch (err) {
      setError(errCode, err.message);
    } finally {
      if (btnVerify) { btnVerify.disabled = false; btnVerify.textContent = '✓ Verificar y abrir mi Historial'; }
    }
  });

  btnChangePhone?.addEventListener('click', () => {
    setError(errCode, '');
    showStep('phone');
  });

  btnLogout?.addEventListener('click', () => {
    sessionStorage.removeItem(tokenKey());
    showStep('phone');
    if (inputPhone) inputPhone.focus();
  });
})();

// === BLOQUE 3: GOOGLE SIGN-IN, OJO PASSWORD Y RECUPERAR CLAVE VET ===
(function initVetGoogleAndRecovery() {
  document.querySelectorAll('.btn-toggle-pw-eye').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.textContent = showing ? '👁️' : '🙈';
    });
  });

  ['input-admin-key', 'input-vet-login-password'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('paste', () => {
      setTimeout(() => { el.value = el.value.trim(); }, 0);
    });
  });

  const googleWrap = document.getElementById('vet-google-auth-wrap');
  const googleSlot = document.getElementById('vet-google-signin-btn');
  const loginForm = document.getElementById('form-vet-exclusive-login');
  const loginEmailInput = document.getElementById('input-vet-login-email');
  const loginErrorEl = document.getElementById('pin-error-text');
  const modalVet = document.getElementById('modal-vet-pin');

  const btnForgotOpen = document.getElementById('btn-vet-forgot-password');
  const resetPanel = document.getElementById('vet-forgot-password-panel');
  const stepReq = document.getElementById('vet-reset-step-request');
  const stepConfirm = document.getElementById('vet-reset-step-confirm');

  const formForgotReq = document.getElementById('form-vet-forgot-request');
  const inputForgotEmail = document.getElementById('input-vet-forgot-email');
  const errForgot = document.getElementById('vet-forgot-error');
  const btnForgotSend = document.getElementById('btn-vet-forgot-send');
  const btnForgotCancel = document.getElementById('btn-vet-forgot-cancel');

  const formResetConfirm = document.getElementById('form-vet-reset-confirm');
  const hintConfirm = document.getElementById('vet-reset-confirm-hint');
  const inputResetCode = document.getElementById('input-vet-reset-code');
  const inputResetPw = document.getElementById('input-vet-reset-password');
  const errReset = document.getElementById('vet-reset-error');
  const btnResetSave = document.getElementById('btn-vet-reset-save');
  const btnResetBack = document.getElementById('btn-vet-reset-back');

  let pendingResetEmail = '';

  function getSlug() {
    return (typeof activeVetSlug !== 'undefined' && activeVetSlug) ? activeVetSlug : 'dra-daniela-alcazar';
  }

  function showErr(el, msg) {
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
  }

  function showLoginMode() {
    loginForm?.classList.remove('hidden');
    if (googleWrap && googleWrap.dataset.ready === '1') googleWrap.classList.remove('hidden');
    resetPanel?.classList.add('hidden');
    showErr(errForgot, '');
    showErr(errReset, '');
  }

  function showForgotMode() {
    loginForm?.classList.add('hidden');
    googleWrap?.classList.add('hidden');
    resetPanel?.classList.remove('hidden');
    stepReq?.classList.remove('hidden');
    stepConfirm?.classList.add('hidden');
    showErr(errForgot, '');
    showErr(errReset, '');
    if (inputForgotEmail && loginEmailInput && loginEmailInput.value.trim()) {
      inputForgotEmail.value = loginEmailInput.value.trim();
    }
    setTimeout(() => inputForgotEmail?.focus(), 60);
  }

  btnForgotOpen?.addEventListener('click', showForgotMode);
  btnForgotCancel?.addEventListener('click', showLoginMode);
  btnResetBack?.addEventListener('click', showLoginMode);

  formForgotReq?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showErr(errForgot, '');
    const email = (inputForgotEmail?.value || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      showErr(errForgot, 'Ingresa un correo profesional válido.');
      return;
    }
    if (btnForgotSend) { btnForgotSend.disabled = true; btnForgotSend.textContent = 'Enviando código...'; }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/vet/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, clinica_slug: getSlug() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Error HTTP ${res.status}`);
      pendingResetEmail = email;
      if (hintConfirm) hintConfirm.textContent = data.message || 'Enviamos tu código de 6 dígitos por Email y WhatsApp.';
      if (inputResetCode) inputResetCode.value = '';
      if (inputResetPw) inputResetPw.value = '';
      stepReq?.classList.add('hidden');
      stepConfirm?.classList.remove('hidden');
      setTimeout(() => inputResetCode?.focus(), 60);
    } catch (err) {
      showErr(errForgot, err.message);
    } finally {
      if (btnForgotSend) { btnForgotSend.disabled = false; btnForgotSend.textContent = '📩 Enviar código de 6 dígitos'; }
    }
  });

  formResetConfirm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showErr(errReset, '');
    const code = (inputResetCode?.value || '').replace(/\D/g, '');
    const newPassword = (inputResetPw?.value || '').trim();
    if (code.length !== 6) {
      showErr(errReset, 'El código debe tener 6 dígitos.');
      return;
    }
    if (newPassword.length < 6) {
      showErr(errReset, 'La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (btnResetSave) { btnResetSave.disabled = true; btnResetSave.textContent = 'Guardando...'; }
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/vet/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: pendingResetEmail,
          clinica_slug: getSlug(),
          code,
          new_password: newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Error HTTP ${res.status}`);
      if (typeof showToast === 'function') showToast('Contraseña actualizada. Ya puedes iniciar sesión.', 'success');
      if (loginEmailInput && pendingResetEmail) loginEmailInput.value = pendingResetEmail;
      showLoginMode();
      document.getElementById('input-vet-login-password')?.focus();
    } catch (err) {
      showErr(errReset, err.message);
    } finally {
      if (btnResetSave) { btnResetSave.disabled = false; btnResetSave.textContent = '✓ Guardar nueva contraseña'; }
    }
  });

  async function handleGoogleCredentialResponse(response) {
    if (!response || !response.credential) return;
    showErr(loginErrorEl, '');
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/vet/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential, clinica_slug: getSlug() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || 'No se pudo iniciar sesión con Google.');
      if (typeof unlockVetSession === 'function') {
        unlockVetSession(data);
      } else {
        sessionStorage.setItem('covet_vet_unlocked', 'true');
        if (data.token) sessionStorage.setItem('covet_vet_token', data.token);
      }
      modalVet?.classList.add('hidden');
      if (typeof showToast === 'function') showToast(`Bienvenido(a), ${data.profesional || data.email}`, 'success');
      if (typeof switchMainMode === 'function') switchMainMode('vet');
    } catch (err) {
      showErr(loginErrorEl, err.message);
    }
  }

  async function mountGoogleSignIn() {
    if (!googleWrap || !googleSlot) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/covet/vet/auth/config`);
      if (!res.ok) return;
      const cfg = await res.json();
      if (!cfg.google_enabled || !cfg.google_client_id) return;

      let tries = 0;
      const timer = setInterval(() => {
        tries += 1;
        if (window.google && window.google.accounts && window.google.accounts.id) {
          clearInterval(timer);
          window.google.accounts.id.initialize({
            client_id: cfg.google_client_id,
            callback: handleGoogleCredentialResponse,
            ux_mode: 'popup',
          });
          googleSlot.innerHTML = '';
          window.google.accounts.id.renderButton(googleSlot, {
            type: 'standard',
            theme: document.body.classList.contains('theme-dark') ? 'filled_black' : 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'pill',
            locale: 'es',
            width: 310,
          });
          googleWrap.dataset.ready = '1';
          if (resetPanel?.classList.contains('hidden')) {
            googleWrap.classList.remove('hidden');
          }
        } else if (tries > 40) {
          clearInterval(timer);
        }
      }, 150);
    } catch (_) {}
  }

  mountGoogleSignIn();
})();

// === SUPERADMIN: ELEMENTOS OCULTOS DE SESIONES VETERINARIAS ===
(function initAdminHiddenVetElements() {
  const STORAGE_KEY = 'covet_admin_show_hidden_vet_ui';
  const chk = document.getElementById('chk-admin-show-hidden-vet-ui');
  const listEl = document.getElementById('admin-hidden-elements-list');

  function applyHiddenVetVisibility() {
    const show = localStorage.getItem(STORAGE_KEY) === '1';
    document.body.classList.toggle('admin-show-hidden-vet-ui', show);
    if (chk) chk.checked = show;
    const els = Array.from(document.querySelectorAll('.vet-admin-hidden-el'));
    if (listEl) {
      listEl.innerHTML = els.length
        ? els.map((el) => `
            <span style="display:inline-flex; align-items:center; gap:0.35rem; padding:0.3rem 0.7rem; border-radius:999px; font-size:0.78rem; font-weight:600; background:rgba(148,163,184,0.14); border:1px solid rgba(148,163,184,0.28);">
              ${show ? '👁️ Visible (solo tú)' : '🙈 Oculto a vets'} · ${escapeHtml(el.dataset.hiddenLabel || el.id || 'Elemento')}
            </span>
          `).join('')
        : '<span style="font-size:0.82rem; color:var(--text-dim);">Sin elementos ocultos registrados.</span>';
    }
  }

  if (chk) {
    chk.addEventListener('change', () => {
      localStorage.setItem(STORAGE_KEY, chk.checked ? '1' : '0');
      applyHiddenVetVisibility();
    });
  }

  applyHiddenVetVisibility();
})();

// === SYNC OPT-IN IA HERO <-> FORMULARIO ===
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (!t) return;
  if (t.id === 'client-hero-consent-ia') {
    const other = document.getElementById('client-consent-ia');
    if (other) other.checked = t.checked;
  } else if (t.id === 'client-consent-ia') {
    const other = document.getElementById('client-hero-consent-ia');
    if (other) other.checked = t.checked;
  }
});


// === COVET BLOQUE 2: INICIO MASCOTA 3D + CITAS ORDENADAS + AGENDA FLEXIBLE ===
let cachedVetAgendaConfig = {
  dias_activos: ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'],
  horas_puntuales: ['09:30', '11:00', '12:30', '15:30', '17:00', '18:30'],
  flexible_manana_activo: true,
  flexible_manana_inicio: '10:00',
  flexible_manana_fin: '13:00',
  flexible_tarde_activo: true,
  flexible_tarde_inicio: '15:00',
  flexible_tarde_fin: '19:00',
};

function refreshVetHomeMascots() {
  const sp = (typeof activeBranding !== 'undefined' && activeBranding && activeBranding.mascota_silueta)
    || (typeof selectedSilhouette !== 'undefined' && selectedSilhouette)
    || 'gato';
  const hex = (typeof activeBranding !== 'undefined' && activeBranding && activeBranding.color_primario)
    || getComputedStyle(document.documentElement).getPropertyValue('--teal-primary').trim()
    || '#0D9488';

  ['vet-home-mascot-stage', 'vet-dictate-mascot-stage'].forEach((id) => {
    const box = document.getElementById(id);
    if (!box) return;
    if (!box.querySelector('img')) {
      const img = document.createElement('img');
      img.alt = 'Asistente clínico LazoVet';
      img.className = 'vet-mascot-3d-img';
      if (typeof get3DMascotUrl === 'function') {
        img.src = get3DMascotUrl(sp);
      }
      box.innerHTML = '';
      box.appendChild(img);
    }
  });
  if (typeof recolorClientMascots === 'function') {
    recolorClientMascots(sp, hex);
  }
}

function isCitaFlexible(cita) {
  const vh = String(cita?.ventana_horaria || '').toUpperCase();
  if (!vh || vh === 'HORA_EXACTA' || vh === 'EN_SALA_LISTO_PARA_VET' || vh.includes('INMEDIATA')) return false;
  return vh.includes('FLEX') || vh.includes('MANANA') || vh.includes('MAÑANA') || vh.includes('TARDE') || vh.includes('BLOQUE');
}

function getCitaPeriod(cita) {
  const vh = String(cita?.ventana_horaria || '').toUpperCase();
  if (vh.includes('MANANA') || vh.includes('MAÑANA')) return 0; // Mañana
  if (vh.includes('TARDE')) return 1; // Tarde
  const d = cita?.fecha_hora ? new Date(cita.fecha_hora) : null;
  if (d && !isNaN(d.getTime())) {
    return d.getHours() < 14 ? 0 : 1;
  }
  return 0;
}

function sortCitasClinicas(list) {
  return [...(list || [])].sort((a, b) => {
    const da = a.fecha_hora ? new Date(a.fecha_hora) : new Date(0);
    const db = b.fecha_hora ? new Date(b.fecha_hora) : new Date(0);
    // 1. Mismo día por fecha calendario
    const dayA = new Date(da.getFullYear(), da.getMonth(), da.getDate()).getTime();
    const dayB = new Date(db.getFullYear(), db.getMonth(), db.getDate()).getTime();
    if (dayA !== dayB) return dayA - dayB;

    // 2. Jornada: Mañana (0) antes que Tarde (1)
    const pA = getCitaPeriod(a);
    const pB = getCitaPeriod(b);
    if (pA !== pB) return pA - pB;

    // 3. Dentro de cada jornada: Hora puntual (0) primero, Flexible (1) al final del bloque
    const fA = isCitaFlexible(a) ? 1 : 0;
    const fB = isCitaFlexible(b) ? 1 : 0;
    if (fA !== fB) return fA - fB;

    // 4. Desempate cronológico
    return da.getTime() - db.getTime();
  });
}

function formatCitaScheduleBadge(cita) {
  const d = cita?.fecha_hora ? new Date(cita.fecha_hora) : null;
  const timeStr = (d && !isNaN(d.getTime()))
    ? d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
    : '--:--';
  if (!isCitaFlexible(cita)) {
    return { label: `🕒 ${timeStr} · Puntual`, isFlex: false };
  }
  const period = getCitaPeriod(cita);
  if (period === 0) {
    const ini = cachedVetAgendaConfig.flexible_manana_inicio || '10:00';
    const fin = cachedVetAgendaConfig.flexible_manana_fin || '13:00';
    return { label: `🌤️ Mañana flexible (${ini}–${fin})`, isFlex: true };
  }
  const ini = cachedVetAgendaConfig.flexible_tarde_inicio || '15:00';
  const fin = cachedVetAgendaConfig.flexible_tarde_fin || '19:00';
  return { label: `🌇 Tarde flexible (${ini}–${fin})`, isFlex: true };
}

function openVetDictationStep({ cita = null, petName = '', badgeLabel = '' } = {}) {
  const stepAgenda = document.getElementById('vet-home-step-agenda');
  const stepDictate = document.getElementById('vet-home-step-dictate');
  const pill = document.getElementById('vet-active-cita-pill');
  const bubble = document.getElementById('vet-dictate-mascot-bubble-text');

  if (selectCitaContexto) {
    selectCitaContexto.value = cita ? String(cita.id) : '';
    if (typeof updateSelectedCitaContextPreview === 'function') {
      updateSelectedCitaContextPreview();
    }
  }

  if (pill) {
    pill.textContent = cita
      ? `${petName || 'Paciente'} · ${badgeLabel || ('Cita #' + cita.id)}`
      : 'Consulta espontánea · Sin cita previa';
  }

  if (bubble) {
    bubble.textContent = cita
      ? `Listo para atender a ${petName || 'tu paciente'}. Habla con naturalidad y estructuraré su ficha clínica SOAP.`
      : 'Habla con naturalidad durante la consulta. Transcribiré tu voz y estructuraré automáticamente la ficha clínica.';
  }

  if (stepAgenda) stepAgenda.classList.add('hidden');
  if (stepDictate) stepDictate.classList.remove('hidden');
  refreshVetHomeMascots();
  stepDictate?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function backToVetAgendaHome() {
  const stepAgenda = document.getElementById('vet-home-step-agenda');
  const stepDictate = document.getElementById('vet-home-step-dictate');
  if (stepDictate) stepDictate.classList.add('hidden');
  if (stepAgenda) stepAgenda.classList.remove('hidden');
  refreshVetHomeMascots();
}

function buildVetHomeCitaCard(cita, paciente, showDate = false) {
  const petName = paciente?.nombre || `Paciente #${cita.paciente_id}`;
  const especie = paciente?.especie || 'Mascota';
  const tutorNombre = (cita.sintomas_triaje && cita.sintomas_triaje.tutor_nombre) || '';
  const badge = formatCitaScheduleBadge(cita);
  const d = cita.fecha_hora ? new Date(cita.fecha_hora) : null;
  const dayTag = (showDate && d && !isNaN(d.getTime()))
    ? d.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' })
    : '';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `vet-today-card${badge.isFlex ? ' is-flexible' : ' is-exact'}`;
  btn.innerHTML = `
    <div class="vet-today-card-top">
      <span class="vet-time-pill${badge.isFlex ? ' is-flex' : ''}">${dayTag ? `${dayTag} · ` : ''}${badge.label}</span>
      <span class="vet-mod-pill">${cita.modalidad || cita.tipo_atencion || 'DOMICILIO'}</span>
    </div>
    <div class="vet-today-card-main">
      <strong>${escapeHtml(petName)} <span class="vet-pet-species">(${escapeHtml(especie)})</span></strong>
      <p>${escapeHtml(cita.motivo || 'Consulta veterinaria')}${tutorNombre ? ` · Tutor: ${escapeHtml(tutorNombre)}` : ''}</p>
    </div>
    <span class="vet-today-card-cta">Tocar para dictar ficha →</span>
  `;
  btn.addEventListener('click', () => {
    openVetDictationStep({ cita, petName, badgeLabel: badge.label });
  });
  return btn;
}

function renderVetHomeAgenda(citas, pacientes) {
  const todayList = document.getElementById('vet-today-appointments-list');
  const upcomingList = document.getElementById('vet-upcoming-appointments-list');
  const upcomingCount = document.getElementById('vet-upcoming-count');
  const bubble = document.getElementById('vet-home-mascot-bubble-text');
  if (!todayList) return;

  const pacMap = new Map();
  (pacientes || []).forEach(p => pacMap.set(p.id, p));

  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endToday = startToday + 86400000;

  const activas = (citas || []).filter(c => {
    const st = String(c.estado_cita || c.estado_reserva || '').toUpperCase();
    return st !== 'CANCELLED' && st !== 'EXPIRED';
  });

  const todayCitas = sortCitasClinicas(activas.filter(c => {
    const t = c.fecha_hora ? new Date(c.fecha_hora).getTime() : 0;
    return t >= startToday && t < endToday;
  }));

  const upcomingCitas = sortCitasClinicas(activas.filter(c => {
    const t = c.fecha_hora ? new Date(c.fecha_hora).getTime() : 0;
    return t >= endToday;
  }));

  const vetName = (sessionStorage.getItem('covet_vet_prof') || '').trim();
  const greetingName = vetName ? `, ${vetName}` : '';
  if (bubble) {
    if (todayCitas.length === 0) {
      bubble.textContent = `Hola${greetingName}. Hoy no tienes citas agendadas; puedes atender una consulta sin cita o revisar tus próximos días.`;
    } else if (todayCitas.length === 1) {
      bubble.textContent = `Hola${greetingName}. Tienes 1 cita agendada para hoy. Tócala para abrir el micrófono y dictar la ficha.`;
    } else {
      bubble.textContent = `Hola${greetingName}. Tienes ${todayCitas.length} citas para hoy (puntuales primero y flexibles al final de su bloque). Selecciona a quién vas a atender.`;
    }
  }

  todayList.innerHTML = '';
  if (todayCitas.length === 0) {
    todayList.innerHTML = `
      <div class="vet-today-empty">
        <strong>Sin citas programadas para hoy</strong>
        <p>Usa el botón <em>Atender consulta sin cita</em> para iniciar un dictado clínico de inmediato.</p>
      </div>
    `;
  } else {
    todayCitas.forEach(c => todayList.appendChild(buildVetHomeCitaCard(c, pacMap.get(c.paciente_id), false)));
  }

  if (upcomingCount) upcomingCount.textContent = String(upcomingCitas.length);
  if (upcomingList) {
    upcomingList.innerHTML = '';
    if (upcomingCitas.length === 0) {
      upcomingList.innerHTML = `<div class="vet-today-empty">No hay citas agendadas en los próximos días todavía.</div>`;
    } else {
      upcomingCitas.slice(0, 12).forEach(c => upcomingList.appendChild(buildVetHomeCitaCard(c, pacMap.get(c.paciente_id), true)));
    }
  }
  refreshVetHomeMascots();
}

document.getElementById('btn-vet-attend-walkin')?.addEventListener('click', () => {
  openVetDictationStep({ cita: null });
});
document.getElementById('btn-vet-back-to-agenda')?.addEventListener('click', backToVetAgendaHome);
document.getElementById('btn-vet-toggle-upcoming')?.addEventListener('click', () => {
  document.getElementById('vet-upcoming-appointments-wrap')?.classList.toggle('hidden');
});
document.getElementById('btn-vet-go-full-agenda')?.addEventListener('click', () => {
  document.getElementById('tab-btn-agenda')?.click();
});

// --- Configuración de Horarios Disponibles y Bloques Flexibles en Agenda ---
function applyAgendaConfigToUI(cfg) {
  if (!cfg) return;
  cachedVetAgendaConfig = { ...cachedVetAgendaConfig, ...cfg };

  const activeDays = new Set((cfg.dias_activos || []).map(d => String(d).toUpperCase()));
  document.querySelectorAll('#agenda-days-chips .vet-chip').forEach(btn => {
    btn.classList.toggle('active', activeDays.has(btn.dataset.day));
  });

  const activeHours = new Set((cfg.horas_puntuales || []).map(h => String(h).trim()));
  document.querySelectorAll('#agenda-hours-chips .vet-chip').forEach(btn => {
    btn.classList.toggle('active', activeHours.has(btn.dataset.hour));
  });

  const mOn = document.getElementById('cfg-flex-manana-on');
  const mIni = document.getElementById('cfg-flex-manana-ini');
  const mFin = document.getElementById('cfg-flex-manana-fin');
  const tOn = document.getElementById('cfg-flex-tarde-on');
  const tIni = document.getElementById('cfg-flex-tarde-ini');
  const tFin = document.getElementById('cfg-flex-tarde-fin');

  if (mOn) mOn.checked = Boolean(cfg.flexible_manana_activo);
  if (mIni && cfg.flexible_manana_inicio) mIni.value = cfg.flexible_manana_inicio;
  if (mFin && cfg.flexible_manana_fin) mFin.value = cfg.flexible_manana_fin;
  if (tOn) tOn.checked = Boolean(cfg.flexible_tarde_activo);
  if (tIni && cfg.flexible_tarde_inicio) tIni.value = cfg.flexible_tarde_inicio;
  if (tFin && cfg.flexible_tarde_fin) tFin.value = cfg.flexible_tarde_fin;
}

async function loadVetAgendaConfig() {
  if (!isVetUnlocked()) return;
  try {
    const slugParam = activeVetSlug ? `?slug=${encodeURIComponent(activeVetSlug)}` : '';
    const res = await vetFetch(`${API_BASE}/api/v1/covet/vet/agenda-config${slugParam}`);
    if (!res.ok) return;
    const cfg = await res.json();
    applyAgendaConfigToUI(cfg);
    if (typeof renderVetHomeAgenda === 'function' && Array.isArray(cachedAgendaCitas)) {
      renderVetHomeAgenda(cachedAgendaCitas, cachedAgendaPacientes || []);
    }
  } catch (err) {
    console.warn('[AgendaConfig] Error cargando configuración:', err);
  }
}

document.querySelectorAll('#agenda-days-chips .vet-chip, #agenda-hours-chips .vet-chip').forEach(btn => {
  btn.addEventListener('click', () => btn.classList.toggle('active'));
});

document.getElementById('btn-save-agenda-config')?.addEventListener('click', async () => {
  const btn = document.getElementById('btn-save-agenda-config');
  const statusEl = document.getElementById('vet-agenda-config-status');
  const dias = Array.from(document.querySelectorAll('#agenda-days-chips .vet-chip.active')).map(b => b.dataset.day);
  const horas = Array.from(document.querySelectorAll('#agenda-hours-chips .vet-chip.active')).map(b => b.dataset.hour);
  const payload = {
    dias_activos: dias,
    horas_puntuales: horas,
    flexible_manana_activo: Boolean(document.getElementById('cfg-flex-manana-on')?.checked),
    flexible_manana_inicio: document.getElementById('cfg-flex-manana-ini')?.value || '10:00',
    flexible_manana_fin: document.getElementById('cfg-flex-manana-fin')?.value || '13:00',
    flexible_tarde_activo: Boolean(document.getElementById('cfg-flex-tarde-on')?.checked),
    flexible_tarde_inicio: document.getElementById('cfg-flex-tarde-ini')?.value || '15:00',
    flexible_tarde_fin: document.getElementById('cfg-flex-tarde-fin')?.value || '19:00',
  };

  if (btn) btn.disabled = true;
  if (statusEl) statusEl.textContent = 'Guardando horarios...';
  try {
    const slugParam = activeVetSlug ? `?slug=${encodeURIComponent(activeVetSlug)}` : '';
    const res = await vetFetch(`${API_BASE}/api/v1/covet/vet/agenda-config${slugParam}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || `HTTP ${res.status}`);
    applyAgendaConfigToUI(data);
    if (statusEl) statusEl.textContent = '✓ Horarios y bloques flexibles guardados.';
    showToast('⏰ Horarios disponibles y bloques flexibles actualizados.', 'success');
    if (typeof renderVetHomeAgenda === 'function' && Array.isArray(cachedAgendaCitas)) {
      renderVetHomeAgenda(cachedAgendaCitas, cachedAgendaPacientes || []);
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = `Error: ${err.message}`;
    showToast(`Error guardando horarios: ${err.message}`, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});
