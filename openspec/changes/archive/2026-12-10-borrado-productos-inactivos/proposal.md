# Proposal

## Why

Los productos desactivados se quedan en el catálogo para siempre y lo llenan de filas que ya no se usan. El usuario quiere que, si un producto sigue inactivo 30 días, se borre solo, avisando antes y después.

## What Changes

- Al desmarcar "Activo" en `/productos` y guardar, aparece un modal de confirmación: si el producto sigue inactivo 30 días, se borrará, con la fecha indicada. Cancelar no guarda nada.
- Una tarea diaria en Supabase (`pg_cron`) borra los productos que llevan 30 días o más inactivos. Reactivar el producto antes de ese plazo reinicia la cuenta.
- El borrado es **blando**: el producto queda marcado como borrado, no se elimina la fila. Desaparece de `/productos` y de los registros nuevos, pero sigue en las fechas pasadas y en los resúmenes, cuyos totales no cambian.
- El nombre de un producto borrado queda libre para crear otro con el mismo nombre.
- Al abrir la app aparece el anuncio "El producto X fue borrado por inactivo" por cada producto borrado en los últimos 30 días que aún no se vio en ese navegador. Se puede cerrar, desaparece solo a los 10 segundos y una barra muestra el tiempo que le queda. Lo visto se recuerda en el navegador; no se guarda en la base de datos.
- Los productos que ya estaban inactivos antes de este cambio no empiezan a contar: siguen inactivos hasta que se reactiven y se vuelvan a desactivar.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `catalogo-productos`: cambia "Desactivar productos" (confirmación y plazo de 30 días), "Crear y editar productos" (el nombre solo es único entre productos no borrados) y se añaden el borrado automático por inactividad y el anuncio de borrado.

`catalogo-productos` todavía vive en el cambio `registro-entregas-maquinas`, que no está archivado. Ese cambio debe archivarse antes que este.

## Impact

- Base de datos: columnas nuevas `desactivado_en` y `borrado_en` en `maq_productos`, trigger, función de borrado, índice único parcial sobre `nombre` y la extensión `pg_cron`, que se activa para todo el proyecto compartido.
- La conexión MCP es de solo lectura: la migración y la activación de `pg_cron` se hacen desde el editor SQL o el panel de Supabase.
- Código: `src/app/(app)/productos/` (modal y filtro de borrados), `src/app/(app)/layout.js` (anuncio), `scripts/importar-excel.mjs` (la cláusula `on conflict (nombre)` debe ajustarse al índice parcial).
- Sin dependencias nuevas.
