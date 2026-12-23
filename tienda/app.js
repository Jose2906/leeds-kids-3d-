/* Leeds Kid's · Extras de la tienda (leedskids.com.co)
   Se carga desde el código del sitio en GoHighLevel, siempre en su versión más nueva.

   Perchero de camisetas (BORRADOR):
   - ordena la colección: primero los conjuntos y después las camisetas
   - pone el perchero 3D de camisetas en medio, justo antes de las camisetas
   - "Agregar al carrito" del perchero usa el carrito real de la tienda
   Para verlo:  leedskids.com.co/?perchero=1   (para quitarlo: ?perchero=0)
   Para dejarlo para todos los clientes: PERCHERO_PARA_TODOS = true */
(function () {
  if (window.__lkApp) return;
  window.__lkApp = 1;
  if (/^\/ciudad/i.test(location.pathname)) return;

  /* Stock real por talla: se carga desde aquí con la versión de cada 5 minutos.
     La etiqueta de stock.js en GoHighLevel no lleva versión y el navegador la guarda hasta 7 días,
     así que los clientes podían seguir con la copia vieja. Si ya corrió la nueva, no hace nada. */
  if (!window.__lkStock2 && !window.__lkCargaStock) {
    window.__lkCargaStock = 1;
    var st = document.createElement('script');
    st.src = 'https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@main/tienda/stock_core.js?v=' + Math.floor(Date.now() / 3e5);
    st.async = true;
    document.head.appendChild(st);
  }

  /* Botón "Entrar a Ciudad Leeds 3D": la tienda se cierra antes de abrir la ciudad.
     Si la tienda (con todas sus fotos) queda abierta por detrás, el celular se queda sin
     memoria y la ciudad no carga. Escribiendo la dirección sí cargaba porque no había tienda detrás. */
  (function () {
    function esCiudad(a) {
      try { return !!(a && a.href) && /^\/ciudad\/?$/i.test(new URL(a.href, location.href).pathname); } catch (e) { return false; }
    }
    function ir(e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (!esCiudad(a)) return;
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      var u = new URL(a.href, location.href), destino = u.pathname + u.search;
      try { var f = document.getElementById('leeds-kids-tienda'); if (f && f.parentNode) f.parentNode.removeChild(f); } catch (x) {}
      setTimeout(function () { location.replace(destino); }, 30);
    }
    function engancha(d) { if (!d || d.__lkCiudad) return; d.__lkCiudad = 1; d.addEventListener('click', ir, true); }
    function mira() {
      var f = document.getElementById('leeds-kids-tienda'); if (!f) return;
      try { engancha(f.contentDocument); } catch (e) {}
      if (!f.__lkCiudadL) { f.__lkCiudadL = 1; f.addEventListener('load', function () { try { engancha(f.contentDocument); } catch (e) {} }); }
    }
    engancha(document); mira();
    var n = 0, iv = setInterval(function () { mira(); if (++n > 120) clearInterval(iv); }, 500);
  })();

  var PERCHERO_PARA_TODOS = true;
  var BASE = 'https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@main/tienda/perchero/';
  var V = Math.floor(Date.now() / 3e5); // cambia cada 5 minutos: siempre la versión nueva

  var q = location.search || '';
  try {
    if (/[?&]perchero=1\b/.test(q)) localStorage.setItem('lkPerchero', '1');
    if (/[?&]perchero=0\b/.test(q)) localStorage.removeItem('lkPerchero');
  } catch (e) {}
  var prueba = /[?&]perchero=1\b/.test(q);
  try { prueba = prueba || localStorage.getItem('lkPerchero') === '1'; } catch (e) {}
  if (!PERCHERO_PARA_TODOS && !prueba) return;

  function txt(el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function categoria(a) {
    var els = a.querySelectorAll('div,span,p,small');
    for (var i = 0; i < els.length; i++) {
      if (els[i].children.length) continue;
      var m = /^(Conjuntos|Camisetas)\s*·/.exec(txt(els[i]));
      if (m) return m[1];
    }
    return '';
  }
  function visible(el) {
    if (!el) return false;
    var cs = (el.ownerDocument.defaultView || window).getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  // ---------- el perchero ----------
  var html = null, pidiendo = false;
  function traerPerchero(listo) {
    if (html) return listo(html);
    if (pidiendo) return;
    pidiendo = true;
    // camisetas.html: el perchero con la camiseta en 3D (molde.js) y una tela por camiseta (carpeta telas/)
    fetch(BASE + 'camisetas.html?v=' + V).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (s) {
      html = s.replace('src="molde.js"', 'src="' + BASE + 'molde.js?v=' + V + '"');
      pidiendo = false; listo(html);
    }).catch(function () { pidiendo = false; });
  }

  var CSS = '#lk-perchero{grid-column:1/-1;width:100%;flex:0 0 100%;margin:28px 0 10px;scroll-margin-top:90px}' +
    '#lk-perchero iframe{display:block;width:100%;height:clamp(540px,82vh,780px);border:0;border-radius:24px;background:#f5f1eb;' +
    'box-shadow:0 1px 0 #0000000d}' +
    '@media(max-width:600px){#lk-perchero{margin:18px 0 6px}#lk-perchero iframe{height:clamp(520px,80vh,700px);border-radius:18px}}' +
    '.lk-resalta{outline:3px solid #c8102e;outline-offset:4px;border-radius:14px;transition:outline-color 1.2s}';

  function seccion(doc) {
    var s = doc.getElementById('lk-perchero');
    if (s) return s;
    if (!doc.getElementById('lk-perchero-css')) {
      var st = doc.createElement('style'); st.id = 'lk-perchero-css'; st.textContent = CSS;
      (doc.head || doc.documentElement).appendChild(st);
    }
    s = doc.createElement('section');
    s.id = 'lk-perchero';
    s.setAttribute('aria-label', 'Perchero de camisetas en 3D');
    var f = doc.createElement('iframe');
    f.title = 'Perchero de camisetas';
    f.setAttribute('loading', 'eager');
    s.appendChild(f);
    traerPerchero(function (h) { f.srcdoc = h; });
    escuchar(doc);
    mirar(doc, s);
    return s;
  }

  // Avisa al perchero si se ve en pantalla (para que solo trabaje cuando se ve)
  var miradores = [];
  function mirar(doc, s) {
    var W = doc.defaultView;
    if (!W || !W.IntersectionObserver) { avisar(s, true); return; }
    var io = new W.IntersectionObserver(function (es) { es.forEach(function (e) { avisar(s, e.isIntersecting); }); }, { rootMargin: '150px 0px' });
    io.observe(s); miradores.push(io);
    var f = s.querySelector('iframe');
    f.addEventListener('load', function () { var r = s.getBoundingClientRect(); avisar(s, r.bottom > -150 && r.top < (W.innerHeight || 800) + 150); });
  }
  function avisar(s, v) {
    var f = s.querySelector('iframe');
    try { f.contentWindow.postMessage({ lk: 'visible', v: !!v }, '*'); } catch (e) {}
  }

  // ---------- orden: conjuntos arriba, perchero, camisetas abajo ----------
  function ordenar(doc) {
    var arts = doc.querySelectorAll('article');
    if (!arts.length) return;
    var grid = arts[0].parentNode;
    var conj = [], cami = [], otros = [];
    for (var i = 0; i < arts.length; i++) {
      if (arts[i].parentNode !== grid) continue;
      var c = categoria(arts[i]);
      (c === 'Conjuntos' ? conj : c === 'Camisetas' ? cami : otros).push(arts[i]);
    }
    var hayCami = cami.some(visible);
    var s = doc.getElementById('lk-perchero');
    if (!hayCami) { if (s) s.style.display = 'none'; return; }
    if (!s || s.parentNode !== grid) {
      if (s) s.parentNode.removeChild(s);
      s = seccion(doc);
      grid.insertBefore(s, cami[0]);
    }
    if (s.style.display === 'none') s.style.display = '';
    // ¿ya está en orden? (conjuntos, perchero, camisetas, otros)
    var quiere = conj.concat([s], cami, otros), ok = true, k = 0;
    for (var n = grid.firstElementChild; n; n = n.nextElementSibling) {
      if (quiere.indexOf(n) < 0) continue;
      if (n !== quiere[k]) { ok = false; break; }
      k++;
    }
    if (ok) return;
    // se mueven las tarjetas alrededor del perchero (el perchero no se mueve, así no se recarga)
    conj.forEach(function (a) { grid.insertBefore(a, s); });
    var ref = s.nextSibling;
    cami.concat(otros).forEach(function (a) { grid.insertBefore(a, ref); ref = a.nextSibling; });
  }

  // ---------- mensajes del perchero ----------
  var escuchando = [];
  function escuchar(doc) {
    var W = doc.defaultView;
    if (!W || escuchando.indexOf(W) >= 0) return;
    escuchando.push(W);
    W.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.lk === 'agregar') agregar(doc, d.nombre, d.talla, e.source);
      else if (d.lk === 'ver') ver(doc, d.nombre);
    });
  }
  function tarjeta(doc, nombre) {
    var arts = doc.querySelectorAll('article');
    for (var i = 0; i < arts.length; i++) {
      var h = arts[i].querySelector('h1,h2,h3');
      if (h && txt(h).toLowerCase() === String(nombre).toLowerCase()) return arts[i];
    }
    return null;
  }
  function boton(raiz, texto) {
    var bs = raiz.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) if (txt(bs[i]) === texto) return bs[i];
    return null;
  }
  function esperar(fn, ms, listo) {
    var t0 = Date.now();
    (function vuelta() {
      var r = fn();
      if (r) return listo(r);
      if (Date.now() - t0 > ms) return listo(null);
      setTimeout(vuelta, 60);
    })();
  }
  function responder(fuente, msg) { try { fuente.postMessage(msg, '*'); } catch (e) {} }
  function agregar(doc, nombre, talla, fuente) {
    var a = tarjeta(doc, nombre);
    var b = a && boton(a, 'Elegir talla');
    if (!b) return responder(fuente, { lk: 'nohay' });
    b.click();
    esperar(function () {
      var ds = doc.querySelectorAll('[role="dialog"],dialog');
      for (var i = 0; i < ds.length; i++) {
        var h = ds[i].querySelector('h1,h2,h3');
        if (h && txt(h).toLowerCase() === nombre.toLowerCase()) return ds[i];
      }
      return null;
    }, 3000, function (dlg) {
      if (!dlg) return responder(fuente, { lk: 'nohay' });
      var bt = null, bs = dlg.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) {
        var t = (bs[i].firstChild && bs[i].firstChild.nodeType === 3 ? bs[i].firstChild.nodeValue : txt(bs[i])).trim();
        if (t === String(talla)) { bt = bs[i]; break; }
      }
      // Pregunta al inventario (stock.js) aunque el botón aún no esté tachado
      var hay = null;
      try { if (window.__lkStockTalla) hay = window.__lkStockTalla(nombre, talla); } catch (e) {}
      if (!bt || bt.disabled || hay === 0) {
        var x = boton(dlg, '×') || dlg.querySelector('[aria-label="Cerrar"]');
        if (x) x.click();
        return responder(fuente, { lk: bt ? 'agotada' : 'nohay' });
      }
      bt.click();
      setTimeout(function () {
        var add = boton(dlg, 'Agregar al carrito');
        if (!add) return responder(fuente, { lk: 'nohay' });
        add.click();
        responder(fuente, { lk: 'agregado' });
      }, 120);
    });
  }
  function ver(doc, nombre) {
    var a = tarjeta(doc, nombre);
    if (!a) return;
    a.scrollIntoView({ behavior: 'smooth', block: 'center' });
    a.classList.add('lk-resalta');
    setTimeout(function () { a.classList.remove('lk-resalta'); }, 2200);
  }

  // ---------- vigilancia ----------
  function docs() {
    var out = [document];
    var fr = document.querySelectorAll('iframe');
    for (var i = 0; i < fr.length; i++) {
      try { var d = fr[i].contentDocument; if (d && d.body) out.push(d); } catch (e) {}
    }
    return out;
  }
  var vigilados = [], pendiente = false;
  function pedir() {
    if (pendiente) return;
    pendiente = true;
    setTimeout(function () {
      pendiente = false;
      docs().forEach(function (doc) {
        if (vigilados.indexOf(doc) < 0) {
          vigilados.push(doc);
          try { new MutationObserver(pedir).observe(doc.body, { childList: true, subtree: true }); } catch (e) {}
        }
        try { ordenar(doc); } catch (e) {}
      });
    }, 60);
  }
  pedir();
  setInterval(pedir, 1500);

  // Liberar memoria: al salir de la página o ir a la ciudad, se apaga el perchero 3D
  function apagar() {
    docs().forEach(function (doc) {
      var s = doc.getElementById('lk-perchero');
      var f = s && s.querySelector('iframe');
      if (f) { try { f.srcdoc = ''; f.removeAttribute('srcdoc'); f.src = 'about:blank'; } catch (e) {} if (f.parentNode) f.parentNode.removeChild(f); }
      if (s) s.parentNode.removeChild(s);
    });
  }
  window.addEventListener('pagehide', apagar);

  // Pestaña en segundo plano (otra pestaña, otra app): el perchero suelta su 3D para no gastar
  // la memoria del celular o del iPad, y vuelve solo al regresar. El espacio queda del mismo alto.
  var dormido = false;
  function dormir() {
    dormido = true;
    docs().forEach(function (doc) {
      var s = doc.getElementById('lk-perchero'), f = s && s.querySelector('iframe');
      if (!f) return;
      s.style.minHeight = s.offsetHeight + 'px';
      try { f.removeAttribute('srcdoc'); f.src = 'about:blank'; } catch (e) {}
      if (f.parentNode) f.parentNode.removeChild(f);
    });
  }
  function despertar() {
    if (!dormido) return;
    dormido = false;
    docs().forEach(function (doc) {
      var s = doc.getElementById('lk-perchero');
      if (!s || s.querySelector('iframe')) return;
      var W = doc.defaultView, f = doc.createElement('iframe');
      f.title = 'Perchero de camisetas';
      f.setAttribute('loading', 'eager');
      s.appendChild(f);
      f.addEventListener('load', function () { s.style.minHeight = ''; var r = s.getBoundingClientRect(); avisar(s, r.bottom > -150 && r.top < ((W && W.innerHeight) || 800) + 150); });
      traerPerchero(function (h) { f.srcdoc = h; });
    });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) dormir(); else despertar(); });
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="/ciudad"]');
    if (a) apagar();
  }, true);
  var enlazados = [];
  setInterval(function () {
    docs().forEach(function (doc) {
      if (doc === document || enlazados.indexOf(doc) >= 0) return;
      enlazados.push(doc);
      doc.addEventListener('click', function (e) {
        var a = e.target && e.target.closest && e.target.closest('a[href*="/ciudad"]');
        if (a) apagar();
      }, true);
    });
  }, 1500);
})();
