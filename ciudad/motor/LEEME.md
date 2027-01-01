# Motor 3D de la ciudad

`three.r128.leeds.min.js` es three.js r128 (licencia MIT, el mismo de cdnjs) con tres cambios para que la ciudad abra más rápido:

1. Al armar un material ya no se espera a que la tarjeta gráfica termine: la lista de variables se pide la primera vez que se dibuja.
   Así todos los materiales se arman a la vez y no de a uno.
2. `debug.checkShaderErrors` arranca apagado: esa revisión obligaba a esperar material por material.
3. `THREE.LEEDS=1` al final, para que `ciudad/index.html` sepa que tiene este motor.

Si este archivo no baja, la ciudad usa el original de cdnjs y funciona igual, solo que arranca más lento.
