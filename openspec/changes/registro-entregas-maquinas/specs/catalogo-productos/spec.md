# Spec Delta

## Purpose

Mantiene la lista de productos con los precios, costos y empaques necesarios para calcular los totales.

## ADDED Requirements

### Requirement: Crear y editar productos
El sistema SHALL permitir crear y editar productos con nombre único, precio de venta, costo unitario y unidades por caja. Solo el nombre es obligatorio; los valores presentes MUST ser positivos.

#### Scenario: Producto completo
- **WHEN** se guarda un producto con nombre, precio, costo y unidades por caja
- **THEN** aparece en el registro diario

#### Scenario: Nombre repetido
- **WHEN** se guarda un producto con el nombre de otro
- **THEN** se rechaza con un mensaje de error

#### Scenario: Datos incompletos
- **WHEN** a un producto le falta precio, costo o unidades por caja
- **THEN** el catálogo lo marca como incompleto

### Requirement: Desactivar productos
El sistema SHALL permitir desactivar un producto sin borrar su historial.

#### Scenario: Producto desactivado
- **WHEN** se desactiva un producto
- **THEN** no se ofrece para nuevos registros y sigue apareciendo en fechas donde ya tenía cantidades
