# catalogo-productos Specification

## Purpose

Mantiene la lista de productos con los precios, costos y empaques necesarios para calcular los totales.

## Requirements

### Requirement: Crear y editar productos
El sistema SHALL permitir crear y editar productos con nombre único, precio de venta, costo unitario y unidades por caja. Solo el nombre es obligatorio; los valores presentes MUST ser positivos. El nombre MUST ser único solo entre los productos no borrados.

#### Scenario: Producto completo
- **WHEN** se guarda un producto con nombre, precio, costo y unidades por caja
- **THEN** aparece en el registro diario

#### Scenario: Nombre repetido
- **WHEN** se guarda un producto con el nombre de otro
- **THEN** se rechaza con un mensaje de error

#### Scenario: Datos incompletos
- **WHEN** a un producto le falta precio, costo o unidades por caja
- **THEN** el catálogo lo marca como incompleto

#### Scenario: Nombre de un producto borrado
- **WHEN** se crea un producto con el nombre de uno borrado por inactividad
- **THEN** se crea sin error y el producto borrado sigue apareciendo con su nombre en las fechas pasadas

### Requirement: Desactivar productos
El sistema SHALL permitir desactivar un producto sin borrar su historial. Antes de guardar la desactivación, el sistema MUST pedir confirmación indicando que, si el producto sigue inactivo 30 días, se borrará, y la fecha en que ocurrirá.

#### Scenario: Producto desactivado
- **WHEN** se desactiva un producto
- **THEN** no se ofrece para nuevos registros y sigue apareciendo en fechas donde ya tenía cantidades

#### Scenario: Confirmación al desactivar
- **WHEN** se desmarca "Activo" en un producto activo y se guarda
- **THEN** aparece un modal con el aviso de borrado a los 30 días y su fecha, y no se guarda nada hasta confirmar

#### Scenario: Cancelar la desactivación
- **WHEN** se cancela el modal de confirmación
- **THEN** el producto sigue activo y no se guarda ningún cambio

#### Scenario: Guardar sin desactivar
- **WHEN** se guarda un producto que ya estaba inactivo, o se reactiva uno inactivo
- **THEN** se guarda sin pedir confirmación

### Requirement: Borrado por inactividad
El sistema SHALL borrar, mediante una tarea diaria, los productos que llevan 30 días o más inactivos desde su desactivación. El borrado MUST conservar el historial: el producto deja de mostrarse en el catálogo y en los registros nuevos, pero las fechas pasadas y los resúmenes no cambian.

#### Scenario: Cumple 30 días inactivo
- **WHEN** la tarea diaria se ejecuta y un producto lleva 30 días o más inactivo
- **THEN** el producto queda borrado y deja de aparecer en `/productos`

#### Scenario: Reactivado antes del plazo
- **WHEN** un producto se reactiva antes de cumplir 30 días inactivo
- **THEN** no se borra, y si se vuelve a desactivar la cuenta empieza de nuevo

#### Scenario: Historial de un producto borrado
- **WHEN** se consulta el resumen o el mes de una fecha en la que un producto borrado tenía cantidades
- **THEN** el producto y sus totales aparecen igual que antes del borrado

#### Scenario: Inactivo antes de este cambio
- **WHEN** un producto ya estaba inactivo antes de existir el borrado por inactividad
- **THEN** no se borra mientras no se reactive y se vuelva a desactivar

### Requirement: Anuncio de producto borrado
El sistema SHALL mostrar en cualquier página de la app el anuncio "El producto X fue borrado por inactivo" por cada producto borrado en los últimos 30 días que no se haya mostrado antes en ese navegador. El anuncio MUST poder cerrarse, MUST desaparecer solo a los 10 segundos y MUST mostrar una barra con el tiempo restante. Lo visto MUST NOT guardarse en la base de datos.

#### Scenario: Primera visita tras el borrado
- **WHEN** se abre la app después de que un producto fue borrado
- **THEN** aparece el anuncio con su nombre y una barra que se vacía en 10 segundos

#### Scenario: Cierre automático
- **WHEN** pasan 10 segundos sin cerrar el anuncio
- **THEN** el anuncio desaparece

#### Scenario: Cierre manual
- **WHEN** se pulsa el botón de cerrar
- **THEN** el anuncio desaparece de inmediato

#### Scenario: Anuncio ya visto
- **WHEN** se vuelve a abrir la app en el mismo navegador después de que el anuncio se mostró
- **THEN** no vuelve a aparecer

#### Scenario: Borrado antiguo
- **WHEN** un producto se borró hace más de 30 días
- **THEN** su anuncio no aparece
