# Tasks

## 1. Base de datos

- [ ] 1.1 Crear la migración en `supabase/migrations/` que agrega `activo` (default true), el check de nombre no vacío, el índice único por `lower(btrim(nombre))`, `grant insert, update` y la política `for all` para autorizados en `maq_personas`. Aplicarla en Supabase y verificar con `list_tables` y `get_advisors` (security) que la columna existe y no hay avisos nuevos

## 2. Página Personas

- [x] 2.1 Agregar `guardarPersona` en `src/app/(app)/actions.js` (nombre obligatorio, insert/update, `23505` → "Ya existe una persona con ese nombre", revalidar rutas) y verificar con `pnpm lint`
- [ ] 2.2 Crear `src/app/(app)/personas/page.js` y `formulario.js` a partir de los de productos, con la casilla "Activa" y el `<dialog>` de confirmación al desactivar (sin fecha de borrado); agregar "Personas" a `navegacion.js`. Verificar en el navegador que se crea, renombra, desactiva con confirmación (incluido cancelar) y reactiva sin confirmación, y que un nombre repetido muestra el error

## 3. Pantallas según persona activa

- [ ] 3.1 En `src/app/(app)/page.js`, mostrar las personas activas más las inactivas con cajas en la fecha, pasar a `PegarMensaje` solo las activas, y si no hay ninguna activa mostrar un mensaje con enlace a Personas en vez de la lectura. Verificar en el navegador los escenarios de "Registro por fecha" y "Personas en la lectura de mensaje" con una persona de prueba
- [ ] 3.2 En `src/app/(app)/mes/page.js`, filtrar igual las personas por mes y mostrar el nombre completo en el encabezado. Verificar en el navegador los escenarios "Nombre completo" y "Persona inactiva en el mes"
- [x] 3.3 En `src/app/(app)/resumen/page.js`, pasar a `resumir` solo las personas activas o con filas en el periodo; agregar en `test/logica.test.mjs` (o donde se pruebe `resumir`) un caso con una persona inactiva con y sin filas, y verificar con `pnpm test`

## 4. Verificación

- [ ] 4.1 Con una persona de prueba creada desde la app, recorrer Registro, Pegar mensaje, Mes y Resumen activa e inactiva, sin tocar datos reales de Jarol y Victor; al final dejarla inactiva o renombrarla según lo que diga el usuario
- [ ] 4.2 Verificar que `pnpm test`, `pnpm lint` y `pnpm build` pasan
