# Tasks

## 1. Base de datos

- [x] 1.1 Crear en `supabase/migrations/` la migración de design.md (columnas `desactivado_en` y `borrado_en`, trigger, índice único parcial, función `maq_borrar_inactivos` sin `execute` para `anon`/`authenticated`), ejecutarla en el editor SQL y verificar por MCP las columnas, el índice y que los productos existentes tienen ambas columnas nulas
- [x] 1.2 Verificar el trigger por SQL en una transacción con `rollback`: desactivar pone `desactivado_en`, reactivar lo vuelve nulo, guardar otro campo no lo cambia
- [x] 1.3 Verificar `maq_borrar_inactivos()` en una transacción con `rollback`: borra un producto con `desactivado_en` de hace 31 días, no uno de hace 29, y `maq_entregas_detalle` da los mismos totales antes y después
- [x] 1.4 Activar `pg_cron`, programar `maq-borrar-inactivos` y verificar que aparece en `cron.job` con `0 8 * * *`
- [x] 1.5 Ajustar `on conflict` y el `join` por nombre en `scripts/importar-excel.mjs` al índice parcial y verificar que el SQL generado se ejecuta dos veces sin duplicar nada

## 2. Productos

- [x] 2.1 Filtrar los productos borrados en `/productos` y verificar que uno marcado a mano como borrado no aparece ni cuenta en el total
- [x] 2.2 Añadir el modal de confirmación a `FormularioProducto` y verificar los escenarios de "Desactivar productos": aparece solo al desactivar, cancelar no guarda y la fecha es hoy + 30 días en hora de Colombia
- [x] 2.3 Verificar el escenario "Nombre de un producto borrado": crear un producto con el nombre de uno borrado funciona y repetir el de uno vigente da el error

## 3. Anuncio

- [x] 3.1 Extraer a `src/lib/` la lógica pura de los anuncios (qué ids mostrar y cómo recortar la lista vista) con pruebas en `test/` y verificar que `pnpm test` pasa
- [x] 3.2 Añadir al layout el anuncio con cierre, barra de 10 s y `localStorage`, y verificar los escenarios de "Anuncio de producto borrado" en el navegador, también con recarga y con `prefers-reduced-motion`

## 4. Integración

- [x] 4.1 Ejecutar `pnpm lint`, `pnpm test` y `pnpm build` sin errores y recorrer en el navegador: desactivar con confirmación, marcar el producto como borrado con `maq_borrar_inactivos()` tras ajustar su fecha, ver el anuncio y comprobar que `/resumen` no cambia

## Workflow follow-up

- Archivar `registro-entregas-maquinas` antes que este cambio, porque este modifica `catalogo-productos`.
