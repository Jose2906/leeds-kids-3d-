// Instalador: los anuncios de Meta también cuentan las compras de quien paga y cierra la página. Se borra solo al terminar.
function instalarAnuncios() {
  if (false) DriveApp.getRootFolder();
  var CAMBIOS = [["payload: JSON.stringify({ ref: ref, cents: Math.round(+t.amount_in_cents), u: u })", "payload: JSON.stringify({ ref: ref, cents: Math.round(+t.amount_in_cents), u: u, tx: String(t.id) })"]];
  var tok = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, id = ScriptApp.getScriptId();
  var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=application%2Fvnd.google-apps.script%2Bjson', { headers: tok, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('No pude leer la app: ' + r.getContentText().slice(0, 300));
  var txt = r.getContentText(), app = JSON.parse(txt);
  var de = function (n) { return app.files.filter(function (f) { return f.name === n; })[0]; }, idx = de('Index'), cod = de('Código');
  if (!idx || !cod) throw new Error('Este no es el proyecto Leeds Kids Control. No se cambió nada.');
  var m = idx.source.match(/Guardado en tu Google · versión (\d+)'/), ver = m ? +m[1] : 0;
  console.log('Tu app está en la versión ' + (ver || 'desconocida') + '.');
  if (cod.source.indexOf(CAMBIOS[0][1]) >= 0) { console.log('LISTO: este arreglo ya estaba instalado. Solo falta publicar Nueva versión (y borrar el archivo arreglos).'); return; }
  if (ver < 68) throw new Error('Tu app debería estar en la versión 68 o más. No se cambió nada. Mándale foto de este mensaje a Claude.');
  var s = cod.source;
  CAMBIOS.forEach(function (c, i) {
    if (s.split(c[0]).length - 1 !== 1) throw new Error('La app no está como la revisé (cambio ' + (i + 1) + '). No se cambió nada. Mándale foto de este mensaje a Claude.');
    s = s.replace(c[0], function () { return c[1]; });
  });
  cod.source = s;
  idx.source = idx.source.replace(m[0], "Guardado en tu Google · versión " + (ver + 1) + "'");
  // Primero un respaldo en Drive; después se guarda
  DriveApp.createFile(Utilities.newBlob(txt, 'application/json', 'Respaldo codigo Leeds Kids Control ' + Utilities.formatDate(new Date(), 'America/Bogota', 'yyyy-MM-dd HH.mm') + '.json'));
  var u = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=media', { method: 'patch', contentType: 'application/vnd.google-apps.script+json', headers: tok,
    payload: JSON.stringify({ files: app.files.filter(function (f) { return f.name !== 'arreglos'; }) }), muteHttpExceptions: true });
  if (u.getResponseCode() >= 300) throw new Error('Google no dejó guardar: ' + u.getContentText().slice(0, 300));
  console.log('LISTO: app actualizada de la versión ' + ver + ' a la ' + (ver + 1) + '. Recarga esta página y publica Nueva versión.');
}
