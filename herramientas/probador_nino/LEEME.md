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
