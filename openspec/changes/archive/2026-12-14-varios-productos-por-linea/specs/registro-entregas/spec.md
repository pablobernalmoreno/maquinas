# Spec Delta

## ADDED Requirements

### Requirement: Varios productos en una misma línea
Cuando una línea del mensaje pegado contiene dos o más cantidades en cifras, el sistema SHALL mostrar un renglón por cada producto con su cantidad. Si la línea empieza con texto, SHALL leerla como "producto cantidad"; si empieza con una cantidad, como "cantidad producto". Un número de 100 o más MUST tratarse como parte del nombre y no como cantidad.

#### Scenario: Producto y luego cantidad
- **WHEN** se lee "Papas bunga 2 maduros 2 verdes 2 rosquitas 2 coca cola 400 2 Quatro 1"
- **THEN** aparecen 6 renglones: Papas bunga 2, maduros 2, verdes 2, rosquitas 2, coca cola 400 2 y Quatro 1

#### Scenario: Cantidad y luego producto
- **WHEN** se lee "2 maduros 2 verdes 3 coca 400 1 quatro"
- **THEN** aparecen 4 renglones: maduros 2, verdes 2, coca 400 3 y quatro 1

#### Scenario: Mensaje con líneas de uno y de varios productos
- **WHEN** el mensaje tiene 6 líneas como "Pan hojaldre: 50" y una séptima línea con 6 productos
- **THEN** aparecen 12 renglones, en el mismo orden del mensaje

#### Scenario: Cantidades en cero o con decimales
- **WHEN** se lee "tosti 0 mamut 2,5 doritos 3"
- **THEN** aparecen 3 renglones: tosti 0, mamut 2,5 y doritos 3

#### Scenario: Texto final sin cantidad
- **WHEN** se lee "maduros 2 verdes 2 rosquitas"
- **THEN** aparecen maduros 2, verdes 2 y un renglón de rosquitas con las cajas vacías, que queda pendiente

#### Scenario: Línea de un solo producto
- **WHEN** se lee "2 coca 400", "vive 100 x2" o "1 y medio doritos"
- **THEN** cada una da un solo renglón: coca 400 con 2, vive 100 con 2 y doritos con 1,5

### Requirement: Iniciales con punto en el nombre
Al buscar el producto de un renglón, el sistema SHALL aceptar una letra seguida de punto como abreviatura de una palabra del producto que empiece con esa letra, siempre que el nombre tenga otra palabra que coincida. El sistema MUST NOT elegir el producto por su cuenta si hay más de uno posible.

#### Scenario: Un solo producto posible
- **WHEN** se lee "P. arequipe: 50" y el único producto que coincide es "Pastel arequipe Jayapan"
- **THEN** el renglón queda con ese producto elegido y 50 cajas

#### Scenario: Varios productos posibles
- **WHEN** se lee "P. bunga: 2" y coinciden Papas Bunga, Platanos maduros Bunga y Platanos verdes Bunga
- **THEN** el renglón queda sin producto elegido y esos productos aparecen primero en la lista

#### Scenario: Solo la inicial
- **WHEN** el nombre del renglón es solo "P."
- **THEN** el renglón queda sin producto elegido
