# Perchero 3D de camisetas (tienda)

`tienda/perchero/camisetas.html` es el perchero; `molde.js` trae la camiseta en 3D y la lista de telas;
`telas/ID.webp` es la foto de cada camiseta (mitad izquierda el frente, mitad derecha la espalda, 1920×1009).

Para agregar una camiseta nueva:
1. `tela.py` arma su tela a partir de las fotos de producto (usa las mismas herramientas de `herramientas/probador_real`).
2. Guardarla en `tienda/perchero/telas/ID.webp` y agregar el ID a la lista de `molde.js`.
3. Agregar su línea en la lista `P` de `camisetas.html` (id, nombre, detalle, color de la tela y,
   si en la tienda se llama distinto, el nombre exacto de la tienda).
