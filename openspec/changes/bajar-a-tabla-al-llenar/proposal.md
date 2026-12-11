# Proposal

## Why

Al tocar "Llenar casillas", la tarjeta "Pegar mensaje de WhatsApp" se queda abierta y la pantalla no se mueve. Las casillas sí se llenan, pero quedan en la tabla más abajo, casi siempre fuera de la vista en el celular. Además, el mensaje se borra y la tarjeta queda casi vacía, así que parece que hubo un error. El usuario necesita ver de inmediato la tabla del día para revisar lo que se llenó antes de guardar.

## What Changes

- Si al llenar no quedan renglones pendientes, la tarjeta de pegar mensaje se cierra y la pantalla baja con scroll suave al inicio de la tabla del día.
- Si quedan renglones pendientes (sin producto o sin cantidad válida), la tarjeta sigue abierta y la pantalla baja al primer renglón pendiente para que el usuario lo complete. Cuando los corrige y vuelve a tocar "Llenar casillas" sin pendientes, se cierra y baja.
- Al bajar a la tabla se borra la búsqueda de productos, para que ninguna fila llenada quede escondida por el filtro.
- El aviso "N casillas llenas. Revísalas y toca Guardar." se muestra fuera de la tarjeta, junto a la tabla, para que siga visible cuando la tarjeta se cierre.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `registro-entregas`: el requisito "Lectura de mensaje pegado" agrega qué pasa con la pantalla al terminar de llenar las casillas.

## Impact

- `src/app/(app)/pegar.js`: cerrar la tarjeta, o bajar al primer renglón pendiente, y avisar al padre si quedaron pendientes.
- `src/app/(app)/registro.js`: bajar a la tabla, borrar la búsqueda y mostrar el aviso junto a la tabla.
- No cambia nada en la base de datos ni en el guardado: sigue sin guardar hasta tocar Guardar.
