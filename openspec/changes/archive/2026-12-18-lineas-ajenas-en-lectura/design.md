# Design

## Context

- `leerMensaje` (`src/lib/mensaje.mjs`) convierte toda línea no vacía en un renglón. Si no entiende la cantidad, deja la línea completa como nombre y `cajas: null`. Por eso "18-12-2026" da un renglón pendiente.
- `buscarProducto` devuelve `{ seguro, candidatos }`. Hoy un renglón sin `seguro` queda sin producto, tenga candidatos o no.
- `revisarRenglon` marca `faltaProducto` cuando no hay producto y las cajas no son 0. `llenar()` en `pegar.js` trata eso como pendiente.
- `PegarMensaje` no conoce el día abierto. `Registro` recibe `fecha` (`YYYY-MM-DD`) desde `page.js`. Cambiar de día recarga la página y reinicia la lectura.
- `"1/2"`, `"medio"` y `"1 y medio"` ya son cantidades válidas. Una fecha sin año en cifras chocaría con eso.

## Goals / Non-Goals

**Goals:**
- Reconocer fechas con una función pura, probada con `node --test`, igual que el resto de `mensaje.mjs`.
- Separar "sin parecido" de "con parecidos" sin cambiar cómo `buscarProducto` puntúa.

**Non-Goals:**
- Cambiar de día desde el aviso o conservar el mensaje al cambiar de día.
- Ignorar otros encabezados ("Inventario", "Buenos días"). Una línea sin cantidad y sin parecido sigue pendiente por las cajas.
- Crear productos desde la lectura.
- Mejorar la búsqueda de productos ("Choco barras", "Maduritos").

## Decisions

### Fechas: función `leerFecha(linea, referencia)` en `mensaje.mjs`
Devuelve `"YYYY-MM-DD"` o `null`. La línea, ya sin el encabezado de WhatsApp y limpia, debe ser solo la fecha. Se admite un "fecha:" opcional al inicio y un día de la semana ("jueves 18 dic").
- Cifras: `\d{1,2}[-/.]\d{1,2}[-/.](\d{2}|\d{4})`. Un año de 2 cifras es `20yy`.
- Letras: `\d{1,2} (de )?<mes>( (de |del )?\d{4})?`. Se aceptan nombres completos y abreviaturas (`ene`, `feb`, `mar`, `abr`, `may`, `jun`, `jul`, `ago`, `sep`/`sept`, `oct`, `nov`, `dic`), con punto opcional y sin tildes (se pasa por `normalizar`).
- Sin año, se elige el año (el de `referencia`, el anterior o el siguiente) que deja la fecha más cerca de `referencia`. Sin `referencia`, se usa el año actual.
- Se valida que la fecha exista (`31-02` → `null`) construyéndola en UTC y comparando día, mes y año.
- `dd/mm` sin año nunca es fecha: evita el choque con `1/2`.

*Alternativa descartada:* descartar cualquier línea sin cantidad y sin parecido. Es más amplia, pero también se tragaría "rosquitas" sin cantidad, que hoy queda pendiente a propósito.

### `leerMensaje` descarta las fechas y las informa aparte
Para no romper a los que reciben un arreglo, `leerMensaje` sigue devolviendo el arreglo de renglones sin las líneas de fecha. Una función nueva, `fechasDelMensaje(mensaje, referencia)`, devuelve las fechas distintas que trae el mensaje, en orden de aparición. Las dos comparten la misma limpieza de líneas: se extrae un paso común para que una línea cuente como fecha en un lado y en el otro por igual.

### "Sin parecido" se decide al leer
En `leer()` (`pegar.js`) cada renglón guarda `sinParecido: candidatos.length === 0`. Un renglón con abreviatura recordada ya tiene producto, así que no importa. `revisarRenglon` recibe ese dato: `faltaProducto` es verdadero solo si no hay producto, las cajas no son 0 y `!sinParecido`. Si el usuario le elige un producto, se llena como cualquier otro. Elegir un producto no cambia `sinParecido`, porque el producto ya decide.

*Alternativa descartada:* volver a llamar a `buscarProducto` dentro de `revisarRenglon`. Mezcla la búsqueda con la revisión y obliga a pasar el catálogo.

### Omitidos fuera del catálogo
En `llenar()`, un renglón sin producto, con cajas válidas mayores que 0 y `sinParecido` va a la lista `fueraDeCatalogo` (`{ nombre, cajas }`) en lugar de a pendientes. Si tiene `sinParecido` pero sus cajas no son válidas, sigue pendiente por las cajas. Los renglones reemplazados por la cascada no entran en la lista.
- `onLlenar(persona, totales, pendientes, fueraDeCatalogo)`. `Registro` guarda la lista en el estado `llenado` y la muestra bajo "X casillas llenas", con `<Link href="/productos">`.
- Con pendientes, el aviso de `PegarMensaje` añade una segunda frase con la misma lista.

### Aviso de fecha
`Registro` pasa `fecha` a `PegarMensaje`. En `leer()` se calcula `fechasDelMensaje(mensaje, fecha).filter((f) => f !== fecha)`. Si hay alguna, se muestra un `<p role="status">` antes de los renglones: "El mensaje es del 18-12-2026 y estás llenando el 17-12-2026." Las fechas se muestran en `DD-MM-YYYY`, como se escriben en los mensajes. El aviso se borra al volver a leer.

## Risks / Trade-offs

- [Un producto cuyo nombre es una abreviatura de mes, como "18 mar"] → Solo cuenta como fecha si la línea completa es día + mes con día de 1 a 31. Ningún producto del catálogo actual se llama así.
- [Una línea con cajas sin ningún parecido es un producto existente mal escrito, como "Maduritos"] → No se pierde en silencio: se nombra en el aviso y se le puede elegir producto antes de llenar.
- [El aviso de fecha se ignora] → Solo avisa, por decisión. El usuario revisa antes de Guardar, porque nada se guarda sin confirmación.

## Migration Plan

Sin datos que migrar. Se despliega como cualquier cambio de la app. Para revertirlo basta con volver al commit anterior.
