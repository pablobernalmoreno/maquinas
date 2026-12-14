# Proposal

## Why

Los mensajes diarios traen productos en `0` (por ejemplo, "Tosti: 0") para decir que no se sacó nada. La lectura automática trata esos renglones como incompletos, así que la sección nunca se cierra aunque el usuario elija todos los productos. Además, el aviso de renglones pendientes sale debajo del botón, fuera de la vista, y parece que la app no responde.

## What Changes

- Un renglón con 0 cajas es válido: pone en 0 la casilla del producto y no cuenta como pendiente.
- Un renglón con 0 cajas y sin producto elegido se omite y tampoco cuenta como pendiente.
- Siguen pendientes los renglones con cajas vacías o inválidas, y los que tienen más de 0 cajas sin producto.
- En cada renglón pendiente se marca en rojo el dato que falta: las cajas, el producto o ambos.
- El aviso de cuántos renglones faltan se muestra arriba del primer pendiente, donde llega la pantalla.
- Queda como regla que la falta de precio, costo o unidades por caja no impide llenar ni guardar el registro diario. Ya funciona así; no requiere código.

Fuera de alcance: un botón para quitar renglones y aceptar `1/2` o "media" en la casilla de cajas del renglón.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `registro-entregas`: agrega cómo se tratan los renglones en 0, cómo se señalan los pendientes y la independencia entre el registro diario y los datos de dinero.

## Impact

- `src/lib/mensaje.mjs` y `test/mensaje.test.mjs`: regla que decide si un renglón está pendiente, con pruebas.
- `src/app/(app)/pegar.js`: usar esa regla, marcar lo que falta y mover el aviso.
- Si el día ya tenía cajas guardadas de un producto y el mensaje dice 0, la casilla pasa a 0 y al tocar Guardar se borra ese registro, igual que al escribir 0 a mano.
- No cambia la base de datos ni el guardado. Se apoya en el cambio `bajar-a-tabla-al-llenar`, ya implementado y sin archivar.
