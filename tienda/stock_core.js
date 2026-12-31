/* Leeds Kid's · Stock real por talla en la tienda (leedskids.com.co)
   Lee el inventario (app "Leeds Kids · Control", hoja productos) desde el enlace de solo lectura
   y lo aplica sobre la tienda:
   - talla sin unidades: tachada, "Agotada" y no se puede elegir
   - talla con 1 o 2 unidades: "¡Últimas!"
   - producto sin unidades en ninguna talla: se oculta
   - productos de RETIRADOS (ya no se venden) o cuya prenda se borró del inventario: se ocultan y no se pueden pagar
   Los productos que no están en MAPA se buscan por nombre: si en el inventario hay uno
   que se llama igual que en la web (p. ej. "Conjunto Stay Wild"), se conecta solo.
   Si no hay ninguno, el producto se deja como está.
   Además, los productos que en la app tienen "Mostrar en la tienda web", "Nombre en la página",
   foto de frente y unidades, se agregan solos a la tienda; cuando se agotan se esconden.
   Pago en línea: antes de abrir Wompi se revisa que las tallas del carrito sigan disponibles, y lo que
   lleva el pedido se anota para la app; cuando Wompi aprueba el pago, la app crea la venta y descuenta sola.
   Para probar sin activarlo para todos: leedskids.com.co/?stock=1  (y ?stock=0 para quitar la prueba) */
(function () {
  // __lkStock2: la versión vieja (guardada en el navegador hasta 7 días) usaba __lkStock y
  // venía apagada; con otra marca esta versión corre aunque la vieja ya haya corrido.
  if (window.__lkStock2) return;
  window.__lkStock2 = 1;
  if (/^\/ciudad/i.test(location.pathname)) return; // la ciudad 3D no se toca

  // Políticas y aviso de cookies
  if (!window.__lkLegal && !window.__lkCargaLegal) {
    window.__lkCargaLegal = 1;
    var lg = document.createElement('script');
    lg.src = 'https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@main/tienda/legal.js?v=' + Math.floor(Date.now() / 3e5);
    lg.async = true;
    (document.head || document.documentElement).appendChild(lg);
  }

  // Portada del juego: reemplaza la portada "Nueva / Colección". Primero se ven los niños y
  // a los 4 segundos pasa sola a la del juego (una vez, y no si la persona ya está moviendo las portadas)
  (function () {
    var FOTO = 'https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@3d230b035e226e92c1633583df8f84b891358926/tienda/portada/';
    // El botón azul «Entrar a Ciudad Leeds 3D» lo pone la página de GoHighLevel; aquí se esconde
    var CSS = '.hero .lk-city{display:none!important}.hslide.sj{background:#0b0d14}.hero .sj .inner{grid-template-columns:minmax(320px,38%) 1fr}.hero .sj .copy{color:#fff}' +
      '.hero .sj .copy .eyebrow{color:#ffd34d;letter-spacing:.16em;font-weight:700}.hero .sj .copy h2 b{color:#ffd34d;font-weight:inherit}.hero .sj .copy p{max-width:30ch;color:#dfe2ea}' +
      '.sj .btn{background:#fff;color:#141414;cursor:pointer;font-family:inherit;min-height:50px;padding:14px 34px}.sj .btn:hover{background:#ffd34d}.hero .sj .copy small{display:block;margin-top:14px;color:#b9bdca;font-size:.86rem}' +
      '.sj picture{display:block;height:100%}.sj .photo img{display:block;width:100%;height:100%;object-fit:cover;object-position:35% 50%;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 16%);mask-image:linear-gradient(90deg,transparent 0,#000 16%)}' +
      '@media (max-width:820px){.hero .sj .inner{grid-template-columns:1fr}.sj picture{height:auto}.hero .sj .photo img{aspect-ratio:1.4;height:auto;object-position:50% 50%;-webkit-mask-image:linear-gradient(0deg,transparent 0,#000 16%);mask-image:linear-gradient(0deg,transparent 0,#000 16%)}.hero .sj .copy{padding-top:4px}.hero .sj .copy .eyebrow,.hero .sj .copy .eyebrow::after{margin-bottom:0;margin-top:0}.hero .sj .copy .eyebrow{margin-bottom:10px}.hero .sj .copy .eyebrow::after{display:none}.hero .sj .copy p{margin:12px 0 16px;font-size:1.05rem;line-height:1.45}}' +
      '@media (max-width:560px){.sj .btn{width:100%;justify-content:center}}@media (min-width:821px) and (max-width:1180px){.hero .sj .copy{padding-top:18px;padding-bottom:18px}.hero .sj .copy h2{font-size:2.35rem}.hero .sj .copy p{margin:12px 0 18px;font-size:1.02rem}}' +
      '@media (min-width:561px) and (max-width:820px){.hero .sj .photo img{aspect-ratio:1.75}}';
    // Hace lo mismo que la barra de arriba (club.js): pide los datos o, si ya los dejó, muestra cómo jugar
    function participar(d) {
      var n = 0;
      (function va() {
        var b = d.getElementById('lkcBarra');
        if (b) return b.click();
        if (++n < 40) return setTimeout(va, 100);
        window.top.location.href = 'https://leedskids.com.co/ciudad';
      })();
    }
    function pasar(d, t, s) {
      var W = d.defaultView, hero = t.parentNode, van = 0, toco = false;
      ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (e) {
        hero.addEventListener(e, function () { toco = true; }, { passive: true });
      });
      var iv = setInterval(function () {
        if (toco || t.scrollLeft > 5) return clearInterval(iv);
        // no cuenta mientras un aviso (cookies, juego, políticas) o una prenda tapa la portada
        var pm = d.getElementById('pm');
        if (document.hidden || d.querySelector('#lklCk,#lklFondo,#lkc') || (pm && !pm.hidden)) { van = 0; return; }
        van += 200;
        var img = s.querySelector('img');
        if (van < 4000 || (!img.complete && van < 12000)) return; // espera a que la foto haya cargado
        clearInterval(iv);
        var quieto = W.matchMedia && W.matchMedia('(prefers-reduced-motion:reduce)').matches;
        t.scrollTo({ left: s.offsetLeft - t.offsetLeft, behavior: quieto ? 'auto' : 'smooth' });
      }, 200);
    }
    function portada() {
      var f = document.getElementById('leeds-kids-tienda'), d = null;
      try { d = f && f.contentDocument; } catch (e) {}
      var t = d && d.getElementById('heroTrack');
      if (!t || !d.querySelector('.hero-ctrl') || t.querySelector('.sj')) return;
      var st = d.createElement('style'); st.textContent = CSS; d.head.appendChild(st);
      var s = d.createElement('div'); s.className = 'hslide sj'; s.setAttribute('aria-roledescription', 'portada');
      s.innerHTML = '<div class="inner"><div class="copy"><span class="eyebrow">Ciudad Leeds 3D</span><h2>Juega y gana hasta <b>50%</b> de descuento</h2>' +
        '<p>Recorre la ciudad, encuentra las 5 monedas y abre tu cajita sorpresa.</p><div class="ctas"><button type="button" class="btn">Participar</button></div><small>Todos ganan: mínimo 10%.</small></div>' +
        '<div class="photo"><picture><source media="(max-width:560px)" srcset="' + FOTO + 'juego-cel.webp"><img src="' + FOTO + 'juego-pc.webp" alt="Ciudad Leeds de noche: un niño frente a la tienda Conjuntos Leeds Kids" width="1611" height="1006"></picture></div></div>';
      s.querySelector('.btn').onclick = function () { participar(d); };
      var vieja = t.querySelector('.s2');
      if (vieja) vieja.remove();
      t.appendChild(s);
      pasar(d, t, s);
      for (var i = 0; i < t.children.length; i++) t.children[i].setAttribute('aria-label', (i + 1) + ' de ' + t.children.length);
    }
    var n = 0, iv = setInterval(function () { try { portada(); } catch (e) {} if (++n > 600) clearInterval(iv); }, 100);
  })();

  var ACTIVO = true; // true = visible para todos los clientes

  var q = location.search || '';
  try {
    if (/[?&]stock=1\b/.test(q)) localStorage.setItem('lkStock', '1');
    if (/[?&]stock=0\b/.test(q)) localStorage.removeItem('lkStock');
  } catch (e) {}
  var prueba = /[?&]stock=1\b/.test(q);
  try { prueba = prueba || localStorage.getItem('lkStock') === '1'; } catch (e) {}
  if (!ACTIVO && !prueba) return;

  var API = 'https://script.google.com/macros/s/AKfycbx5lZxmKeO40XcAiOqa_MOr7uk9VA47TOs-MLm_Bu6-4eFJ-IPmO1YH8prcCO8CzTIJ/exec';
  var TALLAS = ['2', '4', '6', '8', '10', '12', '14', '16'];

  // Nombre en la web -> id del producto en el inventario
  var MAPA = {
    'conjunto magical': 'pmxhz4isiom0e',
    'conjunto racing champions': 'pmxi4r4gzckm1',
    'conjunto cruces': 'pmxhz0icy5kuu',
    'conjunto graffiti tag': 'pmxhytyagkrg8',
    'conjunto leeds style': 'pmxhyoh8jz64w',
    'camiseta colombia': 'pmxccoehal6uv',
    'camiseta never look back': 'pmxcghye2e4mn',
    'camiseta cruces candidate': 'pmxdpgj6f0pfb',
    'camiseta legend athletics': 'pmxdlq0djlbdt',
    'conjunto favorite season 23': 'pmxhy0ukz9h84',
    'conjunto california 95': 'pmxhxht91tqdb',
    'conjunto passion 99': 'pmxhypck9ft1k',
    'conjunto usa raiders 03': 'pmxhxcyf6rmy6',
    'conjunto championships 32': 'pmxhxad5s179i',
    'camiseta hope club': 'pmxdri72zasep',
    'camiseta monday-friday': 'pmxcg1rfk45a5',
    'camiseta hollywood': 'pmxcg7fiturhi',
    'camiseta paris tokyo moscu': 'pmxcg49fe2qxf',
    'camiseta art in progress': 'pmxdki4encri9',
    'camiseta kids club': 'pmxcg0bxs3wfj',
    'camiseta time to eat': 'pmxcgf45g4h2i',
    'camiseta hello smile': 'pmxdrshvmznul',
    'camiseta the club money': 'pmxdsclehzy3m',
    'camiseta bulldogs 85': 'pmxccrtaiwxmp',
    'conjunto human': 'pmxhxue2m54ka',
    'conjunto air jumping': 'pmxhx8wqhcatz',
    'conjunto minecraft': 'pmxhyq2sohha9',
    'conjunto yup': 'pmxhx7bwb3cez',
    'conjunto dragon ball z kame': 'pmxhyfadi8vmm'
  };
  var PERSONAJES = { 'conjunto minecraft': 1, 'conjunto dragon ball z kame': 1, 'conjunto amazing spider-man': 1 };

  var S = null;          // id -> {talla: unidades}
  var NOM = {};          // nombre del inventario (normalizado) -> id; solo nombres que no se repiten
  var NOMW = {};         // "Nombre en la página" puesto en la app -> id (manda sobre NOM)
  var NUEVOS = [];       // productos que la app manda a la página (con foto y nombre)
  var VISTOS = {};       // nombres de productos que ya aparecieron en la tienda
  var cargadoEn = 0;
  var cargando = false;

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function txt(el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim(); }

  // Lee el inventario como datos (JSON), sin ejecutar código que venga de fuera.
  // Antes se cargaba como <script> (JSONP): si alguien llegaba a la cuenta de Google del
  // inventario podía correr código en la tienda. Ahora solo se aceptan números por talla.
  // Id de una foto de Google Drive: solo letras, números, - y _
  function fotoId(v) { return typeof v === 'string' && /^[A-Za-z0-9_-]{10,100}$/.test(v) ? v : ''; }

  function limpiar(d) {
    if (!d || !Array.isArray(d.p)) return null;
    var m = {}, nom = {}, nomw = {}, web = [];
    for (var i = 0; i < d.p.length; i++) {
      var p = d.p[i];
      if (!p || typeof p.id !== 'string' || !p.stock || typeof p.stock !== 'object') continue;
      var st = {};
      TALLAS.forEach(function (t) {
        var n = Math.floor(Number(p.stock[t]));
        st[t] = isFinite(n) && n > 0 ? n : 0;
      });
      m[p.id] = st;
      // Enlace automático: un producto del inventario con el mismo nombre que en la web
      // (por ejemplo "Conjunto Stay Wild") se conecta solo, sin tocar MAPA.
      var n = norm(p.modelo);
      if (n) nom[n] = nom.hasOwnProperty(n) ? '' : p.id; // nombre repetido = no se adivina
      // Productos que la app marca "Mostrar en la tienda web" con nombre y foto
      var nw = typeof p.nombreWeb === 'string' ? p.nombreWeb.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
      if (p.enWeb === true && nw) {
        var k = norm(nw);
        nomw[k] = nomw.hasOwnProperty(k) ? '' : p.id;
        var cat = /conjunto/i.test(p.tipo || '') ? 'Conjuntos' : /camiseta/i.test(p.tipo || '') ? 'Camisetas' : '';
        var f1 = fotoId(p.fotoWeb), f2 = fotoId(p.fotoWeb2);
        if (cat && f1) web.push({ id: p.id, nombre: nw, cat: cat, f1: f1, f2: f2,
          desc: typeof p.descWeb === 'string' ? p.descWeb.replace(/\s+/g, ' ').trim().slice(0, 80) : '' });
      }
    }
    m.__nom = nom; m.__nomw = nomw; m.__web = web;
    return m;
  }

  var promesa = null;
  function cargar() {
    if (cargando && promesa) return promesa;
    if (!window.fetch) return Promise.resolve();
    cargando = true;
    var ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    promesa = fetch(API + '?_=' + Date.now(), { cache: 'no-store', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        var m = limpiar(d);
        // Si la respuesta viene vacía o dañada se conservan los últimos datos buenos
        var nom = m && m.__nom, nomw = m && m.__nomw, web = m && m.__web;
        if (m) { delete m.__nom; delete m.__nomw; delete m.__web; }
        if (m && Object.keys(m).length) { S = m; NOM = nom || {}; NOMW = nomw || {}; NUEVOS = web || []; cargadoEn = Date.now(); }
      })
      .catch(function () {})
      .then(function () { clearTimeout(t); cargando = false; promesa = null; pedir(); });
    return promesa;
  }

  // Productos de la tienda que ya no se venden (la dueña los retiró el 19 dic 2026):
  // se tratan como agotados en todas las tallas, así que no se muestran y no se pueden pagar.
  var RETIRADOS = {};
  ['Conjunto Every Day', 'Conjunto New York Yankees', 'Conjunto LDS', 'Conjunto Brilliant Mind',
   'Conjunto Stay Wild', 'Conjunto Chasers', 'Conjunto Anton Volney', 'Conjunto NY Classic',
   'Conjunto Amazing Spider-Man', 'Conjunto NYC',
   // 19 dic 2026: tampoco llegaron a la tienda
   'Conjunto City Rider', 'Conjunto LDS Championship', 'Camiseta Rebel', 'Camiseta Never Ending Madness',
   'Camiseta Never Ending Madness Verde', 'Camiseta Winter Nights', 'Camiseta Gods Club', 'Camiseta Unknown',
   'Camiseta Special Person'].forEach(function (n) { RETIRADOS[norm(n)] = 1; });

  // Id del inventario de un producto de la web (por MAPA, "Nombre en la página" o nombre igual)
  function invId(nombre) {
    var k = norm(nombre);
    return MAPA.hasOwnProperty(k) ? MAPA[k] : NOMW.hasOwnProperty(k) ? NOMW[k] : (NOM.hasOwnProperty(k) ? NOM[k] : '');
  }

  // Unidades por talla de un producto de la web; null si no está enlazado o no hay datos
  function info(nombre) {
    var k = norm(nombre), id = invId(nombre);
    if (RETIRADOS[k] && !id) {
      var u0 = {}; TALLAS.forEach(function (t) { u0[t] = 0; });
      return { k: k, u: u0, tot: 0, disp: [] };
    }
    // Enlazado a una prenda que ya no existe en el inventario (la borraron): se trata como agotado y se esconde
    if (id && S && !S[id]) {
      var u1 = {}; TALLAS.forEach(function (t) { u1[t] = 0; });
      return { k: k, u: u1, tot: 0, disp: [] };
    }
    if (!id || !S || !S[id]) return null;
    var st = S[id], u = {}, tot = 0, disp = [];
    TALLAS.forEach(function (t) {
      var n = st[t] || 0;
      u[t] = n; tot += n;
      if (n > 0) disp.push(t);
    });
    return { k: k, u: u, tot: tot, disp: disp };
  }

  function listaTallas(d) {
    if (d.length === TALLAS.length) return 'Tallas 2 a 16';
    if (d.length === 1) return 'Talla ' + d[0];
    return 'Tallas ' + d.slice(0, -1).join(', ') + ' y ' + d[d.length - 1];
  }

  var CSS =
    '.lk-agotada{position:relative;opacity:1!important;text-decoration:line-through!important;cursor:not-allowed!important;' +
    'background:#f4f4f4!important;color:#b3b3b3!important;border-color:#e6e6e6!important}' +
    '.lk-ultimas{position:relative}' +
    '.lk-tag{position:absolute;left:50%;top:100%;transform:translate(-50%,4px);font-size:10px;line-height:1;' +
    'font-weight:700;white-space:nowrap;pointer-events:none;letter-spacing:.01em}' +
    '.lk-agotada .lk-tag{color:#6f6f6f}' +
    '.lk-ultimas .lk-tag{color:#d0162b}' +
    '.lk-tallas{row-gap:26px!important;padding-bottom:16px!important}' +
    '.lk-nota{color:#555}';

  function ponerEstilo(doc) {
    if (doc.getElementById('lk-stock-css')) return;
    var st = doc.createElement('style');
    st.id = 'lk-stock-css';
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  function marcarBoton(b, estado) {
    // estado: 'ok' | 'ultimas' | 'agotada'
    var tag = b.querySelector('.lk-tag');
    var quiere = estado === 'agotada' ? 'Agotada' : estado === 'ultimas' ? '¡Últimas!' : '';
    if (quiere) {
      if (!tag) { tag = b.ownerDocument.createElement('span'); tag.className = 'lk-tag'; b.appendChild(tag); }
      if (tag.textContent !== quiere) tag.textContent = quiere;
    } else if (tag) {
      tag.parentNode.removeChild(tag);
    }
    b.classList.toggle('lk-agotada', estado === 'agotada');
    b.classList.toggle('lk-ultimas', estado === 'ultimas');
    var bloquear = estado === 'agotada';
    if (b.disabled !== bloquear) b.disabled = bloquear;
    if (bloquear) {
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('title', 'Agotada');
      if (b.getAttribute('aria-pressed') === 'true') b.setAttribute('aria-pressed', 'false');
    } else if (b.getAttribute('title') === 'Agotada') {
      b.removeAttribute('aria-disabled');
      b.removeAttribute('title');
    }
  }

  function botonesTalla(raiz) {
    var out = [];
    var bs = raiz.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      var t = (b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.nodeValue : txt(b)).trim();
      t = t.replace(/(Agotada|¡Últimas!)$/, '').trim();
      if (TALLAS.indexOf(t) >= 0) out.push({ b: b, t: t });
    }
    return out;
  }

  function aplicarDialogo(dlg) {
    var h = dlg.querySelector('h1,h2,h3');
    if (!h) return;
    var bt = botonesTalla(dlg);
    if (!bt.length) return;
    var inf = info(txt(h));
    // La frase "5 unidades disponibles por talla" no es real: se cambia o se quita
    var nota = null, ps = dlg.querySelectorAll('p');
    for (var i = 0; i < ps.length; i++) {
      if (/unidad/i.test(ps[i].textContent) || ps[i].classList.contains('lk-nota')) { nota = ps[i]; break; }
    }
    var cont = bt[0].b.parentNode;
    if (!inf) {
      if (nota && nota.style.display !== 'none') nota.style.display = 'none';
      return;
    }
    var hayAgotada = false, hayUltimas = false;
    bt.forEach(function (x) {
      var n = inf.u[x.t];
      var e = n <= 0 ? 'agotada' : n <= 2 ? 'ultimas' : 'ok';
      if (e === 'agotada') hayAgotada = true;
      if (e === 'ultimas') hayUltimas = true;
      marcarBoton(x.b, e);
    });
    if (cont && !cont.classList.contains('lk-tallas') && (hayAgotada || hayUltimas)) cont.classList.add('lk-tallas');
    if (nota) {
      var msg = hayAgotada ? 'Las tallas tachadas están agotadas.' : '';
      if (!nota.classList.contains('lk-nota')) nota.classList.add('lk-nota');
      if (msg) {
        if (nota.textContent !== msg) nota.textContent = msg;
        if (nota.style.display === 'none') nota.style.display = '';
      } else if (nota.style.display !== 'none') {
        nota.style.display = 'none';
      }
    }
  }

  function aplicarTarjetas(doc) {
    var arts = doc.querySelectorAll('article');
    for (var i = 0; i < arts.length; i++) {
      var a = arts[i];
      var h = a.querySelector('h1,h2,h3');
      if (!h) continue;
      VISTOS[norm(txt(h))] = 1;
      var inf = info(txt(h));
      if (!inf) continue;
      var ocultar = inf.tot <= 0;
      if (ocultar) {
        if (a.style.display !== 'none') { a.style.display = 'none'; a.setAttribute('data-lk-oculto', '1'); }
      } else if (a.getAttribute('data-lk-oculto')) {
        a.style.display = '';
        a.removeAttribute('data-lk-oculto');
      }
      // "Conjuntos · Tallas 2 a 16" -> tallas que de verdad hay
      var els = a.querySelectorAll('div,span,p,small');
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (el.children.length) continue;
        var tt = el.textContent;
        var m = /^(.*?·\s*)Talla/.exec(tt);
        if (!m) continue;
        if (!el.getAttribute('data-lk-orig')) el.setAttribute('data-lk-orig', tt);
        var nuevo = inf.disp.length ? m[1] + listaTallas(inf.disp) : el.getAttribute('data-lk-orig');
        if (tt !== nuevo) el.textContent = nuevo;
        break;
      }
    }
  }

  function aplicarConteos(doc) {
    if (!S) return;
    var oc = { Todo: 0, Conjuntos: 0, Camisetas: 0, Personajes: 0 };
    var ks = Object.keys(MAPA);
    Object.keys(VISTOS).forEach(function (k) { if (!MAPA.hasOwnProperty(k)) ks.push(k); });
    ks.forEach(function (k) {
      var inf = info(k);
      if (!inf || inf.tot > 0) return;
      oc.Todo++;
      if (/^conjunto/.test(k)) oc.Conjuntos++;
      if (/^camiseta/.test(k)) oc.Camisetas++;
      if (PERSONAJES[k]) oc.Personajes++;
    });
    var bs = doc.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      var m = /^(Todo|Conjuntos|Camisetas|Personajes)\s*(\d+)$/.exec(txt(b));
      if (!m) continue;
      var orig = b.getAttribute('data-lk-n');
      if (!orig) { orig = m[2]; b.setAttribute('data-lk-n', orig); }
      var quiere = String(Math.max(0, Number(orig) - oc[m[1]]));
      if (m[2] === quiere) continue;
      var w = doc.createTreeWalker(b, 4, null);
      var nodo, ultimo = null;
      while ((nodo = w.nextNode())) { if (/\d/.test(nodo.nodeValue)) ultimo = nodo; }
      if (ultimo) ultimo.nodeValue = ultimo.nodeValue.replace(/\d+/, quiere);
    }
    // "48 productos" -> los que se ven
    var hayOcultos = doc.querySelector('article[data-lk-oculto]');
    var cand = doc.querySelectorAll('div,span,p');
    for (var j = 0; j < cand.length; j++) {
      var el = cand[j];
      if (el.children.length) continue;
      var mm = /^(\d+) productos?$/.exec(txt(el));
      if (!mm) continue;
      if (!hayOcultos) break;
      var vis = 0, arts = doc.querySelectorAll('article');
      for (var k = 0; k < arts.length; k++) {
        if (arts[k].getAttribute('data-lk-oculto')) continue;
        var cs = (doc.defaultView || window).getComputedStyle(arts[k]);
        if (cs.display !== 'none') vis++;
      }
      var q2 = vis + (vis === 1 ? ' producto' : ' productos');
      if (txt(el) !== q2) el.textContent = q2;
      break;
    }
  }

  // Precios de la tienda. Son los mismos del servicio de pagos (Cloudflare, leeds-pagos): se cambian en los dos.
  // LISTA le dice al servicio con qué precios está mostrando la página.
  var PRECIOS = '(' + function () {
    if (window.__lkPrecios || typeof PRECIO === 'undefined' || typeof renderGrid !== 'function') return;
    window.__lkPrecios = 2;
    PRECIO.Conjuntos = 127900; PRECIO.Camisetas = 64900;
    if (typeof PRECIO_ANTES !== 'undefined') for (var k in PRECIO_ANTES) delete PRECIO_ANTES[k]; // sin descuento
    renderGrid();
    try { renderCart(); } catch (e) {}
    try { if (!document.getElementById('pm').hidden) renderPM(); } catch (e) {}
  } + ')();';
  function ponerPrecios(doc) {
    var W = doc.defaultView;
    if (!W || W === window || W.__lkPrecios || typeof W.openPay !== 'function') return;
    var sc = doc.createElement('script');
    sc.textContent = PRECIOS;
    (doc.head || doc.documentElement).appendChild(sc);
  }

  // Pone en la tienda los productos nuevos que vienen de la app (con unidades, nombre y foto).
  // Corre dentro de la tienda para usar su propia lista (P), sus fotos (IMG) y su forma de dibujar.
  var AGREGAR = '(' + function () {
    if (window.__lkAgregar) return;
    var G = 'https://lh3.googleusercontent.com/d/';
    var nz = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); };
    window.__lkAgregar = function (L) {
      if (typeof P === 'undefined' || typeof IMG === 'undefined' || typeof renderGrid !== 'function') return;
      var hay = {}, nuevo = false;
      P.forEach(function (p) { hay[nz(p[1])] = 1; });
      for (var i = L.length - 1; i >= 0; i--) {
        var x = L[i], id = 'inv-' + x.id;
        if (byId(id) || hay[nz(x.nombre)]) continue;
        P.unshift([id, x.nombre, x.cat, x.desc, x.f2 ? 1 : 0, 0]);
        IMG[id] = G + x.f1;
        if (x.f2) IMG[id + '-espalda'] = G + x.f2;
        hay[nz(x.nombre)] = 1; nuevo = true;
      }
      if (!nuevo) return;
      // El carrito guardado se leyó antes de que estos productos existieran: se recuperan sus líneas
      try {
        var g = JSON.parse(localStorage.getItem('leeds-cart-v3') || '[]');
        if (Array.isArray(g)) g.forEach(function (l) {
          if (l && byId(l.id) && !state.cart.some(function (c) { return c.id === l.id && c.size === l.size; })) state.cart.push(l);
        });
      } catch (e) {}
      // Lo que venía de la Ciudad Leeds: la ciudad deja una copia al ir a pagar, porque la tienda abre el carrito
      // antes de que estas prendas existan aquí y las líneas de prendas nuevas se perdían.
      try {
        var cc = JSON.parse(localStorage.getItem('lk-ciudad-cart') || 'null');
        localStorage.removeItem('lk-ciudad-cart');
        if (cc && Date.now() - cc.t < 6e5 && Array.isArray(cc.l)) {
          var puso = false;
          cc.l.slice(0, 40).forEach(function (l) {
            if (!l || typeof l.id !== 'string' || !byId(l.id) || [2, 4, 6, 8, 10, 12, 14, 16].indexOf(l.size) < 0) return;
            if (state.cart.some(function (c) { return c.id === l.id && c.size === l.size; })) return;
            state.cart.push({ id: l.id, size: l.size, qty: Math.max(1, Math.min(5, parseInt(l.qty, 10) || 1)) });
            puso = true;
          });
          if (puso && typeof save === 'function') save();
        }
      } catch (e) {}
      document.getElementById('catChips').innerHTML = FILTROS.filter(function (f) { return f === 'Todo' || P.some(function (p) { return match(p, f); }); })
        .map(function (f) { return '<button data-f="' + f + '" aria-pressed="' + (f === state.f) + '">' + f + '<span class="n">' +
          P.filter(function (p) { return match(p, f); }).length + '</span></button>'; }).join('');
      setF(state.f);
      if (typeof renderCart === 'function') try { renderCart(); } catch (e) {}
    };
  } + ')();';

  function agregarNuevos(doc) {
    var W = doc.defaultView;
    if (!W || W === window || !NUEVOS.length || !doc.getElementById('catChips')) return;
    if (!W.__lkAgregar) {
      var sc = doc.createElement('script');
      sc.textContent = AGREGAR;
      (doc.head || doc.documentElement).appendChild(sc);
    }
    if (!W.__lkAgregar) return;
    var lista = [];
    for (var i = 0; i < NUEVOS.length; i++) {
      var x = NUEVOS[i], inf = info(x.nombre);
      if (!inf || inf.tot <= 0) continue; // agotado o sin datos: no se muestra
      lista.push({ id: x.id, nombre: x.nombre, cat: x.cat, desc: x.desc, f1: x.f1, f2: x.f2 });
    }
    var firma = JSON.stringify(lista);
    if (doc.__lkFirma === firma) return;
    doc.__lkFirma = firma;
    if (lista.length) W.__lkAgregar(JSON.parse(firma)); // copia propia de la tienda
  }

  // ---------- Pago en línea anclado al inventario ----------
  // Se manda al mismo enlace del inventario (solo anota; la app verifica cada pago con Wompi).
  function enviar(obj) {
    var body = JSON.stringify(obj);
    try { if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(API, { method: 'POST', mode: 'no-cors', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain' }, body: body }).catch(function () {}); } catch (e) {}
  }
  // Correo del cliente: Wompi lo esconde (j***@...), así que la tienda lo pide en el formulario
  var RE_CORREO = /^[^@\s*]+@[^@\s*]+\.[^@\s*]+$/;
  function correoCliente() {
    var c = '';
    try { c = (W0().document.getElementById('f-correo') || {}).value || W0().localStorage.getItem('lkCorreo') || ''; } catch (e) {}
    c = String(c).trim().toLowerCase();
    return RE_CORREO.test(c) ? c : '';
  }
  var W0 = function () { return window.__lkTiendaWin || window; };
  // Cédula (opcional) para que la factura electrónica salga a nombre del cliente
  function docCliente() {
    var c = '';
    try { c = (W0().document.getElementById('f-doc') || {}).value || W0().localStorage.getItem('lkDoc') || ''; } catch (e) {}
    c = String(c).replace(/\D/g, '');
    return /^\d{5,12}$/.test(c) ? c : '';
  }
  var COMPRA = {
    correo: function () { return correoCliente(); },
    // Permiso de cookies y marcas que deja el píxel de Meta (_fbp, _fbc). El servicio de pagos las usa para contarle a Meta
    // la compra ya aprobada, con el mismo número que usa el píxel. Sin permiso solo va { si: 0 }.
    meta: function () {
      try {
        if (!window.__lkConsent || !window.__lkConsent()) return { si: 0 };
        var ck = function (n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; };
        var fbc = ck('_fbc'), cl = new URLSearchParams(location.search).get('fbclid');
        return { si: 1, fbp: ck('_fbp'), fbc: fbc || (cl ? 'fb.1.' + Date.now() + '.' + cl : '') };
      } catch (e) { return { si: 0 }; }
    },
    // Lo que lleva el pedido, con el id del inventario de cada prenda, atado a la referencia del pago
    reserva: function (d, cart, form, byId, price, regalo) {
      if (!d || !d.reference || !cart || !cart.length) return;
      var items = [];
      for (var i = 0; i < cart.length; i++) {
        var l = cart[i], p = byId(l.id), nombre = p ? String(p[1]) : '';
        var pid = String(l.id).indexOf('inv-') === 0 ? String(l.id).slice(4) : invId(nombre);
        // Si el regalo solo cubre unas unidades, van en dos renglones: unas con descuento y otras a precio normal
        var cant = Number(l.qty) || 1, con = regalo && regalo.por ? Math.min(cant, regalo.por[i] || 0) : 0;
        if (con) items.push({ pid: pid, talla: String(l.size), cant: con, nombre: nombre, precio: regalo.mitad(l) });
        if (cant > con) items.push({ pid: pid, talla: String(l.size), cant: cant - con, nombre: nombre, precio: p ? Number(price(p)) || 0 : 0 });
      }
      form = form || {};
      enviar({ a: 'reserva', ref: String(d.reference), cents: Number(d.amountInCents) || 0, items: items, correo: correoCliente(), doc: docCliente(),
        nombre: form.nombre || '', tel: form.tel || '', ciudad: form.ciudad || '', dir: form.dir || '' });
    },
    tx: function (ref, id) { if (ref && id) enviar({ a: 'tx', ref: String(ref), tx: String(id) }); },
    // Antes de cobrar: trae el inventario de ese momento y dice qué del carrito ya no alcanza
    revisar: function (cart, byId) {
      var espera = new Promise(function (ok) { setTimeout(ok, 6000); });
      return Promise.race([cargar(), espera]).then(function () {
        var falta = [], pide = {};
        (cart || []).forEach(function (l) {
          var p = byId(l.id); if (!p) return;
          var k = p[1] + '|' + l.size; pide[k] = (pide[k] || 0) + (Number(l.qty) || 1);
          var inf = info(p[1]);
          if (inf && (inf.u[String(l.size)] || 0) < pide[k]) { var hay = inf.u[String(l.size)] || 0; falta.push(p[1] + ' talla ' + l.size + (hay > 0 ? ' (solo queda' + (hay > 1 ? 'n ' : ' ') + hay + ')' : ' (agotada)')); }
        });
        pedir();
        return falta;
      });
    }
  };
  var PAGO = '(' + function () {
    if (window.__lkPago || typeof openPay !== 'function' || typeof FIRMA_URL === 'undefined' || !window.__lkCompra) return;
    window.__lkPago = 1;
    var C = window.__lkCompra, f0 = window.fetch;

    // ---------- Regalo de la Ciudad Leeds (cajita sorpresa del juego de las 5 monedas) ----------
    // La cajita llega desde la ciudad (misma página, localStorage). Aquí se abre y el servicio de pagos sortea
    // el premio; mientras está vigente, la tienda muestra y cobra con ese descuento. El regalo solo sirve si el
    // pedido va con el mismo WhatsApp con el que se jugó (g.tf son sus 3 últimos números, para recordárselo al cliente).
    var R = (function () {
      var JU = String(FIRMA_URL).replace(/\/+$/, '') + '/juego/', K = 'lk-caja', g = null, base = null, aviso = '';
      var lee = function () { try { var o = JSON.parse(localStorage.getItem(K) || 'null'); return o && /^[a-f0-9]{32}$/.test(o.tok || '') ? o : null; } catch (e) { return null; } };
      var guarda = function () { try { if (g) localStorage.setItem(K, JSON.stringify(g)); else localStorage.removeItem(K); } catch (e) {} };
      var api = function (ruta, obj) {
        return f0.call(window, JU + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) })
          .then(function (r) { return r.json().then(function (d) { d.__st = r.status; return d; }); });
      };
      var ya = function () { return Date.now() + ((g && g.dif) || 0); };
      var vivo = function () { return g && g.pct && !g.usada && g.vence > ya() ? g : null; };
      var reloj = function () { var s = Math.max(0, Math.round((g.vence - ya()) / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
      var pintarTodo = function () {
        try { renderGrid(); } catch (e) {}
        try { renderCart(); } catch (e) {}
        try { if (!document.getElementById('pm').hidden) renderPM(); } catch (e) {}
      };
      // Pone (o quita) el descuento en los precios de la tienda. El precio normal queda tachado al lado.
      var precios = function () {
        var v = vivo(), pct = v && !v.tope ? v.pct : 0, cambio = false;
        if (topeAntes !== !!(v && v.tope)) { topeAntes = !topeAntes; cambio = true; }
        if (!base) { if (!pct || !window.__lkPrecios) { if (cambio) pintarTodo(); return; } base = {}; for (var k in PRECIO) base[k] = PRECIO[k]; }
        for (var c in base) {
          var nuevo = Math.round(base[c] * (100 - pct) / 100);
          if (PRECIO[c] !== nuevo) { PRECIO[c] = nuevo; cambio = true; }
          if (pct) PRECIO_ANTES[c] = base[c]; else delete PRECIO_ANTES[c];
        }
        if (cambio) pintarTodo();
      };
      // Premio que vale para un número limitado de prendas (el del 50 %: 2). Los precios de la tienda no cambian;
      // el descuento va a las prendas de mayor precio del carrito, igual que lo calcula el servicio de pagos.
      // Devuelve cuántas unidades de cada línea del carrito llevan descuento.
      var topeAntes = false;
      var conTope = function () {
        var v = vivo(); if (!v || !v.tope) return null;
        var us = [], por = state.cart.map(function () { return 0; });
        state.cart.forEach(function (l, i) { var p = byId(l.id); if (p) for (var k = 0; k < l.qty; k++) us.push({ i: i, v: price(p) }); });
        us.sort(function (a, b) { return b.v - a.v || a.i - b.i; }).slice(0, v.tope).forEach(function (u) { por[u.i]++; });
        return por;
      };
      var mitad = function (l) { return Math.round(price(byId(l.id)) * (100 - g.pct) / 100); };
      var menos = function () {
        var por = conTope(); if (!por) return 0;
        return Array.prototype.reduce.call(state.cart, function (t, l, i) { return por[i] ? t + (price(byId(l.id)) - mitad(l)) * por[i] : t; }, 0);
      };
      // La tienda suma el carrito con state.cart.reduce(…): cuando lo que suma es plata (y no unidades), se le resta el regalo.
      // Así el subtotal, el envío, el total y los botones de pagar salen todos con el mismo valor.
      var suma = function () {
        var c = state.cart; if (!c || Object.prototype.hasOwnProperty.call(c, 'reduce')) return;
        Object.defineProperty(c, 'reduce', { configurable: true, enumerable: false, writable: true, value: function (f, ini) {
          var t = Array.prototype.reduce.call(this, f, ini);
          if (ini !== 0 || !this.length || !vivo() || !g.tope) return t;
          var una = f(0, { id: this[0].id, size: this[0].size, qty: 1 }, 0, this);
          return una === price(byId(this[0].id)) ? t - menos() : t;
        } });
      };
      // En el carrito, la prenda con regalo muestra su valor normal tachado y el nuevo
      var lineas = function () {
        var por = conTope(), v = vivo(); if (!por) return;
        var ls = document.querySelectorAll('#cartBody .line');
        if (ls.length !== por.length) return;
        por.forEach(function (n, i) {
          if (!n) return;
          var l = state.cart[i], lleno = price(byId(l.id)) * l.qty, amt = ls[i].querySelector('.amt'), meta = ls[i].querySelector('.meta');
          if (amt) amt.innerHTML = '<s style="font-weight:400;color:#777;font-size:.85em">' + fmt(lleno) + '</s><br>' + fmt(lleno - (price(byId(l.id)) - mitad(l)) * n);
          if (meta) meta.insertAdjacentHTML('beforeend', '<br><b style="color:#1f7a3a">🎁 ' + v.pct + '%' + (l.qty > 1 ? ' en ' + n + ' de ' + l.qty : '') + '</b>');
        });
      };
      var alcance = function (v) { return v.tope ? 'en ' + v.tope + ' prendas' : 'en toda tu compra'; };
      var ahorro = function () {
        if (g && g.tope) return menos();
        if (!base || !vivo()) return 0;
        return state.cart.reduce(function (t, l) { var p = byId(l.id); return p ? t + (base[p[2]] - PRECIO[p[2]]) * l.qty : t; }, 0);
      };
      var estilo = function () {
        if (document.getElementById('lkRegaloCss')) return;
        var st = document.createElement('style'); st.id = 'lkRegaloCss';
        st.textContent = '#lkRegalo{background:#fff7dc;border:1.5px solid #e8b100;border-radius:14px;padding:14px;margin:0 0 14px;display:grid;gap:8px;font-size:.9rem;color:#141414}' +
          '#lkRegalo b.t{font-size:1.02rem}#lkRegalo.on{background:#e9f8ee;border-color:#1f7a3a}#lkRegalo input{font:inherit;font-size:1rem;padding:11px 12px;border:1px solid #c9c2ad;border-radius:10px;background:#fff;color:#141414;width:100%;box-sizing:border-box}' +
          '#lkRegalo label{display:grid;gap:4px;font-weight:700;font-size:.84rem}#lkRegalo label small{font-weight:400}#lkRegalo .btn{background:#141414;color:#fff;justify-content:center;cursor:pointer}#lkRegalo .btn:disabled{opacity:.6}' +
          '#lkRegalo .rj{font-variant-numeric:tabular-nums;font-weight:800;font-size:1.05rem}#lkAhorro{color:#1f7a3a;font-weight:700}' +
          '#lkRegaloChip{position:fixed;right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:70;border:0;border-radius:999px;padding:10px 16px;font:inherit;font-weight:700;font-size:.9rem;background:#ffd34d;color:#141414;box-shadow:0 6px 20px rgba(0,0,0,.22);cursor:pointer}#lkRegaloChip[hidden]{display:none}#lkRegaloChip.on{background:#1f7a3a;color:#fff}' +
          '#lkRegaloShow{position:fixed;inset:0;z-index:200;background:rgba(10,10,10,.82);display:flex;align-items:center;justify-content:center;padding:20px}' +
          '#lkRegaloShow .caja{background:#fff;color:#141414;border-radius:22px;padding:28px 22px;text-align:center;width:min(380px,100%);box-shadow:0 20px 60px rgba(0,0,0,.4)}' +
          '#lkRegaloShow .ico{font-size:4.4rem;line-height:1;display:inline-block;animation:lkTiembla .5s ease-in-out 3}' +
          '#lkRegaloShow .pct{font-size:4.6rem;font-weight:900;line-height:1;color:#c8102e;font-family:var(--display,inherit);animation:lkSale .45s cubic-bezier(.2,1.5,.4,1)}' +
          '#lkRegaloShow h3{margin:10px 0 6px;font-size:1.3rem}#lkRegaloShow p{margin:6px 0;color:#333}#lkRegaloShow .btn{margin-top:14px;width:100%;justify-content:center;background:#141414;color:#fff;cursor:pointer}' +
          '@keyframes lkTiembla{0%,100%{transform:rotate(0) scale(1)}25%{transform:rotate(-12deg) scale(1.08)}75%{transform:rotate(12deg) scale(1.08)}}@keyframes lkSale{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}';
        document.head.appendChild(st);
      };
      // Animación de abrir la cajita y mostrar el premio
      var mostrar = function () {
        var v = vivo(); if (!v) return;
        var o = document.createElement('div'); o.id = 'lkRegaloShow'; o.setAttribute('role', 'dialog');
        o.innerHTML = '<div class="caja"><div class="ico">🎁</div><h3>Abriendo tu cajita…</h3></div>';
        document.body.appendChild(o);
        setTimeout(function () {
          var min = Math.round((v.vence - ya()) / 60000);
          o.querySelector('.caja').innerHTML = '<div class="pct">' + v.pct + '%</div><h3>¡Ganaste ' + v.pct + '% de descuento!</h3>' +
            '<p>' + (v.tope ? 'Vale para <b>' + v.tope + ' prendas</b> de tu carrito: las de mayor precio. Las demás van a precio normal.' : 'Ya está aplicado a <b>toda tu compra</b>.') + '</p><p>⏳ Tienes <b>' + min + ' minutos</b> para pagar en línea. Después se pierde.</p>' +
            '<button type="button" class="btn" id="lkRegaloOk">Usar mi regalo</button>';
          o.querySelector('#lkRegaloOk').onclick = function () { o.remove(); try { openCart(); } catch (e) {} };
        }, 1700);
      };
      var abrir = function (btn) {
        if (!state.cart.length) { toast('Primero agrega tus prendas al carrito.'); return; }
        btn.disabled = true; btn.textContent = 'Abriendo…';
        api('abrir', { tok: g.tok }).then(function (d) {
          if (d.error) { btn.disabled = false; btn.textContent = 'Abrir mi regalo'; toast(d.error); if (d.__st === 404) { g = null; guarda(); pinta(); chip(); } return; }
          g.pct = d.pct; g.tope = d.tope || 0; g.vence = d.vence; g.dif = d.ahora - Date.now(); g.usada = !!d.usada; if (d.tf) g.tf = String(d.tf); guarda();
          if (d.vencida || d.usada) { toast(d.usada ? 'Este regalo ya se usó.' : 'Este regalo ya venció.'); g = null; guarda(); pintarTodo(); chip(); return; }
          precios(); pinta(); chip(); mostrar();
        }).catch(function () { btn.disabled = false; btn.textContent = 'Abrir mi regalo'; toast('No pudimos abrir tu regalo. Revisa tu conexión e intenta otra vez.'); });
      };
      // Aviso dentro del carrito
      var pinta = function () {
        var body = document.getElementById('cartBody'), foot = document.getElementById('cartFoot'); if (!body) return;
        var old = document.getElementById('lkRegalo'); if (old) old.remove();
        var oa = document.getElementById('lkAhorro'); if (oa) oa.remove();
        if (!g || g.usada || body.querySelector('.paid-ok')) return;
        estilo();
        var v = vivo(), h;
        if (v) h = '<b class="t">🎉 Tu regalo: ' + v.pct + '% de descuento ' + alcance(v) + '</b>' + (v.tope ? '<span>Se aplica a las ' + v.tope + ' de mayor precio. Las demás van a precio normal.</span>' : '') + '<span>Paga en línea antes de <span class="rj" id="lkRegaloT">' + reloj() + '</span> para no perderlo.</span>';
        else if (g.pct) return;
        else if (!state.cart.length) h = '<b class="t">🎁 Tienes una cajita sorpresa</b><span>Agrega tus prendas al carrito y ábrela aquí para descubrir tu descuento.</span>';
        else {
          h = '<b class="t">🎁 Tienes una cajita sorpresa de la Ciudad Leeds</b><span>Adentro hay un descuento de <b>10% a 50%</b>. El de 50% vale para 2 prendas; los demás, para toda tu compra. Ábrela cuando tu pedido ya esté listo: desde que la abres tienes pocos minutos para pagar.</span>' +
            '<span>El regalo es para el mismo WhatsApp con el que jugaste: usa ese número en tu pedido.</span>' +
            '<button type="button" class="btn" id="lkRegaloAbrir">Abrir mi regalo</button>';
        }
        body.insertAdjacentHTML('afterbegin', '<div id="lkRegalo"' + (v ? ' class="on"' : '') + '>' + h + '</div>');
        var b = document.getElementById('lkRegaloAbrir'); if (b) b.onclick = function () { abrir(b); };
        var ft = document.getElementById('f-tel'), nt = document.getElementById('lkRegaloTel');
        if (nt && !v) nt.remove();
        if (v && ft && !nt) ft.insertAdjacentHTML('afterend', '<small id="lkRegaloTel" style="font-weight:400;color:#1f7a3a">🎁 Para usar tu regalo escribe el mismo WhatsApp con el que jugaste' + (/^\d{3}$/.test(v.tf || '') ? ' (termina en ' + v.tf + ')' : '') + '.</small>');
        if (v && foot) {
          var tot = foot.querySelector('.sum.total'), a = ahorro();
          if (tot && a > 0) tot.insertAdjacentHTML('beforebegin', '<div class="sum" id="lkAhorro"><span>🎁 Ahorras' + (v.tope ? ' (' + v.pct + '% en ' + Math.min(v.tope, units()) + (units() > 1 ? ' prendas' : ' prenda') : ' con tu regalo (' + v.pct + '%') + ')</span><span style="white-space:nowrap">−' + fmt(a) + '</span></div>');
          // El regalo solo vale pagando en línea: se esconden los botones de pedir por WhatsApp
          ['cartWA', 'sendWA'].forEach(function (id) { var x = document.getElementById(id); if (x) x.style.display = 'none'; });
        }
      };
      // Botón flotante que recuerda el regalo
      var chip = function () {
        var c = document.getElementById('lkRegaloChip'), v = vivo(), hay = g && !g.usada && (v || !g.pct);
        if (!hay) { if (c) c.hidden = true; return; }
        estilo();
        if (!c) { c = document.createElement('button'); c.type = 'button'; c.id = 'lkRegaloChip'; document.body.appendChild(c); c.onclick = function () { try { openCart(); } catch (e) {} }; }
        c.hidden = false; c.className = v ? 'on' : '';
        var t = v ? '🎁 ' + v.pct + '% · ' + reloj() : '🎁 Abre tu cajita sorpresa'; if (c.textContent !== t) c.textContent = t;
      };
      var cada = function () {
        if (!g) return;
        if (g.pct && !g.usada && g.vence <= ya()) { // se acabó el tiempo
          g = null; guarda(); precios(); pintarTodo(); chip();
          toast('Tu regalo venció. Los precios volvieron a lo normal.'); return;
        }
        var t = document.getElementById('lkRegaloT'); if (t && vivo()) t.textContent = reloj();
        chip();
      };
      return {
        tok: function () { var v = vivo(); return v ? v.tok : ''; },
        // ¿El celular del pedido es el mismo WhatsApp con el que se jugó? (el servicio de pagos lo vuelve a revisar)
        telBien: function (tel) {
          var v = vivo(); if (!v || !/^\d{3}$/.test(v.tf || '')) return true;
          return String(tel || '').replace(/\D/g, '').slice(-3) === v.tf;
        },
        tf: function () { var v = vivo(); return (v && v.tf) || ''; },
        pinta: pinta,
        suma: suma, lineas: lineas, menos: menos,
        // Foto del regalo en el momento de pagar (por si el tiempo se acaba mientras se abre el pago)
        reparto: function () { var por = conTope(), pct = g && g.pct; return por && { por: por, mitad: function (l) { return Math.round(price(byId(l.id)) * (100 - pct) / 100); } }; },
        // El servicio de pagos no aceptó el regalo
        rechazo: function (d) {
          aviso = (d && d.error) || '';
          if (d && d.cupon === 'tel') { var ft = document.getElementById('f-tel'); if (ft) { ft.style.borderColor = '#c0392b'; try { ft.focus(); ft.scrollIntoView({ block: 'center' }); } catch (e) {} } }
          if (d && (d.cupon === 'vencido' || d.cupon === 'usado' || d.cupon === 'malo')) { g = null; guarda(); precios(); pintarTodo(); chip(); aviso += ' El carrito volvió al precio normal.'; }
        },
        aviso: function () { var a = aviso; aviso = ''; return a; },
        // Se le cuenta al servicio de pagos cómo terminó el pago; si fue aprobado, el regalo queda gastado
        pago: function (t) {
          var mt; try { mt = C.meta(); } catch (e) {}
          api('pago', { tx: String(t.id), meta: mt }).catch(function () {});
          if (t.status === 'APPROVED' && g) { g = null; guarda(); precios(); chip(); }
        },
        inicio: function (TOP) {
          try {
            var q = new URLSearchParams(TOP.location.search).get('lk_caja'), o = lee();
            if (q && /^[a-f0-9]{32}$/.test(q) && (!o || o.tok !== q)) localStorage.setItem(K, JSON.stringify({ tok: q }));
          } catch (e) {}
          g = lee(); if (!g) return;
          precios(); chip(); try { pinta(); } catch (e) {}
          setInterval(cada, 1000);
          api('ver', { tok: g.tok }).then(function (d) {
            if (!g) return;
            if (d.__st === 404 || d.__st === 400 || d.usada || d.vencida) g = null;
            else if (!d.error) { g.pct = d.pct || 0; g.tope = d.tope || 0; g.vence = d.vence || 0; g.dif = d.ahora - Date.now(); g.usada = !!d.usada; if (d.tf) g.tf = String(d.tf); }
            guarda(); precios(); chip(); try { pinta(); } catch (e) {}
          }).catch(function () {});
        }
      };
    })();
    // Cuando la tienda pide la firma del pago, se anota qué lleva el pedido con esa referencia
    // Se manda la lista de precios que muestra la página, y si el valor no es el del carrito no se cobra.
    // Marca al azar de este navegador: el servicio de pagos aparta las prendas mientras se paga, y con ella sabe que
    // quien vuelve atrás y toca Pagar otra vez es la misma persona. No lleva ningún dato del cliente.
    var quien = function () {
      var k = 'lk-quien', v = ''; try { v = localStorage.getItem(k) || ''; } catch (e) {}
      if (!/^[a-f0-9]{32}$/.test(v)) {
        v = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
        try { localStorage.setItem(k, v); } catch (e) {}
      }
      return v;
    };
    // El servicio de pagos dice qué prenda ya no alcanza, o cuál está apartada por otro pago
    var motivo = '';
    // Aviso de varias líneas: arriba y a lo ancho, para que no tape los botones de pagar; dura 8 segundos
    var avisoLargo = function (m) {
      toast(m);
      try {
        var t = document.getElementById('toast');
        t.style.cssText = 'top:14px;bottom:auto;left:50%;right:auto;transform:translateX(-50%);width:min(440px,calc(100vw - 28px));max-width:none;box-sizing:border-box;border-radius:14px;padding:14px 16px;line-height:1.4;text-align:left';
        t.setAttribute('role', 'alert');
        clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; t.style.cssText = ''; }, 8000);
      } catch (e) {}
    };
    var toast0 = toast;
    toast = function () { try { document.getElementById('toast').style.cssText = ''; } catch (e) {} return toast0.apply(this, arguments); };
    var faltantes = function (d) {
      var ns = d.falta.map(function (f) {
        var p = byId(f.id);
        return (p ? p[1] : 'Una prenda') + ' talla ' + f.size + (f.hay > 0 ? ' (queda' + (f.hay > 1 ? 'n ' : ' ') + f.hay + ')' : d.espera ? '' : ' (agotada)');
      }).join(', ');
      return d.espera ? 'Otra persona está pagando ahora: ' + ns + '. Intenta de nuevo en unos minutos o cámbialo en el carrito.'
        : 'No hay suficientes unidades: ' + ns + '. Cámbialo en el carrito para poder pagar.';
    };
    var firma = function (yo, args) {
      motivo = '';
      try { R.suma(); } catch (e) {}
      var ini = args[1], debe = Math.round((subtotal() + shipping()) * 100), cupon = R.tok();
      // Con regalo también van los datos de envío: si el cliente los cambia después de tocar Pagar, el servicio de pagos avisa,
      // porque la app se queda con los primeros. Van sin tildes, signos ni espacios para no avisar por un detalle; allá solo queda una huella.
      var envio = '';
      if (cupon) try { envio = [form.nombre, form.ciudad, form.dir, C.correo()].map(function (x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''); }).join('|'); } catch (e) {}
      try { var b = JSON.parse(ini.body); b.lista = window.__lkPrecios || 1; try { b.quien = quien(); } catch (e) {} try { b.meta = C.meta(); } catch (e) {} if (cupon) { if (envio.length > 3) b.env = envio; b.cupon = cupon; b.tel = String((document.getElementById('f-tel') || {}).value || (typeof form === 'object' && form && form.tel) || ''); } ini = Object.assign({}, ini, { body: JSON.stringify(b) }); } catch (e) {}
      return f0.call(yo, args[0], ini).then(function (r) {
        if (r.status === 409 || r.status === 429) return r.clone().json().then(function (d) {
          if (d && Array.isArray(d.falta) && d.falta.length) { motivo = faltantes(d); }
          else if (r.status === 429 && d && d.error) motivo = String(d.error);
          else if (cupon && d && d.cupon) R.rechazo(d);
          return r;
        }, function () { return r; });
        // El regalo ya no sirve (venció, se usó): se avisa y el carrito vuelve al precio normal
        if (!r.ok && cupon) return r.clone().json().then(function (d) { if (d && d.cupon) R.rechazo(d); return r; }, function () { return r; });
        if (!r.ok) return r;
        return r.clone().json().then(function (d) {
          return d.amountInCents === debe ? r : new Response('{"error":"El valor no coincide"}', { status: 409, headers: { 'Content-Type': 'application/json' } });
        });
      });
    };
    window.fetch = function (u) {
      var reparto = null; try { reparto = R.reparto(); } catch (e) {}
      var pr = String(u && u.url || u) === FIRMA_URL ? firma(this, arguments) : f0.apply(this, arguments);
      try {
        if (String(u && u.url || u) === FIRMA_URL) pr.then(function (r) { return r.clone().json(); })
          .then(function (d) { if (d && d.reference && d.signature) C.reserva(d, state.cart, form, byId, price, reparto); }).catch(function () {});
      } catch (e) {}
      return pr;
    };
    // Si falta un dato (o el celular está incompleto) se dice cuál y se lleva al cliente a ese campo. En el celular
    // el aviso de la tienda quedaba escondido debajo de los botones y parecía que "Pagar" no hacía nada.
    var DATOS = [['f-nombre', 'Escribe tu nombre completo.'], ['f-tel', 'Escribe un celular de 10 números.'],
      ['f-ciudad', 'Escribe tu ciudad.'], ['f-dir', 'Escribe tu dirección y barrio.']];
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('#payOnline,#sendWA'); if (!b) return;
      for (var i = 0; i < DATOS.length; i++) {
        var c = document.getElementById(DATOS[i][0]); if (!c) continue;
        var v = c.value.trim(), n = v.replace(/\D/g, '').replace(/^57(?=\d{10}$)/, '');
        if (c.id === 'f-tel' ? n.length === 10 : v) { c.style.borderColor = ''; continue; }
        e.preventDefault(); e.stopPropagation();
        toast(DATOS[i][1]); c.style.borderColor = '#c0392b';
        c.addEventListener('input', function () { this.style.borderColor = ''; }, { once: true });
        try { c.focus({ preventScroll: true }); c.scrollIntoView({ block: 'center' }); } catch (x) {}
        return;
      }
    }, true);
    // Antes de abrir el pago: ¿siguen disponibles las tallas del carrito?
    // Campo "Correo" en el formulario (ahí le llegan la confirmación y la guía)
    var RE_C = /^[^@\s*]+@[^@\s*]+\.[^@\s*]+$/;
    var ponCorreo = function () {
      var t = document.getElementById('f-tel'); if (!t || document.getElementById('f-correo')) return;
      var lab = t.closest('label') || t;
      var guardado = ''; try { guardado = localStorage.getItem('lkCorreo') || ''; } catch (e) {}
      lab.insertAdjacentHTML('afterend', '<label class="f">Correo <small style="font-weight:400">(ahí te llega la confirmación y la guía de tu pedido)</small>' +
        '<input id="f-correo" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="tucorreo@gmail.com"></label>');
      var i = document.getElementById('f-correo'); i.value = guardado;
      var docG = ''; try { docG = localStorage.getItem('lkDoc') || ''; } catch (e) {}
      i.closest('label').insertAdjacentHTML('afterend', '<label class="f">Cédula <small style="font-weight:400">(opcional, para tu factura electrónica)</small>' +
        '<input id="f-doc" inputmode="numeric" autocomplete="off" placeholder="Ej: 1144000000"></label>');
      var dI = document.getElementById('f-doc'); dI.value = docG;
      dI.addEventListener('input', function () { try { localStorage.setItem('lkDoc', dI.value.replace(/\D/g, '')); } catch (e) {} });
      i.addEventListener('input', function () { try { localStorage.setItem('lkCorreo', i.value.trim().toLowerCase()); } catch (e) {} i.style.borderColor = ''; });
    };
    var rc0 = renderCart;
    renderCart = function () { try { R.suma(); } catch (e) {} var r = rc0.apply(this, arguments); try { R.lineas(); } catch (e) {} try { ponCorreo(); } catch (e) {} try { R.pinta(); } catch (e) {} return r; };
    try { ponCorreo(); } catch (e) {}
    var om0 = orderMessage;
    orderMessage = function () {
      try { R.suma(); } catch (e) {}
      var m = om0.apply(this, arguments), a = 0; try { a = R.menos(); } catch (e) {}
      return a ? m.replace('\nSubtotal:', '\nRegalo Ciudad Leeds: −' + fmt(a) + '\nSubtotal:') : m;
    };
    var op = openPay;
    openPay = function (total) {
      var ci = document.getElementById('f-correo'), cv = ci ? ci.value.trim().toLowerCase() : C.correo();
      if (!RE_C.test(cv)) {
        toast('Escribe tu correo: ahí te llega la confirmación y la guía de tu pedido.');
        if (ci) { ci.style.borderColor = '#c0392b'; ci.focus(); try { ci.scrollIntoView({ block: 'center' }); } catch (e) {} }
        return;
      }
      try { localStorage.setItem('lkCorreo', cv); } catch (e) {}
      var ti = document.getElementById('f-tel');
      if (ti && !R.telBien(ti.value)) {
        toast('Tu regalo es del WhatsApp terminado en ' + R.tf() + '. Escribe ese número en «Celular» para usarlo.');
        ti.style.borderColor = '#c0392b'; ti.focus(); try { ti.scrollIntoView({ block: 'center' }); } catch (e) {}
        return;
      }
      if (ti) ti.style.borderColor = '';
      var self = this, args = arguments, btn = document.getElementById('payOnline');
      if (btn) btn.disabled = true;
      return C.revisar(state.cart, byId).catch(function () { return []; }).then(function (falta) {
        if (btn) btn.disabled = false;
        if (falta && falta.length) { avisoLargo('No hay suficientes unidades: ' + falta.join(', ') + '. Cámbialo en el carrito para poder pagar.'); return; }
        return op.apply(self, args);
      });
    };
    // Número del pago de Wompi (la app lo confirma con Wompi antes de descontar)
    var pr0 = payResult;
    payResult = function (t, d) {
      try { if (t && t.id && d && d.reference) C.tx(d.reference, t.id); } catch (e) {}
      try { if (t && t.id) R.pago(t); } catch (e) {}
      var res = pr0.apply(this, arguments);
      // El seguimiento va por correo (no por WhatsApp): la app le escribe al cliente y le manda la guía
      try {
        if (t && (t.status === 'APPROVED' || t.status === 'PENDING')) {
          var ps = document.querySelectorAll('#cartBody .paid-ok p'), ult = ps[ps.length - 1];
          if (ult) ult.innerHTML = '📧 En unos minutos te llega la confirmación a tu correo' + (t.customer_email ? ' <b>' + esc(t.customer_email) + '</b>' : '') +
            '. Por ese mismo correo te avisamos cuando tu pedido salga, con la transportadora y el número de guía para que lo sigas.';
          var foot = document.getElementById('cartFoot'), a = foot && foot.querySelector('a.wa');
          if (a) { a.textContent = '¿Dudas? Escríbenos por WhatsApp'; a.classList.add('ghost'); }
          if (foot && !document.getElementById('lkSeguir')) {
            foot.insertAdjacentHTML('afterbegin', '<button type="button" class="btn wide" id="lkSeguir" style="margin-bottom:8px">Seguir comprando</button>');
            document.getElementById('lkSeguir').onclick = function () { try { closeCart(); } catch (e) {} };
          }
        }
      } catch (e) {}
      return res;
    };
    // Ya no se abre el link donde el cliente escribe el valor a mano
    openPayLink = function () { var m = motivo; motivo = ''; if (m) { avisoLargo(m); return; } toast(R.aviso() || 'No pudimos abrir el pago en línea. Intenta otra vez en un momento o envíanos tu pedido por WhatsApp.'); };
    // El pago se abre en la página completa (no dentro de la tienda): así PSE y Bancolombia,
    // que llevan al banco, no quedan en blanco. Wompi devuelve al cliente con ?id=<transacción>.
    var TOP = window; try { if (window.top.location.href) TOP = window.top; } catch (e) {}
    var GUARDA = 'lkPagoPend';
    window.WidgetCheckout = function (cfg) { this.cfg = cfg; };
    window.WidgetCheckout.prototype.open = function () {
      var c = this.cfg, cd = c.customerData || {}, q = [
        ['public-key', c.publicKey], ['currency', c.currency], ['amount-in-cents', c.amountInCents],
        ['reference', c.reference], ['signature:integrity', c.signature && c.signature.integrity],
        ['redirect-url', TOP.location.origin + TOP.location.pathname],
        ['customer-data:full-name', cd.fullName], ['customer-data:phone-number', cd.phoneNumber],
        ['customer-data:phone-number-prefix', cd.phoneNumber ? cd.phoneNumberPrefix : ''],
        ['customer-data:email', C.correo()]
      ].filter(function (x) { return x[1] !== undefined && x[1] !== null && x[1] !== ''; })
        .map(function (x) { return encodeURIComponent(x[0]) + '=' + encodeURIComponent(x[1]); }).join('&');
      try {
        localStorage.setItem(GUARDA, JSON.stringify({ ref: c.reference, cents: c.amountInCents, msg: orderMessage(),
          nombre: (typeof form === 'object' && form && form.nombre) || '', t: Date.now() }));
      } catch (e) {}
      var url = 'https://checkout.wompi.co/p/?' + q;
      setTimeout(function () { TOP.location.href = url; }, 500); // deja salir el aviso del pedido
    };
    // De vuelta de Wompi: mostrar el resultado y anotar la transacción
    (function () {
      var id = null; try { id = new URLSearchParams(TOP.location.search).get('id'); } catch (e) {}
      if (!id || !/^[A-Za-z0-9_-]{4,80}$/.test(id)) return;
      try { TOP.history.replaceState(null, '', TOP.location.pathname + TOP.location.hash); } catch (e) {}
      var g = {}; try { g = JSON.parse(localStorage.getItem(GUARDA) || '{}') || {}; } catch (e) {}
      fetch('https://production.wompi.co/v1/transactions/' + encodeURIComponent(id))
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var t = j && j.data; if (!t || !t.reference) return;
          var d = { reference: t.reference, amountInCents: t.amount_in_cents, total: Math.round(t.amount_in_cents) / 100 };
          if (g.nombre && typeof form === 'object' && form && !form.nombre) form.nombre = g.nombre;
          if (t.status === 'APPROVED' || t.status === 'PENDING') { try { localStorage.removeItem(GUARDA); } catch (e) {} }
          try { openCart(); } catch (e) {}
          payResult(t, d, g.ref === t.reference && g.msg ? g.msg : '');
          // Que la tienda no tape el resultado al volver a dibujar el carrito; se suelta al cerrarlo
          if (t.status === 'APPROVED' || t.status === 'PENDING') {
            var rc = renderCart;
            renderCart = function () {
              var c = document.getElementById('cart');
              if (c && !c.hidden && !state.cart.length) return; // sigue mostrando el resultado del pago
              renderCart = rc; return rc.apply(this, arguments);  // cerró el carrito o agregó algo: vuelve a lo normal
            };
          }
        }).catch(function () {});
    })();
    try { R.inicio(TOP); } catch (e) {}
  } + ')();';

  function instalarPago(doc) {
    var W = doc.defaultView;
    if (!W || W.__lkPago || typeof W.openPay !== 'function') return;
    W.__lkCompra = COMPRA; window.__lkTiendaWin = W;
    var sc = doc.createElement('script');
    sc.textContent = PAGO;
    (doc.head || doc.documentElement).appendChild(sc);
  }

  function aplicarDoc(doc) {
    if (!doc || !doc.body) return;
    ponerEstilo(doc);
    try { ponerPrecios(doc); } catch (e) {}
    try { instalarPago(doc); } catch (e) {}
    if (!S) {
      // Mientras carga: igual se quita la frase de "5 unidades"
      var ds0 = doc.querySelectorAll('[role="dialog"],dialog');
      for (var z = 0; z < ds0.length; z++) {
        var ps0 = ds0[z].querySelectorAll('p');
        for (var y = 0; y < ps0.length; y++) if (/unidades disponibles/i.test(ps0[y].textContent) && ps0[y].style.display !== 'none') ps0[y].style.display = 'none';
      }
      return;
    }
    try { agregarNuevos(doc); } catch (e) {}
    aplicarTarjetas(doc);
    aplicarConteos(doc);
    var ds = doc.querySelectorAll('[role="dialog"],dialog');
    for (var i = 0; i < ds.length; i++) aplicarDialogo(ds[i]);
  }

  // Documentos donde puede estar la tienda: esta página y sus iframes del mismo sitio
  function docs() {
    var out = [document];
    var fr = document.querySelectorAll('iframe');
    for (var i = 0; i < fr.length; i++) {
      try { var d = fr[i].contentDocument; if (d && d.body) out.push(d); } catch (e) {}
    }
    return out;
  }

  // Unidades de una talla, para otros scripts de la tienda (el perchero 3D).
  // Devuelve null si el producto no está enlazado o el inventario aún no cargó.
  window.__lkStockTalla = function (nombre, talla) {
    var inf = info(nombre);
    return inf ? (inf.u[String(talla)] || 0) : null;
  };

  // Freno de verdad: aunque el botón todavía no se haya tachado (el script marca cada 40 ms,
  // y el perchero hace clic por código), una talla agotada no se puede elegir ni agregar.
  function dialogoDe(el) {
    return el && el.closest ? el.closest('[role="dialog"],dialog') : null;
  }
  function frenar(e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    var dlg = dialogoDe(b);
    if (!b || !dlg || !S) return;
    var h = dlg.querySelector('h1,h2,h3');
    var inf = h && info(txt(h));
    if (!inf) return;
    var t = (b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.nodeValue : txt(b)).trim()
      .replace(/(Agotada|¡Últimas!)$/, '').trim();
    var bloquear = false;
    if (TALLAS.indexOf(t) >= 0) {
      dlg.__lkTalla = t;
      if (inf.u[t] <= 0) { bloquear = true; marcarBoton(b, 'agotada'); }
    } else if (/agregar al carrito|comprar/i.test(txt(b)) && dlg.__lkTalla && inf.u[dlg.__lkTalla] <= 0) {
      bloquear = true;
    }
    if (bloquear) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      pedir();
    }
  }

  var vigilados = [];
  function vigilar(doc) {
    if (vigilados.indexOf(doc) >= 0) return;
    vigilados.push(doc);
    try {
      new MutationObserver(pedir).observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
      var W = doc.defaultView || window;
      W.addEventListener('click', frenar, true); // antes que la tienda
      doc.addEventListener('click', function () { setTimeout(pedir, 0); setTimeout(pedir, 200); }, true);
    } catch (e) {}
  }

  var pendiente = false;
  function pedir() {
    if (pendiente) return;
    pendiente = true;
    setTimeout(function () {
      pendiente = false;
      var ds = docs();
      for (var i = 0; i < ds.length; i++) {
        vigilar(ds[i]);
        try { aplicarDoc(ds[i]); } catch (e) {}
      }
    }, 40);
  }

  cargar();
  pedir();
  setInterval(pedir, 1500);
  setInterval(function () {
    if (!document.hidden && Date.now() - cargadoEn > 60000) cargar();
  }, 15000);
})();
