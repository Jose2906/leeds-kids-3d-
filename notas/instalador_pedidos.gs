// Instalador versión 58: sube el micrófono arriba (ya no tapa "Cierre de caja") y revisa que el Stock guarde la cédula. Se borra solo al terminar.
function instalarPedidos() {
  if (false) DriveApp.getRootFolder();
  var PASOS = {"57": {"Código": [], "Index": [["Guardado en tu Google · versión 57'", "Guardado en tu Google · versión 58'"], ["<button id=\"vozfab\" aria-label=\"Vender por voz\" title=\"Vender por voz\" style=\"position:fixed;right:16px;bottom:calc(92px + env(safe-area-inset-bottom));width:60px;height:60px;border-radius:50%;border:0;background:var(--acc);color:#fff;font-size:26px;cursor:pointer;z-index:7;box-shadow:0 6px 18px rgba(0,0,0,.28)\">🎤</button>\n", ""], ["<button class=\"btn o s\" id=\"ajustes\" aria-label=\"Ajustes\" style=\"min-height:44px\">", "<button id=\"vozfab\" aria-label=\"Vender por voz\" title=\"Vender por voz\" style=\"width:44px;height:44px;flex:none;border-radius:50%;border:0;padding:0;background:var(--acc);color:#fff;font-size:21px;cursor:pointer\">🎤</button>\n  <button class=\"btn o s\" id=\"ajustes\" aria-label=\"Ajustes\" style=\"min-height:44px;flex:none\">"], ["</svg> Ajustes</button>\n</header>", "</svg><span class=\"ajt\"> Ajustes</span></button>\n</header>\n<style>@media(max-width:600px){.ajt{display:none}}</style>"]]}};
  var STOCK_ID = '1DkJKwf4UqK8VN7b1Y7KfqTGqwt9BKsc4l_HuaoOzcdo9-8lyeRq8Oon8';
  var STOCK_A = "ciudad: s(b.ciudad, 60), dir: s(b.dir, 150) };";
  var STOCK_B = "ciudad: s(b.ciudad, 60), dir: s(b.dir, 150), correo: /^[^@\\s*]+@[^@\\s*]+\\.[^@\\s*]+$/.test(s(b.correo, 120)) ? s(b.correo, 120).toLowerCase() : '' };";
  var STOCK_C = "ciudad: s(b.ciudad, 60), dir: s(b.dir, 150), correo: /^[^@\\s*]+@[^@\\s*]+\\.[^@\\s*]+$/.test(s(b.correo, 120)) ? s(b.correo, 120).toLowerCase() : '', doc: /^\\d{5,12}$/.test(String(b.doc || '')) ? String(b.doc) : '' };";
  var tok = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  var fecha = Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH.mm');
  function leer(pid, nombre) {
    var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + pid + '/export?mimeType=application%2Fvnd.google-apps.script%2Bjson', { headers: tok, muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw new Error('No pude leer ' + nombre + ': ' + r.getContentText().slice(0, 300));
    return r.getContentText();
  }
  function guardar(pid, files, nombre) {
    var u = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files/' + pid + '?uploadType=media', {
      method: 'patch', contentType: 'application/vnd.google-apps.script+json', headers: tok,
      payload: JSON.stringify({ files: files }), muteHttpExceptions: true });
    if (u.getResponseCode() >= 300) throw new Error('Google no dejó guardar ' + nombre + ': ' + u.getContentText().slice(0, 300));
  }
  // 1. Revisar los dos proyectos antes de tocar nada
  var id = ScriptApp.getScriptId(), txtApp = leer(id, 'Leeds Kids Control');
  var app = JSON.parse(txtApp);
  var idx = app.files.filter(function (f) { return f.name === 'Index'; })[0];
  var cod = app.files.filter(function (f) { return f.name === 'Código'; })[0];
  if (!idx || !cod) throw new Error('Este no es el proyecto Leeds Kids Control. No se cambió nada.');
  var m = idx.source.match(/Guardado en tu Google · versión (\d+)'/);
  var ver = m ? +m[1] : 0;
  console.log('Tu app está en la versión ' + (ver || 'desconocida') + '.');
  if (ver < 58 && !PASOS[ver]) throw new Error('No reconozco esta versión (' + ver + '). No se cambió nada. Mándale foto de este mensaje a Claude.');
  for (var v = ver; v < 58; v++) {
    var CAMBIOS = PASOS[v];
    [idx, cod].forEach(function (f) {
      var s = f.source;
      (CAMBIOS[f.name] || []).forEach(function (c, i) {
        if (s.split(c[0]).length - 1 !== 1) throw new Error('El archivo ' + f.name + ' no está como lo revisé (paso ' + v + ', cambio ' + (i + 1) + '). No se cambió nada.');
        s = s.replace(c[0], function () { return c[1]; });
      });
      f.source = s;
    });
  }
  var txtStock = leer(STOCK_ID, 'Stock para la web'), stk = JSON.parse(txtStock), stockYa = false;
  var sc = stk.files.filter(function (f) { return f.type === 'server_js' && f.source.indexOf('function doPost') >= 0; });
  if (sc.length !== 1) throw new Error('El proyecto Stock para la web no está como lo revisé. No se cambió nada.');
  var src0 = sc[0].source;
  if (src0.indexOf(STOCK_C) >= 0) stockYa = true;
  else if (src0.split(STOCK_B).length - 1 === 1) sc[0].source = src0.replace(STOCK_B, function () { return STOCK_C; });
  else if (src0.split(STOCK_A).length - 1 === 1) sc[0].source = src0.replace(STOCK_A, function () { return STOCK_C; });
  else throw new Error('El proyecto Stock para la web no está como lo revisé (correo). No se cambió nada.');
  // 2. Guardar (con respaldo de lo que se cambia)
  if (!stockYa) {
    DriveApp.createFile(Utilities.newBlob(txtStock, 'application/json', 'Respaldo codigo Stock para la web ' + fecha + '.json'));
    guardar(STOCK_ID, stk.files, 'Stock para la web');
    console.log('Stock para la web: ahora guarda el correo y la cédula del cliente. FALTA publicarlo: en el proyecto Stock, Implementar > Gestionar implementaciones > lápiz > Versión nueva > Implementar.');
  } else console.log('Stock para la web: ya guardaba el correo y la cédula.');
  if (ver >= 58) { console.log('LISTO: ya estaba instalada la versión 58. Solo falta publicar Nueva versión en las dos implementaciones (y borrar el archivo arreglos).'); return; }
  DriveApp.createFile(Utilities.newBlob(txtApp, 'application/json', 'Respaldo codigo Leeds Kids Control ' + fecha + '.json'));
  var nuevos = app.files.filter(function (f) { return f.name === 'appsscript' || f.name === 'Index' || f.name === 'Código'; });
  guardar(id, nuevos, 'Leeds Kids Control');
  console.log('LISTO: app actualizada de la versión ' + ver + ' a la 58. Recarga esta página y publica Nueva versión en las dos implementaciones.');
}
