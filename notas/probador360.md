# Probador 360° (carpeta `probador360/`)

Niño 3D realista que se prueba los conjuntos dentro de la ciudad. La ciudad carga `p360.js` desde un commit fijo
(línea `P3load` de `ciudad/index.html`); para publicar un cambio hay que subirlo, escribir ese commit ahí y luego
publicar la ciudad con `ciudad/version.txt` (ver `notas/juego_monedas.md`).

- `avatar.json`: la malla (cuerpo + cabeza). `g0` y `g1` son las medidas de la camiseta y la pantaloneta del niño
  (centro, borde de arriba, borde de abajo, medio ancho); con eso `p360.js` acomoda cada tela.
- `base.webp` (4096×2048): a la izquierda la textura del cuerpo, a la derecha la de la cabeza.
- `mask.png` (2048×2048, solo el cuerpo): rojo = tronco de la camiseta, verde = mangas, azul = pantaloneta.
- `kit_<id>.webp`: la tela de cada conjunto (4 paneles: camiseta frente y espalda, mangas + pantaloneta frente y espalda).
- En `p360.js`: `AV` se sube cuando cambian los archivos (para que los celulares no usen la copia vieja); `FIT` ajusta
  cuánto se estira cada tela; en `KITS`, `h` es la altura mínima de la tela de la camiseta (para conjuntos con ruedo inclinado).
