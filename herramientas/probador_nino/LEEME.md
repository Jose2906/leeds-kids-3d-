# Probador 360° con el niño nuevo (`probador_nino/`)

Es el probador que abre la ciudad con «Ver cómo queda puesto». Usa el mismo visor de
`probador_real/` (que se conserva como respaldo), con la figura nueva del niño.

- `geo_nino.py`    calcula una vez de qué punto de la prenda plana sale cada punto de la ropa del niño.
- `pintar_nino.py` pinta cada prenda del catálogo: `probador_nino/piel/ID.webp` (solo el cuerpo, 2048×2048).
- `arma_visor.py`  arma `malla.json`, `forma.json`, `cabeza.webp` y adapta `pr.js`.

La cabeza va en un archivo aparte (`cabeza.webp`) y es la misma para todas las prendas.
Las prendas planas salen de las mismas herramientas de `herramientas/probador_real/` (sin servicios de pago).
Las rutas de trabajo están al principio de cada archivo.

Prenda nueva: pintarla, copiarla a `probador_nino/piel/`, agregar su ID a `IDS` en `probador_nino/pr.js`
y a `LKR_IDS` en `ciudad/index.html`, y rehacer `mini.webp`.

## Versión actual (ropa en hojas planas, a máxima calidad)

`piel/ID.webp` ya no es un mapa de la figura: es la prenda plana (frente, espalda, mangas y pantaloneta)
y el visor la proyecta sobre el niño. `pintar_nino.py` queda como referencia de la versión anterior.

- `cache.py`, `canon_hd.py`  bajan las fotos del catálogo y recortan cada prenda a un tamaño fijo.
- `conf.py`    ajustes de cada prenda (dónde está el estampado, cuello, ribetes, manchas por borrar).
- `hoja.py`    pinta las hojas: `python3 hoja.py ID...` o `python3 hoja.py todo k n`.
- `cuerpo.py`  piel del niño y sombra de la tela (`cuerpo.webp`) y zonas de la ropa (`zonas.png`).
- `lisa.py`    `lisa.json`: evita que los pliegues ondulen las letras.
- `visor.py`   adapta `pr.js`.

Antes de publicar: revisar fotos de todas las prendas de frente, espalda y medio lado.

## Sala (fondo del probador)

- `sala_ropa.py`   recorta las prendas que cuelgan en los percheros.
- `sala.py`        arma la tienda en Blender y saca `room.jpg` (misma cámara del visor).
- `sala_visor.py`  colores claros de la web, luz neutra y tarima en `pr.js` (se aplica una sola vez sobre la versión morada).
