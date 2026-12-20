/* Leeds Kid's · Cargador del stock (este archivo ya no cambia).
   La etiqueta de GoHighLevel apunta aquí sin versión y el navegador la guarda hasta 7 días;
   por eso el código de verdad está en stock_core.js y se pide con la versión de cada 5 minutos.
   Así los cambios llegan a todos los clientes sin tener que tocar GoHighLevel. */
(function () {
  if (window.__lkCargaStock || window.__lkStock2) return;
  window.__lkCargaStock = 1;
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/gh/Jose2906/leeds-kids-3d-@main/tienda/stock_core.js?v=' + Math.floor(Date.now() / 3e5);
  s.async = true;
  (document.head || document.documentElement).appendChild(s);
})();
