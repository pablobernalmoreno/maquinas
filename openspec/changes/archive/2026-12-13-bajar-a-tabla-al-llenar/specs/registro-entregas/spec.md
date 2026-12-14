# Spec Delta

## ADDED Requirements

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
