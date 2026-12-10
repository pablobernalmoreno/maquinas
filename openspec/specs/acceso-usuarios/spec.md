# acceso-usuarios Specification

## Purpose

Restringe la app y sus datos a las personas autorizadas, reutilizando las cuentas que ya existen en el proyecto.

## Requirements

### Requirement: Inicio de sesión con cuenta existente
El sistema SHALL permitir iniciar sesión con correo y contraseña de una cuenta existente, y MUST NOT ofrecer registro de cuentas nuevas.

#### Scenario: Credenciales válidas
- **WHEN** un usuario autorizado envía su correo y contraseña correctos
- **THEN** entra a la pantalla de registro diario

#### Scenario: Credenciales inválidas
- **WHEN** la contraseña es incorrecta
- **THEN** se muestra un error y no se inicia sesión

#### Scenario: Cerrar sesión
- **WHEN** el usuario cierra sesión
- **THEN** las pantallas de la app vuelven a pedir inicio de sesión

### Requirement: Datos solo para usuarios autorizados
El sistema SHALL permitir leer y modificar los datos de máquinas únicamente a usuarios incluidos en la lista de autorizados.

#### Scenario: Sin sesión
- **WHEN** alguien sin sesión abre una pantalla o consulta los datos directamente
- **THEN** es enviado al inicio de sesión y no obtiene ningún dato

#### Scenario: Cuenta no autorizada
- **WHEN** un usuario autenticado que no está en la lista consulta o intenta escribir
- **THEN** no obtiene filas y la escritura es rechazada
