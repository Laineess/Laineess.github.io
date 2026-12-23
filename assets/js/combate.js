/* =====================================================================
   Portafolio de Carlos González Laines
   1. Utilidades          5. Efectos de ataque
   2. Menú y cielos       6. Dibujo del escenario
   3. Lectura de fichas   7. Marcadores y diálogo
   4. Guion del combate   8. Scroll, órdenes y botones
   Los proyectos NO viven aquí: se leen de los <li class="ficha"> del HTML.
   ===================================================================== */
(() => {
'use strict';

/* ---------- 1. Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement;
const topar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (v, a, b) => topar((v - a) / (b - a));
const suave = t => t * t * (3 - 2 * t);
const mezcla = (a, b, t) => a + (b - a) * t;
const mod = (n, m) => ((n % m) + m) % m;
const NOMBRE = $('#a-nombre').textContent;            // nombre de la mascota, viene del HTML
const azar = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- 2. Menú, contacto y cielos de las secciones ---------- */
const botonMenu = $('#boton-menu'), menu = $('#menu');
const abreMenu = si => { menu.classList.toggle('abierto', si); botonMenu.setAttribute('aria-expanded', si); botonMenu.textContent = si ? 'Cerrar' : 'Menú'; };
botonMenu.addEventListener('click', () => abreMenu(!menu.classList.contains('abierto')));
document.addEventListener('click', e => { if (!e.target.closest('.barra')) abreMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('abierto')) { abreMenu(false); botonMenu.focus(); }
  if (menu.contains(document.activeElement) && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    const l = $$('a', menu), i = l.indexOf(document.activeElement);
    l[mod(i + (e.key === 'ArrowDown' ? 1 : -1), l.length)].focus(); e.preventDefault();
  }
});

$('#b-copiar').addEventListener('click', async e => {
  const b = e.currentTarget, t = $('span', b);
  try { await navigator.clipboard.writeText(b.dataset.correo); t.textContent = 'Correo copiado'; }
  catch { t.textContent = b.dataset.correo; }
  setTimeout(() => { t.textContent = 'Copiar mi correo'; }, 2600);
});

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/* Degradado con tramado de 4x4, como en las consolas de 16 bits */
function tramado(colores, w, h, paradas) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), im = g.createImageData(w, h), cs = colores.map(rgb), n = cs.length;
  const ps = paradas || cs.map((_, i) => i / (n - 1));
  for (let y = 0; y < h; y++) {
    const t = y / (h - 1); let i = 0; while (i < n - 2 && t > ps[i + 1]) i++;
    const f = topar(((t - ps[i]) / (ps[i + 1] - ps[i]) - .18) / .64);
    for (let x = 0; x < w; x++) {
      const q = cs[i + (f > (BAYER[y & 3][x & 3] + .5) / 16 ? 1 : 0)], o = (y * w + x) * 4;
      im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0); return c;
}

/* La mañana va detrás de Sobre mí y Habilidades; la noche, detrás de Huella digital, y amanece en Contacto */
const atlas = new Image();
const FONDOS = [
  { el: $('#manana'), colores: ['#ffebbd', '#ffd2ab', '#f9b9c3', '#dcaede', '#b3b6ea', '#9cc9ef', '#aee0f3', '#d3f0f0'], paradas: [0, .05, .12, .21, .33, .5, .74, 1], nubes: true },
  { el: $('#madrugada'), colores: ['#0b1033', '#111842', '#1a2459', '#2b3a80', '#5a55ab', '#a59fe0', '#dcaede', '#f9b9c3', '#ffd2ab', '#ffebbd'], estrellas: .62,
    // es de noche en Huella digital y amanece justo antes del título de Contacto, haya los eventos que haya (r = dónde empieza Contacto)
    paradas: r => [0, .3, .6, .8, .9, .985].map(x => x * r).concat([.2, .37, .52, .67].map(x => mezcla(r, 1, x))) }
];
function pintaCielo(d, forzar) {
  const e = innerWidth > 760 ? 4 : 3, alto = Math.ceil(d.el.offsetHeight / e), ancho = Math.ceil(d.el.clientWidth / e);
  if (!alto || !forzar && Math.abs(alto - (d.alto || 0)) < 2 && ancho === d.ancho) return; d.alto = alto; d.ancho = ancho;
  const c = tramado(d.colores, ancho, alto, Array.isArray(d.paradas) ? d.paradas : d.paradas($('#contacto').offsetTop / d.el.offsetHeight)), g = c.getContext('2d');
  const cima = d.el.getBoundingClientRect(), t = d.estrellas && $('h2', d.el).getBoundingClientRect(), b0 = d.estrellas && $('.bajada', d.el).getBoundingClientRect();
  if (d.estrellas) for (let i = 0; i < alto * ancho * .00125; i++) {
    const y = Math.floor(azar(i + .3) ** 1.7 * alto * d.estrellas), x = Math.floor(azar(i + 9) * ancho), b = azar(i + 5);
    if (y * e > t.top - cima.top - 12 && y * e < b0.bottom - cima.top + 12 && x * e < Math.min(ancho * e, t.left + 760)) continue; // sin estrellas detrás del título
    g.fillStyle = b > .8 ? '#ffffff' : b > .4 ? '#8ea3dc' : '#4d60aa'; g.fillRect(x, y, 1, 1);
    if (b > .93) { g.fillStyle = '#8ea3dc'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = '#fff'; g.fillRect(x, y, 1, 1); }
  }
  if (d.nubes && atlas.naturalWidth) for (let i = 0, y = 14; y < alto - 40; i++, y += 34 + azar(i + 2) * 30) { // nubes: de amanecer arriba, de día abajo
    const x = Math.round(azar(i + 21) * (ancho + 60) - 80), dia = tramo(y / alto, .1, .4);
    for (const [q, v] of [[0, 1], [1, dia]]) { g.globalAlpha = v; g.drawImage(atlas, (i % 4) * 120, 2600 + q * 34, 120, 34, x, Math.round(y), 120, 34); } g.globalAlpha = 1;
  }
  c.toBlob(b => {
    if (!b) return; const u = URL.createObjectURL(b);
    d.el.style.backgroundImage = `url(${u})`; d.el.style.backgroundSize = `${ancho * e}px ${alto * e}px`;
    if (d.url) URL.revokeObjectURL(d.url); d.url = u;
  });
}
for (const d of FONDOS) new ResizeObserver(() => pintaCielo(d)).observe(d.el);

/* ---------- 3. Lectura de fichas ---------- */
const fichas = $$('.ficha');
const combates = fichas.map((el, i) => {
  const d = el.dataset, corta = s => s ? s.split('|') : null;
  const ataque = a => a && { quien: 'propio', nombre: a[0], efecto: a[1], remate: a[2] };
  const contra = corta(d.contra);
  const turnos = [ataque(corta(d.ataque1)), contra && { quien: 'rival', nombre: contra[0], remate: contra[1] }, ataque(corta(d.ataque2))].filter(Boolean);
  // resumen legible (versión lista y lectores de pantalla)
  const p = document.createElement('p'); p.className = 'resumen';
  p.textContent = `Rival: ${d.enemigo}. Ataques usados: ${turnos.filter(t => t.quien === 'propio').map(t => t.nombre).join(' y ')}.`;
  $('.texto', el).after(p);
  const ruta = `assets/img/criaturas/${d.sprite}.png`;
  const im = new Image(); im.className = 'bicho'; im.alt = `${d.enemigo}, criatura del combate`; im.src = ruta;
  $('article', el).prepend(im);
  return { i, el, ...d, turnos, ruta, img: im, titulo: $('h3', el).textContent, estado: $('.estado', el).textContent };
});

/* Lista completa (botón «Ver lista») */
const lista = $('#lista');
$('#lista-items').append(...combates.map(c => {
  const li = document.createElement('li'), b = document.createElement('button'), im = new Image(), t = document.createElement('b'), s = document.createElement('span'), e = document.createElement('em');
  b.type = 'button'; im.src = c.ruta; im.alt = ''; t.textContent = c.titulo; s.textContent = `${c.estado}. Rival: ${c.enemigo}`; e.textContent = 'Ir';
  b.append(im, t, s, e); b.addEventListener('click', () => { lista.close(); irAlCombate(c.i); }); li.append(b); return li;
}));
$('#b-cerrar').addEventListener('click', () => lista.close());
lista.addEventListener('click', e => { if (e.target === lista) lista.close(); });

/* Marca la sección visible en el menú */
const enlaces = $$('.menu a');
const marcaMenu = id => enlaces.forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
const vistas = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) marcaMenu(e.target.id === 'mundo' ? 'proyectos' : e.target.id); }), { rootMargin: '-45% 0px -45% 0px' });
$$('#inicio,#sobre-mi,#habilidades,#mundo,#huella-digital,#contacto').forEach(s => vistas.observe(s));

if (!raiz.classList.contains('juego')) return;       // versión sin movimiento: aquí termina

/* ---------- 4. Guion ----------
   El scroll elige el proyecto (un gesto por proyecto) y la pelea se juega sola al llegar.
   El guion se mide en p; cada valor de p es un instante del combate. */
const mundo = $('#mundo'), escena = $('#escena'), lienzo = $('#lienzo'), g = lienzo.getContext('2d', { alpha: false });
// largo de cada momento dentro del guion
const T = { entra: .24, turno: .27, cae: .12, ficha: .5, sale: .1 };
const INICIO = .74;                               // antes del primer rival, la mascota llega y da media vuelta
const LLEGADA = .54;                              // parte de esa llegada que ocurre mientras el valle se va descubriendo
const GESTO = { escritorio: .7, movil: .85 };     // pantallas de scroll que ocupa cada proyecto: menos es más corto
const FICHA_EN = .36;                             // parte de ese tramo en la que la ficha ya está a la vista, aunque la persona baje sin detenerse
let S = 1, total = 1;                             // alto de pantalla y largo del recorrido
let cursor = INICIO;
for (const c of combates) {
  c.t0 = cursor; c.tTurnos = c.t0 + T.entra; c.tCae = c.tTurnos + c.turnos.length * T.turno;
  c.tFicha = c.tCae + T.cae; c.t1 = c.tFicha + T.ficha; cursor = c.t1;
}
total = cursor + .28;
// paradas del botón, como en un juego de turnos: aparece el rival, termina la ronda (tu ataque y su respuesta) y la ficha
const paradas = combates.flatMap(c => [c.tTurnos - .008, ...c.turnos.map((_, j) => j).filter(j => j < c.turnos.length - 1 && c.turnos[j + 1].quien === 'propio').map(j => c.tTurnos + (j + .98) * T.turno), c.tFicha + T.ficha * .42]);
// cuánto dura cada momento, en milisegundos: RITMO al jugar con el botón, RAPIDO cuando la pelea se juega sola con el scroll
const RITMO = { llegada: 3200, entra: 2300, turno: 2700, respiro: 450, cae: 1100, ficha: 700, seVa: 600 };
const RAPIDO = { llegada: 1400, entra: 900, turno: 1500, respiro: 0, cae: 450, ficha: 300, seVa: 250 };
const tramos = [{ a: LLEGADA - 1, b: INICIO, tipo: 'llegada' }, ...combates.flatMap(c => [
  { a: c.t0, b: c.tTurnos, tipo: 'entra' },
  ...c.turnos.map((_, j) => ({ a: c.tTurnos + j * T.turno, b: c.tTurnos + (j + 1) * T.turno, tipo: 'turno', pausa: true, previo: j < c.turnos.length - 1 && c })),
  { a: c.tCae, b: c.tFicha, tipo: 'cae', pausa: true },
  { a: c.tFicha, b: c.tFicha + T.ficha * .42, tipo: 'ficha' }, { a: c.tFicha + T.ficha * .42, b: c.t1, tipo: 'seVa' }
])];
// cámara, en anchos de pantalla: distancia entre rivales, deriva durante el combate y paseo de la llegada
const PASO = 1.28, DERIVA = .05, PASEO = .22;
// hora del día por combate: 0 amanecer, 1 día, 2 tarde, 3 ocaso, 4 noche
const HORAS = [1, 1.2, 1.6, 2.05, 2.6, 3.3, 4], HORA_LLEGADA = .75;

function estado(p, resumido = false) {            // resumido: la pelea automática solo muestra el ataque final
  const e = { p, c: null, fase: 'llegada', f: 0, turno: null, j: 0 };
  let c = null; for (const x of combates) if (p >= x.t0) c = x;
  if (c) {
    e.c = c;
    if (p < c.tTurnos) { e.fase = 'entra'; e.f = (p - c.t0) / T.entra; }
    else if (p < c.tCae) { const q = (p - c.tTurnos) / T.turno; e.fase = 'turno'; e.j = Math.floor(q); e.f = q - e.j; e.turno = c.turnos[e.j]; }
    else if (p < c.tFicha) { e.fase = 'cae'; e.f = (p - c.tCae) / T.cae; }
    else if (p < c.t1) { e.fase = 'ficha'; e.f = (p - c.tFicha) / T.ficha; }
    else e.fase = 'fin';
  }
  // cámara: camina entre combates y casi se detiene durante cada uno
  e.cam = 0;
  if (c) e.cam = (c.i + suave(topar((p - c.t0) / T.entra))) * PASO + DERIVA * (c.i + topar((p - c.tCae) / (c.t1 - c.tCae)));
  e.cam += PASEO * topar(p / INICIO);
  // hora del día
  const x = c ? c.i + topar((p - c.t0) / (c.t1 - c.t0)) : p / INICIO - 1;
  const h = i => i < 0 ? HORA_LLEGADA : HORAS[Math.min(HORAS.length - 1, i)];
  e.hora = mezcla(h(Math.floor(x - .5)), h(Math.floor(x - .5) + 1), topar(mod(x - .5, 1)));
  // vidas
  e.vidaR = 1; e.vidaA = 1;
  if (c && e.fase !== 'entra') {
    const n = c.turnos.filter(t => t.quien === 'propio').length; let golpe = 0;
    c.turnos.forEach((t, j) => {
      const q = e.fase === 'turno' ? (j < e.j ? 1 : j === e.j ? tramo(e.f, .56, .84) : 0) : 1;
      if (t.quien === 'propio') { golpe++; e.vidaR -= q * (golpe === n ? 1 : .46 + azar(c.i) * .16) * (golpe === n ? 1 - (.46 + azar(c.i) * .16) : 1); }
      else e.vidaA -= q * (.24 + azar(c.i + 3) * .16);
    });
    e.vidaR = Math.max(0, e.vidaR); if (e.fase === 'ficha') e.vidaA = mezcla(e.vidaA, 1, tramo(e.f, .1, .4)); if (e.fase === 'fin') e.vidaA = 1;
  }
  if (resumido && e.fase === 'turno') { e.vidaR = 1 - tramo(e.f, .56, .84); e.vidaA = 1; }
  e.vencidos = c ? c.i + (p >= c.tFicha ? 1 : 0) : 0;
  return e;
}

/* ---------- 5. Efectos de ataque: funciones puras del avance f (0 a 1) ---------- */
let k = 4, W = 360, H = 225;                      // escala y medidas en «pixeles de arte»
const cuadro = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.round(h * k)); };
function mini(filas, pal) {                       // dibujo pequeño a partir de texto
  const c = document.createElement('canvas'); c.width = Math.max(...filas.map(f => f.length)); c.height = filas.length; const q = c.getContext('2d');
  filas.forEach((f, y) => [...f].forEach((ch, x) => { if (pal[ch]) { q.fillStyle = pal[ch]; q.fillRect(x, y, 1, 1); } })); return c;
}
const N = '#1b1636', B = '#ffffff';
const M = {
  casilla: mini(['.nnnnnnnnn.', 'nrrrrrrrrrn', 'nrrrrrrrrrn', 'nwwwwwwwwwn', 'nwwwwwwwgwn', 'nwwwwwwggwn', 'nwgwwwggwwn', 'nwggwggwwwn', 'nwwgggwwwwn', 'nwwwgwwwwwn', '.nnnnnnnnn.'], { n: N, r: '#e5405e', w: B, g: '#2faa62' }),
  hoja: mini(['nnnnnnnnnn', 'nwwwwwwwwn', 'nwaaaawwwn', 'nwwwwwwwwn', 'nwaaawaawn', 'nwwwwwwwwn', 'nwaaaawawn', 'nwwwwwwwwn', 'nwyyyyyywn', 'nwwwwwwwwn', 'nwnwwnwwnn', '.n.nn.nn..'], { n: N, w: B, a: '#a39cc8', y: '#ffd34d' }),
  moneda: mini(['..nnnnn..', '.nyyyyyn.', 'nyyyoyyyn', 'nyyoooyyn', 'nyyoyyyyn', 'nyyoooyyn', 'nyyyyoyyn', 'nyyoooyyn', 'nyyyoyyyn', '.nyyyyyn.', '..nnnnn..'], { n: N, y: '#ffd34d', o: '#a8661a' }),
  menor: mini(['....nnn', '...noon', '..noon.', '.noon..', 'noon...', '.noon..', '..noon.', '...noon', '....nnn'], { n: N, o: '#ff8a3c' }),
  barra: mini(['....nnn', '....nwn', '...nwwn', '...nwn.', '..nwwn.', '..nwn..', '.nwwn..', '.nwn...', '.nnn...'], { n: N, w: B }),
  mayor: mini(['nnn....', 'noon...', '.noon..', '..noon.', '...noon', '..noon.', '.noon..', 'noon...', 'nnn....'], { n: N, o: '#ff8a3c' }),
  ventana: mini(['.' + 'n'.repeat(54) + '.', 'n' + 't'.repeat(54) + 'n', 'nttrrttyyttggtt' + 't'.repeat(40) + 'n', 'nttrrttyyttggtt' + 't'.repeat(40) + 'n', 'n' + 't'.repeat(54) + 'n', 'n' + 'n'.repeat(54) + 'n',
    ...Array.from({ length: 28 }, (_, y) => 'n' + Array.from({ length: 54 }, (_, x) => {
      if (x > 2 && x < 14) return y % 5 === 2 || y % 5 === 3 ? (y < 5 ? 'p' : 's') : 'w';
      if (x === 16) return 's';
      if (x > 19 && x < 51) { if (y < 6 && y > 1) return (x - 20) % 11 < 9 ? 's' : 'w'; const b = [9, 14, 11, 18, 15][Math.floor((x - 20) / 6.4)]; if (y > 27 - b && y < 26 && (x - 20) % 6 < 4) return x > 38 && x < 45 ? 'p' : 'b'; }
      return 'w'; }).join('') + 'n'), '.' + 'n'.repeat(54) + '.'], { n: N, t: '#4b4672', r: '#ff6f83', y: '#ffd34d', g: '#5fd08a', w: '#f8f9fe', s: '#c5cae4', p: '#e5467f', b: '#3f7fe0' }),
  // letras de «CONSTANCIA LISTA», para el ataque de procesamiento de texto
  letras: Object.fromEntries(Object.entries({
    A: ['.www.', 'w...w', 'w...w', 'wwwww', 'w...w', 'w...w', 'w...w'], C: ['.www.', 'w...w', 'w....', 'w....', 'w....', 'w...w', '.www.'], I: ['www', '.w.', '.w.', '.w.', '.w.', '.w.', 'www'], L: ['w....', 'w....', 'w....', 'w....', 'w....', 'w....', 'wwwww'],
    N: ['w...w', 'ww..w', 'ww..w', 'w.w.w', 'w..ww', 'w..ww', 'w...w'], O: ['.www.', 'w...w', 'w...w', 'w...w', 'w...w', 'w...w', '.www.'], S: ['.wwww', 'w....', 'w....', '.www.', '....w', '....w', 'wwww.'], T: ['wwwww', '..w..', '..w..', '..w..', '..w..', '..w..', '..w..']
  }).map(([l, f]) => [l, mini(f, { w: B })]))
};
const pon = (im, x, y, e = 1, giro = 0) => {      // centrado, en pixeles de arte
  const w = im.width * e * k, h = im.height * e * k; if (!giro) { g.drawImage(im, Math.round(x * k - w / 2), Math.round(y * k - h / 2), w, h); return; }
  g.save(); g.translate(x * k, y * k); g.rotate(giro); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
};
const campana = (f, a, b, c) => f < b ? suave(tramo(f, a, b)) : 1 - suave(tramo(f, b, c));

/* a = mano de la mascota, r = centro del rival */
const EFECTOS = {
  casillas(f, a, r) {
    for (let n = 0; n < 12; n++) {
      const t = suave(tramo(f, .12 + n * .014, .4 + n * .014)); if (t <= 0 || f > .9 + n * .006) continue;
      const x = r.x - 21 + (n % 4) * 14, y = r.y - 14 + Math.floor(n / 4) * 14;
      pon(M.casilla, mezcla(a.x, x, t), mezcla(a.y, y, t) - Math.sin(t * Math.PI) * 34);
    }
  },
  ventana(f, a, r) {
    const cae = tramo(f, .16, .5), y = f < .5 ? mezcla(-30, r.y, cae * cae) : r.y + Math.abs(Math.sin(tramo(f, .5, .72) * Math.PI * 2)) * -5 * (1 - tramo(f, .5, .72));
    if (f < .92) pon(M.ventana, r.x, y + (f > .82 ? tramo(f, .82, .92) * 14 : 0));
    const o = tramo(f, .5, .72); if (o > 0 && o < 1) for (let n = 0; n < 14; n++) { const s = n % 2 ? 1 : -1, d = 30 + o * 34 + azar(n) * 10; cuadro(r.x + s * d, r.y + 18 - azar(n + 4) * 34 * (1 - o), 3 * (1 - o) + 1, 3 * (1 - o) + 1, n % 3 ? B : '#ffd34d'); }
  },
  papeles(f, a, r) {
    for (let n = 0; n < 9; n++) { const t = tramo(f, .1 + n * .035, .5 + n * .035); if (t <= 0 || t >= 1) continue; pon(M.hoja, mezcla(a.x, r.x + 90, t), mezcla(a.y, r.y - 34 + n * 9, t) - Math.sin(t * Math.PI) * 14, 1, t * 9 + n); }
    for (let n = 0; n < 3; n++) { const t = tramo(f, .46 + n * .08, .6 + n * .08); if (t > 0 && t < 1) for (let q = 0; q < 26; q++) { const u = q / 25; if (u < t && u > t - .7) cuadro(r.x - 40 + u * 80, r.y + 22 - n * 16 - u * 26 + n * 8, 4, 2, B); } }
  },
  monedas(f, a, r) {
    for (let n = 0; n < 13; n++) { const t = tramo(f, .08 + azar(n) * .3, .5 + azar(n) * .3); if (t <= 0 || t >= 1) continue; const x = r.x - 36 + azar(n + 20) * 72, s = r.y + 26; pon(M.moneda, x, t < .72 ? mezcla(-12, s, (t / .72) ** 2) : s - Math.sin(tramo(t, .72, 1) * Math.PI) * 13); }
  },
  flash(f, a, r) {
    const c = suave(tramo(f, .1, .42)), l = mezcla(76, 42, c), z = f < .8 ? 1 : 0;
    if (z && f > .08) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = r.x + sx * l, y = r.y + sy * l * .72; cuadro(sx < 0 ? x : x - 12, y - (sy > 0 ? 3 : 0), 12, 3, B); cuadro(sx < 0 ? x : x - 3, sy < 0 ? y : y - 12, 3, 12, B); }
    const d = campana(f, .44, .54, .86); if (d > 0) { g.globalAlpha = d * .82; g.fillStyle = B; g.fillRect(0, 0, lienzo.width, lienzo.height); g.globalAlpha = 1; }
  },
  etiquetas(f, a, r) {
    [M.menor, M.barra, M.mayor].forEach((m, n) => { const t = tramo(f, .12 + n * .12, .46 + n * .12); if (t > 0 && t < 1) pon(m, mezcla(a.x, r.x, t), mezcla(a.y, r.y, t) - Math.sin(t * Math.PI) * 22, 2);
      const o = tramo(f, .46 + n * .12, .6 + n * .12); if (o > 0 && o < 1) for (let q = 0; q < 8; q++) { const an = q * Math.PI / 4; cuadro(r.x + Math.cos(an) * o * 30, r.y + Math.sin(an) * o * 24, 3, 3, n === 1 ? B : '#ff8a3c'); } });
  },
  pintura(f, a, r) {
    ['#3f7fe0', '#5bb9d3', '#5fd08a', '#ffd34d', '#ff6f83'].forEach((c, n) => { const t = suave(tramo(f, .1 + n * .06, .42 + n * .06)), s = suave(tramo(f, .7 + n * .03, .88 + n * .03)), y = r.y - 40 + n * 16, x0 = r.x - 56 + 112 * s, x1 = r.x - 56 + 112 * t; if (x1 > x0) { cuadro(x0, y, x1 - x0, 15, c); cuadro(x0, y, x1 - x0, 3, 'rgba(255,255,255,.45)'); for (let q = 0; q < 4; q++) if (x0 + 12 + q * 26 < x1) cuadro(x0 + 12 + q * 26, y + 15, 4, 3 + azar(n * 7 + q) * 9 * t, c); if (t < 1) cuadro(x1 - 2, y - 2, 6, 19, N); } });
  },
  haz(f, a, r) {
    const t = tramo(f, .16, .42), s = tramo(f, .74, .9), l = Math.hypot(r.x - a.x, r.y - a.y), n = Math.ceil(l / 3); if (t <= 0) return;
    for (const [w, c] of [[17, '#0f5a3c'], [12, '#2faa62'], [6, '#a8f0c0'], [2.5, B]]) for (let q = 0; q <= n; q++) { const u = q / n; if (u > t || u < s) continue; const v = w * (.8 + .2 * Math.sin(q * .7 + f * 46)); cuadro(mezcla(a.x, r.x, u) - v / 2, mezcla(a.y, r.y, u) - v / 2, v, v, c); }
    if (t >= 1 && s < 1) for (let q = 0; q < 12; q++) { const an = q * .524 + f * 6, d = 16 + (f * 90 + q * 9) % 26; cuadro(r.x + Math.cos(an) * d, r.y + Math.sin(an) * d * .8, 3, 3, q % 2 ? '#a8f0c0' : B); }
  },
  ola(f, a, r) {
    const c = mezcla(a.x - 20, r.x + 96, tramo(f, .06, .92)), base = r.y + 44;
    for (let x = -70; x < 50; x += 2) { const X = c + x, u = x / 50, h = x < 0 ? 66 * Math.exp(-((x / 34) ** 2)) : 66 * Math.exp(-((x / 13) ** 2)); if (h < 3) continue; const an = 1 - .5 * tramo(f, .72, .92), al = h * an; cuadro(X, base - al, 2, al, '#1f6fc4'); cuadro(X, base - al, 2, al * .55, '#3f9be0'); cuadro(X, base - al, 2, Math.max(3, al * .14), '#d7f1ff'); if (u > .02 && (x & 6) === 2) cuadro(X + 5, base - al - 5 - azar(x + 90) * 8, 2, 2, B); }
  },
  orbita(f, a, r) {
    const ap = tramo(f, .06, .22), z = mezcla(1.6, .86, suave(tramo(f, .06, .56))), s = tramo(f, .8, .92); if (ap <= 0 || s >= 1) return;
    for (let o = 0; o < 3; o++) { const an = o * Math.PI / 3 + f * 1.6; for (let q = 0; q < 84; q++) { if (q / 84 > ap || q / 84 < s) continue; const t = q / 84 * Math.PI * 2, x = Math.cos(t) * 46 * z, y = Math.sin(t) * 17 * z, X = r.x + x * Math.cos(an) - y * Math.sin(an), Y = r.y + x * Math.sin(an) + y * Math.cos(an); cuadro(X - 2, Y - 2, 5, 5, '#0f5e78'); cuadro(X - 1, Y - 1, 3, 3, '#7fe6ff'); }
      const t = f * 26 + o * 2, x = Math.cos(t) * 46 * z, y = Math.sin(t) * 17 * z, X = r.x + x * Math.cos(an) - y * Math.sin(an), Y = r.y + x * Math.sin(an) + y * Math.cos(an); cuadro(X - 3, Y - 3, 7, 7, N); cuadro(X - 2, Y - 2, 5, 5, B); }
  },
  rayo(f, a, r) {
    const v = campana(f, .22, .32, .44) + campana(f, .5, .56, .8); if (v <= .05) { if (f > .06 && f < .24) for (let q = 0; q < 10; q++) cuadro(r.x - 30 + azar(q) * 60, r.y - 60 + azar(q + 5) * 20, 3, 3, '#9ff5e4'); return; }
    const s = f < .47 ? 1 : 2, pts = []; for (let q = 0; q <= 9; q++) pts.push([r.x + (q === 9 ? 0 : (azar(q * 3 + s) - .5) * 40 * (1 - q / 11)), mezcla(-6, r.y, q / 9)]);
    g.globalAlpha = topar(v);
    for (const [w, c] of [[9, '#0f7f72'], [6, '#2fd3b8'], [2.4, B]]) for (let q = 0; q < 9; q++) { const [x0, y0] = pts[q], [x1, y1] = pts[q + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.6); for (let u = 0; u <= n; u++) cuadro(mezcla(x0, x1, u / n) - w / 2, mezcla(y0, y1, u / n) - w / 2, w, w, c); }
    for (let q = 0; q < 12; q++) { const an = q * .52, d = 18 + azar(q + s) * 26; cuadro(r.x + Math.cos(an) * d, r.y + Math.sin(an) * d * .7, 3, 3, q % 2 ? '#2fd3b8' : B); }
    g.globalAlpha = 1;
  },
  espiral(f, a, r) {
    const ap = tramo(f, .08, .5), s = tramo(f, .78, .94); for (let q = 0; q < 56; q++) { const u = q / 56; if (u > ap || u < s) continue; const an = u * 13 + f * 5, d = mezcla(58, 7, u); for (const [o, c, cl] of [[0, '#3776ab', '#7fb4e0'], [Math.PI, '#ffd343', '#fff0a8']]) { const x = r.x + Math.cos(an + o) * d, y = r.y + Math.sin(an + o) * d * .78; cuadro(x - 3, y - 3, 7, 7, N); cuadro(x - 2, y - 2, 5, 5, c); cuadro(x - 2, y - 2, 3, 2, cl); } }
  },
  letras(f, a, r) {
    if (f > .94) return; const j = suave(tramo(f, .34, .56)), filas = ['CONSTANCIA', 'LISTA'];
    if (j > .82) { const u = tramo(j, .82, 1), w = 72 * u; cuadro(r.x - w / 2 - 1, r.y - 14, w + 2, 28, B); cuadro(r.x - w / 2, r.y - 13, w, 26, '#2a2450'); }
    let q = 0; filas.forEach((s, fila) => [...s].forEach((l, i) => {
      const n = q++, ap = tramo(f, .04 + n * .011, .2 + n * .011); if (ap <= 0) return; const an = n * 1.3 + f * 7;
      const x0 = r.x + Math.cos(an) * (34 + azar(n) * 26), y0 = r.y + Math.sin(an) * (26 + azar(n + 3) * 16), x1 = r.x - (s.length - 1) * 3.25 + i * 6.5, y1 = r.y - 6 + fila * 11;
      const x = mezcla(a.x, mezcla(x0, x1, j), ap), y = mezcla(a.y, mezcla(y0, y1, j), ap); if (j < .82) cuadro(x - 4, y - 5, 8, 10, '#2a2450'); pon(M.letras[l], x, y);
    }));
  },
  iman(f, a, r) {
    const t = tramo(f, .06, .52); if (t < 1) for (let q = 0; q < 46; q++) { const u = topar((t * 1.5 - azar(q) * .5)); if (u <= 0 || u >= 1) continue; const an = azar(q + 7) * 6.283 + u * 2.2, d = 96 * (1 - u * u); pon(q % 3 ? M.hoja : M.casilla, r.x + Math.cos(an) * d, r.y + Math.sin(an) * d * .72); }
    const o = tramo(f, .52, .86); if (o > 0 && o < 1) for (let c = 0; c < 2; c++) for (let q = 0; q < 40; q++) { const an = q * Math.PI / 20, d = (o - c * .18) * 86; if (d > 0) cuadro(r.x + Math.cos(an) * d, r.y + Math.sin(an) * d * .72, 5 * (1 - o) + 1, 5 * (1 - o) + 1, c ? '#ffd34d' : B); }
  },
  contra(f, r, a) {                               // del rival hacia la mascota
    for (let n = 0; n < 8; n++) { const t = tramo(f, .12 + n * .03, .5 + n * .03); if (t <= 0 || t >= 1) continue; const x = mezcla(r.x, a.x + (azar(n) - .5) * 24, t), y = mezcla(r.y, a.y + (azar(n + 2) - .5) * 24, t) - Math.sin(t * Math.PI) * (20 + n * 3); cuadro(x - 4, y - 4, 9, 9, N); cuadro(x - 3, y - 3, 7, 7, n % 2 ? '#8a5cc4' : '#d9363e'); cuadro(x - 3, y - 3, 3, 3, B); }
  }
};

/* ---------- 6. Dibujo del escenario ---------- */
// atlas: nombre → [y inicial, ancho, alto]; cada capa trae 5 filas, una por hora
const ATLAS = { volcan: [0, 460, 116], bosque: [580, 512, 46], pueblo: [810, 640, 64], maguey: [1130, 640, 44], suelo: [1350, 640, 130], tule: [2000, 720, 120], nube: [2600, 480, 34], platE: [2770, 142, 38], platA: [2960, 164, 42] };
const CIELOS = ['#7c8fd9 #a59fe0 #dcaede #f9b9c3 #ffd2ab #ffebbd', '#3f9be0 #5fb2e8 #86caef #aee0f3 #d3f0f0 #f2fae4', '#4e9bcb #7fb9cc #bfd3b8 #f0dba0 #ffc877 #ffae5c', '#3b2f7a #6a3b8e #a84690 #e25c78 #ff8a62 #ffc069', '#0b1033 #111842 #1a2459 #263478 #364792 #4d60aa'].map(s => s.split(' '));
const SUELOS = ['#6fb585 #86c78e #9ad697 #7cc08a #62a97f #4b9275', '#73be6f #8fd078 #abdf85 #88cd76 #67b56c #4b9c62', '#aeb858 #c6c464 #dbcf6e #bcbe60 #98ad58 #768f4e', '#75597f #8a6383 #9f6e87 #83607f #665078 #4b426f', '#1b3060 #213a68 #294472 #20386a #182c57 #112145'].map(s => s.split(' '));
const deEspaldas = new Image(), deFrente = new Image();
let cielos = [], suelos = [], horA = 0, horB = 0, posa = 0, posaX = 0, pies = 0, piesBajo = 0, movil = false, estrellas = [];
const blancos = new Map();
const silueta = im => { if (!blancos.has(im)) { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); blancos.set(im, c); } return blancos.get(im); };

function disco(r, col, halo) {                    // sol y luna
  const R = Math.ceil(r * 2.1), c = document.createElement('canvas'); c.width = c.height = R * 2; const q = c.getContext('2d');
  for (let y = 0; y < R * 2; y++) for (let x = 0; x < R * 2; x++) { const d = Math.hypot(x - R + .5, y - R + .5), b = (BAYER[y & 3][x & 3] + .5) / 16; let f = null; if (d < r) f = d < r * .72 ? col[2] : col[1]; else if (halo && d < r * 2) { if (1 - (d - r) / r > b + .25) f = col[0]; } if (f) { q.fillStyle = f; q.fillRect(x, y, 1, 1); } }
  return c;
}
const SOLES = [['#ffd9a0', '#fff0c4', '#fffbe8'], ['#fff2a8', '#fffbe0', '#ffffff'], ['#ffd277', '#ffeeb0', '#fffbe4'], ['#ff9a5c', '#ffc66f', '#fff0b8']].map(c => disco(13, c, true));
const LUNA = disco(11, ['#8fa2dc', '#c4d4f7', '#f4f7ff'], false);
{ const q = LUNA.getContext('2d'), R = LUNA.width / 2; q.fillStyle = '#c4d4f7'; for (const [x, y, w, h] of [[-5, -4, 4, 3], [2, 1, 5, 4], [-3, 5, 3, 2], [4, -6, 2, 2]]) q.fillRect(R + x, R + y, w, h); }

function mideMarcadores() {                       // se repite cuando el navegador móvil muestra u oculta su barra
  const conFicha = ui.hud.classList.contains('con-ficha'); ui.hud.classList.remove('con-ficha');
  const vis = Math.min(S, innerHeight), consola = $('#consola').offsetHeight, propio = $('#m-propio'), margen = movil ? 14 : 24, techo = vis - margen - consola;
  pies = Math.round(techo / k) + 6; piesBajo = Math.round((vis - margen - $('.ordenes').offsetHeight) / k) + 6;
  const techoPropio = vis - parseFloat(getComputedStyle(propio).bottom) - propio.offsetHeight;
  const alto = deEspaldas.naturalHeight, derecha = (W * (movil ? .25 : .245) + 40) * k;
  for (const c of combates) {
    const fondo = c.el.offsetTop + c.el.offsetHeight; c.tapa = fondo > techo - 10; c.tapaPropio = fondo > techoPropio - 10;
    // si la ficha le taparía la cabeza, la mascota se agacha y se asoma sobre el diálogo; si no cabe ni la cabeza, se esconde
    const libre = ((c.tapa ? vis - margen - $('.ordenes').offsetHeight : techo) - fondo) / k - 5;
    c.agacha = c.el.offsetLeft > derecha || libre > alto - 10 ? 0 : libre < 28 ? alto + 8 : Math.round(alto - 10 - libre);
  }
  ui.hud.classList.toggle('con-ficha', conFicha);
}
function mide() {
  const w = escena.clientWidth, h = escena.clientHeight; S = h; movil = w <= 760;
  gesto = movil ? GESTO.movil : GESTO.escritorio;
  mundo.style.height = Math.round((uFin() + .28 - LLEGADA + 1) * S) + 'px';
  k = Math.max(2, Math.min(Math.round(h / 215), Math.floor(w / 185))); if (movil && h < 480) k = 2;
  W = w / k; H = h / k; lienzo.width = w; lienzo.height = h; g.imageSmoothingEnabled = false;
  horA = Math.round(H * (movil ? .72 : .7)); horB = Math.round(H * (movil ? .4 : .51));
  mideMarcadores();
  // en la portada posa parado y se acomoda para que ni el texto ni los botones lo tapen
  const fin = ($('.acciones').getBoundingClientRect().bottom - $('#inicio').getBoundingClientRect().top) / k, lado = $('.saludo-inicial').getBoundingClientRect().right / k;
  const Hv = Math.min(S, innerHeight) / k;          // alto que de verdad se ve en celular con la barra del navegador
  posa = movil ? topar(Math.ceil(fin) + 104, Hv - 24, Hv + 64) : Hv - 12;
  posaX = movil ? W * .73 : posa - 99 > fin ? W * .66 : Math.min(W - 50, Math.max(W * .66, lado + 54));
  cielos = CIELOS.map(c => tramado(c, 4, horA)); suelos = SUELOS.map(c => tramado(c, 4, Math.ceil(H - horB)));
  cielos = cielos.map(c => { const o = document.createElement('canvas'); o.width = Math.ceil(W); o.height = c.height; const q = o.getContext('2d'); q.fillStyle = q.createPattern(c, 'repeat-x'); q.fillRect(0, 0, o.width, o.height); return o; });
  suelos = suelos.map(c => { const o = document.createElement('canvas'); o.width = Math.ceil(W); o.height = c.height; const q = o.getContext('2d'); q.fillStyle = q.createPattern(c, 'repeat-x'); q.fillRect(0, 0, o.width, o.height); return o; });
  estrellas = Array.from({ length: Math.round(W * horB / 520) }, (_, i) => [Math.floor(azar(i + .5) * W), Math.floor(azar(i + 40) ** 1.4 * horB * .8), azar(i + 80)]);
  $('#proyectos').style.top = Math.round(yZona(0) - mundo.offsetTop) + 'px';
  mundo.append($('#proyectos')); // el ancla vive en el recorrido, no en la escena fija
}

/* pinta algo en dos horas y las funde */
function porHora(hora, fn) { const a = Math.min(4, Math.floor(hora)), f = hora - a; g.globalAlpha = 1; fn(a); if (f > .01 && a < 4) { g.globalAlpha = f; fn(a + 1); g.globalAlpha = 1; } }
function capa(n, x, y, hora) {                    // capa que se repite en horizontal
  const [sy, w, h] = ATLAS[n]; porHora(hora, q => { for (let X = -mod(x, w); X < W; X += w) g.drawImage(atlas, 0, sy + q * h, w, h, Math.round(X * k), Math.round(y * k), w * k, h * k); });
}
function pieza(n, x, y, hora, sx = 0, sw = 0) {   // pieza suelta
  const [sy, w0, h] = ATLAS[n], w = sw || w0; if (x > W || x + w < 0) return; porHora(hora, q => g.drawImage(atlas, sx, sy + q * h, w, h, Math.round(x * k), Math.round(y * k), w * k, h * k));
}
function criatura(im, x, y, o = {}) {             // x al centro, y en los pies
  const w = im.naturalWidth, h = im.naturalHeight, ver = o.ver ?? 1, al = Math.max(0, Math.round(h * ver)); if (!al || !w) return;
  const an = Math.round(w * k * (o.ancho ?? 1)); if (an < k) return;
  const X = Math.round(x * k - an / 2), Y = Math.round(y * k) - al * k, res = o.respira ? 1 : 0, corte = Math.round(h * .62);
  const dib = s => { if (!res || ver < 1) g.drawImage(s, 0, 0, w, al, X, Y, an, al * k); else { g.drawImage(s, 0, 0, w, corte, X, Y + k, an, corte * k); g.drawImage(s, 0, corte, w, h - corte, X, Y + corte * k, an, (h - corte) * k); } };
  dib(im); if (o.blanco > 0) { g.globalAlpha = o.blanco; dib(silueta(im)); g.globalAlpha = 1; }
}
const destello = (x, y, v) => { const l = Math.round(v * 5); if (l < 1) return; cuadro(x - l, y, l * 2 + 1, 1, B); cuadro(x, y - l, 1, l * 2 + 1, B); if (l > 2) cuadro(x - 1, y - 1, 3, 3, B); };
const sombra = (x, y, w, a) => { g.fillStyle = `rgba(27,22,54,${a})`; for (let d = -3; d <= 3; d++) { const l = Math.round(w / 2 * Math.sqrt(1 - (d / 3.6) ** 2)); g.fillRect(Math.round((x - l) * k), Math.round((y + d) * k), l * 2 * k, k); } };

function dibujaInicio(q, ms) {                    // portada: el valle al amanecer, con un poco de paralaje al bajar
  const e = { inicio: true, p: 0, q, c: null, fase: 'inicio', turno: null, vencidos: 0, hora: q * .3, cam: q * PASEO }; dibuja(e, ms);
}
function dibuja(e, ms) {
  const s = ms / 1000, hora = e.hora, baja = e.inicio ? e.q * .3 : mezcla(.5, 1, suave(tramo(e.p, LLEGADA - 1, INICIO))), hor = mezcla(horA, horB, baja), cam = e.cam * W, dh = hor - horB, lejos = cam + (e.u || 0) * .22 * W; // el paisaje también responde al scroll
  // cielo
  porHora(hora, q => g.drawImage(cielos[q], 0, 0, cielos[q].width, horA, 0, Math.round((hor - horA) * k), cielos[q].width * k, horA * k));
  const noche = tramo(hora, 2.9, 3.8);
  if (noche > 0) for (const [x, y, b] of estrellas) { const v = noche * (.45 + .55 * Math.sin(s * (1 + b * 2) + b * 40)); if (v > .25) { g.globalAlpha = Math.min(1, v); cuadro(x, y + 4, 1, 1, b > .6 ? B : '#9fb2ee'); if (b > .94) { cuadro(x - 1, y + 4, 3, 1, '#9fb2ee'); cuadro(x, y + 3, 1, 3, '#9fb2ee'); } } } g.globalAlpha = 1;
  // sol: cruza el cielo de derecha a izquierda; luna: sale al final
  const ds = tramo(hora, 0, 3.35), sx = mezcla(movil ? .84 : .9, .1, ds) * W, sy = hor * .92 - Math.sin(ds * Math.PI * .92 + .34) * hor * (movil ? .5 : .74), so = SOLES[Math.min(3, Math.round(hora))];
  if (hora < 3.8) g.drawImage(so, Math.round((sx - so.width / 2) * k), Math.round((sy - so.height / 2) * k), so.width * k, so.height * k);
  if (hora > 3.2) { const u = suave(tramo(hora, 3.2, 4)); g.drawImage(LUNA, Math.round((W * (movil ? .3 : .42) - LUNA.width / 2) * k), Math.round((mezcla(hor + 20, hor * (movil ? .42 : .3), u) - LUNA.height / 2) * k), LUNA.width * k, LUNA.height * k); }
  // nubes
  for (let n = 0; n < 7; n++) { const an = W + 170, x = mod(n * 97 + azar(n) * 70 + s * (1.1 + azar(n + 9)) - lejos * (.03 + .02 * (n % 3)), an) - 120; pieza('nube', x, 6 + azar(n + 3) * horB * .42 + dh * (.35 + .2 * (n % 3)), hora, (n % 4) * 120, 120); }
  // montañas y pueblo
  pieza('volcan', W * (movil ? .56 : .66) - 236 - e.cam * (movil ? 9 : 12), horB - 107 + dh * .82, hora);
  capa('bosque', lejos * .1, horB - 36 + dh * .9, hora);
  capa('pueblo', lejos * .24 + (movil ? 40 : 6), horB - 44 + dh * .95, hora);
  // suelo: franjas que corren más rápido entre más cerca están
  porHora(hora, q => g.drawImage(suelos[q], 0, 0, suelos[q].width, suelos[q].height, 0, Math.round(hor * k), suelos[q].width * k, Math.round((H - horB) * k)));
  { const [ay, aw, ah] = ATLAS.suelo, paso = 10; porHora(hora, q => { for (let y = 0; y < ah && hor + y < H; y += paso) { const v = mezcla(.62, 1.22, y / ah); for (let X = -mod(cam * v, aw); X < W; X += aw) g.drawImage(atlas, 0, ay + q * ah + y, aw, paso, Math.round(X * k), Math.round((hor + 2 + y) * k), aw * k, paso * k); } }); }
  capa('maguey', lejos * .5, hor - 22, hora);
  // luciérnagas
  if (noche > .3) for (let n = 0; n < 16; n++) { const v = Math.sin(s * (.8 + azar(n)) + n * 2.1); if (v > .1) { g.globalAlpha = v * noche; const x = mod(azar(n + 60) * W * 1.2 - cam * .7 + Math.sin(s * .5 + n) * 8, W * 1.1), y = hor + 6 + azar(n + 61) * (H - hor) * .6 + Math.cos(s * .7 + n) * 5; cuadro(x, y, 1, 1, '#f4ff9c'); cuadro(x - 1, y, 3, 1, 'rgba(214,255,120,.35)'); cuadro(x, y - 1, 1, 3, 'rgba(214,255,120,.35)'); g.globalAlpha = 1; } }

  // --- combate ---
  const xR = W * (movil ? .69 : .68), yR = hor + (movil ? 38 : 26), late = Math.floor(s * 1.7) % 2;
  const camina = e.inicio ? 0 : e.c ? (e.fase === 'entra' ? 1 : 0) : tramo(e.p, .02, .3) * (1 - tramo(e.p, .66, .74));
  let xA = mezcla(e.inicio ? posaX : W * (movil ? .7 : .62), W * (movil ? .25 : .245), suave(topar(e.p / (INICIO + .1)))), yA = mezcla(H + 4, pies, suave(tramo(e.p, INICIO - .04, INICIO + .16)));
  const leyendo = e.fase === 'ficha' ? suave(tramo(e.f, .02, .14)) * (1 - suave(tramo(e.f, .86, .98))) : 0, agacha = e.c ? e.c.agacha * leyendo : 0;
  if (e.c && e.c.tapa) yA = mezcla(yA, piesBajo, leyendo);
  yA += Math.max(0, e.p - total) * H * 2.2;               // al terminar se despide por abajo
  const mano = { x: xA + 46, y: yA - 50 };
  if (!e.inicio) for (const c of combates) {
    const x = xR + ((c.i + 1) * PASO + c.i * DERIVA + PASEO) * W - cam; if (x < -90 || x > W + 90) continue;
    const act = e.c === c, cy = yR; pieza('platE', x - 71, cy - 22, hora);
    if (c.i < e.vencidos || !c.img.naturalWidth) continue;
    const vuela = c.sprite === 'menucielago'; let y = cy + 1, dx = 0, blanco = 0, ver = 1;
    if (vuela) y -= 13 + Math.round(Math.sin(s * 2.4) * 2.4);
    if (act && e.turno) {
      if (e.turno.quien === 'propio') { const h = tramo(e.f, .52, .8); if (h > 0 && h < 1) { dx = Math.round(Math.sin(h * 34) * 5 * (1 - h)); blanco = Math.max(0, Math.sin(h * Math.PI * 3)) * .85 * (1 - h); } }
      else { const a = campana(e.f, .02, .16, .34); dx = -a * 12; y += a * 5; }
    }
    if (act && e.fase === 'cae') { ver = 1 - suave(topar(e.f * 1.15)); if (vuela) y += e.f * 13; }
    sombra(x, cy - 1, (c.img.naturalWidth * .62) * (vuela ? .7 : 1) * ver, vuela ? .22 : .3);
    criatura(c.img, x + dx, y, { ver, blanco, respira: late === c.i % 2 && ver === 1 && !vuela });
    c.pos = { x: x + dx, y: y - c.img.naturalHeight * .5 };
    if (act && e.fase === 'cae') for (let n = 0; n < 10; n++) { const o = topar(e.f * 1.3 - .1 - azar(n) * .2); if (o > 0 && o < 1) { const v = (1 - o) * 7; cuadro(x - 44 + azar(n + 4) * 88 - v / 2, cy - o * 14 * azar(n + 2) - v / 2, v, v, n % 2 ? B : '#e6e9f6'); } }
  }
  // la mascota posa de frente en el inicio; al llegar a Proyectos camina hacia la cámara, da media vuelta y pelea de espaldas
  {
    let dx = 0, dy = 0, blanco = 0; const salto = camina * Math.abs(Math.sin(e.cam * 26)) * 4, giro = tramo(e.p, .3, .44), ancho = Math.max(.07, Math.abs(Math.cos(giro * Math.PI))), respira = late === 0 && !camina;
    if (giro < .5) {
      const y = e.inicio ? posa : mezcla(H - (movil ? 24 : 12), H + 20, suave(tramo(e.p, .06, .37)));
      sombra(xA, y - 2, 74 * ancho, .3); criatura(deFrente, xA, y - salto, { ancho, respira });
      if (!camina) { const c = s % 4.4; destello(xA - 23, y - 80, Math.sin(tramo(c, .6, 1.1) * Math.PI)); destello(xA + 4, y - 27, Math.sin(tramo(c, 2.6, 3.1) * Math.PI)); }
    } else {
      if (e.turno && e.turno.quien === 'propio') { const a = campana(e.f, 0, .1, .26); dx = a * 9; dy = -a * 4; }
      if (e.turno && e.turno.quien === 'rival') { const h = tramo(e.f, .5, .84); if (h > 0 && h < 1) { dx = Math.round(Math.sin(h * 32) * 4 * (1 - h)); blanco = Math.max(0, Math.sin(h * Math.PI * 3)) * .8 * (1 - h); } }
      if (e.fase === 'ficha') dy = -Math.abs(Math.sin(topar(e.f * 2.6) * Math.PI * 2)) * (agacha ? 3 : 8);
      if (e.c || e.p > .5) pieza('platA', xA - 82, yA - 20, hora);
      if (agacha) { g.save(); g.beginPath(); g.rect(0, 0, lienzo.width, Math.round((yA + 2) * k)); g.clip(); }
      criatura(deEspaldas, xA + dx, yA + 4 + dy - salto + agacha, { ancho, blanco, respira });
      if (agacha) g.restore();
    }
  }
  // ataque en curso
  if (e.turno && e.c.pos) { const r = e.c.pos; if (e.turno.quien === 'propio') (EFECTOS[e.turno.efecto] || EFECTOS.casillas)(e.f, mano, r); else EFECTOS.contra(e.f, r, { x: xA, y: yA - 44 }); }
  // tules en primer plano: lo más rápido
  capa('tule', lejos * 1.75 + (movil ? 290 : 610 + Math.max(0, 330 - W) * .8), mezcla(H - (movil ? 46 : 70), H - (movil ? 26 : 44), baja), hora);
}

/* ---------- 7. Marcadores y diálogo ---------- */
const ui = { rival: $('#m-rival'), propio: $('#m-propio'), consola: $('#consola'), hud: $('#hud'), nombre: $('#r-nombre'), nivel: $('#r-nivel'), tipo: $('#r-tipo'), vr: $('#r-vida'), va: $('#a-vida'), cuenta: $('#cuenta'), avance: $('#avance'), ruta: $('#ruta'), dialogo: $('#dialogo'), atacar: $('#b-atacar'), letrero: $('.letrero') };
ui.avance.append(...combates.map(() => document.createElement('i')));
ui.ruta.append(...combates.map(c => {             // la ruta, a la orilla de la pantalla: cada rival es un atajo a su proyecto
  const b = document.createElement('button'), im = new Image(); b.type = 'button'; b.title = c.titulo; b.setAttribute('aria-label', `Ir a ${c.titulo}`); im.src = c.ruta; im.alt = ''; b.append(im);
  b.addEventListener('click', () => irAlCombate(c.i)); return b;
})); $('#de-cuantos').textContent = combates.length;
const ultimo = {}; const cambia = (id, v, fn) => { if (ultimo[id] !== v) { ultimo[id] = v; fn(v); } };
const pasos = v => Math.ceil(v * 48) / 48;
const barra = (el, v) => { el.style.transform = `scaleX(${v})`; el.className = v > .5 ? '' : v > .2 ? 'media' : 'critica'; };
let texto = '', letra = 0, relojTexto = 0;
function dice(t) { if (t === texto) return; letra = t.startsWith(texto) ? Math.min(letra, texto.length) : 0; texto = t; clearInterval(relojTexto); relojTexto = setInterval(() => { letra++; ui.dialogo.textContent = texto.slice(0, letra); if (letra >= texto.length) clearInterval(relojTexto); }, 20); }

function marcadores(e) {
  const c = e.c, viva = c && (e.fase === 'turno' || e.fase === 'cae' || (e.fase === 'entra' && e.f > .72)), pelea = e.p > INICIO - .06;
  cambia('hud', pelea, v => { ui.consola.classList.toggle('ver', v); ui.ruta.classList.toggle('ver', v); }); cambia('propio', pelea, v => ui.propio.classList.toggle('ver', v)); cambia('rival', !!viva, v => ui.rival.classList.toggle('ver', v));
  if (c) cambia('quien', c.i, () => { ui.nombre.textContent = c.enemigo; ui.nivel.textContent = 'Nv. ' + c.nivel; ui.tipo.textContent = c.tipo; });
  cambia('vr', pasos(e.vidaR), v => barra(ui.vr, v)); cambia('va', pasos(e.vidaA), v => barra(ui.va, v));
  cambia('ruta', c ? c.i : -1, v => [...ui.ruta.children].forEach((x, i) => { x.classList.toggle('actual', i === v); if (i === v) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); }));
  cambia('sigue', !jugada && pelea, v => ui.dialogo.classList.toggle('sigue', v));
  cambia('n', e.vencidos, v => { ui.cuenta.textContent = v; for (const g of [ui.avance, ui.ruta]) [...g.children].forEach((x, i) => x.classList.toggle('listo', i < v)); });
  // letrero de zona
  cambia('letrero', Math.round(campana(e.p, INICIO - .16, INICIO - .04, INICIO + .17) * 40) / 40, v => ui.letrero.style.setProperty('--baja', v));
  // ficha
  let v = 0; if (c && e.fase === 'ficha') v = Math.min(suave(tramo(e.f, 0, .16)), 1 - (c.i < combates.length - 1 || e.f > .999 ? suave(tramo(e.f, 1 - T.sale / T.ficha, 1)) : 0)); if (c && e.fase === 'fin') v = 0;
  cambia('ficha', c ? c.i : -1, () => combates.forEach(x => { x.el.classList.toggle('activa', x === c); if (x !== c) x.el.style.removeProperty('--ver'); }));
  if (c) cambia('ver', c.i + ':' + Math.round(v * 50), () => { c.el.style.setProperty('--ver', Math.round(v * 50) / 50); c.el.style.pointerEvents = v > .5 ? '' : 'none'; });
  cambia('conficha', v > .3 && c.tapa, x => ui.hud.classList.toggle('con-ficha', x));
  cambia('conpropio', v > .3 && c.tapaPropio, x => ui.hud.classList.toggle('sin-propio', x));
  cambia('orden', jugada ? 'Acelerar' : e.fase === 'ficha' || e.fase === 'fin' ? (c && c.i === combates.length - 1 ? 'Terminar' : 'Siguiente') : 'Atacar', x => { ui.atacar.textContent = x; ui.atacar.classList.toggle('principal', x !== 'Acelerar'); });
  if (!c || (c.i === 0 && e.fase === 'entra' && e.f <= .3)) return dice(`${NOMBRE} entra al valle. Algo se mueve entre los magueyes…`);
  if (e.fase === 'entra') { if (e.f > .3) dice(c.intro); }
  else if (e.fase === 'turno') { const q = e.turno.quien === 'propio' ? NOMBRE : c.enemigo; dice(`${q} usó ${e.turno.nombre}.` + (e.f > .55 ? ` ${e.turno.remate}` : '')); }
  else dice(e.fase === 'fin' ? `Valle despejado: ${combates.length} de ${combates.length} proyectos.` : c.fin);
}

/* ---------- 8. Órdenes y desplazamiento ---------- */
let gesto = GESTO.escritorio, suavizado = LLEGADA - 1; // suavizado: el instante del guion que se está viendo
const cuantos = combates.length;
const enPantallas = () => (scrollY - mundo.offsetTop) / S + LLEGADA;  // u: avance del scroll, en pantallas
const uFin = () => INICIO + cuantos * gesto;
const yU = u => mundo.offsetTop + (u - LLEGADA) * S;
const yZona = i => yU(INICIO + (i + .4) * gesto);
const zonaDe = u => u < INICIO ? -1 : Math.min(cuantos, Math.floor((u - INICIO) / gesto)); // -1 llegada, 0… proyectos, último: despedida
const pFicha = i => combates[i].tFicha + T.ficha * .42;

/* La jugada avanza el guion con el reloj, momento por momento. Con el botón va a ritmo de juego y espera la siguiente orden;
   con el scroll va resumida y avanza con lo que vaya adelante, el reloj o el scroll: así la ficha siempre sale antes de pasar al siguiente. */
const enTramo = () => topar((enPantallas() - INICIO) / gesto - zonaDe(enPantallas())); // 0 al entrar a un proyecto, 1 al salir
let rapidez = 0, uAntes = 0;                      // proyectos por segundo que está cruzando el scroll
let jugada = null, espera = null, camX = 0, horaX = 0;
function juega(hasta, auto = false) {
  const pasosJ = [], R = auto ? RAPIDO : RITMO, desde = suavizado; let resumido = false;
  for (const t of tramos) {
    const a = Math.max(t.a, desde), b = Math.min(t.b, hasta); if (b <= a) continue;
    if (auto && t.previo && desde <= t.previo.tTurnos) { resumido = true; continue; }
    pasosJ.push({ a, b, ms: R[t.tipo] * (b - a) / (t.b - t.a) }); if (t.pausa && R.respiro && b === t.b && b < hasta) pasosJ.push({ a: b, b, ms: R.respiro });
  }
  jugada = pasosJ.length ? { pasos: pasosJ, n: 0, t: 0, vel: 1, auto, resumido, z: zonaDe(enPantallas()), va: 0, dura: pasosJ.reduce((s, q) => s + q.ms, 0), f0: enTramo() } : null; sucio = true;
}
function avanzaJugada(dt) {
  let d = dt * jugada.vel; const n0 = jugada.n;
  if (jugada.auto) d = Math.max(d, jugada.dura * topar((enTramo() - jugada.f0) / Math.max(.15, FICHA_EN - jugada.f0)) - jugada.va);
  jugada.va += d; jugada.t += d;
  while (jugada.n < jugada.pasos.length && jugada.t >= jugada.pasos[jugada.n].ms) { jugada.t -= jugada.pasos[jugada.n].ms; jugada.n++; }
  const q = jugada.pasos[jugada.n]; if (q && jugada.n !== n0 && Math.abs(q.a - jugada.pasos[jugada.n - 1].b) > .02) salta(q.a);
  suavizado = q ? mezcla(q.a, q.b, q.ms ? jugada.t / q.ms : 1) : jugada.pasos.at(-1).b; if (!q) jugada = null; sucio = true;
}
function salta(p) {                               // cambia de instante sin brincos: la cámara y la luz se deslizan hasta su lugar
  const x = estado(suavizado), y = estado(p), d = camX + x.cam - y.cam; camX = Math.abs(d) < 3 ? d : 0; horaX = Math.abs(d) < 3 ? horaX + x.hora - y.hora : 0; suavizado = p; sucio = true;
}
const coloca = p => { jugada = espera = null; camX = horaX = 0; suavizado = p; sucio = true; };
function sigueScroll(dt) {
  const u = enPantallas(), z = zonaDe(u); rapidez += ((u - uAntes) / gesto / Math.max(dt, 4) * 1000 - rapidez) * (1 - Math.exp(-dt / 90)); uAntes = u;
  if (espera && (z !== espera.z || Math.abs(u - espera.u) > .08)) { espera = null; if (jugada && !jugada.auto) jugada = null; } // la persona retomó el scroll
  if (jugada && jugada.auto && z !== jugada.z) jugada = null;
  if (jugada) return avanzaJugada(dt);
  if (espera) return;
  if (z >= 0 && z < cuantos) {                    // en la zona de un proyecto: pelear hasta mostrar su ficha
    const c = combates[z], fin = pFicha(z); if (Math.abs(suavizado - fin) < .002) return;
    if (suavizado > fin) { if (suavizado < c.t1 + .3 && z === cuantos - 1 || suavizado < c.t1) { suavizado += (fin - suavizado) * (1 - Math.exp(-dt * .012)); sucio = true; if (suavizado - fin < .003) suavizado = fin; return; } salta(c.tFicha); }
    else if (rapidez > 2.5) salta(rapidez > 4 ? c.tFicha : c.tCae); // va muy rápido: el rival ya está cayendo, o directo a la ficha
    else if (suavizado < (z ? pFicha(z - 1) - .01 : LLEGADA - 1.1)) salta(c.t0);
    return juega(fin, true);
  }
  const meta = z < 0 ? Math.max(u, LLEGADA - 1) : Math.min(combates.at(-1).t1 + u - uFin(), total + 1), d = meta - suavizado;
  if (z < 0 ? Math.abs(d) > .8 : suavizado < pFicha(cuantos - 1) - .01) return salta(meta);
  if (Math.abs(d) > .0006) { suavizado += d * (1 - Math.exp(-dt * .015)); sucio = true; } else suavizado = meta;
}

const cortina = $('#cortina');
function saltaA(y, { foco, cubierto, despues } = {}) { // transición de pantalla y salto directo
  if (jugada) jugada = null; cortina.classList.add('cerrada');
  setTimeout(() => { scrollTo({ top: typeof y === 'function' ? y() : y, behavior: 'instant' }); if (cubierto) cubierto(); if (foco) { foco.setAttribute('tabindex', '-1'); foco.focus({ preventScroll: true }); }
    requestAnimationFrame(() => requestAnimationFrame(() => { cortina.classList.add('abriendo'); cortina.classList.remove('cerrada'); setTimeout(() => { cortina.classList.remove('abriendo'); if (despues) despues(); }, 260); })); }, 250);
}
const aguarda = i => { espera = { z: i, u: enPantallas() }; };       // modo por turnos: nada avanza hasta que se presione el botón
const irAlCombate = i => saltaA(() => yZona(i), { cubierto: () => coloca(pFicha(i)) });
const irAProyectos = () => saltaA(() => yZona(0), { cubierto: () => { coloca(LLEGADA - .12); aguarda(0); }, despues: () => { if (espera) juega(paradas[0]); } }); // la mascota llega y aparece el primer rival
const yDe = id => () => { if (id === 'inicio') return 0; if (id === 'proyectos') return yZona(0); const el = document.getElementById(id); return el.getBoundingClientRect().top + scrollY - (el.tagName === 'SECTION' ? 0 : 88); };
const aHuella = () => saltaA(yDe('huella-digital'), { foco: $('#titulo-huella') });

ui.atacar.addEventListener('click', () => {
  if (jugada) { jugada.vel = 3.5; return; }
  const s = paradas.find(x => x > suavizado + .03); if (!s) return aHuella();
  const i = combates.findIndex(c => s < c.t1); if (zonaDe(enPantallas()) !== i) scrollTo({ top: yZona(i), behavior: 'instant' }); // no se nota: la escena está fija
  aguarda(i); juega(s);
});
$('#b-huir').addEventListener('click', aHuella);
$('#b-lista').addEventListener('click', () => lista.showModal());

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.hash.slice(1), i = fichas.findIndex(f => f.id === id);
  if (i < 0 && !document.getElementById(id)) return; e.preventDefault(); abreMenu(false); try { history.replaceState(null, '', a.hash); } catch { /* vista previa aislada */ }
  if (i >= 0) irAlCombate(i); else if (id === 'proyectos') irAProyectos(); else saltaA(yDe(id), { foco: id === 'inicio' ? null : $('h2,h3', document.getElementById(id)) });
});
// con teclado: al enfocar el enlace de una ficha, el combate salta a ella
fichas.forEach((f, i) => f.addEventListener('focusin', () => { const c = combates[i]; if (suavizado < c.tFicha + .08 || suavizado > c.t1 - .1) { scrollTo({ top: yZona(i), behavior: 'instant' }); coloca(pFicha(i)); } }));

function alHash() {
  escena.scrollLeft = escena.scrollTop = 0; const id = location.hash.slice(1); if (!id) return; const i = fichas.findIndex(f => f.id === id);
  if (i >= 0) { scrollTo({ top: yZona(i), behavior: 'instant' }); coloca(pFicha(i)); }
  else if (document.getElementById(id)) { scrollTo({ top: yDe(id)(), behavior: 'instant' }); if (id === 'proyectos') { coloca(paradas[0]); aguarda(0); } }
}
addEventListener('hashchange', alHash);

/* ---------- Bucle: sigue al scroll con suavidad y descansa cuando nada cambia ---------- */
let previo = 0, antes = 0, sucio = true, listo = false, qInicio = 0, uVisto = 0;
const enVista = new Set();                        // el valle solo se dibuja cuando se ve el inicio o el combate
const inicio = $('#inicio');
function cuadroNuevo(ms) {
  requestAnimationFrame(cuadroNuevo); const dt = Math.min(60, ms - antes); antes = ms; if (!listo || !enVista.size) return;
  if (enVista.has(inicio)) {
    const q = topar(scrollY / S), d = q - qInicio; if (Math.abs(d) > .0006) { qInicio += d * (1 - Math.exp(-dt * .015)); sucio = true; } else qInicio = q;
    if (!sucio && ms - previo < 80) return; previo = ms; sucio = false; dibujaInicio(qInicio, ms); return;
  }
  sigueScroll(dt); const u = enPantallas(); if (Math.abs(u - uVisto) > .0006) { uVisto += (u - uVisto) * (1 - Math.exp(-dt * .015)); sucio = true; }
  if (camX || horaX) { const f = Math.exp(-dt * .006); camX = Math.abs(camX) < .002 ? 0 : camX * f; horaX = Math.abs(horaX) < .004 ? 0 : horaX * f; sucio = true; }
  if (!sucio && ms - previo < 80) return; previo = ms; sucio = false;
  const e = estado(suavizado, !!jugada && jugada.resumido); e.cam += camX; e.hora = topar(e.hora + horaX, 0, 4); e.u = uVisto; dibuja(e, ms); marcadores(e);
}
{ const o = new IntersectionObserver(l => { l.forEach(e => enVista[e.isIntersecting ? 'add' : 'delete'](e.target)); lienzo.style.visibility = enVista.size ? '' : 'hidden'; sucio = true; if (!enVista.has(mundo)) jugada = espera = null; }); o.observe(inicio); o.observe(mundo); }
addEventListener('resize', () => { if (listo) { mideMarcadores(); sucio = true; } });
let anchoPrevio = 0, altoPrevio = 0;
new ResizeObserver(() => { const w = escena.clientWidth, h = escena.clientHeight; if (w === anchoPrevio && h === altoPrevio) return; const u = enPantallas(), z = zonaDe(u), dentro = listo && u > LLEGADA && u < uFin() + .28; anchoPrevio = w; altoPrevio = h; mide(); if (dentro) { scrollTo({ top: z >= 0 && z < cuantos ? yZona(z) : yU(Math.min(u, uFin() + .28)), behavior: 'instant' }); if (espera) aguarda(espera.z); } sucio = true; }).observe(escena);

const carga = (im, src) => new Promise((si, no) => { im.onload = si; im.onerror = no; if (src) im.src = src; else if (im.complete) im.naturalWidth ? si() : no(); });
Promise.all([carga(atlas, 'assets/img/escena/paisaje.png'), carga(deEspaldas, 'assets/img/criaturas/lagarto-espalda.png'), carga(deFrente, 'assets/img/criaturas/lagarto-frente.png'), ...combates.map(c => carga(c.img)), document.fonts ? document.fonts.ready : 0])
  .then(() => { mide(); listo = true; uVisto = enPantallas(); { const z = zonaDe(uVisto); suavizado = z < 0 ? Math.max(uVisto, LLEGADA - 1) : z < cuantos ? pFicha(z) : total; } qInicio = topar(scrollY / S); alHash(); requestAnimationFrame(ms => { cuadroNuevo(ms); raiz.classList.add('listo'); }); FONDOS.forEach(d => pintaCielo(d, true)); })
  .catch(() => { raiz.classList.remove('juego'); mundo.style.height = ''; });
})();
