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
