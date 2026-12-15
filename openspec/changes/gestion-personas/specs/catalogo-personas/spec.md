## Purpose

Mantiene la lista de personas que se llevan cajas, para poder agregar a quien entra y quitar a quien deja de trabajar sin perder su historial.

## ADDED Requirements

### Requirement: Crear y renombrar personas
El sistema SHALL permitir, desde una página "Personas", crear personas y cambiarles el nombre. El nombre MUST ser obligatorio y único entre todas las personas, activas o no.

#### Scenario: Persona nueva
- **WHEN** se crea la persona "Andrés"
- **THEN** aparece activa en la página Personas y en el registro diario

#### Scenario: Nombre repetido
- **WHEN** se crea o renombra una persona con el nombre de otra, aunque esté inactiva
- **THEN** se rechaza con un mensaje de error y no se guarda nada

#### Scenario: Nombre vacío
- **WHEN** se intenta guardar una persona con el nombre vacío o solo espacios
- **THEN** se rechaza con un mensaje de error

#### Scenario: Cambio de nombre
- **WHEN** se renombra a una persona que ya tiene cajas registradas
- **THEN** sus cajas pasadas aparecen con el nombre nuevo

### Requirement: Desactivar y reactivar personas
El sistema SHALL permitir desactivar una persona sin borrar su historial y reactivarla después. Antes de guardar una desactivación, el sistema MUST pedir confirmación. El sistema MUST NOT borrar personas, ni por inactividad ni de otra forma.

#### Scenario: Confirmación al desactivar
- **WHEN** se desmarca "Activa" en una persona activa y se guarda
- **THEN** aparece una confirmación y no se guarda nada hasta aceptarla

#### Scenario: Cancelar la desactivación
- **WHEN** se cancela la confirmación
- **THEN** la persona sigue activa y no se guarda ningún cambio

#### Scenario: Persona desactivada
- **WHEN** se confirma la desactivación de Victor
- **THEN** Victor aparece como inactivo en la página Personas y sus cajas pasadas no cambian

#### Scenario: Reactivar
- **WHEN** se marca "Activa" en una persona inactiva y se guarda
- **THEN** se guarda sin pedir confirmación y vuelve a aparecer en el registro diario

#### Scenario: Sin borrado
- **WHEN** una persona lleva cualquier tiempo inactiva
- **THEN** sigue apareciendo en la página Personas
