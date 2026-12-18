# Proposal

## Why

Los mensajes de inventario suelen traer la fecha en una línea ("18-12-2026"), a veces repetida. Hoy la lectura automática la toma como un producto: aparece como renglón sin cajas ni producto y queda pendiente, una vez por cada aparición. Además, una línea con cantidad que no se parece a ningún producto del catálogo ("Maduritos: 2") también frena el llenado, como si la lectura esperara un producto nuevo; los productos nuevos se crean en Productos, no desde la lectura.

## What Changes

- Una línea que es una fecha (día, mes y año en cifras, o con el mes escrito en letras) se descarta: no da renglón ni queda pendiente.
- Al tocar "Leer", si el mensaje trae una fecha distinta del día abierto en el registro, se muestra un aviso con las dos fechas. Solo avisa; no bloquea ni cambia el día.
- Un renglón con cantidad cuyo nombre no se parece a ningún producto del catálogo deja de quedar pendiente: se omite al llenar, salvo que el usuario le elija un producto.
- Los renglones omitidos por no estar en el catálogo se nombran en un aviso ("No están en el catálogo: Maduritos (2)…") con enlace a Productos, visible también junto a la tabla cuando la sección se cierra.
- Los renglones con varios productos parecidos siguen pendientes hasta que se elija uno, como hoy.
- **BREAKING** (de comportamiento): un renglón con cajas y sin producto elegido ya no siempre queda pendiente; solo cuando tiene productos parecidos.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `registro-entregas`: se agregan los requisitos de fechas en el mensaje pegado, aviso de fecha distinta y renglones fuera del catálogo; se ajusta el escenario "Falta el producto" de "Señalar los renglones pendientes".

## Impact

- `src/lib/mensaje.mjs`: reconocer fechas en una línea y descartarlas en `leerMensaje`; `revisarRenglon` deja de pedir producto a un renglón sin parecidos.
- `src/app/(app)/pegar.js`: aviso de fecha distinta al leer, marca de renglones sin parecido y lista de omitidos al llenar.
- `src/app/(app)/registro.js`: pasa la fecha del día a la lectura y muestra los omitidos junto al aviso de casillas llenas.
- `test/mensaje.test.mjs`: pruebas de fechas y de renglones sin parecido.
- Sin cambios en base de datos.
