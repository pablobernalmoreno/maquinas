# Tasks

## 1. Base de datos

- [x] 1.1 Crear la migración de design.md en `supabase/migrations/`, ejecutarla en el editor SQL y verificar por MCP que existen las 4 tablas y la vista con RLS activo
- [x] 1.2 Verificar por SQL que `anon` no tiene privilegios sobre objetos `maq_` y que `maq_usuarios` tiene 1 fila

## 2. Importación

- [x] 2.1 Mover `public/Diciembre.xlsx` a `data/` y añadir `data/` a `.gitignore`; verificar con `git status` que no aparece
- [x] 2.2 Crear `scripts/importar-excel.mjs` (productos, J/V, meses configurables, idempotente); verificar 122 productos y que informa totales por mes y persona
- [x] 2.3 Confirmar los meses con el usuario, ejecutar `data/importacion.sql` y verificar que los totales por mes y persona coinciden con el Excel, también tras ejecutarlo dos veces

## 3. Acceso

- [x] 3.1 Instalar `@supabase/supabase-js` y `@supabase/ssr`, configurar `.env.local` y documentar las variables en `README.md`; verificar que `pnpm build` pasa
- [ ] 3.2 Crear clientes de Supabase, `src/proxy.js`, `/login` y cierre de sesión; verificar los escenarios de `acceso-usuarios`

## 4. Pantallas

- [ ] 4.1 `/productos`: listar, crear, editar y desactivar; verificar los escenarios de `catalogo-productos`
- [ ] 4.2 `/`: registro por fecha para Jarol y Victor, usable en móvil; verificar los escenarios de `registro-entregas`
- [ ] 4.3 `/resumen`: totales por rango, persona y producto con aviso de datos incompletos; verificar los escenarios de `resumen-entregas`
- [ ] 4.4 `/mes`: cuadrícula del mes completo; verificar los escenarios de "Vista del mes completo"
- [ ] 4.5 Pegar mensaje de WhatsApp en `/` (reglas locales, sin servicios externos); verificar con mensajes reales

## 5. Integración

- [ ] 5.1 Ejecutar `pnpm lint` y `pnpm build` sin errores y recorrer en el navegador: entrar, registrar, ver el resumen y salir
