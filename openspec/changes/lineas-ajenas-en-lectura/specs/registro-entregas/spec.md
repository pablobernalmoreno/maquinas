## ADDED Requirements

### Requirement: Fechas en el mensaje pegado
Al leer un mensaje pegado, el sistema SHALL descartar cada línea que sea solo una fecha y MUST NOT mostrarla como renglón ni contarla como pendiente. Es fecha una línea con día, mes y año en cifras, separados por guion, barra o punto, o con el mes escrito en letras, con o sin año. Una línea con día y mes en cifras sin año MUST NOT tomarse como fecha, porque "1/2" es media caja.

#### Scenario: Fecha en cifras
- **WHEN** el mensaje tiene la línea "18-12-2026" y luego "Rollo: 10" y se toca "Leer"
- **THEN** solo aparece el renglón de Rollo con 10

#### Scenario: Fecha repetida
- **WHEN** "18-12-2026" aparece dos veces en el mensaje
- **THEN** ninguna de las dos da renglón

#### Scenario: Otros formatos de fecha
- **WHEN** la línea es "18/12/26", "18.12.2026", "18 dic", "18 de diciembre" o "18 de diciembre de 2026"
- **THEN** la línea no da renglón

#### Scenario: Media caja no es fecha
- **WHEN** se lee "1/2 mamut"
- **THEN** aparece el renglón de mamut con 0,5 cajas

#### Scenario: Día y mes sin año
- **WHEN** la línea es solo "18/12"
- **THEN** no se toma como fecha y se lee como cualquier otra línea

#### Scenario: Fecha imposible
- **WHEN** la línea es "31-02-2026"
- **THEN** no se toma como fecha y se lee como cualquier otra línea

### Requirement: Fecha del mensaje distinta al día abierto
Al tocar "Leer", si el mensaje trae una o más fechas distintas del día abierto en el registro, el sistema SHALL mostrar un aviso con esas fechas y el día abierto. El aviso MUST NOT impedir leer ni llenar, ni cambiar el día abierto. Una fecha con el mes en letras y sin año SHALL tomarse en el año que la deja más cerca del día abierto.

#### Scenario: Fecha distinta
- **WHEN** el registro está en el 17-12-2026, el mensaje tiene "18-12-2026" y se toca "Leer"
- **THEN** se ve un aviso que dice que el mensaje es del 18-12-2026 y se está llenando el 17-12-2026, y los renglones se pueden llenar igual

#### Scenario: Misma fecha
- **WHEN** el registro está en el 18-12-2026 y el mensaje tiene "18-12-2026" dos veces
- **THEN** no se ve aviso de fecha

#### Scenario: Varias fechas distintas
- **WHEN** el registro está en el 18-12-2026 y el mensaje tiene "17-12-2026" y "16-12-2026"
- **THEN** el aviso nombra las dos fechas

#### Scenario: Mensaje sin fecha
- **WHEN** el mensaje no tiene ninguna línea de fecha
- **THEN** no se ve aviso de fecha

#### Scenario: Mes en letras cerca de fin de año
- **WHEN** el registro está en el 02-01-2027 y el mensaje dice "31 dic"
- **THEN** el aviso dice que el mensaje es del 31-12-2026

### Requirement: Renglones fuera del catálogo
Al llenar las casillas desde un mensaje pegado, un renglón con cajas, sin producto elegido y sin ningún producto parecido en el catálogo SHALL omitirse sin quedar pendiente. Si el usuario le elige un producto, SHALL llenarse como cualquier otro. Los renglones con productos parecidos y sin producto elegido siguen pendientes.

#### Scenario: Línea sin parecido
- **WHEN** el mensaje tiene "Maduritos: 2", ningún producto se le parece y se toca "Llenar casillas"
- **THEN** ninguna casilla cambia por ese renglón y no cuenta como pendiente

#### Scenario: Producto elegido a mano
- **WHEN** a "Maduritos: 2" el usuario le elige Platanos maduros Bunga y toca "Llenar casillas"
- **THEN** la casilla de Platanos maduros Bunga muestra 2

#### Scenario: Línea con parecidos
- **WHEN** "Choco ramo: 4" se parece a Chocobarras Ramo y a Chocoramo Ramo, no tiene producto elegido y se llena
- **THEN** el renglón queda pendiente

#### Scenario: Sin parecido y sin cajas
- **WHEN** un renglón no tiene cajas y ningún producto se le parece
- **THEN** queda pendiente por las cajas, como hoy

#### Scenario: Todo lo demás resuelto
- **WHEN** los únicos renglones sin producto son de líneas sin parecido y se toca "Llenar casillas"
- **THEN** la sección de lectura automática se cierra

### Requirement: Aviso de renglones fuera del catálogo
Cuando al llenar se omiten renglones fuera del catálogo, el sistema SHALL nombrarlos con sus cajas en un aviso que indique crearlos en Productos, con un enlace a esa página. El aviso SHALL verse junto al aviso de casillas llenas de la tabla del día cuando la sección se cierra, y arriba de los pendientes cuando sigue abierta.

#### Scenario: Sección cerrada
- **WHEN** se llena un mensaje con "Maduritos: 2" sin parecido y sin otros pendientes
- **THEN** junto al aviso de casillas llenas se lee que Maduritos (2) no está en el catálogo, con un enlace a Productos

#### Scenario: Sección abierta
- **WHEN** se llena un mensaje con "Maduritos: 2" sin parecido y otro renglón queda pendiente
- **THEN** el aviso de cuántos faltan también nombra a Maduritos (2) como fuera del catálogo

#### Scenario: Nada fuera del catálogo
- **WHEN** todos los renglones con cajas tienen producto o parecidos
- **THEN** no se ve aviso de productos fuera del catálogo

## MODIFIED Requirements

### Requirement: Señalar los renglones pendientes
Cuando quedan renglones pendientes después de tocar "Llenar casillas", el sistema SHALL marcar en cada uno el dato que falta y mostrar cuántos faltan arriba del primer pendiente, visible al llegar la pantalla a ese punto.

#### Scenario: Falta el producto
- **WHEN** un renglón tiene 3 cajas, ningún producto elegido y algún producto parecido en el catálogo
- **THEN** se marca el producto de ese renglón y no las cajas

#### Scenario: Faltan las cajas
- **WHEN** un renglón tiene producto y las cajas están vacías, son negativas o no son un número
- **THEN** se marcan las cajas de ese renglón y no el producto

#### Scenario: Aviso a la vista
- **WHEN** se toca "Llenar casillas" en el celular y quedan renglones pendientes
- **THEN** la pantalla llega al primer pendiente y el aviso de cuántos faltan se ve sin desplazarse
