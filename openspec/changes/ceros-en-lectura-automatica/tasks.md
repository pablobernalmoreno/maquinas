# Tasks

## 1. Regla de renglones

- [x] 1.1 En `src/lib/mensaje.mjs`, agregar una función que diga qué le falta a un renglón (cajas, producto o nada), con 0 como válido y las cajas vacías como faltantes (ojo: `Number("")` es 0); verificar con casos en `test/mensaje.test.mjs` para 0 con y sin producto, vacío, negativo, texto, `2,5` y cajas sin producto, y que `pnpm test` pasa

## 2. Lectura automática

- [x] 2.1 En `llenar()` de `src/app/(app)/pegar.js`, usar esa regla: los renglones en 0 con producto llenan la casilla con 0 y los que no tienen producto se omiten; verificar en el navegador que "Tosti: 0" deja la casilla en 0 y la sección se cierra
- [x] 2.2 Marcar en rojo solo el dato que falta en cada renglón, incluidas las cajas (hoy solo se marca el producto); verificar en el navegador que un renglón en 0 sin producto no se marca y uno con cajas vacías sí
- [x] 2.3 Mover el aviso de renglones faltantes arriba del primer pendiente y bajar la pantalla hasta el aviso; verificar en vista móvil que se ve sin desplazarse

## 3. Verificación

- [x] 3.1 En vista móvil, pegar un mensaje real de unos 50 renglones con varios en 0, elegir los productos no reconocidos que tengan cajas y verificar que la sección se cierra y baja a la tabla, sin tocar Guardar sobre datos reales
- [x] 3.2 Verificar que un producto sin costo se llena sin avisos, y que `pnpm lint` y `pnpm build` pasan
