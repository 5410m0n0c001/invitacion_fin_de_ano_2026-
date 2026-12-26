// Cuando se confirme el lugar, basta llenar estos dos datos.
const LUGAR = '';
const DIRECCION = '';
const INICIO = new Date('2026-12-27T17:00:00-06:00');
const URL_INVITACION = 'https://5410m0n0c001.github.io/invitacion_fin_de_ano_2026-/';

const $ = s => document.querySelector(s), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Lugar, mapa y calendario
const sitio = [LUGAR, DIRECCION].filter(Boolean).join(', ');
$('#lugar').textContent = LUGAR || 'Por confirmar';
$('#direccion').textContent = LUGAR ? DIRECCION : 'Muy pronto aparecerá aquí, en este mismo enlace.';
if (LUGAR) { $('#mapa').hidden = false; $('#mapa').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(sitio); }
$('#agenda').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
  action: 'TEMPLATE', text: 'Fiesta de Fin de Año · Primavera Events Group',
  dates: '20261227T230000Z/20261227T230000Z', details: 'Invitación: ' + URL_INVITACION, location: sitio });

// Reloj
let m = '';
['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n, i) => {
  const a = i * Math.PI / 6; m += `<text x="${150 + 111 * Math.sin(a)}" y="${151 - 111 * Math.cos(a)}">${n}</text>`; });
$('#marcas').innerHTML = m;

// Cuenta regresiva
const celdas = document.querySelectorAll('#cuenta b');
(function cuenta() {
  const s = Math.floor((INICIO - Date.now()) / 1000);
  if (s <= 0) { $('#cuenta').innerHTML = '<p>¡La fiesta ya comenzó!</p>'; return; }
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].forEach((v, i) => celdas[i].textContent = String(v).padStart(2, '0'));
  setTimeout(cuenta, 1000);
})();

// Fuegos artificiales en vivo
const lienzo = $('#cielo'), c = lienzo.getContext('2d');
let W, H, cohetes = [], chispas = [], vivo = false, ultimo = 0, proximo = 0, zona = null;
const COLORES = ['255,214,140', '255,214,140', '232,98,126', '255,240,214', '240,176,92'];
function medir() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  if (lienzo.width === Math.round(W * d) && Math.abs(lienzo.height - H * d) < 160 * d) return; // la barra del celular no reinicia el cielo
  lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); c.lineCap = 'round';
}
medir(); addEventListener('resize', medir);
function lanzar(x = W * (.14 + Math.random() * .72), y = H * (.34 + Math.random() * .12)) {
  if (cohetes.length + chispas.length > 900) return;
  cohetes.push({ x, y: H + 8, meta: y, v: Math.sqrt(2 * 520 * (H + 8 - y)), col: COLORES[Math.random() * COLORES.length | 0] });
}
function estallar(x, y, col) {
  const n = W < 760 ? 95 : 140, f = Math.min(W, 900) * (.62 + Math.random() * .3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, z = Math.sqrt(1 - Math.pow(Math.random() * 2 - 1, 2)), v = f * (.35 + .65 * z) * (.9 + Math.random() * .2);
    chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, h: [], t: 0, vida: 1.5 + Math.random() * 1.2, col, g: .8 + Math.random() * 1.1 });
  }
}
function cuadro(ahora) {
  if (!vivo) return;
  const dt = Math.min((ahora - ultimo) / 1000, .034); ultimo = ahora;
  c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
  if (zona && ahora > proximo) { lanzar(); if (Math.random() < .4) lanzar(); proximo = ahora + 1100 + Math.random() * 1300; }
  cohetes = cohetes.filter(p => {
    p.v -= 520 * dt; p.y -= p.v * dt;
    const g = c.createLinearGradient(0, p.y, 0, p.y + 90); g.addColorStop(0, `rgba(${p.col},.95)`); g.addColorStop(1, `rgba(${p.col},0)`);
    c.strokeStyle = g; c.lineWidth = 2.2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y + 90); c.stroke();
    if (p.v > 40 && p.y > p.meta) return true; estallar(p.x, p.y, p.col); return false;
  });
  chispas = chispas.filter(p => {
    p.t += dt; if (p.t > p.vida) return false;
    const k = Math.pow(.13, dt), r = 1 - p.t / p.vida, h = p.h;
    h.push(p.x, p.y); if (h.length > 28) h.splice(0, 2);
    p.vx *= k; p.vy = p.vy * k + 62 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const a = r * (r < .4 ? .45 + Math.random() * .55 : 1), n = h.length / 2, col = p.t < .22 ? '255,250,235' : p.col;
    for (let s = 0; s < 3; s++) { // estela en tres tramos, cada vez mas viva
      const de = Math.floor(n * s / 3), hasta = Math.floor(n * (s + 1) / 3); if (hasta <= de) continue;
      c.strokeStyle = `rgba(${col},${a * [.16, .42, .95][s]})`; c.lineWidth = p.g * (.6 + r) * (.6 + s * .2);
      c.beginPath(); c.moveTo(h[de * 2], h[de * 2 + 1]);
      for (let q = de + 1; q <= hasta; q++) q < n ? c.lineTo(h[q * 2], h[q * 2 + 1]) : c.lineTo(p.x, p.y);
      c.stroke();
    }
    return true;
  });
  if (!zona && !cohetes.length && !chispas.length && ahora > proximo + 3000) { vivo = false; c.clearRect(0, 0, W, H); return; }
  requestAnimationFrame(cuadro);
}
function encender() { if (vivo || quieto) return; vivo = true; ultimo = performance.now(); requestAnimationFrame(cuadro); }

// Solo hay fuegos en la portada y en el cierre, para no estorbar la lectura
let abierta = false; const visibles = new Set();
const cielo = new IntersectionObserver(es => { es.forEach(e => visibles[e.isIntersecting ? 'add' : 'delete'](e.target));
  zona = abierta && visibles.size ? visibles : null; if (zona) encender(); }, { threshold: .35 });
[$('.portada'), $('#cierre')].forEach(e => cielo.observe(e));
$('#cierre').addEventListener('click', e => { if (e.target.closest('button') || quieto) return; encender(); estallar(e.clientX, e.clientY, COLORES[Math.random() * COLORES.length | 0]); });

// Aparición al desplazarse
const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ya'); ver.unobserve(e.target); } }), { threshold: .18 });
document.querySelectorAll('.v,.anio').forEach(e => ver.observe(e));

// Abrir el sobre
const cancion = $('#cancion'), sonido = $('#sonido'), estado = () => { const on = !cancion.paused; sonido.setAttribute('aria-pressed', on); sonido.setAttribute('aria-label', on ? 'Pausar la música' : 'Reproducir la música'); };
history.scrollRestoration = 'manual';
$('#sobre').addEventListener('click', () => {
  if (abierta) return; abierta = true; scrollTo(0, 0);
  $('#sobre').classList.add('abre'); document.body.classList.replace('cerrada', 'abierta');
  cancion.volume = .6; cancion.play().catch(() => {}).finally(estado);
  zona = visibles; proximo = performance.now() + 1500; encender();
  if (!quieto) [.5, .2, .8].forEach((x, i) => setTimeout(() => lanzar(W * x, H * (i ? .44 : .35)), 900 + i * 260));
  setTimeout(() => $('#sobre').remove(), 2500);
});
sonido.addEventListener('click', () => cancion.paused ? cancion.play().catch(() => {}) : cancion.pause());
cancion.addEventListener('play', estado); cancion.addEventListener('pause', estado);
document.addEventListener('visibilitychange', () => { if (document.hidden && !cancion.paused) { cancion.pause(); cancion.dataset.volver = 1; } else if (!document.hidden && cancion.dataset.volver) { delete cancion.dataset.volver; cancion.play().catch(() => {}); } });

// Compartir
$('#compartir').addEventListener('click', async e => {
  if (navigator.share) return navigator.share({ title: document.title, url: URL_INVITACION }).catch(() => {});
  try { await navigator.clipboard.writeText(URL_INVITACION); e.target.textContent = 'Enlace copiado'; } catch { location.href = 'https://wa.me/?text=' + encodeURIComponent(URL_INVITACION); }
});
