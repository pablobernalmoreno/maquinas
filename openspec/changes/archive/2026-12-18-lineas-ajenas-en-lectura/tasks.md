# Tasks

## 1. Reconocer fechas

- [x] 1.1 Agregar `leerFecha(linea, referencia)` en `src/lib/mensaje.mjs` según design.md (cifras con año, mes en letras con o sin año, "fecha:" y día de la semana opcionales, fecha imposible → `null`, `dd/mm` sin año → `null`). Verificar en `test/mensaje.test.mjs` los formatos de "Otros formatos de fecha", "18/12", "31-02-2026", "1/2" y el año más cercano ("31 dic" con referencia 2027-01-02 → 2026-12-31)
- [x] 1.2 Extraer la limpieza de líneas común de `leerMensaje`, hacer que descarte las líneas de fecha y agregar `fechasDelMensaje(mensaje, referencia)` (fechas distintas en orden). Verificar en `test/mensaje.test.mjs` que el mensaje de ejemplo con "18-12-2026" dos veces no da renglones de fecha, que `fechasDelMensaje` devuelve `["2026-12-18"]` y que las pruebas existentes pasan

## 2. Renglones fuera del catálogo

- [x] 2.1 Hacer que `revisarRenglon` reciba `sinParecido` y no marque `faltaProducto` cuando es verdadero. Verificar en `test/mensaje.test.mjs`: con cajas 2, sin producto y `sinParecido` no falta nada; sin `sinParecido` falta el producto; sin cajas sigue faltando cajas
- [x] 2.2 En `leer()` de `src/app/(app)/pegar.js`, guardar `sinParecido` en cada renglón. En `llenar()`, juntar en `fueraDeCatalogo` los renglones sin producto, con cajas mayores que 0 y `sinParecido`, sin contarlos como pendientes, y pasarlos a `onLlenar`. Verificar en el navegador que "Maduritos: 2" no queda pendiente y que, si se le elige un producto, llena esa casilla
- [x] 2.3 Mostrar los omitidos: en `src/app/(app)/registro.js`, bajo "X casillas llenas", con enlace a Productos; en `pegar.js`, junto al aviso de cuántos faltan cuando quedan pendientes. Verificar en el navegador los escenarios "Sección cerrada", "Sección abierta" y "Nada fuera del catálogo"

## 3. Aviso de fecha distinta

- [x] 3.1 Pasar `fecha` de `Registro` a `PegarMensaje` y, en `leer()`, mostrar el aviso de fechas distintas del día abierto en formato DD-MM-YYYY, que se borra al volver a leer. Verificar en el navegador con el registro en 17-12-2026 (aviso visible y llenado posible) y en 18-12-2026 (sin aviso)

## 4. Verificación

- [x] 4.1 En el navegador, en vista móvil, pegar el mensaje real del 18-12-2026 completo y verificar que no aparecen renglones de fecha, que Maduritos sale como fuera del catálogo y que los renglones con parecidos siguen pendientes, sin tocar Guardar sobre datos reales
- [x] 4.2 Verificar que `pnpm test`, `pnpm lint` y `pnpm build` pasan
