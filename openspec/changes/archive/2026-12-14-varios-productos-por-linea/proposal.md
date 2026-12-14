# Proposal

## Why

Algunos mensajes traen varios productos en una misma línea, por ejemplo "Papas bunga 2 maduros 2 verdes 2 rosquitas 2 coca cola 400 2 Quatro 1". La lectura automática toma toda la línea como un solo producto con 1 caja, así que el usuario debe corregir el mensaje o llenar esos 6 productos a mano. Además, "P. arequipe" y "P. guayaba" quedan por elegir aunque solo hay un producto posible para cada uno.

## What Changes

- Una línea con dos o más cantidades se separa en un renglón por producto.
- El comienzo de la línea indica el orden: si empieza con texto es "producto cantidad"; si empieza con número es "cantidad producto".
- Un número de 100 o más sigue siendo un tamaño y hace parte del nombre ("coca cola 400 2" son 2 cajas de "coca cola 400").
- Una inicial con punto ("P.") vale por una palabra del producto que empiece con esa letra. Solo se elige solo si hay un único producto posible.
- Las líneas con un solo producto se leen igual que hoy.

Fuera de alcance:

- Líneas donde falta la cantidad de un producto en medio ("maduros verdes 2"). Se verá cuando llegue un mensaje así.
- Separar por cantidades escritas en letras ("maduros dos verdes tres").
- Elegir automáticamente entre varios productos posibles ("verdes", "rosquitas", "coca cola 400"): el usuario sigue eligiendo.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `registro-entregas`: agrega la lectura de varios productos en una misma línea y el reconocimiento de iniciales con punto.

## Impact

- `src/lib/mensaje.mjs`: separación de la línea en `leerMensaje` e iniciales en `buscarProducto`.
- `test/mensaje.test.mjs`: casos nuevos, con el mensaje real.
- No cambian la pantalla, la base de datos ni el guardado. El usuario sigue revisando los renglones antes de llenar.
