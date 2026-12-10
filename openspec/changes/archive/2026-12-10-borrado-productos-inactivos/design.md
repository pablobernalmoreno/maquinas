# Design

## Context

- `maq_productos.activo` es un booleano sin fecha. `maq_entregas.producto_id` apunta al producto sin `on delete`, y la vista `maq_entregas_detalle` hace `join` con el producto, así que borrar la fila rompería el historial (ver proposal.md).
- `/` y `/mes` ya muestran solo `activo || tiene cantidad ese día`; `/resumen` lee todos los productos.
- `pg_cron` está disponible en el proyecto pero no instalado. La conexión MCP es de solo lectura.
- Next.js 16 con `cacheComponents`: lecturas privadas en Server Components dentro de `Suspense`, sin `use cache`. Leer `node_modules/next/dist/docs/` antes de escribir código (AGENTS.md).

## Goals / Non-Goals

**Goals:** que la fecha de desactivación la lleve la base de datos y no dependa de la app; que el borrado no cambie ningún total pasado.

**Non-Goals:** borrar filas de verdad, restaurar productos borrados desde la app, avisos por correo o push, sincronizar los anuncios vistos entre dispositivos.

## Decisions

### Borrado blando con dos columnas
`desactivado_en timestamptz` y `borrado_en timestamptz`, ambas nulas por defecto. Las filas existentes quedan con `desactivado_en` nulo, así que los productos ya inactivos no cuentan hasta que se reactiven y se vuelvan a desactivar. Se descarta borrar la fila: obligaría a borrar entregas o a desnormalizar el nombre en `maq_entregas`.

### Trigger para `desactivado_en`
Un trigger `before update` en `maq_productos` pone `desactivado_en = now()` cuando `activo` pasa de verdadero a falso, y lo vuelve nulo cuando pasa a verdadero. Así `guardarProducto` no cambia y cualquier otra vía (editor SQL) mantiene la regla. Alternativa descartada: calcularlo en la Server Action, que dejaría fuera las ediciones manuales.

### Tarea diaria con `pg_cron`
Función `public.maq_borrar_inactivos()` en SQL:

```sql
update public.maq_productos
   set borrado_en = now()
 where not activo and borrado_en is null
   and desactivado_en <= now() - interval '30 days';
```

Programada con `cron.schedule('maq-borrar-inactivos', '0 8 * * *', 'select public.maq_borrar_inactivos()')`: 08:00 UTC, las 03:00 en Colombia. Se revoca `execute` a `public`, `anon` y `authenticated`. Alternativa descartada: borrar al cargar `/productos`; el usuario pidió una tarea diaria en Supabase.

### Nombre único parcial
Se elimina la restricción `maq_productos_nombre_key` y se crea `create unique index maq_productos_nombre_vigente on maq_productos (nombre) where borrado_en is null`. El error sigue siendo `23505`, así que el mensaje de `guardarProducto` no cambia. `scripts/importar-excel.mjs` pasa a `on conflict (nombre) where borrado_en is null do nothing`, y su `join` por nombre debe ignorar los borrados.

### Modal con `<dialog>` nativo
`FormularioProducto` intercepta el envío: si el producto estaba activo y la casilla está desmarcada, abre un `<dialog>` con `showModal()` en lugar de enviar. "Desactivar" envía los datos ya leídos y "Cancelar" cierra sin enviar. La fecha mostrada es hoy + 30 días con `toLocaleDateString("es-CO", { timeZone: "America/Bogota" })`. El borrado real ocurre en la primera ejecución diaria tras esa fecha. `<dialog>` da foco, `Esc` y accesibilidad sin dependencias.

### Anuncio en el layout
Un Server Component dentro de `Suspense` en `src/app/(app)/layout.js` llama a `exigirSesion`, lee `id, nombre` de los productos con `borrado_en >= now() - 30 días` y se los pasa a un componente cliente. Sin sesión autorizada no muestra nada.

El componente cliente lee de `localStorage` (`maq_anuncios_vistos`, lista de ids), descarta los vistos y muestra los demás uno tras otro. Marca un id como visto al mostrarlo, así recargar la página no lo repite. La barra es una animación CSS de 10 s y el cierre lo hace un `setTimeout`, para que funcione también con `prefers-reduced-motion` (en ese caso la barra no se anima). Al guardar, la lista se recorta a los ids recibidos para que no crezca. El anuncio usa `role="status"`.

### Filtros
`/productos` filtra `borrado_en is null`. `/`, `/mes` y `/resumen` no cambian: un producto borrado está inactivo, así que solo sale donde tiene cantidades.

## Risks / Trade-offs

- [`pg_cron` se activa en un proyecto compartido] → el job y la función llevan el prefijo `maq_`; no toca tablas de otras apps.
- [En otro navegador el anuncio sale una vez más] → aceptado por el usuario; no se guarda en la base de datos.
- [Si no se abre la app en 30 días, el anuncio se pierde] → aceptado; el producto sigue visible en el historial.
- [La fecha del modal es aproximada (hasta un día después, según la hora del cron)] → el texto dice "se borrará a partir del".
- [Dos productos con el mismo nombre en resúmenes de fechas distintas] → aceptado; son productos distintos.

## Migration Plan

1. Ejecutar la migración (columnas, trigger, índice parcial, función) en el editor SQL.
2. Activar `pg_cron` en el panel de Supabase y ejecutar el `cron.schedule`.
3. Desplegar la app.

Reversa: `cron.unschedule('maq-borrar-inactivos')`, eliminar la función y el trigger, poner `borrado_en` en nulo, restaurar la restricción única (falla si ya hay nombres repetidos; renombrarlos antes) y eliminar las columnas.
