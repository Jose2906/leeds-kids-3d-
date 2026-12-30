/* Leeds Kid's · Políticas de la tienda y aviso de cookies.
   Pone los enlaces en el pie de página, el texto de cada política y el aviso de cookies.
   Otros scripts (el píxel) preguntan con window.__lkConsent() y escuchan el evento "lk-consent". */
(function () {
  if (window.__lkLegal) return;
  window.__lkLegal = 1;
  if (/^\/ciudad/i.test(location.pathname)) return;

  var CLAVE = 'lkCookies', memoria = '';
  function lee() { try { return localStorage.getItem(CLAVE) || memoria; } catch (e) { return memoria; } }
  function guarda(v) {
    memoria = v; try { localStorage.setItem(CLAVE, v); sessionStorage.setItem(VISITA, Date.now()); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('lk-consent', { detail: v })); } catch (e) {}
  }
  // El aviso sale en cada visita: al abrir la tienda, o al volver 30 minutos después de responder. Mientras la persona no cambie
  // su respuesta vale la última que dio. No sale al volver de pagar (?id=…), para no tapar la confirmación de la compra.
  var VISITA = 'lkVisita', MEDIA_HORA = 18e5, visitaNueva = (function () {
    try {
      // La tienda borra el ?id= de la dirección apenas lo lee: se mira con cuál se abrió la página
      var nav = performance.getEntriesByType('navigation')[0], entro = location.search + ' ' + (nav ? nav.name : '');
      var u = +sessionStorage.getItem(VISITA) || 0; // se anota al responder: si recarga sin responder, el aviso vuelve a salir (y el juego espera)
      return Date.now() - u > MEDIA_HORA && !/[?&]id=/.test(entro);
    } catch (e) { return false; }
  })();
  window.__lkConsent = function () { return lee() === 'todas'; };

  var CORREO = '<a href="mailto:leedstienda@gmail.com">leedstienda@gmail.com</a>';
  var WA = '<a href="https://wa.me/573239029494" target="_blank" rel="noopener">WhatsApp 323 902 9494</a>';
  var TEXTOS = [
    ['cambios', 'Cambios y devoluciones',
      '<h4>Cambio de talla</h4><ul><li>Tienes <b>5 días hábiles</b> desde que recibes tu pedido.</li>' +
      '<li>La prenda debe estar sin uso, sin lavar y con sus etiquetas.</li><li>El envío del cambio lo paga el cliente.</li></ul>' +
      '<h4>Devolución del dinero (derecho de retracto)</h4><ul><li>Si te arrepientes de la compra, tienes <b>5 días hábiles</b> desde que la recibes para devolverla.</li>' +
      '<li>La prenda debe volver en las mismas condiciones en que la recibiste. El envío de devolución lo paga el cliente.</li>' +
      '<li>Te devolvemos todo lo que pagaste, máximo en <b>15 días calendario</b> desde que nos avisas y cumples con la devolución.</li></ul>' +
      '<h4>Si tu prenda llega con un defecto</h4><ul><li>Revísala apenas la recibas y escríbenos con una foto, sin usarla ni lavarla.</li>' +
      '<li>Te la cambiamos o te devolvemos el dinero. <b>El envío lo pagamos nosotros.</b></li><li>Si descubres el defecto después, te cubre la garantía.</li></ul>' +
      '<h4>¿Cómo lo pido?</h4><p>Escríbenos a ' + CORREO + ' o por ' + WA + ' con tu nombre y el número de tu pedido.</p>'],
    ['garantia', 'Garantía',
      '<p>Todas las prendas tienen <b>30 días hábiles</b> de garantía por defectos de fábrica, desde el día en que las recibes, aunque ya las hayas usado.</p>' +
      '<h4>Qué cubre</h4><ul><li>Costuras que se abren solas.</li><li>Estampados que se despegan aunque la prenda se haya lavado bien.</li><li>Otras fallas de la tela o de la confección.</li></ul>' +
      '<h4>Qué no cubre</h4><ul><li>Desgaste normal por el uso.</li><li>Manchas, rotos o quemaduras.</li><li>Daños por no seguir las instrucciones de lavado de la etiqueta.</li></ul>' +
      '<p>Escríbenos a ' + CORREO + ' con fotos y el número de tu pedido. Si la garantía aplica, el envío lo pagamos nosotros.</p>'],
    ['envios', 'Envíos y entregas',
      '<ul><li><b>Cali:</b> hasta 2 días hábiles.</li><li><b>Otras ciudades de Colombia:</b> hasta 5 días hábiles.</li></ul>' +
      '<p>El tiempo se cuenta desde que se confirma tu pago.</p><p>El envío cuesta <b>$12.000</b> a cualquier ciudad y es <b>gratis</b> si tu compra supera $250.000.</p>' +
      '<p>Cuando tu pedido salga, te mandamos al correo la transportadora y el número de guía.</p>'],
    ['datos', 'Tratamiento de datos personales',
      '<p><b>Responsable:</b> Diana Catalina Franklin Hoyos (Leeds Kid\'s), NIT 41.959.858-8, Calle 13 # 6-85, Cali. ' + CORREO + '.</p>' +
      '<h4>Qué datos pedimos</h4><p>Nombre, celular, correo, ciudad, dirección y, si quieres factura a tu nombre, tu cédula. Los datos de tu tarjeta o banco los recibe la pasarela de pagos; nosotros no los vemos ni los guardamos.</p>' +
      '<p>Para habilitarte el juego de las 5 monedas de la Ciudad Leeds te pedimos nombre, correo y celular. Al jugar anotamos también el equipo y la conexión desde donde juegas. El regalo se usa con ese mismo WhatsApp en tu pedido.</p>' +
      '<h4>Para qué los usamos</h4><ul><li>Procesar tu pago y entregar tu pedido.</li><li>Hacer tu factura.</li><li>Avisarte cómo va tu pedido.</li><li>Atender cambios, garantías y reclamos.</li><li>Habilitarte el juego y mandarte los pasos al correo.</li><li>Escribirte sobre promociones, si lo autorizaste. Puedes pedir que no te escribamos más cuando quieras.</li><li>Ayudarte a terminar tu compra si abriste el pago.</li><li>Entregar tu regalo del juego de las monedas y cuidar que cada persona juegue máximo 2 veces.</li></ul>' +
      '<h4>Con quién los compartimos</h4><p>Solo con quienes nos ayudan a cumplir tu pedido: Wompi (pagos), la transportadora, Siigo y la DIAN (facturación) y los proveedores de tecnología de la tienda, que pueden guardar la información fuera de Colombia. Si aceptas las cookies de publicidad, Meta (Facebook e Instagram) recibe datos de tu visita. No vendemos tus datos.</p>' +
      '<h4>Tus derechos</h4><p>Puedes conocer, actualizar, corregir o pedir que borremos tus datos, pedir prueba de tu autorización y retirarla cuando quieras. Escríbenos a ' + CORREO + '. Respondemos las consultas en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles. También puedes presentar una queja ante la Superintendencia de Industria y Comercio.</p>' +
      '<p>Las compras las deben hacer personas mayores de edad. No pedimos datos de niños.</p><p>Guardamos tus datos mientras sean necesarios para estos fines y por el tiempo que exija la ley.</p>' +
      '<p><b>Datos del juego:</b> en el servicio del juego, tus datos y tu conexión se borran a los 30 días. Tu nombre, celular y correo quedan en nuestra lista de clientes hasta que pidas borrarlos. Del juego solo queda una huella que no permite leer ni recuperar el número; se conserva para que nadie juegue más de 2 veces.</p>' +
      '<p>Vigente desde diciembre de 2026.</p>'],
    ['cookies', 'Cookies',
      '<p>Son datos pequeños que la página guarda en tu celular o computador.</p><h4>Necesarias</h4><p>Hacen funcionar la tienda: guardan tu carrito, tu correo y tu cédula para no pedirlos otra vez, y el pago en curso.</p>' +
      '<h4>Medición y publicidad</h4><p>Sirven para saber qué prendas gustan más y mostrarte anuncios de Leeds Kid\'s en Facebook e Instagram (Meta). <b>Solo las usamos si las aceptas.</b></p>' +
      '<p>Puedes cambiar tu decisión cuando quieras:</p><p><button type="button" class="lkl-b" data-lk-cambiar>Cambiar mi decisión</button></p>']
  ];

  var CSS = '.lkl-pie{border-top:1px solid #ffffff2e;padding:22px 0 90px;font-size:.88rem;line-height:1.6}' +
    '.lkl-pie nav{display:flex;flex-wrap:wrap;gap:4px 22px;margin-bottom:12px}' +
    '.lkl-pie nav a,.lkl-pie nav button{color:inherit;background:none;border:0;padding:8px 0;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.lkl-pie p{margin:0;opacity:.75}.lkl-pie p a{color:inherit}' +
    '.lkl-fondo{position:fixed;inset:0;background:rgba(10,10,10,.5);z-index:120;display:grid;place-items:center;padding:16px}' +
    '.lkl-caja{background:#fff;color:#141414;border-radius:20px;width:min(680px,100%);max-height:min(86vh,100%);display:flex;flex-direction:column;overflow:hidden}' +
    '.lkl-caja header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid #e6e6e6}' +
    '.lkl-caja h3{margin:0;font-size:1.25rem;font-weight:900}.lkl-x{border:0;background:#f3f3f3;width:44px;height:44px;border-radius:50%;font-size:1.3rem;flex:none;cursor:pointer}' +
    '.lkl-txt{overflow:auto;padding:6px 22px 24px;line-height:1.6}.lkl-txt h4{margin:20px 0 6px;font-size:1rem}.lkl-txt p{margin:10px 0}.lkl-txt ul{margin:0;padding-left:20px}.lkl-txt li{margin:4px 0}.lkl-txt a{color:#b8232b}' +
    '.lkl-b{min-height:44px;border-radius:999px;border:1.5px solid #141414;background:#fff;color:#141414;padding:10px 20px;font:inherit;font-weight:700;cursor:pointer}' +
    '.lkl-ck{position:fixed;inset:0;z-index:110;display:grid;place-items:center;padding:20px;background:rgba(10,10,10,.45);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px)}' +
    '.lkl-ck-caja{width:min(420px,100%);background:#fff;color:#141414;border-radius:22px;padding:28px 22px 18px;box-shadow:0 12px 60px rgba(0,0,0,.35);text-align:center;font-size:1rem;line-height:1.5}' +
    '.lkl-ck h3{margin:0 0 8px;font-size:1.3rem;font-weight:900}.lkl-ck p{margin:0 0 18px}.lkl-ck a{color:inherit}' +
    '.lkl-ck .lkl-si{display:block;width:100%;min-height:54px;background:#141414;color:#fff;border-color:#141414;font-size:1.08rem}' +
    '.lkl-ck .lkl-no{display:block;margin:12px auto 0;background:none;border:0;padding:8px;font:inherit;font-size:.84rem;color:#6b6b6b;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    '.lkl-aut{font-size:.82rem;color:#6b6b6b;margin:0 0 10px;line-height:1.45}.lkl-aut a{color:inherit}';

  function abrir(doc, id) {
    cerrar(doc);
    var t = TEXTOS.filter(function (x) { return x[0] === id; })[0]; if (!t) return;
    var antes = doc.activeElement, f = doc.createElement('div'); f.className = 'lkl-fondo'; f.id = 'lklFondo';
    f.innerHTML = '<div class="lkl-caja" role="document" aria-label="' + t[1] + '"><header><h3>' + t[1] + '</h3><button type="button" class="lkl-x" aria-label="Cerrar">×</button></header><div class="lkl-txt" tabindex="0">' + t[2] + '</div></div>';
    doc.body.appendChild(f); f.__antes = antes;
    f.addEventListener('click', function (e) {
      if (e.target === f || e.target.closest('.lkl-x')) return cerrar(doc);
      if (e.target.closest('[data-lk-cambiar]')) { cerrar(doc); aviso(doc, true); }
    });
    f.querySelector('.lkl-x').focus();
  }
  function cerrar(doc) {
    var f = doc.getElementById('lklFondo'); if (!f) return;
    f.parentNode.removeChild(f); try { f.__antes && f.__antes.focus({ preventScroll: true }); } catch (e) {}
  }
  function aviso(doc, otra) {
    if (doc.getElementById('lklCk') || (!otra && lee() && !visitaNueva)) return;
    visitaNueva = false;
    // Aviso en el centro de la pantalla, con la tienda borrosa detrás, hasta que la persona elige
    var c = doc.createElement('section'); c.className = 'lkl-ck'; c.id = 'lklCk'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'Aviso de cookies');
    c.innerHTML = '<div class="lkl-ck-caja"><h3>Bienvenido a Leeds Kid\'s</h3>' +
      '<p>Usamos cookies necesarias para que la tienda funcione. Con tu permiso, también para medir visitas y mostrarte anuncios. <a href="#" data-lk="cookies">Ver más</a></p>' +
      '<button type="button" class="lkl-b lkl-si" data-v="todas">Aceptar cookies</button>' +
      '<button type="button" class="lkl-no" data-v="necesarias">Solo necesarias</button></div>';
    c.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) { guarda(b.getAttribute('data-v')); c.parentNode.removeChild(c); } });
    doc.body.appendChild(c);
    try { c.querySelector('.lkl-si').focus({ preventScroll: true }); } catch (e) {}
  }
  function autoriza(doc) {
    var foot = doc.getElementById('cartFoot'), b = doc.getElementById('payOnline') || doc.getElementById('sendWA');
    if (!foot || !b || foot.querySelector('.lkl-aut')) return;
    var p = doc.createElement('p'); p.className = 'lkl-aut';
    p.innerHTML = 'Al enviar tu pedido o pagar autorizas el <a href="#" data-lk="datos">tratamiento de tus datos</a> y aceptas la política de <a href="#" data-lk="cambios">cambios y devoluciones</a>.';
    foot.insertBefore(p, foot.firstChild);
  }
  function poner(doc) {
    var pie = doc.querySelector('footer.site'); if (!pie || doc.__lkLegal) return;
    doc.__lkLegal = 1;
    var st = doc.createElement('style'); st.textContent = CSS; doc.head.appendChild(st);
    var d = doc.createElement('div'); d.className = 'lkl-pie';
    d.innerHTML = '<div style="max-width:1280px;margin:0 auto;padding:0 16px"><nav aria-label="Políticas">' + TEXTOS.map(function (t) { return '<button type="button" data-lk="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
      '<a href="https://www.sic.gov.co" target="_blank" rel="noopener">Superintendencia de Industria y Comercio</a></nav>' +
      '<p>Diana Catalina Franklin Hoyos · NIT 41.959.858-8 · Calle 13 # 6-85, Cali · ' + CORREO + '</p></div>';
    pie.appendChild(d);
    doc.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-lk]'); if (a) { e.preventDefault(); abrir(doc, a.getAttribute('data-lk')); } });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.getElementById('lklFondo')) { e.stopImmediatePropagation(); cerrar(doc); } }, true);
    var fr = doc.querySelectorAll('span');
    for (var i = 0; i < fr.length; i++) if (/^No se despegan ni se agrietan\.?$/i.test(fr[i].textContent.trim())) fr[i].textContent = 'Estampado de alta calidad';
    aviso(doc);
    var foot = doc.getElementById('cartFoot');
    if (foot) { new (doc.defaultView.MutationObserver)(function () { autoriza(doc); }).observe(foot, { childList: true }); autoriza(doc); }
  }
  function mira() {
    var f = document.getElementById('leeds-kids-tienda');
    try { if (f && f.contentDocument && f.contentDocument.body) poner(f.contentDocument); } catch (e) {}
    poner(document);
  }
  mira(); setInterval(mira, 1000);

  // Mensaje de bienvenida y barra del juego (club.js, en la misma carpeta que este archivo)
  var yo = document.querySelector('script[src*="/tienda/legal.js"]');
  if (!document.querySelector('script[src*="/tienda/club.js"]')) {
    var sc = document.createElement('script'); sc.async = true;
    sc.src = yo ? yo.src.replace(/legal\.js.*$/, 'club.js') : 'https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@main/tienda/club.js';
    document.head.appendChild(sc);
  }
})();
