## ADDED Requirements

### Requirement: Personas en el resumen
En los totales por persona, el sistema SHALL mostrar las personas activas y las inactivas que tengan cajas en el periodo elegido, y MUST NOT mostrar las inactivas sin cajas en ese periodo. Los totales generales MUST incluir las cajas de todas las personas, activas o no.

#### Scenario: Inactiva con cajas en el periodo
- **WHEN** Victor está inactivo y el periodo incluye días en que tuvo cajas
- **THEN** Victor aparece en "Por persona" con sus totales

#### Scenario: Inactiva sin cajas en el periodo
- **WHEN** Victor está inactivo y no tiene cajas en el periodo
- **THEN** Victor no aparece en "Por persona"

#### Scenario: Persona activa sin cajas
- **WHEN** una persona activa no tiene cajas en el periodo
- **THEN** aparece en "Por persona" con totales en cero
