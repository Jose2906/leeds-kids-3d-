/* Leeds Kid's · Stock real por talla en la tienda (leedskids.com.co)
   Lee el inventario (app "Leeds Kids · Control", hoja productos) desde el enlace de solo lectura
   y lo aplica sobre la tienda:
   - talla sin unidades: tachada, "Agotada" y no se puede elegir
   - talla con 1 o 2 unidades: "¡Últimas!"
   - producto sin unidades en ninguna talla: se oculta
   Los productos que no están en MAPA se dejan como están.
   Para probar sin activarlo para todos: leedskids.com.co/?stock=1  (y ?stock=0 para quitar la prueba) */
(function () {
  if (window.__lkStock) return;
  window.__lkStock = 1;
  if (/^\/ciudad/i.test(location.pathname)) return; // la ciudad 3D no se toca

  var ACTIVO = false; // true = visible para todos los clientes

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
  var cargadoEn = 0;
  var cargando = false;

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function txt(el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim(); }

  function cargar() {
    if (cargando) return;
    cargando = true;
    var cb = '__lkStockCb' + Date.now();
    var s = document.createElement('script');
    var t = setTimeout(fin, 15000);
    function fin() {
      cargando = false;
      clearTimeout(t);
      try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      if (s.parentNode) s.parentNode.removeChild(s);
    }
    window[cb] = function (d) {
      try {
        var m = {};
        ((d && d.p) || []).forEach(function (p) { if (p && p.id) m[p.id] = p.stock || {}; });
        S = m;
        cargadoEn = Date.now();
      } catch (e) {}
      fin();
      pedir();
    };
    s.onerror = fin;
    s.src = API + '?callback=' + cb + '&_=' + Date.now();
    (document.head || document.documentElement).appendChild(s);
  }

  // Unidades por talla de un producto de la web; null si no está enlazado o no hay datos
  function info(nombre) {
    var k = norm(nombre);
    var id = MAPA[k];
    if (!id || !S || !S[id]) return null;
    var st = S[id], u = {}, tot = 0, disp = [];
    TALLAS.forEach(function (t) {
      var n = Math.max(0, Number(st[t]) || 0);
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
    Object.keys(MAPA).forEach(function (k) {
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

  function aplicarDoc(doc) {
    if (!doc || !doc.body) return;
    ponerEstilo(doc);
    if (!S) {
      // Mientras carga: igual se quita la frase de "5 unidades"
      var ds0 = doc.querySelectorAll('[role="dialog"],dialog');
      for (var z = 0; z < ds0.length; z++) {
        var ps0 = ds0[z].querySelectorAll('p');
        for (var y = 0; y < ps0.length; y++) if (/unidades disponibles/i.test(ps0[y].textContent) && ps0[y].style.display !== 'none') ps0[y].style.display = 'none';
      }
      return;
    }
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

  var vigilados = [];
  function vigilar(doc) {
    if (vigilados.indexOf(doc) >= 0) return;
    vigilados.push(doc);
    try {
      new MutationObserver(pedir).observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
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
