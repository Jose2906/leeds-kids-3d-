# Cómo se publica la ciudad (leer antes de tocar `ciudad/`)

- `ciudad/index.html` **es la ciudad completa que ven los clientes**: monedas, catálogo en vivo,
  tiendas por dentro, cookies y el probador 360° (`probador_nino/`). Antes de editarla, comprobar
  que tenga las monedas: `grep -ci moneda ciudad/index.html` debe dar más de 0.
- Para publicar: guardar el cambio, escribir el identificador completo de ese guardado en
  `ciudad/version.txt` y subir a `main`. El bloque de GoHighLevel lee ese archivo (tarda hasta 5 min).
- Para devolver un cambio: poner en `ciudad/version.txt` el identificador anterior.
- Hasta el 23 de diciembre de 2026 el archivo del árbol era una variante antigua de pruebas
  (probador `probador360/`, sin monedas); está en el historial y ya no se usa. Publicarla por error
  deja a los clientes sin monedas ni catálogo.
- Probador de la ciudad: `probador_nino/` (niño nuevo, 46 prendas). `probador_real/` es el anterior
  y queda de respaldo. `probador360/` y `probador_ia/nino/` eran de la variante antigua.
