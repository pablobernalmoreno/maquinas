# Tasks

## 1. Páginas

- [x] 1.1 Pasar `src/app/(app)/page.js` (registro diario) a título fijo + `<Suspense>` con el contenido; verificar que `pnpm build` pasa y que `next dev` ya no avisa en `/`
- [x] 1.2 Hacer lo mismo en `src/app/(app)/mes/page.js`; verificar que `next dev` ya no avisa en `/mes`
- [x] 1.3 Hacer lo mismo en `src/app/(app)/productos/page.js`; verificar que `next dev` ya no avisa en `/productos`
- [x] 1.4 Hacer lo mismo en `src/app/(app)/resumen/page.js`; verificar que `next dev` ya no avisa en `/resumen`

## 2. Verificación

- [x] 2.1 Navegar entre las cuatro pantallas con la sesión iniciada: el título aparece al tocar la pestaña, después llegan los datos, y la consola de `next dev` no muestra "uncached data during prerendering or a navigation"; verificar además que `pnpm build`, `pnpm lint` y `pnpm test` pasan
