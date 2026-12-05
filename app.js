// La Cuba 3c · la balda (portada + momento protagonista) y la ficha de cada vino
(() => {
  const C = window.CATALOGO || [];
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, r = document) => r.querySelector(s);
  const escena = $('#balda'), fila = $('#fila'), texto = $('.escena__texto'), fijo = $('.escena__fijo');
  const cab = $('#cabecera'), rotulo = $('#rotulo');

  // ── montar la balda ──
  let grupoAnt = '';
  const grupos = [...document.querySelectorAll('#grupos button')];
  C.forEach((v, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'botella'; b.dataset.i = i;
    b.setAttribute('aria-label', `${v.nombre}, ${v.tipo.toLowerCase()}`); b.setAttribute('aria-expanded', 'false');
    const m = v.img;
    b.style.cssText = `--hi:${m.hi};--wi:${m.wi};--off:${m.off};--cx:${m.cx}`;
    // dos capas con el mismo lienzo: la sombra de contacto se queda en la mesa y el vidrio puede adelantarse
    const at = `width="${m.w * 2}" height="${m.h * 2}" alt="" loading="${i < 10 ? 'eager' : 'lazy'}" decoding="async"`;
    b.innerHTML = `<img class="botella__sombra" src="${m.l.replace('-l.', '-m.')}" ${at}><img class="botella__vidrio" src="${m.l.replace('-l.', '-v.')}" ${at}>`;
    li.appendChild(b);
    if (v.grupo !== grupoAnt) { li.dataset.grupo = v.grupo; grupoAnt = v.grupo; }
    fila.appendChild(li);
  });
  const fin = document.createElement('li'); fin.className = 'fila__fin'; fin.setAttribute('aria-hidden', 'true'); fila.appendChild(fin);
  const botellas = [...fila.querySelectorAll('.botella')];

  // ── la balda pasa con el scroll ──
  let recorrido = 0, vertical = 0, top0 = 0, fx = 0, enFlujo = false, fundido = 0;
  function medir() {
    // hueco final justo para que la última botella también pueda quedar en el centro
    const ult = botellas[botellas.length - 1].parentElement, gap = parseFloat(getComputedStyle(fila).columnGap) || 0;
    fin.style.width = Math.max(0, innerWidth / 2 - ult.offsetWidth / 2 - gap) + 'px';
    const ancho = fila.scrollWidth;
    recorrido = Math.max(0, ancho - innerWidth);
    // la balda corre algo más deprisa que el dedo: menos página para el mismo paseo
    vertical = Math.round(recorrido * (innerWidth <= 700 ? .45 : .7));
    // en escritorio, el primer tramo de scroll solo desvanece el texto de portada; luego empieza a pasar la balda
    fundido = Math.round(innerHeight * .5);
    escena.style.setProperty('--recorrido', vertical + 'px');
    fijo.style.setProperty('--parw', Math.round(recorrido * .25 + 60) + 'px');
    centros = botellas.map(b => { const li = b.parentElement; return li.offsetLeft + li.offsetWidth / 2; });
    // en móvil el texto de portada va antes de la balda; en escritorio sube por encima mientras la balda se queda
    enFlujo = getComputedStyle(texto).position !== 'absolute';
    top0 = escena.getBoundingClientRect().top + scrollY + (enFlujo ? texto.offsetHeight : 0);
    if (enFlujo) fundido = 0;
    escena.style.setProperty('--recorrido', (vertical + fundido) + 'px');
    pintar(); cercaAnt = null; activa();
  }
  let cercaAnt = null, pedido = false, forzado = null;
  // la «cámara»: la balda y la mesa se mueven con el scroll; las estanterías del fondo a un cuarto de velocidad
  let objetivo = 0, corriendo = false, mx = 0, my = 0, mxo = 0, myo = 0;
  const finoRaton = matchMedia('(hover: hover) and (pointer: fine)');
  addEventListener('pointermove', e => { if (!finoRaton.matches || reducido.matches || e.pointerType !== 'mouse') return; mxo = (e.clientX / innerWidth - .5) * -16; myo = (e.clientY / innerHeight - .5) * -10; if (!corriendo) { corriendo = true; requestAnimationFrame(camara); } }, { passive: true });
  function camara() {
    // con movimiento reducido: sin inercia ni parallax (la balda sigue al dedo, sin más)
    const red = reducido.matches, k = red ? 1 : .16;
    if (red) { mxo = myo = 0; }
    fx += (objetivo - fx) * k; mx += (mxo - mx) * .08; my += (myo - my) * .08;
    if (Math.abs(objetivo - fx) < .3) fx = objetivo;
    fila.style.setProperty('--fx', fx + 'px');
    fijo.style.setProperty('--tx', fx + 'px');
    fijo.style.setProperty('--parx', (red ? 0 : fx * .25 + mx) + 'px');
    fijo.scrollLeft = 0;
    fijo.style.setProperty('--pary', my + 'px');
    activa();
    if (fx !== objetivo || Math.abs(mxo - mx) > .1 || Math.abs(myo - my) > .1) requestAnimationFrame(camara); else corriendo = false;
  }
  ['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, e => { if (!e.target.closest?.('#grupos')) forzado = null; }, { passive: true }));
  function pintar() {
    pedido = false;
    const p = vertical ? Math.min(1, Math.max(0, (scrollY - top0 - fundido) / vertical)) : 0;
    objetivo = -p * recorrido;
    if (!corriendo) { corriendo = true; requestAnimationFrame(camara); }
    // cuando el titular ya ha subido, el rótulo grande dice qué botella pasa por delante
    if (!enFlujo) {
      // el texto de portada se desvanece mientras sube, para que no quede a medias sobre la balda
      const d = fundido ? (scrollY - top0) / fundido : 1;
      texto.style.opacity = Math.max(0, 1 - d).toFixed(3);
      fijo.style.setProperty('--hero', Math.max(0, 1 - d * 1.4).toFixed(3));
      fijo.classList.toggle('con-hero', d < .5);
      texto.style.visibility = d >= 1 ? 'hidden' : '';
      rotulo.classList.toggle('ver', d >= .9);
    } else { texto.style.opacity = ''; texto.style.visibility = ''; }
    const gr = forzado !== null ? forzado : (p < .02 ? '' : p > .985 ? C[C.length - 1].grupo : C[idxActiva].grupo);
    grupos.forEach(x => x.setAttribute('aria-current', x.dataset.grupo === gr));
  }
  // la botella activa = la que pasa por el centro de la pantalla, con su posición REAL en cada fotograma
  let centros = [], idxActiva = 0;
  function activa() {
    const c = innerWidth / 2; let m = 0, d = 1e9;
    for (let i = 0; i < centros.length; i++) { const dd = Math.abs(centros[i] + fx - c); if (dd < d) { d = dd; m = i; } }
    if (m === idxActiva && cercaAnt) return;
    idxActiva = m; cercaAnt = botellas[m];
    // la luz: las demás pasan a segundo plano en cuanto otra llega al centro
    botellas.forEach((b, i) => b.parentElement.classList.toggle('en-foco', i === m));
    // la que se había adelantado vuelve a su sitio ya; la nueva se adelanta (y la ficha cambia) cuando la balda se asienta.
    // Un solo temporizador: cada cambio cancela lo pendiente, así al pasar deprisa no sube ninguna.
    fila.querySelectorAll('li.adelantada').forEach(li => li.classList.remove('adelantada'));
    clearTimeout(tFicha); tFicha = setTimeout(() => { ficha(m); botellas[m].parentElement.classList.add('adelantada'); }, 140);
  }
  let tFicha = 0;
  function ficha(m) {
    const v = C[m];
    rotulo.querySelectorAll('.rotulo__in.sale').forEach(x => x.remove());
    const nuevo = rotulo.querySelector('.rotulo__in').cloneNode(true); nuevo.classList.remove('sale');
    nuevo.querySelector('.rotulo__t').textContent = [v.tipo, v.origen].filter(Boolean).join(' · ');
    nuevo.querySelector('.rotulo__n').textContent = v.nombre;
    nuevo.querySelector('.rotulo__p').textContent = v.precio || '';
    nuevo.querySelector('.rotulo__nota').textContent = v.nota || [v.uva, v.crianza].filter(Boolean).join('. ');
    nuevo.querySelector('.rotulo__preguntar').href = 'https://wa.me/34658754626?text=' + encodeURIComponent(`¡Hola, Alexandra! ¿Tenéis ${v.nombre}? Me interesa.`);
    nuevo.dataset.i = m;
    rotulo.querySelectorAll('.rotulo__in').forEach(x => { x.classList.add('sale'); setTimeout(() => x.remove(), 200); });
    rotulo.appendChild(nuevo);
  }
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } }, { passive: true });
  // la cabecera toma fondo en cuanto se deja atrás la portada (también con movimiento reducido)
  const pintaCab = () => cab.classList.toggle('con-fondo', scrollY > 40);
  addEventListener('scroll', pintaCab, { passive: true }); pintaCab();
  addEventListener('resize', medir);
  reducido.addEventListener?.('change', medir);
  addEventListener('load', medir);
  medir();

  // pestañas: llevan la balda al principio de ese grupo
  function irA(px) { scrollTo({ top: top0 + fundido + Math.min(recorrido, Math.max(0, px)) * (recorrido ? vertical / recorrido : 0), behavior: reducido.matches ? 'auto' : 'smooth' }); }
  $('#grupos').addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    forzado = t.dataset.grupo; pintar();
    if (!t.dataset.grupo) return irA(0);
    const li = fila.querySelector(`li[data-grupo="${t.dataset.grupo}"]`); if (!li) return;
    const r = li.getBoundingClientRect();
    irA(-fx + r.left - innerWidth * (innerWidth > 700 ? .3 : .08));
  });

  // con el teclado: la botella enfocada se trae al centro de la balda
  fila.addEventListener('focusin', e => {
    const b = e.target.closest('.botella'); if (!b || !recorrido || !b.matches(':focus-visible')) return;
    const r = b.getBoundingClientRect();
    const objetivo = Math.min(recorrido, Math.max(0, -fx + (r.left + r.width / 2) - innerWidth / 2));
    scrollTo({ top: top0 + fundido + objetivo * vertical / recorrido, behavior: 'instant' });
  });

  // ── clic o toque en una botella: la balda se desliza hasta ponerla en el centro (pasa a ser la activa) ──
  // un solo mecanismo: se fija el scroll de destino y la «cámara» (inercia) lo sigue; un clic nuevo sustituye al anterior
  function centrar(i) {
    if (!recorrido) return;
    const px = centros[i] - innerWidth / 2;
    irA(px);
  }
  fila.addEventListener('click', e => { const b = e.target.closest('.botella'); if (b) centrar(+b.dataset.i); });
  // al soltar el scroll dentro del paseo, la balda se asienta en la botella más cercana: la adelantada queda siempre en el centro
  let tAsentar = 0, tocando = false;
  addEventListener('touchstart', () => { tocando = true; clearTimeout(tAsentar); }, { passive: true });
  addEventListener('touchend', () => { tocando = false; }, { passive: true });
  addEventListener('scroll', () => {
    clearTimeout(tAsentar);
    tAsentar = setTimeout(() => {
      if (tocando || !recorrido || forzado !== null) return;
      const y = scrollY - top0 - fundido; if (y <= 2 || y >= vertical - 2) return;
      // la más cercana al centro donde va a quedar la balda (no donde está ahora, que aún corre por la inercia)
      let m = 0; for (let i = 1; i < centros.length; i++) if (Math.abs(centros[i] + objetivo - innerWidth / 2) < Math.abs(centros[m] + objetivo - innerWidth / 2)) m = i;
      const px = centros[m] - innerWidth / 2;
      if (px > 0 && px < recorrido && Math.abs(-objetivo - px) > 3) irA(px);
    }, 180);
  }, { passive: true });

  // ── Pide consejo: el mantel ──
  const WA = 'https://wa.me/34658754626';
  const estado = { ocasion: '', tipos: [], precio: { botella: '', cesta: '' } };
  const msg = $('#texto'), nota = $('#nota'), rehacer = $('#rehacer');
  let editado = false, ultimo = '';
  const TIPOS = { tinto: 'tinto', blanco: 'blanco', rosado: 'rosado', espumoso: 'cava o champán', vermut: 'vermut', cerveza: 'cerveza artesana' };
  const OCASION = { casa: 'Busco vino para casa', regalo: 'Busco algo para regalar', comida: 'Busco vino para una comida o cena', fiesta: 'Busco algo para una celebración', cesta: 'Quiero encargar una cesta de regalo' };
  const y = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + (/^[ie]|^hi/i.test(l[l.length - 1]) ? ' e ' : ' y ') + l[l.length - 1];
  const o = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + (/^[oó]|^ho/i.test(l[l.length - 1]) ? ' u ' : ' o ') + l[l.length - 1];
  const modoCesta = () => estado.ocasion === 'cesta';
  function frase() {
    const p = [];
    let f = estado.ocasion ? OCASION[estado.ocasion] : '';
    const pr = modoCesta() ? estado.precio.cesta : estado.precio.botella;
    const tipos = estado.tipos.filter(t => t !== 'igual').map(t => TIPOS[t]);
    if (f) {
      if (modoCesta()) { if (tipos.length) f += ' con ' + y(tipos); if (pr) f += ', de ' + pr; }
      p.push(f + '.');
    }
    if (!modoCesta()) {
      if (tipos.length) p.push('Me apetece ' + o(tipos) + (pr ? ', ' + pr + ' la botella' : '') + '.');
      else if (estado.tipos.includes('igual')) p.push('Me dejo sorprender' + (pr ? ', ' + pr + ' la botella' : '') + '.');
      else if (pr) p.push('Quiero gastar ' + pr + ' la botella.');
    } else if (!f && pr) p.push('Mi presupuesto es de ' + pr + '.');
    let n = nota.value.replace(/\s+/g, ' ').trim();
    if (n && /[\p{L}\p{N}]/u.test(n)) { n = n[0].toUpperCase() + n.slice(1); if (!/[.!?…]$/.test(n)) n += '.'; p.push(n); }
    const cuerpo = p.join(' ');
    return '¡Hola, Alexandra! ' + (cuerpo ? cuerpo + ' ¿Qué me recomiendas?' : '¿Me ayudas a elegir un vino?');
  }
  function enlaces() {
    if (typeof barraTxt !== 'undefined') barraTxt.textContent = msg.value;
    const href = WA + '?text=' + encodeURIComponent(msg.value.trim());
    document.querySelectorAll('[data-wa]').forEach(a => a.href = href);
  }
  function componer() {
    const nuevo = frase();
    if (!editado) { msg.value = nuevo; ultimo = nuevo; rehacer.hidden = true; }
    else rehacer.hidden = nuevo === ultimo;
    enlaces();
  }
  msg.addEventListener('input', () => { editado = msg.value.trim() !== ultimo.trim(); enlaces(); });
  rehacer.addEventListener('click', () => { editado = false; componer(); msg.focus(); });
  nota.addEventListener('input', componer);
  document.querySelectorAll('.pregunta[data-campo]').forEach(fs => {
    const campo = fs.dataset.campo, unica = 'unica' in fs.dataset;
    fs.addEventListener('click', e => {
      const b = e.target.closest('.op'); if (!b) return;
      const v = b.dataset.v, on = b.getAttribute('aria-pressed') !== 'true';
      if (campo === 'precio') {
        const modo = b.parentElement.dataset.precios;
        b.parentElement.querySelectorAll('.op').forEach(x => x.setAttribute('aria-pressed', x === b && on));
        estado.precio[modo] = on ? v : '';
      } else if (unica) {
        fs.querySelectorAll('.op').forEach(x => x.setAttribute('aria-pressed', x === b && on));
        estado[campo] = on ? v : '';
        if (campo === 'ocasion') pintarModo();
      } else {
        // varias a la vez; «Sorpréndeme» excluye a las demás
        if (on && 'excluye' in b.dataset) fs.querySelectorAll('.op').forEach(x => x.setAttribute('aria-pressed', 'false'));
        if (on && !('excluye' in b.dataset)) fs.querySelector('[data-excluye]')?.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-pressed', on);
        estado.tipos = [...fs.querySelectorAll('.op[aria-pressed="true"]')].map(x => x.dataset.v);
      }
      componer();
    });
  });
  function pintarModo() {
    // cada modo guarda su propio presupuesto; el del modo oculto no viaja
    const c = modoCesta();
    $('[data-precios="botella"]').hidden = c; $('[data-precios="cesta"]').hidden = !c;
    $('[data-precio-t]').textContent = c ? '¿Cuánto quieres gastar en la cesta?' : '¿Cuánto quieres gastar por botella?';
  }
  // barra del mensaje en móvil: visible mientras se rellena el mantel y el mensaje no está a la vista
  const barra = $('#barra-msg'), barraTxt = $('#barra-txt'), caja = $('.mensaje');
  let mantelVisto = false, cajaVista = false;
  const pintaBarra = () => { barra.hidden = !(mantelVisto && !cajaVista); };
  new IntersectionObserver(es => { es.forEach(e => { if (e.target === caja) cajaVista = e.isIntersecting; else mantelVisto = e.isIntersecting; }); pintaBarra(); }, { threshold: 0 })
    .observe($('.mantel')); 
  new IntersectionObserver(es => { cajaVista = es[0].isIntersecting; pintaBarra(); }, { threshold: .35 }).observe(caja);
  const barraPinta = () => { barraTxt.textContent = msg.value; };
  msg.addEventListener('input', barraPinta);
  // «Encargar una cesta» lleva al mantel con la cesta marcada (sin tocar lo demás)
  document.querySelector('[data-cesta]')?.addEventListener('click', () => {
    const b = $('.pregunta[data-campo="ocasion"] .op[data-v="cesta"]');
    if (b.getAttribute('aria-pressed') !== 'true') b.click();
  });
  $('#copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(msg.value); } catch { msg.select(); document.execCommand('copy'); }
    const c = $('#copiado'); c.textContent = 'Copiado'; c.classList.add('ver');
    setTimeout(() => { c.classList.remove('ver'); c.textContent = ''; }, 1600);
  });
  componer();

  // ── abierto ahora (hora de Madrid) ──
  const HORARIO = { 2: [[630, 840], [1020, 1230]], 3: [[630, 840], [1020, 1230]], 4: [[630, 840], [1020, 1230]], 5: [[630, 840], [1020, 1230]], 6: [[660, 840]] };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  // festivos nacionales y de la Comunidad de Madrid (cerrado): revisar cada año
  const FESTIVOS = new Set(['2026-03-21', '2026-04-02', '2026-04-03', '2026-05-01', '2026-05-02', '2026-06-24', '2026-08-15', '2026-10-12', '2026-11-02', '2026-12-07', '2026-12-08', '2026-12-25', '2027-01-01', '2027-01-06', '2027-03-19', '2027-03-25', '2027-03-26', '2027-05-01', '2027-08-16', '2027-10-12', '2027-11-01', '2027-12-06', '2027-12-08', '2027-12-25']);
  const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  function abierto() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m = +p.hour * 60 + +p.minute;
    const f0 = Date.UTC(+p.year, +p.month - 1, +p.day);
    const tramos = k => FESTIVOS.has(new Date(f0 + k * 864e5).toISOString().slice(0, 10)) ? null : HORARIO[(d + k) % 7];
    const hoy = tramos(0) || [];
    const ahora = hoy.find(([a, b]) => m >= a && m < b);
    let t;
    if (ahora) t = `Abierto · hasta las ${hm(ahora[1])}`;
    else {
      const luego = hoy.find(([a]) => m < a);
      if (luego) t = `Cerrado · abre hoy a las ${hm(luego[0])}`;
      else for (let k = 1; k < 15; k++) { const tr = tramos(k); if (tr) { t = `Cerrado · abre ${k === 1 ? 'mañana' : 'el ' + DIAS[(d + k) % 7]} a las ${hm(tr[0][0])}`; break; } }
    }
    const [t1, t2] = t.split(' · ');
    document.querySelectorAll('[data-abierto]').forEach(e => {   // el «·» de Supreme trae mucho aire a la derecha: va en su propio span para compensarlo
      const caja = document.createElement('span'), sep = document.createElement('span');
      sep.className = 'abierto__sep'; sep.textContent = ' · ';
      caja.append(t1, sep, t2); e.replaceChildren(caja); e.classList.toggle('si', !!ahora);
    });
  }
  abierto(); setInterval(abierto, 60000);
})();

/* indicador de desplazamiento: se va en cuanto se baja un poco (y deja de ser enfocable) */
;(() => { const d = document.querySelector('.desliza'); if (!d) return; const ver = () => d.classList.toggle('fuera', scrollY > 40); addEventListener('scroll', ver, { passive: true }); ver(); })();
