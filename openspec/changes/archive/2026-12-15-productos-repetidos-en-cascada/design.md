# Design

## Context

`PegarMensaje` (`src/app/(app)/pegar.js`) muestra un renglón por producto leído. Cada renglón tiene su `producto` elegido, que el usuario puede cambiar. `llenar()` arma un `Map` producto → cajas **sumando**, y `registro.js` reemplaza con ese valor la casilla de cada producto. Cuando quedan pendientes, la lista se queda solo con ellos y se llena otra vez después.

## Goals / Non-Goals

**Goals:**
- Una sola regla, la que sale del producto elegido, para llenar las casillas y para marcar la lista.
- Que esa regla se pueda probar con `node --test`, sin React.

**Non-Goals:**
- Detectar repetidos por el texto escrito, o entre renglones que aún no tienen producto.
- Juntar los repetidos en un solo renglón de la lista.

## Decisions

**Una función pura `reemplazados(renglones)` en `src/lib/mensaje.mjs`.** Recibe los renglones con `producto` y devuelve el `Set` de los índices que tienen un renglón posterior con el mismo producto, sin contar los renglones sin producto. La usan los dos lugares: el render (tachado) y `llenar()`, que salta esos índices antes de revisar las cajas. Así un reemplazado nunca queda pendiente y el último manda aunque esté incompleto, como piden los escenarios. Con los índices excluidos ya no hay dos valores por producto, así que la suma se cambia por `set`.
*Alternativa:* deduplicar en `leerMensaje`. Se descartó porque ahí todavía no hay producto elegido y el usuario puede cambiarlo después.

**Se calcula en cada render, no se guarda en el estado.** La marca sigue al producto elegido sin tener que sincronizar nada. El costo es un recorrido de unas decenas de renglones.

**El tachado es solo visual.** El renglón reemplazado se puede seguir editando. Si el usuario le cambia el producto, deja de estar reemplazado. La nota va como texto, no solo como estilo, para que se entienda sin ver el tachado.

## Risks / Trade-offs

- [Después de un primer llenado con pendientes, la lista se queda solo con los pendientes y los renglones ya aplicados desaparecen. Si al completar un pendiente se le elige un producto que ya se llenó, este pisa la casilla.] → Es coherente con la cascada (el pendiente estaba más abajo o se corrigió después), y la casilla muestra el resultado antes de Guardar.
- [Alguien que antes mandaba el mismo producto en dos líneas para sumarlo ve un total menor.] → La spec lo deja explícito. El usuario confirmó que un repetido es una corrección, no una suma.
