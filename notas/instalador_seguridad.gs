// Instalador: la app no se deja llenar de pagos inventados. Se borra solo al terminar.
function instalarSeguridad() {
  if (false) DriveApp.getRootFolder();
  var CAMBIOS = [["function wompiTx_(id) {\n  const r = UrlFetchApp.fetch(WOMPI_API + encodeURIComponent(id), { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + WOMPI_PUB } });\n  if (r.getResponseCode() !== 200) return null;\n", "// Cualquiera puede escribir en \"pedidosweb\". Si Wompi no reconoce un número de pago NO se descarta (a veces Wompi deja de\n// mostrar pagos reales): se vuelve a preguntar a los 20 minutos, 1 hora, 3 horas... Lo anota en la columna F de esa fila.\n// Máximo 60 consultas por vuelta (20 repetidas): lo que falte sigue en la siguiente (cada 5 minutos).\nlet W_LUEGO = {}, W_FILA = {}, W_YA = {}, W_N = 0, W_R = 0;\nfunction pagosFalsos_(h, n) {\n  W_LUEGO = {}; W_FILA = {}; W_YA = {}; W_N = 0; W_R = 0;\n  try {\n    h.getRange(1, 1, n, 6).getValues().forEach(function (r, i) {\n      if (String(r[1]) !== 'tx' || !r[4]) return;\n      const id = String(r[4]), m = String(r[5] || '').match(/^no aparece (\\d+) (\\d+)$/);\n      if (m && +m[2] > Date.now()) W_LUEGO[id] = 1;\n      if (m || (!r[5] && !W_FILA[id])) W_FILA[id] = { fila: i + 1, t: new Date(r[0]).getTime(), k: m ? +m[1] : 0, h: h };\n    });\n  } catch (e) {}\n}\nfunction wompiTx_(id) {\n  if (!/^[A-Za-z0-9_-]{4,80}$/.test(id)) return null;\n  if (W_YA[id]) return W_YA[id];\n  if (W_LUEGO[id]) return null;\n  if (W_FILA[id] && W_FILA[id].k && ++W_R > 20) throw new Error('Primero los pagos nuevos');\n  if (++W_N > 60) throw new Error('Muchas consultas a Wompi: sigue en la próxima vuelta');\n  const r = UrlFetchApp.fetch(WOMPI_API + encodeURIComponent(id), { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + WOMPI_PUB } });\n  if (r.getResponseCode() === 404) {\n    const f = W_FILA[id];\n    if (f && Date.now() - f.t > 20 * 6e4) {\n      W_LUEGO[id] = 1;\n      try { f.h.getRange(f.fila, 6).setValue('no aparece ' + (f.k + 1) + ' ' + (Date.now() + Math.min(864e5, 12e5 * Math.pow(3, f.k)))); } catch (e) {}\n    }\n    return null;\n  }\n  if (r.getResponseCode() !== 200) return null;\n"], ["  return j && j.data && j.data.id ? j.data : null;\n}\nfunction wompiCron() {\n  const h = sh_('pedidosweb'), n = h.getLastRow();\n  if (n < 2) return 0;\n", "  return j && j.data && j.data.id ? (W_YA[id] = j.data) : null;\n}\nfunction wompiCron() {\n  const h = sh_('pedidosweb'), n = h.getLastRow();\n  if (n < 2) return 0;\n  pagosFalsos_(h, n);\n"]];
  var tok = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, id = ScriptApp.getScriptId();
  var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=application%2Fvnd.google-apps.script%2Bjson', { headers: tok, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('No pude leer la app: ' + r.getContentText().slice(0, 300));
  var txt = r.getContentText(), app = JSON.parse(txt);
  var de = function (n) { return app.files.filter(function (f) { return f.name === n; })[0]; }, idx = de('Index'), cod = de('Código');
  if (!idx || !cod) throw new Error('Este no es el proyecto Leeds Kids Control. No se cambió nada.');
  var m = idx.source.match(/Guardado en tu Google · versión (\d+)'/), ver = m ? +m[1] : 0;
  console.log('Tu app está en la versión ' + (ver || 'desconocida') + '.');
  if (cod.source.indexOf('function pagosFalsos_') >= 0) { console.log('LISTO: este arreglo ya estaba instalado. Solo falta publicar Nueva versión (y borrar el archivo arreglos).'); return; }
  if (ver < 66) throw new Error('Tu app debería estar en la versión 66 o más. No se cambió nada. Mándale foto de este mensaje a Claude.');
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
