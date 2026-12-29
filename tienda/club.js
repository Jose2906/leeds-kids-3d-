/* Leeds Kid's · Mensaje de bienvenida: la persona deja sus datos y se le habilita el juego de las 5 monedas.
   - Sale una sola vez a quien ya dejó sus datos (localStorage "lk-club"). Si lo cierra sin llenarlo, vuelve a salir a los 3 días.
   - La barra de arriba queda siempre: dice dónde se juega.
   - Los datos van al servicio de pagos (/club/entrar). De ahí la app los pasa al CRM y manda el correo. */
(function () {
  if (window.__lkClub || /^\/ciudad/i.test(location.pathname)) return;
  var API = 'https://leeds-pagos.leedstienda.workers.dev/club/', K = 'lk-club', KNO = 'lk-club-no', CIUDAD = 'https://leedskids.com.co/ciudad', DIAS = 3;
  var get = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var ya = function () { var o = get(K); return o && o.t ? o : null; };
  var manda = function (r, o) {
    return fetch(API + r, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: true })
      .then(function (x) { return x.json().then(function (d) { d.__st = x.status; return d; }); });
  };
  // El enlace del correo trae ?club=…: así la persona queda reconocida también en otro celular
  var Q = new URLSearchParams(location.search), qc = Q.get('club');
  if (qc && /^[a-f0-9]{32}$/.test(qc) && !ya()) set(K, { t: qc });

  var CSS = '#lkcBarra{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;box-sizing:border-box;border:0;background:#141414;color:#fff;font:inherit;font-size:.92rem;font-weight:700;line-height:1.25;padding:9px 14px;min-height:46px;cursor:pointer;text-align:left}' +
    '#lkcBarra b{color:#ffd34d}#lkcBarra span.ir{flex:none;background:#ffd34d;color:#141414;border-radius:999px;padding:6px 14px;font-weight:800}' +
    '#lkc{position:fixed;inset:0;z-index:110;background:rgba(10,10,10,.62);display:grid;place-items:center;padding:14px;overflow:auto}' +
    '#lkc .c{position:relative;background:#fff;color:#141414;border-radius:24px;width:min(430px,100%);overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.45);animation:lkcE .35s cubic-bezier(.2,.8,.3,1)}' +
    '@keyframes lkcE{from{transform:translateY(26px);opacity:0}}@keyframes lkcG{0%,100%{transform:rotateY(0)}50%{transform:rotateY(180deg)}}' +
    '#lkc .a{background:#141414;color:#fff;text-align:center;padding:24px 20px 20px}' +
    '#lkc .m{display:flex;justify-content:center;gap:9px;margin-bottom:12px}#lkc .m i{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b0,#f6c12b 55%,#b97a00);box-shadow:inset 0 0 0 2.5px #8a5a00;display:grid;place-items:center;color:#8a5a00;font:900 15px/1 Arial;font-style:normal;animation:lkcG 3s ease-in-out infinite}' +
    '#lkc .m i:nth-child(2){animation-delay:.2s}#lkc .m i:nth-child(3){animation-delay:.4s}#lkc .m i:nth-child(4){animation-delay:.6s}#lkc .m i:nth-child(5){animation-delay:.8s}' +
    '#lkc h2{margin:0;color:#fff;font-size:1.08rem;font-weight:700;letter-spacing:0;line-height:1.25;text-transform:none}#lkc h2 strong{display:block;color:#ffd34d;font-size:clamp(3.1rem,17vw,4.3rem);font-weight:900;line-height:.98;letter-spacing:-.03em;margin:4px 0 6px}' +
    '#lkc .a p{margin:0;font-size:.95rem;line-height:1.4;color:#e9e9e9}' +
    '#lkc form,#lkc .f{padding:18px 20px 20px;display:grid;gap:11px;margin:0}#lkc label{display:grid;gap:4px;font-size:.86rem;font-weight:700}' +
    '#lkc input[type=text],#lkc input[type=email],#lkc input[type=tel]{font:inherit;font-size:16px;font-weight:400;min-height:46px;width:100%;box-sizing:border-box;padding:9px 13px;border:1.5px solid #cfcfcf;border-radius:12px;background:#fff;color:#141414}#lkc input:focus{outline:3px solid #ffd34d;border-color:#141414}' +
    '#lkc .ok{border:0;border-radius:999px;background:#141414;color:#fff;font:inherit;font-weight:800;font-size:1.05rem;min-height:52px;padding:10px 18px;cursor:pointer;display:grid;place-items:center;text-decoration:none;text-align:center}#lkc .ok:disabled{opacity:.6}' +
    '#lkc .au{display:flex;gap:10px;align-items:flex-start;font-weight:400;font-size:.8rem;line-height:1.4;color:#444}#lkc .au input{width:21px;height:21px;flex:none;margin:0;accent-color:#141414}#lkc .au a{color:#141414}' +
    '#lkc .er{margin:0;color:#b3261e;font-weight:700;font-size:.88rem}#lkc .no{border:0;background:none;font:inherit;font-size:.88rem;color:#555;text-decoration:underline;min-height:40px;cursor:pointer}' +
    '#lkc .x{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;border-radius:50%;background:none;color:#fff;font-size:26px;line-height:1;cursor:pointer}' +
    '#lkc ol{margin:0;padding:0;list-style:none;display:grid;gap:10px;font-size:.96rem;line-height:1.4}#lkc ol li{display:flex;gap:11px}#lkc ol b.n{flex:none;width:27px;height:27px;border-radius:50%;background:#ffd34d;display:grid;place-items:center;font-size:.9rem}' +
    '#lkc small{color:#555;font-size:.78rem;line-height:1.4;text-align:center}@media (prefers-reduced-motion:reduce){#lkc .c,#lkc .m i{animation:none}}';
  var MON = '<div class="m" aria-hidden="true"><i>★</i><i>★</i><i>★</i><i>★</i><i>★</i></div>';
  var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var doc = null, antes = null;

  function cerrar() { var f = doc && doc.getElementById('lkc'); if (f) f.remove(); try { antes && antes.focus({ preventScroll: true }); } catch (e) {} }
  function caja(h, nombre) {
    cerrar(); antes = doc.activeElement;
    var f = doc.createElement('div'); f.id = 'lkc'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-label', nombre);
    f.innerHTML = '<div class="c"><button type="button" class="x" aria-label="Cerrar">×</button>' + h + '</div>';
    f.addEventListener('click', function (e) { if (e.target === f || e.target.closest('.x,.no')) { if (!ya()) set(KNO, Date.now()); cerrar(); } });
    doc.body.appendChild(f); return f;
  }
  function jugar(nom) {
    var f = caja('<div class="a">' + MON + '<h2>' + (nom ? '¡Listo, ' + esc(nom) + '!' : '¡Ya puedes jugar!') + '<strong style="font-size:2.3rem;margin-top:8px">A JUGAR</strong></h2></div>' +
      '<div class="f"><ol><li><b class="n">1</b><span>Entra a la <b>Ciudad Leeds</b> y busca las 5 monedas doradas.</span></li>' +
      '<li><b class="n">2</b><span>Guarda tu cajita sorpresa con <b>este mismo celular</b>.</span></li>' +
      '<li><b class="n">3</b><span>Elige tus prendas y abre la cajita en tu carrito para ver tu descuento.</span></li></ol>' +
      '<a class="ok" href="' + CIUDAD + '" target="_top">Jugar ahora</a>' + (nom ? '<small>También te mandamos estos pasos al correo.</small>' : '') + '<button type="button" class="no">Ver primero la tienda</button></div>', 'Ya puedes jugar');
    f.querySelector('.ok').focus({ preventScroll: true });
  }
  function pedir() {
    var f = caja('<div class="a">' + MON + '<h2>Juega y gana hasta<strong>50%</strong>de descuento</h2></div>' +
      '<form novalidate><p style="margin:0;font-size:.95rem;line-height:1.4">Déjanos tus datos y te habilitamos el juego. <b>Todos ganan: mínimo 10%.</b></p>' +
      '<label>Nombre<input type="text" name="nombre" autocomplete="name" maxlength="60"></label>' +
      '<label>Correo<input type="email" name="correo" autocomplete="email" inputmode="email" maxlength="100"></label>' +
      '<label>Celular (WhatsApp)<input type="tel" name="tel" autocomplete="tel" inputmode="tel" maxlength="16" placeholder="300 123 4567"></label>' +
      '<label class="au"><input type="checkbox" name="si"><span>Soy mayor de edad y autorizo a Leeds Kid\'s a guardar mis datos y a escribirme sobre el juego, mis compras y promociones. <a href="#" data-lk="datos">Ver política</a></span></label>' +
      '<p class="er" role="alert" hidden></p><button class="ok" type="submit">Quiero jugar</button>' +
      '<small>Los premios del 50% son limitados y valen para 2 prendas. Máximo 2 jugadas por persona. El descuento vale pagando en línea.</small></form>', 'Juega y gana hasta 50% de descuento');
    var F = f.querySelector('form'), er = f.querySelector('.er'), ok = f.querySelector('.ok');
    var mal = function (t, c) { er.hidden = false; er.textContent = t; if (c) c.focus(); };
    F.addEventListener('submit', function (e) {
      e.preventDefault(); er.hidden = true;
      var n = F.nombre.value.trim().replace(/\s+/g, ' '), c = F.correo.value.trim().toLowerCase(), t = F.tel.value.replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '');
      if (n.length < 2) return mal('Escribe tu nombre.', F.nombre);
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(c)) return mal('Revisa tu correo: ahí te llegan los pasos.', F.correo);
      if (!/^3\d{9}$/.test(t)) return mal('Escribe tu celular: 10 números, empieza por 3.', F.tel);
      if (!F.si.checked) return mal('Marca la casilla para poder habilitarte el juego.', F.si);
      ok.disabled = true; ok.textContent = 'Habilitando…';
      manda('entrar', { nombre: n, correo: c, tel: t, acepta: 1 }).then(function (d) {
        if (!d.tok) throw d;
        set(K, { t: d.tok, n: n.split(' ')[0], tel: t }); barra(); jugar(n.split(' ')[0]);
        try { window.fbq && window.__lkConsent && window.__lkConsent() && window.fbq('track', 'CompleteRegistration'); } catch (x) {}
      }).catch(function (d) { ok.disabled = false; ok.textContent = 'Quiero jugar'; mal((d && d.error) || 'No pudimos guardar tus datos. Revisa tu conexión e intenta otra vez.'); });
    });
  }
  function barra() {
    var b = doc.getElementById('lkcBarra');
    if (!b) { b = doc.createElement('button'); b.type = 'button'; b.id = 'lkcBarra'; doc.body.insertBefore(b, doc.body.firstChild); b.onclick = function () { ya() ? jugar() : pedir(); }; }
    b.innerHTML = ya() ? '<span>Busca las 5 monedas y gana <b>hasta 50%</b></span><span class="ir">Jugar</span>' : '<span>Juega y gana <b>hasta 50% de descuento</b></span><span class="ir">Participar</span>';
  }
  // El mensaje sale solo cuando no estorba: ya se decidió lo de las cookies, no hay otra ventana abierta ni un pago o carrito en curso
  function toca() {
    if (ya() || get('lk-caja') || Q.get('id') || Q.get('lk_caja') || Date.now() - (+get(KNO) || 0) < DIAS * 864e5) return false;
    try { if (!localStorage.getItem('lkCookies')) return false; } catch (e) { return false; }
    var ab = doc.querySelector('#lklCk,#lklFondo,#lkRegaloShow'), pm = doc.getElementById('pm');
    var cc = doc.getElementById('cartCount'), foco = doc.activeElement;
    // Con algo en el carrito (o llenando un dato) nunca se interrumpe la compra
    if (parseInt(cc && cc.textContent, 10) > 0 || doc.querySelector('#payOnline,#f-nombre,#cartBody .line') || (foco && /^(INPUT|TEXTAREA|SELECT)$/.test(foco.tagName))) return false;
    return !ab && !(pm && !pm.hidden);
  }
  function mira() {
    var f = document.getElementById('leeds-kids-tienda'), d = null; try { d = f && f.contentDocument; } catch (e) {}
    if (!d || !d.body || !d.querySelector('footer.site') || d === doc) return;
    doc = d; var s = d.createElement('style'); s.textContent = CSS; d.head.appendChild(s); barra();
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.getElementById('lkc') && !d.getElementById('lklFondo')) { if (!ya()) set(KNO, Date.now()); cerrar(); } });
    if (qc && ya()) return jugar();
    var n = 0, iv = setInterval(function () { n = toca() ? n + 1 : 0; if (n >= 3) { clearInterval(iv); pedir(); } }, 500);
  }
  window.__lkClub = {
    // La persona abrió el pago con sus datos: queda anotada como "a punto de comprar" (si paga, la app la pasa a "Compró")
    casi: function (o) { try { manda('casi', o).catch(function () {}); } catch (e) {} }
  };
  mira(); setInterval(mira, 1000);
})();
