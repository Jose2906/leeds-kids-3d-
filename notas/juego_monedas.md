# Juego de las 5 monedas (Ciudad Leeds)

## Cómo funciona para el cliente
1. Entra a la ciudad (leedskids.com.co/ciudad) y busca 5 monedas doradas. Se ven en el mapa y con un rayo de luz.
2. Al juntar las 5 escribe su WhatsApp y recibe una **cajita sorpresa** (cerrada).
3. Elige sus prendas y pasa al carrito de la tienda.
4. En el carrito **abre la cajita** (ya no se pide cédula): ahí ve su descuento, ya aplicado.
5. Paga en línea antes de que se acabe el tiempo. En el pedido debe ir **el mismo WhatsApp con el que jugó**; si escribe otro celular, el servicio de pagos no aplica el regalo y le dice en qué números termina el suyo.

## Reglas
- Premios: 50 % (5 personas en total), 20 % (15 personas), 15 % (40 personas), 10 % (todas las demás).
- Probabilidad en la primera jugada mientras haya cupo: 50 % → 2 de cada 100; 20 % → 8 de cada 100; 15 % → 20 de cada 100.
- Máximo 2 jugadas por persona (por WhatsApp y por celular). La segunda siempre es 10 %.
- El regalo queda amarrado al WhatsApp que jugó: solo se puede pagar con ese número como celular del pedido.
- El de 50 % vale para **2 prendas** del carrito: las de mayor precio (máximo $127.900 de descuento). Las demás van a precio normal. Los otros premios valen para toda la compra. El tope está en el worker (`TOPE_PRENDAS`); la tienda lo recibe de ahí.
- El descuento es sobre las prendas (no sobre el envío). El envío gratis se mira sobre el valor ya con descuento.
- Dura 20 minutos el de 50 % y 30 minutos los demás, contados desde que se abre la cajita.
- Solo vale pagando en línea. Una cajita sirve para una compra.
- Si un premio de 50 %, 20 % o 15 % vence sin que la persona haya intentado pagar, el cupo vuelve a quedar libre.

## Dónde está cada parte
- **Ciudad**: `herramientas/ciudad_bonita/monedas.js` (se arma con `parche.py`).
- **Tienda**: `tienda/stock_core.js`, bloque "Regalo de la Ciudad Leeds".
- **Servicio de pagos** (Cloudflare, worker `leeds-pagos`): sortea, cuenta cupos y cobra con descuento.
  Rutas `/juego/estado`, `/juego/caja`, `/juego/abrir`, `/juego/ver`, `/juego/pago`.
  Los cupos y probabilidades están arriba en el código del worker (`PREMIOS`). El código no está en este repositorio; se baja de Cloudflare.
- **Datos** (Cloudflare D1, base `leeds-juego`): tabla `cajas` (una fila por cajita: WhatsApp, premio, si se usó) y `refs` (pagos hechos con regalo).
- **App**: no cambia. La venta entra con el precio ya rebajado de cada prenda.

## Datos personales del juego (desde el 23 de diciembre de 2026)
- **Cédula**: el juego ya no la pide ni la guarda (la columna `doch` solo tiene huellas de las primeras pruebas).
- **WhatsApp y conexión (IP)**: se guardan 30 días y luego se borran solos (columna `tel` queda vacía e `ip` sin dato). Del WhatsApp queda su *huella* (`telh`): una marca que no se puede leer ni devolver al número.
- Las huellas son las que sostienen el límite de 2 jugadas para siempre, aunque el dato ya se haya borrado.
  Se calculan con una llave secreta del servicio (`HUELLA`). **Esa llave no se debe borrar ni cambiar**: si se cambia, todos podrían volver a jugar.
- La limpieza corre sola todos los días a las 4:23 a. m. (tarea programada del worker) y también cuando alguien entra al juego.
- Una cajita solo se le devuelve al mismo celular que la ganó. Si alguien escribe el WhatsApp de otra persona desde otro celular, no recibe la cajita ajena (le cuenta como otra jugada de ese número).
- El servicio solo acepta la página leedskids.com.co (se quitaron los permisos de pruebas).

## Cosas útiles
- **Pausar el juego**: en la base `leeds-juego`, `UPDATE conf SET v='0' WHERE k='activo'` (con `'1'` se vuelve a prender). Las monedas dejan de aparecer.
- **Ver ganadores**: `SELECT tel, pct, usada, datetime(abierta/1000,'unixepoch','-5 hours') FROM cajas WHERE pct IS NOT NULL ORDER BY abierta DESC` (el WhatsApp solo se ve los primeros 30 días).
- **Empezar una campaña nueva** (todos pueden volver a jugar y los cupos vuelven a cero): vaciar las tablas `cajas` y `refs`.
- Las monedas del primer juego y las del segundo están en sitios distintos (`SETS` en `monedas.js`).

## Publicar una ciudad nueva (sin tocar GoHighLevel)
El bloque de GoHighLevel (`ciudad/bloque_ghl.html`, versión v8) lee `ciudad/version.txt` de la rama main: ahí va el número
completo del commit que tiene la ciudad que se quiere mostrar. Para publicar: se sube la ciudad en un commit, se escribe ese
número en `ciudad/version.txt` y se sube a main. En unos 5 minutos la ven todos. Para devolverse, se pone el número anterior.
Si ese archivo no responde, el bloque usa la versión de respaldo que trae escrita (V).

## Ciudad liviana (velocidad en celulares)
`herramientas/ciudad_bonita/rapida.py` se aplica después de `parche.py` (`python3 rapida.py nueva.html rapida.html`). No cambia cómo se ve:
- El interior de cada tienda solo se dibuja cuando la cámara está cerca (celular 38 m, tableta 46 m, computador 58 m).
- La calidad automática va por escalones y no vuelve a subir a un escalón que ya le quedó pesado a ese equipo (antes subía y bajaba, y cada cambio daba un tirón). Si el equipo limita a 30 cuadros (ahorro de batería) no se baja la calidad.
- Las fotos de las prendas se procesan de a una; los letreros flotantes ya no obligan a recalcular la pantalla en cada cuadro; en celulares y tabletas se quitó el desenfoque de fondo de letreros y botones.
- El primer dibujo se hace con el aviso de "Cargando", antes de mostrar el botón de entrar. Lo que aún no se ha visto se va preparando de a poquitos mientras se lee el aviso de entrada.

## Probador (23 dic)
El avatar ya no se pone la ropa (a José no le gustó cómo se veía). El botón «Ver cómo queda puesto» solo sale en las prendas que tienen
fotos de frente y espalda en `probador_ia/conjuntos_hd` (lista `PIA_FRENTE`). Pendiente: rehacer esas fotos con un niño realista para todas
las prendas (cuesta créditos de IA: se cotiza y José aprueba antes).

## Revisión de los pedidos pagados (app versión 65, 24 de diciembre de 2026)
- Antes de crear la venta de un pago de la página, la app le pregunta al servicio de pagos (`/verificar`) cuánto valen esas prendas, con envío y premio.
- Si no cuadra: no crea la venta, marca el pedido como «revisar prendas» y manda un correo. Si el servicio no contesta, vuelve a intentar cada 5 minutos.
- Los precios están solo en el worker (`PRECIOS`) y en la tienda y la ciudad: la app no hay que tocarla cuando cambien.

## Seguridad (28 dic 2026)
- Servicio de pagos: 40 cajitas por conexión al día (antes 200) y en IPv6 se cuenta la red /64. Publicado.
- App 67 (`notas/instalador_seguridad.gs`, falta instalar): los números de pago que Wompi no reconoce se preguntan cada vez
  más espaciado y máximo 60 por vuelta. No se descarta ninguno: Wompi contestó 404 para un pago real de dos días antes.
- La columna F de las filas `tx` de `pedidosweb` guarda «no aparece N fecha»: no borrarla ni usarla para otra cosa.
- Pendiente en el DNS: SPF y DMARC (el dominio no manda correos).

## Bienvenida y CRM (publicado el 29 dic 2026)
- `tienda/club.js`: mensaje de bienvenida (nombre, correo, celular) y barra de arriba. Lo carga `tienda/legal.js`. Si se cierra sin llenar, vuelve a los 3 días; a quien ya dejó datos no le sale otra vez en ese navegador.
- Ciudad: las monedas se activan después del registro o al entrar con el enlace del correo.
- El registro se guarda en el servicio de pagos y la app lo recoge cada 5 minutos (archivo `Club` de la app): manda el correo y crea la tarjeta en «Visitó la página web».
- Pipeline de GoHighLevel: «Ventas web Leeds Kid's». Etapas: Visitó la página web, Pago iniciado, No terminó de pagar, Compró, Enviado, Entregado. Los pedidos los mueve el archivo `pipeline` de la app cada 10 minutos, usando la misma tarjeta.
- Correos de GoHighLevel: «Leeds web 1 - No termino de pagar» publicado; «Leeds web 2 - Entregado» en borrador, porque la app ya manda ese correo.
- Probado con un registro real: datos, correo y enlace a la ciudad. Falta ver una venta pagada real llegar a «Compró».
