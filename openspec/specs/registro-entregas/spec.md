# registro-entregas Specification

## Purpose

Registra cuántas cajas de cada producto se lleva cada persona en cada día, en reemplazo de la hoja de Excel.

## Requirements

### Requirement: Registro por fecha
El sistema SHALL mostrar para una fecha elegida (hoy por defecto, hora de Colombia) los productos activos con la cantidad de cajas de Jarol y de Victor, y permitir editarlas.

#### Scenario: Guardar cantidad
- **WHEN** se escribe 5 para Jarol en un producto y se guarda
- **THEN** al volver a abrir esa fecha aparece 5

#### Scenario: Media caja
- **WHEN** se registra 0.5
- **THEN** se guarda 0.5

#### Scenario: Borrar cantidad
- **WHEN** se deja la cantidad vacía o en 0 y se guarda
- **THEN** no queda registro para ese día, persona y producto

#### Scenario: Cantidad inválida
- **WHEN** se escribe un valor negativo o no numérico
- **THEN** se rechaza con un mensaje y no se cambia lo guardado

### Requirement: Precios históricos
El sistema SHALL conservar en cada registro el precio, costo y unidades por caja vigentes al crearlo.

#### Scenario: Cambio de precio
- **WHEN** se cambia el precio de un producto con registros anteriores
- **THEN** los totales de esos registros no cambian

### Requirement: Historial importado
El sistema SHALL contener los productos y las cantidades diarias de la hoja `Inventario`, asignando las columnas J a Jarol y V a Victor.

#### Scenario: Verificación de la importación
- **WHEN** se compara el total de cajas por mes y persona con el Excel
- **THEN** coinciden exactamente

#### Scenario: Importación repetida
- **WHEN** la importación se ejecuta dos veces
- **THEN** no se duplican productos ni registros

### Requirement: Vista del mes completo
El sistema SHALL mostrar, para un mes elegido (el actual por defecto), una cuadrícula como la del Excel: productos en filas, todos los días del mes en columnas separadas por persona, y totales por producto y por día.

#### Scenario: Mes con registros
- **WHEN** se abre un mes con registros
- **THEN** cada cantidad aparece en su producto, día y persona

#### Scenario: Editar un día
- **WHEN** se toca un día del encabezado
- **THEN** se abre el registro diario de esa fecha

### Requirement: Lectura de mensaje pegado
El sistema SHALL llenar las casillas de una persona a partir de un mensaje pegado, mostrando antes cada renglón leído, y MUST NOT guardar sin confirmación del usuario.

#### Scenario: Producto reconocido
- **WHEN** se pega "2 doritos" y se llena
- **THEN** la casilla de Doritos de la persona elegida muestra 2

#### Scenario: Renglón dudoso
- **WHEN** un renglón puede ser varios productos
- **THEN** el usuario debe elegir uno o el renglón se omite

### Requirement: Revisión después de llenar casillas
Al llenar las casillas desde un mensaje pegado sin dejar renglones pendientes, el sistema SHALL cerrar la sección de pegar mensaje, llevar la pantalla al inicio de la tabla del día y mostrar junto a ella cuántas casillas se llenaron. Si quedan renglones pendientes, el sistema MUST mantener la sección abierta y llevar la pantalla al primer renglón pendiente.

#### Scenario: Todos los renglones resueltos
- **WHEN** el usuario toca "Llenar casillas" y ningún renglón queda pendiente
- **THEN** la sección de pegar mensaje se cierra, la pantalla baja al inicio de la tabla del día y se ve el aviso de casillas llenas

#### Scenario: Quedan renglones pendientes
- **WHEN** el usuario toca "Llenar casillas" y algún renglón queda sin producto o sin cantidad válida
- **THEN** la sección sigue abierta, la pantalla baja al primer renglón pendiente y se indica cuántos faltan

#### Scenario: Pendientes corregidos
- **WHEN** el usuario completa los renglones pendientes y vuelve a tocar "Llenar casillas"
- **THEN** la sección se cierra y la pantalla baja al inicio de la tabla del día

#### Scenario: Búsqueda activa
- **WHEN** hay texto en "Buscar producto" y el llenado termina sin pendientes
- **THEN** la búsqueda se borra y todas las filas de la tabla quedan visibles

### Requirement: Renglones en cero en el mensaje
Al llenar las casillas desde un mensaje pegado, el sistema SHALL aceptar 0 como cantidad válida de cajas y MUST NOT contar como pendiente un renglón en 0, tenga o no producto elegido.

#### Scenario: Cero con producto reconocido
- **WHEN** el mensaje dice "Tosti: 0", el producto se reconoce y se toca "Llenar casillas"
- **THEN** la casilla de Tosti de la persona elegida muestra 0 y el renglón no queda pendiente

#### Scenario: Cero sin producto elegido
- **WHEN** un renglón tiene 0 cajas y ningún producto elegido, y se toca "Llenar casillas"
- **THEN** el renglón se omite, no cambia ninguna casilla y no queda pendiente

#### Scenario: Cero sobre una cantidad guardada
- **WHEN** el día ya tenía 3 cajas de un producto, el mensaje dice 0 para ese producto, se llena y se toca Guardar
- **THEN** no queda registro para ese día, persona y producto

#### Scenario: Mensaje con ceros y todo lo demás resuelto
- **WHEN** los únicos renglones sin cajas por entregar están en 0 y los demás tienen producto y cajas
- **THEN** la sección de lectura automática se cierra al tocar "Llenar casillas"

#### Scenario: Cajas vacías
- **WHEN** un renglón tiene las cajas vacías
- **THEN** no se toma como 0 y el renglón queda pendiente

### Requirement: Señalar los renglones pendientes
Cuando quedan renglones pendientes después de tocar "Llenar casillas", el sistema SHALL marcar en cada uno el dato que falta y mostrar cuántos faltan arriba del primer pendiente, visible al llegar la pantalla a ese punto.

#### Scenario: Falta el producto
- **WHEN** un renglón tiene 3 cajas y ningún producto elegido
- **THEN** se marca el producto de ese renglón y no las cajas

#### Scenario: Faltan las cajas
- **WHEN** un renglón tiene producto y las cajas están vacías, son negativas o no son un número
- **THEN** se marcan las cajas de ese renglón y no el producto

#### Scenario: Aviso a la vista
- **WHEN** se toca "Llenar casillas" en el celular y quedan renglones pendientes
- **THEN** la pantalla llega al primer pendiente y el aviso de cuántos faltan se ve sin desplazarse

### Requirement: Registro independiente de los datos de dinero
El sistema MUST permitir llenar y guardar las cajas diarias de un producto aunque le falten precio de venta, costo unitario o unidades por caja.

#### Scenario: Producto sin costo
- **WHEN** se llenan y guardan 3 cajas de un producto sin costo unitario
- **THEN** las 3 cajas quedan guardadas sin error ni aviso por el costo faltante

### Requirement: Varios productos en una misma línea
Cuando una línea del mensaje pegado contiene dos o más cantidades en cifras, el sistema SHALL mostrar un renglón por cada producto con su cantidad. Si la línea empieza con texto, SHALL leerla como "producto cantidad"; si empieza con una cantidad, como "cantidad producto". Un número de 100 o más MUST tratarse como parte del nombre y no como cantidad.

#### Scenario: Producto y luego cantidad
- **WHEN** se lee "Papas bunga 2 maduros 2 verdes 2 rosquitas 2 coca cola 400 2 Quatro 1"
- **THEN** aparecen 6 renglones: Papas bunga 2, maduros 2, verdes 2, rosquitas 2, coca cola 400 2 y Quatro 1

#### Scenario: Cantidad y luego producto
- **WHEN** se lee "2 maduros 2 verdes 3 coca 400 1 quatro"
- **THEN** aparecen 4 renglones: maduros 2, verdes 2, coca 400 3 y quatro 1

#### Scenario: Mensaje con líneas de uno y de varios productos
- **WHEN** el mensaje tiene 6 líneas como "Pan hojaldre: 50" y una séptima línea con 6 productos
- **THEN** aparecen 12 renglones, en el mismo orden del mensaje

#### Scenario: Cantidades en cero o con decimales
- **WHEN** se lee "tosti 0 mamut 2,5 doritos 3"
- **THEN** aparecen 3 renglones: tosti 0, mamut 2,5 y doritos 3

#### Scenario: Texto final sin cantidad
- **WHEN** se lee "maduros 2 verdes 2 rosquitas"
- **THEN** aparecen maduros 2, verdes 2 y un renglón de rosquitas con las cajas vacías, que queda pendiente

#### Scenario: Línea de un solo producto
- **WHEN** se lee "2 coca 400", "vive 100 x2" o "1 y medio doritos"
- **THEN** cada una da un solo renglón: coca 400 con 2, vive 100 con 2 y doritos con 1,5

### Requirement: Iniciales con punto en el nombre
Al buscar el producto de un renglón, el sistema SHALL aceptar una letra seguida de punto como abreviatura de una palabra del producto que empiece con esa letra, siempre que el nombre tenga otra palabra que coincida. El sistema MUST NOT elegir el producto por su cuenta si hay más de uno posible.

#### Scenario: Un solo producto posible
- **WHEN** se lee "P. arequipe: 50" y el único producto que coincide es "Pastel arequipe Jayapan"
- **THEN** el renglón queda con ese producto elegido y 50 cajas

#### Scenario: Varios productos posibles
- **WHEN** se lee "P. bunga: 2" y coinciden Papas Bunga, Platanos maduros Bunga y Platanos verdes Bunga
- **THEN** el renglón queda sin producto elegido y esos productos aparecen primero en la lista

#### Scenario: Solo la inicial
- **WHEN** el nombre del renglón es solo "P."
- **THEN** el renglón queda sin producto elegido
