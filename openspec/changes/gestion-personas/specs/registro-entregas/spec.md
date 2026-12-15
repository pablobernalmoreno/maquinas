## MODIFIED Requirements

### Requirement: Registro por fecha
El sistema SHALL mostrar para una fecha elegida (hoy por defecto, hora de Colombia) los productos activos con la cantidad de cajas de cada persona activa y de cada persona inactiva que tenga cajas en esa fecha, y permitir editarlas.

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

#### Scenario: Persona inactiva con cajas ese día
- **WHEN** Victor está inactivo y se abre una fecha en la que tiene cajas
- **THEN** aparece su columna con sus cajas y se pueden corregir y guardar

#### Scenario: Persona inactiva sin cajas ese día
- **WHEN** Victor está inactivo y se abre una fecha en la que no tiene cajas
- **THEN** su columna no aparece

### Requirement: Vista del mes completo
El sistema SHALL mostrar, para un mes elegido (el actual por defecto), una cuadrícula como la del Excel: productos en filas, todos los días del mes en columnas separadas por persona, y totales por producto y por día. Las columnas MUST incluir a las personas activas y a las inactivas con cajas en ese mes, y cada una MUST mostrar el nombre completo de la persona.

#### Scenario: Mes con registros
- **WHEN** se abre un mes con registros
- **THEN** cada cantidad aparece en su producto, día y persona

#### Scenario: Editar un día
- **WHEN** se toca un día del encabezado
- **THEN** se abre el registro diario de esa fecha

#### Scenario: Nombre completo
- **WHEN** hay dos personas cuyo nombre empieza con la misma letra, como Jarol y Juan
- **THEN** cada columna muestra "Jarol" o "Juan" completo

#### Scenario: Persona inactiva en el mes
- **WHEN** Victor está inactivo y se abre un mes en el que tiene cajas
- **THEN** sus columnas y totales aparecen; en un mes sin cajas suyas no aparecen

## ADDED Requirements

### Requirement: Personas en la lectura de mensaje
Al leer un mensaje pegado, el sistema SHALL ofrecer para elegir solo las personas activas.

#### Scenario: Persona inactiva
- **WHEN** Victor está inactivo y se abre "Lectura automática" en una fecha en la que tiene cajas
- **THEN** Victor no aparece en la lista de personas para llenar
