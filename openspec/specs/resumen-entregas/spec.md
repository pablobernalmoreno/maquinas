# resumen-entregas Specification

## Purpose

Muestra cuánto se llevó cada persona y cuánto representa en unidades y dinero en un periodo.

## Requirements

### Requirement: Totales por periodo
El sistema SHALL mostrar, para un rango de fechas (mes actual por defecto), cajas, unidades (cajas × unidades por caja), venta esperada (unidades × precio), costo (unidades × costo) y ganancia, por persona, por producto y en total.

#### Scenario: Cálculo
- **WHEN** Jarol tiene 5 cajas de un producto de 12 unidades, precio 4200 y costo 2000
- **THEN** el resumen muestra 60 unidades, venta 252000, costo 120000 y ganancia 132000

#### Scenario: Periodo sin registros
- **WHEN** el rango no tiene registros
- **THEN** los totales aparecen en cero

### Requirement: Totales incompletos visibles
El sistema SHALL indicar qué productos quedan fuera de un total en dinero por falta de precio, costo o unidades por caja, y MUST NOT tratar el dato faltante como cero sin avisar.

#### Scenario: Producto sin costo
- **WHEN** el periodo incluye un producto sin costo
- **THEN** el total de ganancia se marca como incompleto y lista ese producto

### Requirement: Completar datos desde el resumen
El sistema SHALL permitir completar en la misma pantalla de resumen los datos de los productos que dejan un total incompleto.

#### Scenario: Completar un costo
- **WHEN** se escribe el costo faltante de un producto en el resumen y se guarda
- **THEN** los totales se recalculan y el producto deja de aparecer como incompleto
