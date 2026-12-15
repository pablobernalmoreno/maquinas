# Design

## Context

`maq_personas` solo tiene `id` y `nombre` (único) y los usuarios autorizados solo tienen permiso de `select`. Las pantallas Registro, Mes y Resumen leen todas las personas con `select("id, nombre")`. Los productos ya resuelven el mismo problema: tienen una columna `activo` y cada pantalla filtra con `activo || conCantidad.has(id)`. El formulario de productos pide confirmación con un `<dialog>` al pasar de activo a inactivo.

## Goals / Non-Goals

**Goals:**
- Repetir el patrón de los productos (columna `activo`, filtro "activo o con cajas", formulario con confirmación) para que el código y el comportamiento sean predecibles.

**Non-Goals:**
- Borrar personas, ni a mano ni por inactividad: no hay `borrado_en` ni tarea programada.
- Relacionar personas con cuentas de usuario (`maq_usuarios`); siguen siendo cosas separadas.

## Decisions

**Migración nueva.** Agrega `activo boolean not null default true` a `maq_personas`, un `check (btrim(nombre) <> '')` y un índice único sobre `lower(btrim(nombre))`, para que "victor" y "Victor" no queden como dos personas. Da `insert, update` a `authenticated` (sin `delete`) y cambia la política de solo lectura por una `for all` con la misma condición de `maq_usuarios` que usan los productos. Las secuencias siguen sin permisos para `anon`.
*Alternativa:* una tabla aparte de bajas con fechas. Se descartó porque el usuario solo pidió activar y desactivar, sin fechas de entrada o salida.

**Filtro por pantalla, igual que con los productos.** Registro (`page.js`) y Mes leen `activo` y muestran `p.activo || tieneCajas.has(p.id)`, usando las entregas que ya consultan. Resumen pasa a `resumir` solo esas personas. Los totales generales salen de las filas, así que incluyen a todos. `PegarMensaje` recibe aparte la lista de personas activas. Si no hay ninguna activa, la sección de lectura no se muestra.

**Página `/personas`.** Copia la estructura de `/productos`: una tarjeta "Nueva persona" y una por persona con su formulario, más la marca "Inactiva". La acción `guardarPersona` va en `actions.js`: valida el nombre, hace insert o update, traduce el error `23505` a "Ya existe una persona con ese nombre" y revalida `/`, `/mes`, `/resumen` y `/personas`. El `<dialog>` de confirmación avisa que la persona deja de aparecer en el registro diario y que su historial se conserva, sin fecha de borrado.

**Nombre completo en el Mes.** El encabezado por día pasa de `persona.nombre[0]` a `persona.nombre`. La cuadrícula ya tiene desplazamiento horizontal, así que solo crece el ancho mínimo de cada celda.

## Risks / Trade-offs

- [Con nombres completos, el mes es bastante más ancho (31 días × personas).] → Ya hay desplazamiento horizontal y la columna de productos está fija. Se acepta a cambio de no confundir a dos personas.
- [La migración debe aplicarse en Supabase antes de desplegar el código que lee `activo`; si no, las pantallas fallan.] → Aplicar primero la migración (es compatible con el código actual, porque solo agrega columna y permisos) y después el código.
- [Desactivar a todas las personas deja el registro del día sin columnas.] → La página Personas siempre permite reactivar o crear. El registro muestra un mensaje que lleva a Personas.
