# Tasks

## 1. Regla de reemplazo

- [x] 1.1 Agregar `reemplazados(renglones)` en `src/lib/mensaje.mjs`: devuelve los índices con un renglón posterior del mismo `producto`, ignorando los que no tienen producto. Verificar en `test/mensaje.test.mjs` los casos Quatro 1 → Quatro 2, tres repetidos (solo el último queda fuera del `Set`), renglones sin producto y productos distintos

## 2. Llenar casillas

- [x] 2.1 En `llenar()` de `src/app/(app)/pegar.js`, saltar los índices de `reemplazados` antes de revisar las cajas y cambiar la suma por asignación. Verificar que un reemplazado incompleto no queda pendiente y que un último incompleto sí queda pendiente sin llenar la casilla (escenarios "El último está incompleto" y "Un anterior está incompleto")

## 3. Marca en la lista

- [x] 3.1 En la lista de renglones de `pegar.js`, mostrar tachados y con la nota "reemplazado por un renglón de abajo" los índices de `reemplazados`, calculados en cada render. Verificar en el navegador que la marca aparece y desaparece al cambiar el producto de un renglón

## 4. Cantidad pegada al nombre

- [x] 4.1 En `src/lib/mensaje.mjs`, aceptar como cantidad un número de 1 o 2 cifras pegado a una palabra que no sea unidad de medida (ml, l, lt, g, gr, kg, oz, cc), en líneas de varios productos y al inicio. Verificar en `test/mensaje.test.mjs` los escenarios de "Cantidad pegada al nombre" y que las pruebas existentes pasan

## 5. Verificación

- [x] 5.1 En el navegador, en vista móvil, pegar el mensaje real completo (con Quatro 1 / Quatro 2 y rosquitas 2 dos veces) y verificar que, al llenar, Quatro queda en 2, rosquitas en 2 y salen Chao 1 y chocobarras 2, sin tocar Guardar sobre datos reales
- [x] 5.2 Verificar que `pnpm test`, `pnpm lint` y `pnpm build` pasan
