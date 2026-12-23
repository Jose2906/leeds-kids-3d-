# Probador 360° con niño realista (sin créditos)

Con estas herramientas se pinta la ropa de cada prenda del catálogo sobre el niño 3D
que se ve en `probador_real/`. No usan ningún servicio de pago: solo las fotos de producto.

- `fuente.py`  recorta la prenda de la foto (silueta y puntos de referencia).
- `canon.py`   estira la prenda a una camiseta/short "planos" siempre iguales.
- `geo.py`     calcula una sola vez dónde cae cada punto de la figura 3D (`mapas.npz`).
- `pintar.py`  arma la textura final `probador_real/piel/ID.webp`.
- `piel_base.webp` es la textura original del niño (cara, piel, medias, zapatos).
- `refs.npz` y `T_camisa2.png` son las siluetas de referencia de los montajes de foto.

Las rutas de trabajo están al principio de cada archivo (`R=...`): hay que apuntarlas a la
carpeta donde estén las fotos descargadas (`ID_f.img`, `ID_b.img`).
Para una prenda nueva: `python3 pintar.py ID`, copiar el resultado a `probador_real/piel/ID.webp`,
agregar el ID al final de la lista `IDS` de `probador_real/pr.js` y rehacer `probador_real/mini.webp`
(una sola imagen con las miniaturas de 140×168 de todas las prendas, 8 por fila, en el mismo orden de `IDS`).
