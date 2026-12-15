# Proposal

## Why

Las personas que se llevan cajas (hoy Jarol y Victor) se cargaron directamente en la base de datos y la app no permite agregar ni quitar a nadie. Si alguien deja de trabajar o entra alguien nuevo, hoy no hay forma de reflejarlo sin tocar la base de datos.

## What Changes

- Nueva página **Personas** en el menú para agregar personas, cambiarles el nombre y desactivarlas o reactivarlas. El nombre es obligatorio y único.
- Quitar a una persona es **desactivarla**, con confirmación: se conserva todo su historial, se puede reactivar y nunca se borra sola (a diferencia de los productos).
- Registro del día: muestra las personas activas y además las inactivas que tienen cajas en esa fecha, que se pueden corregir.
- Pegar mensaje: solo ofrece personas activas.
- Mes y Resumen: muestran las personas activas y las inactivas que tienen cajas en ese periodo.
- Mes: cada columna de persona muestra el nombre completo en vez de la inicial, para que no se confundan personas con la misma inicial.

## Capabilities

### New Capabilities

- `catalogo-personas`: lista de personas que se llevan cajas; crear, renombrar, desactivar y reactivar.

### Modified Capabilities

- `registro-entregas`: el registro por fecha, la lectura de mensajes y la vista del mes muestran las personas según si están activas o tienen cajas; la vista del mes usa el nombre completo.
- `resumen-entregas`: los totales por persona incluyen solo las activas y las inactivas con cajas en el periodo.

## Impact

- Base de datos: columna `activo` en `maq_personas` y permisos de crear y editar para usuarios autorizados (nueva migración en `supabase/migrations/`).
- Nueva ruta `src/app/(app)/personas/` y su acción de guardar en `src/app/(app)/actions.js`; enlace en `navegacion.js`.
- `src/app/(app)/page.js`, `registro.js`, `pegar.js`, `mes/page.js`, `resumen/page.js`, `src/lib/resumen.mjs`: filtrar personas por activas o con cajas.
