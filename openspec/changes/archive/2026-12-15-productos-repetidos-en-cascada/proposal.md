# Proposal

## Why

Los mensajes a veces nombran el mismo producto más de una vez ("Quatro 1" y, dos líneas después, "Quatro 2"). Hoy, al llenar las casillas, se suman (queda 3), pero el segundo es una corrección del primero: la casilla debe quedar con el último valor enviado.

## What Changes

- Al tocar "Llenar casillas", si varios renglones tienen el mismo producto elegido (aunque esté escrito distinto), solo cuenta el último; los anteriores no llenan nada y no quedan pendientes. Ya no se suman.
- El último renglón de un producto manda aunque esté incompleto: si le faltan las cajas, queda pendiente y los anteriores de ese producto no llenan la casilla.
- En la lista de renglones leídos, los reemplazados se ven tachados con la nota "reemplazado por un renglón de abajo". La marca se recalcula al cambiar el producto de un renglón.
- Un renglón sin producto elegido no se considera repetido de ningún otro.
- Un número de una o dos cifras pegado a la palabra siguiente ("Chao 1chocobarras 2") cuenta como cantidad, salvo unidades de medida ("2L"), para que esa línea dé Chao 1 y chocobarras 2.
- **BREAKING** (de comportamiento): un mensaje que antes sumaba renglones del mismo producto ahora deja solo el último.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `registro-entregas`: se agregan los requisitos de productos repetidos en el mensaje pegado (cascada: gana el último renglón) y de cantidad pegada al nombre.

## Impact

- `src/app/(app)/pegar.js`: `llenar()` deja de sumar por producto; la lista marca los renglones reemplazados.
- `src/lib/mensaje.mjs`: función pura que indica qué renglones quedan reemplazados, para probarla.
- `test/mensaje.test.mjs`: pruebas de la cascada.
- Sin cambios en base de datos ni en `registro.js` (ya reemplaza el valor de la casilla).
