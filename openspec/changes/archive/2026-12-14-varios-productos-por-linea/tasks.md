# Tasks

## 1. Separar la línea

- [x] 1.1 En `leerMensaje` de `src/lib/mensaje.mjs`, separar en renglones las líneas con dos o más cantidades en cifras (menores de 100), según empiecen con texto o con número; `original` de cada renglón debe ser solo su parte de la línea. Verificar en `test/mensaje.test.mjs` los escenarios de "Varios productos en una misma línea", incluido el mensaje real completo con 12 renglones
- [x] 1.2 Conservar los formatos actuales dentro de una línea separada (`:`, `x2`, "cajas de", `1/2`, "1 y medio") y en líneas de un solo producto; verificar con casos como "doritos x2 mamut x3", "2 cajas de mamut 3 cajas de doritos" y "doritos 2 1/2 mamut 3", y que la prueba existente "formatos de renglón" pasa sin cambiarla

## 2. Iniciales con punto

- [x] 2.1 En `buscarProducto`, aceptar una letra con punto como comienzo de una palabra del producto si otra palabra del nombre también coincide (ojo: `normalizar` quita el punto); verificar con pruebas para "P. arequipe", "P. guayaba", "P. bunga" y "P." solo, y que las pruebas de búsqueda existentes pasan

## 3. Verificación

- [x] 3.1 En el navegador, en vista móvil, pegar el mensaje real completo y verificar que salen 12 renglones con sus cantidades, que solo verdes, rosquitas y coca cola 400 piden elegir producto (sin abreviaturas guardadas en el dispositivo) y que "Llenar casillas" pone las 12 cantidades, sin tocar Guardar sobre datos reales
- [x] 3.2 Verificar que `pnpm test`, `pnpm lint` y `pnpm build` pasan
