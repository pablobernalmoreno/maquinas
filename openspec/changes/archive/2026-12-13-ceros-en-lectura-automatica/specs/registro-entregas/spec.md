# Spec Delta

## ADDED Requirements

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
