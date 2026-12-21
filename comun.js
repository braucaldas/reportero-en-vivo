// Funciones compartidas por todas las páginas
const CALIDADES = {
  '720': { w: 1280, h: 720, br: 2500000, txt: 'HD 720p (1280×720)' },
  '480': { w: 640, h: 480, br: 1200000, txt: 'SD 480p (640×480)' },
  '360': { w: 640, h: 360, br: 800000, txt: '360p (640×360)' },
  '240': { w: 320, h: 240, br: 350000, txt: '240p (320×240)' }
};

async function api(action, data) {
  if (!API_URL || API_URL.indexOf('script.google.com') < 0) throw new Error('Falta configurar API_URL en config.js');
  const r = await fetch(API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data || {})) });
  const t = await r.text();
  let j;
  try { j = JSON.parse(t); } catch (e) { throw new Error('El servidor no respondió bien. Revisa que la App Web esté implementada con acceso "Cualquier persona".'); }
  if (j.error) throw new Error(j.error);
  return j;
}

function uid(n) {
  const a = 'abcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (const x of crypto.getRandomValues(new Uint8Array(n || 12))) s += a[x % a.length];
  return s;
}

function esperarIce(pc, ms) {
  return new Promise(res => {
    if (pc.iceGatheringState === 'complete') return res();
    const t = setTimeout(res, ms || 2500);
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); }
    });
  });
}

function bucle(fn, msFn) {
  let activo = true;
  (async function run() {
    while (activo) {
      const t0 = Date.now();
      try { await fn(); } catch (e) { console.warn(e); if (e.message === 'SESION' && window.onSesionVencida) window.onSesionVencida(); }
      const ms = typeof msFn === 'function' ? msFn() : msFn;
      await new Promise(r => setTimeout(r, Math.max(300, ms - (Date.now() - t0))));
    }
  })();
  return () => { activo = false; };
}

function aviso(msg, ms) {
  let d = document.getElementById('aviso');
  if (!d) { d = document.createElement('div'); d.id = 'aviso'; document.body.appendChild(d); }
  d.textContent = msg; d.classList.add('ver');
  clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('ver'), ms || 2500);
}

async function copiar(txt) {
  try { await navigator.clipboard.writeText(txt); aviso('✔ Enlace copiado'); }
  catch (e) { window.prompt('Copia este enlace:', txt); }
}

function param(n) { return new URLSearchParams(location.search).get(n); }

function urlPagina(pagina, id) { return new URL(pagina + '?id=' + encodeURIComponent(id), location.href).href; }
