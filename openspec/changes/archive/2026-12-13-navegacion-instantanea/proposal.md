# Proposal

## Why

Con `cacheComponents` activo, `next dev` avisa en `/`, `/mes`, `/productos` y `/resumen` que la navegación no es instantánea. Cada página lee la sesión de Supabase antes de dibujar nada, y el único `<Suspense>` está en el layout de `(app)`. Ese `<Suspense>` cubre la carga directa de la página, pero no la navegación entre pantallas, porque el layout ya está montado. Al tocar otra pestaña, la app se queda en la pantalla anterior hasta que el servidor responde.

## What Changes

- Cada una de las cuatro páginas muestra su título enseguida y un "Cargando…" mientras llegan la sesión y los datos.
- La lectura de sesión y de datos pasa a un componente dentro de un `<Suspense>` propio de la página.
- No cambia qué datos se muestran, quién los ve ni cómo se guardan.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

_Ninguna._ El cambio es de carga y no modifica requisitos, por eso `.openspec.yaml` lleva `skip_specs: true`.

## Impact

- `src/app/(app)/page.js`, `mes/page.js`, `productos/page.js` y `resumen/page.js`.
- Sin cambios en la base de datos, en `src/lib/supabase/server.js` ni en el layout.
