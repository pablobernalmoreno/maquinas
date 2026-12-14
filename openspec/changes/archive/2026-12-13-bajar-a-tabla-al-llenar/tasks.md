# Tasks

## 1. Pegar mensaje

- [x] 1.1 En `src/app/(app)/pegar.js`, al terminar `llenar()` sin pendientes, cerrar el `<details>` y avisar a `onLlenar` si quedaron pendientes; verificar en el navegador que con pendientes la tarjeta sigue abierta y sin pendientes se cierra
- [x] 1.2 En `src/app/(app)/pegar.js`, si quedan pendientes, bajar con scroll suave al primer renglón pendiente; verificar en el navegador con un renglón dudoso al final de un mensaje largo que la pantalla llega a ese renglón

## 2. Registro diario

- [x] 2.1 En `src/app/(app)/registro.js`, cuando el llenado termina sin pendientes, borrar la búsqueda y bajar con scroll suave al inicio de la tabla; verificar en el navegador con texto en "Buscar producto" que la búsqueda queda vacía y la tabla visible arriba
- [x] 2.2 Mostrar el aviso "N casillas llenas. Revísalas y toca Guardar." junto a la tabla, fuera de la tarjeta; verificar que se ve después de que la tarjeta se cierra

## 3. Verificación

- [x] 3.1 En el celular (o vista móvil), recorrer los cuatro escenarios de "Revisión después de llenar casillas" en `registro-entregas`, incluido corregir pendientes y volver a llenar, y verificar que `pnpm build` pasa
