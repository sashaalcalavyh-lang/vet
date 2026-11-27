// Herramienta exclusiva de desarrollo local (Vite DEV):
// Permite hacer clic en cualquier elemento o arrastrar para subrayar una zona de la pantalla
// y guardar notas exactas en /.ui-feedback.json para Antigravity IDE y OpenCode (0 capturas).

export function initDevUiAnnotator() {
  if (document.getElementById('covet-ui-annotator-host')) return;

  const host = document.createElement('div');
  host.id = 'covet-ui-annotator-host';
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = `
    :host { all: initial; font-family: system-ui, -apple-system, sans-serif; }
    .dock {
      position: fixed; right: 16px; bottom: 16px; z-index: 999990;
      display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
    }
    .bar {
      display: flex; align-items: center; gap: 6px; padding: 6px;
      background: #0f172a; color: #f8fafc; border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.16);
      box-shadow: 0 10px 28px rgba(15,23,42,0.35);
    }
    .btn {
      border: none; border-radius: 999px; padding: 7px 12px;
      font-size: 12px; font-weight: 700; cursor: pointer;
      display: inline-flex; align-items: center; gap: 5px;
      background: rgba(255,255,255,0.1); color: #f8fafc; transition: background 140ms ease;
    }
    .btn:hover { background: rgba(255,255,255,0.2); }
    .btn.primary { background: #e91e63; color: #ffffff; }
    .btn.primary.active { background: #10b981; color: #052e16; }
    .list-panel {
      width: min(360px, calc(100vw - 32px)); max-height: 280px; overflow: auto;
      background: #0f172a; color: #f8fafc; border-radius: 14px; padding: 10px;
      border: 1px solid rgba(255,255,255,0.16); box-shadow: 0 12px 32px rgba(15,23,42,0.45);
      display: none; flex-direction: column; gap: 8px; font-size: 12px;
    }
    .list-panel.open { display: flex; }
    .note-item {
      padding: 8px; border-radius: 9px; background: rgba(255,255,255,0.06);
      display: flex; flex-direction: column; gap: 4px;
    }
    .note-item-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    .note-sel { font-family: ui-monospace, monospace; font-size: 11px; color: #f472b6; word-break: break-all; }
    .note-del { background: transparent; border: none; color: #94a3b8; cursor: pointer; font-size: 14px; }
    .note-del:hover { color: #f87171; }
    .overlay {
      position: fixed; inset: 0; z-index: 999980; cursor: crosshair; display: none;
    }
    .overlay.active { display: block; }
    .hover-box {
      position: fixed; z-index: 999981; pointer-events: none; display: none;
      border: 2px solid #e91e63; background: rgba(233,30,99,0.12); border-radius: 6px;
    }
    .hover-label {
      position: fixed; z-index: 999982; pointer-events: none; display: none;
      background: #0f172a; color: #fff; font-size: 11px; font-family: ui-monospace, monospace;
      padding: 3px 7px; border-radius: 6px; max-width: 320px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .drag-box {
      position: fixed; z-index: 999983; pointer-events: none; display: none;
      border: 2px dashed #f59e0b; background: rgba(245,158,11,0.18); border-radius: 6px;
    }
    .pins-layer { position: absolute; top: 0; left: 0; width: 100%; height: 0; pointer-events: none; z-index: 999970; }
    .pin-rect {
      position: absolute; border: 2px solid #f59e0b; background: rgba(245,158,11,0.14);
      border-radius: 6px; pointer-events: none;
    }
    .pin-badge {
      position: absolute; top: -10px; left: -10px; width: 22px; height: 22px; border-radius: 999px;
      background: #e91e63; color: #fff; font-size: 11px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    }
    .popover {
      position: fixed; z-index: 999995; width: min(320px, calc(100vw - 24px));
      background: #ffffff; color: #0f172a; border-radius: 12px; padding: 12px;
      border: 1.5px solid #e91e63; box-shadow: 0 16px 40px rgba(15,23,42,0.28);
      display: none; flex-direction: column; gap: 8px;
    }
    .popover.open { display: flex; }
    .popover-meta { font-size: 11px; font-family: ui-monospace, monospace; color: #be185d; word-break: break-all; }
    .popover textarea {
      width: 100%; min-height: 68px; box-sizing: border-box; padding: 8px; border-radius: 8px;
      border: 1px solid #cbd5e1; font-family: inherit; font-size: 13px; resize: vertical;
    }
    .popover-actions { display: flex; justify-content: flex-end; gap: 6px; }
    .pbtn { border: none; border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer; }
    .pbtn.cancel { background: #e2e8f0; color: #334155; }
    .pbtn.save { background: #e91e63; color: #ffffff; }
  `;
  shadow.appendChild(style);

  const root = document.createElement('div');
  root.innerHTML = `
    <div class="pins-layer" id="pins-layer"></div>
    <div class="overlay" id="overlay"></div>
    <div class="hover-box" id="hover-box"></div>
    <div class="hover-label" id="hover-label"></div>
    <div class="drag-box" id="drag-box"></div>
    <div class="popover" id="popover">
      <div class="popover-meta" id="popover-meta"></div>
      <textarea id="popover-note" placeholder="Escribe qué cambiar aquí (ej: hacer más chico, poner rosado, quitar...)"></textarea>
      <div class="popover-actions">
        <button type="button" class="pbtn cancel" id="pop-cancel">Cancelar</button>
        <button type="button" class="pbtn save" id="pop-save">Guardar marca</button>
      </div>
    </div>
    <div class="dock">
      <div class="list-panel" id="list-panel"></div>
      <div class="bar">
        <button type="button" class="btn primary" id="btn-toggle">✏️ Señalar / Subrayar (<span id="count">0</span>)</button>
        <button type="button" class="btn" id="btn-list" title="Ver anotaciones">📌 Lista</button>
        <button type="button" class="btn" id="btn-copy" title="Copiar marcas">📋 Copiar</button>
        <button type="button" class="btn" id="btn-clear" title="Limpiar todas">🗑️</button>
      </div>
    </div>
  `;
  shadow.appendChild(root);

  const overlay = shadow.getElementById('overlay');
  const hoverBox = shadow.getElementById('hover-box');
  const hoverLabel = shadow.getElementById('hover-label');
  const dragBox = shadow.getElementById('drag-box');
  const pinsLayer = shadow.getElementById('pins-layer');
  const popover = shadow.getElementById('popover');
  const popoverMeta = shadow.getElementById('popover-meta');
  const popoverNote = shadow.getElementById('popover-note');
  const btnToggle = shadow.getElementById('btn-toggle');
  const btnList = shadow.getElementById('btn-list');
  const btnCopy = shadow.getElementById('btn-copy');
  const btnClear = shadow.getElementById('btn-clear');
  const listPanel = shadow.getElementById('list-panel');
  const countEl = shadow.getElementById('count');

  let inspectOn = false;
  let notes = [];
  let pendingTarget = null;
  let dragStart = null;

  function buildSelector(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return `#${el.id}`;
    const parts = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.body && parts.length < 4) {
      let seg = cur.tagName.toLowerCase();
      if (cur.id) {
        parts.unshift(`#${cur.id}`);
        break;
      }
      const cls = Array.from(cur.classList || []).filter(c => !c.startsWith('stagger-')).slice(0, 2);
      if (cls.length) seg += '.' + cls.join('.');
      const parent = cur.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter(ch => ch.tagName === cur.tagName);
        if (same.length > 1) seg += `:nth-of-type(${same.indexOf(cur) + 1})`;
      }
      parts.unshift(seg);
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  }

  function findElementUnder(x, y) {
    host.style.display = 'none';
    const el = document.elementFromPoint(x, y);
    host.style.display = '';
    return el;
  }

  function collectElementsInRect(r) {
    const found = [];
    const candidates = document.querySelectorAll('#view-client *, #view-vet *, #view-admin *, header *, .modal-backdrop:not(.hidden) *');
    candidates.forEach(el => {
      if (el.children.length > 3) return;
      const box = el.getBoundingClientRect();
      if (box.width < 8 || box.height < 8) return;
      const overlap = !(box.right < r.left || box.left > r.right || box.bottom < r.top || box.top > r.bottom);
      if (overlap) {
        const sel = buildSelector(el);
        const txt = (el.innerText || el.value || el.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 60);
        if (sel && !found.some(f => f.selector === sel)) {
          found.push({ selector: sel, text: txt });
        }
      }
    });
    return found.slice(0, 8);
  }

  function renderPinsAndList() {
    countEl.textContent = String(notes.length);
    pinsLayer.innerHTML = '';
    listPanel.innerHTML = notes.length === 0
      ? '<div style="color:#94a3b8;text-align:center;padding:8px;">Sin marcas todavía. Activa <b>✏️ Señalar / Subrayar</b> y haz clic o arrastra un recuadro sobre cualquier zona.</div>'
      : '';

    notes.forEach((n, idx) => {
      const num = idx + 1;
      if (n.rect) {
        const pin = document.createElement('div');
        pin.className = 'pin-rect';
        pin.style.left = `${n.rect.docX}px`;
        pin.style.top = `${n.rect.docY}px`;
        pin.style.width = `${n.rect.w}px`;
        pin.style.height = `${n.rect.h}px`;
        pin.innerHTML = `<div class="pin-badge">${num}</div>`;
        pinsLayer.appendChild(pin);
      }

      const item = document.createElement('div');
      item.className = 'note-item';
      item.innerHTML = `
        <div class="note-item-head">
          <strong style="color:#fff;">#${num} · ${n.kind === 'area' ? 'Zona subrayada' : 'Elemento'} (${n.activeView || 'client'})</strong>
          <button type="button" class="note-del" data-idx="${idx}" title="Eliminar marca">✕</button>
        </div>
        <div class="note-sel">${n.selector || '(área)'}</div>
        <div style="color:#e2e8f0;">${n.note}</div>
      `;
      item.querySelector('.note-del').addEventListener('click', () => {
        notes.splice(idx, 1);
        saveNotesToServer();
      });
      listPanel.appendChild(item);
    });
  }

  async function loadNotesFromServer() {
    try {
      const r = await fetch('/__ui-notes');
      if (r.ok) {
        notes = await r.json();
        if (!Array.isArray(notes)) notes = [];
        renderPinsAndList();
      }
    } catch (_) {}
  }

  async function saveNotesToServer() {
    renderPinsAndList();
    try {
      await fetch('/__ui-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notes)
      });
    } catch (_) {}
  }

  function setInspect(on) {
    inspectOn = on;
    overlay.classList.toggle('active', on);
    btnToggle.classList.toggle('active', on);
    if (!on) {
      hoverBox.style.display = 'none';
      hoverLabel.style.display = 'none';
      dragBox.style.display = 'none';
      dragStart = null;
    }
  }

  function openPopover(clientX, clientY, targetInfo) {
    pendingTarget = targetInfo;
    popoverMeta.textContent = targetInfo.kind === 'area'
      ? `Área subrayada (${targetInfo.w}×${targetInfo.h}px · ${targetInfo.areaItems.length} elementos)`
      : `${targetInfo.selector}${targetInfo.textSample ? ` — "${targetInfo.textSample}"` : ''}`;
    const left = Math.min(window.innerWidth - 332, Math.max(12, clientX));
    const top = Math.min(window.innerHeight - 190, Math.max(12, clientY + 12));
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
    popoverNote.value = '';
    popover.classList.add('open');
    setTimeout(() => popoverNote.focus(), 20);
  }

  function closePopover() {
    popover.classList.remove('open');
    pendingTarget = null;
  }

  overlay.addEventListener('pointermove', (e) => {
    if (!inspectOn) return;
    if (dragStart) {
      const x = Math.min(dragStart.x, e.clientX);
      const y = Math.min(dragStart.y, e.clientY);
      const w = Math.abs(e.clientX - dragStart.x);
      const h = Math.abs(e.clientY - dragStart.y);
      dragBox.style.display = 'block';
      dragBox.style.left = `${x}px`;
      dragBox.style.top = `${y}px`;
      dragBox.style.width = `${w}px`;
      dragBox.style.height = `${h}px`;
      hoverBox.style.display = 'none';
      hoverLabel.style.display = 'none';
      return;
    }
    const el = findElementUnder(e.clientX, e.clientY);
    if (!el || el === document.documentElement || el === document.body) {
      hoverBox.style.display = 'none';
      hoverLabel.style.display = 'none';
      return;
    }
    const r = el.getBoundingClientRect();
    hoverBox.style.display = 'block';
    hoverBox.style.left = `${r.left}px`;
    hoverBox.style.top = `${r.top}px`;
    hoverBox.style.width = `${r.width}px`;
    hoverBox.style.height = `${r.height}px`;
    hoverLabel.style.display = 'block';
    hoverLabel.style.left = `${Math.max(8, r.left)}px`;
    hoverLabel.style.top = `${Math.max(8, r.top - 24)}px`;
    hoverLabel.textContent = buildSelector(el);
  });

  overlay.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragStart = { x: e.clientX, y: e.clientY };
  });

  overlay.addEventListener('pointerup', (e) => {
    if (!dragStart) return;
    const dx = Math.abs(e.clientX - dragStart.x);
    const dy = Math.abs(e.clientY - dragStart.y);
    const sx = dragStart.x;
    const sy = dragStart.y;
    dragStart = null;
    dragBox.style.display = 'none';

    if (dx > 10 || dy > 10) {
      const left = Math.min(sx, e.clientX);
      const top = Math.min(sy, e.clientY);
      const w = Math.round(Math.max(dx, 14));
      const h = Math.round(Math.max(dy, 14));
      const areaItems = collectElementsInRect({ left, top, right: left + w, bottom: top + h });
      setInspect(false);
      openPopover(left, top + h, {
        kind: 'area',
        w,
        h,
        selector: areaItems.map(i => i.selector).slice(0, 3).join(' | ') || 'área libre',
        areaItems,
        textSample: areaItems.map(i => i.text).filter(Boolean).slice(0, 3).join(' · '),
        rect: { docX: Math.round(left + window.scrollX), docY: Math.round(top + window.scrollY), w, h }
      });
      return;
    }

    const el = findElementUnder(e.clientX, e.clientY);
    if (!el) return;
    const r = el.getBoundingClientRect();
    setInspect(false);
    openPopover(e.clientX, e.clientY, {
      kind: 'element',
      selector: buildSelector(el),
      idAttr: el.id || null,
      tag: el.tagName.toLowerCase(),
      classes: Array.from(el.classList || []),
      textSample: (el.innerText || el.value || el.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 90),
      rect: { docX: Math.round(r.left + window.scrollX), docY: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) }
    });
  });

  shadow.getElementById('pop-cancel').addEventListener('click', closePopover);
  shadow.getElementById('pop-save').addEventListener('click', () => {
    const txt = popoverNote.value.trim();
    if (!txt || !pendingTarget) return;
    notes.push({
      id: Date.now(),
      createdAt: new Date().toISOString(),
      url: window.location.pathname + window.location.search,
      activeView: document.body.getAttribute('data-active-view') || 'client',
      ...pendingTarget,
      note: txt
    });
    closePopover();
    saveNotesToServer();
    listPanel.classList.add('open');
  });

  popoverNote.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      shadow.getElementById('pop-save').click();
    } else if (e.key === 'Escape') {
      closePopover();
    }
  });

  btnToggle.addEventListener('click', () => {
    closePopover();
    setInspect(!inspectOn);
  });

  btnList.addEventListener('click', () => {
    listPanel.classList.toggle('open');
  });

  btnCopy.addEventListener('click', async () => {
    if (!notes.length) return;
    const summary = notes.map((n, i) =>
      `${i + 1}. [${n.activeView}] (${n.kind}) ${n.selector}\n   Texto: "${n.textSample || ''}"\n   Cambio pedido: ${n.note}`
    ).join('\n\n');
    try {
      await navigator.clipboard.writeText(summary);
      btnCopy.textContent = '✓ Copiado';
      setTimeout(() => { btnCopy.textContent = '📋 Copiar'; }, 1800);
    } catch (_) {}
  });

  btnClear.addEventListener('click', async () => {
    notes = [];
    closePopover();
    renderPinsAndList();
    try {
      await fetch('/__ui-notes', { method: 'DELETE' });
    } catch (_) {}
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (inspectOn) setInspect(false);
      closePopover();
    }
  });

  loadNotesFromServer();
}
