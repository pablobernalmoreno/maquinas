## ADDED Requirements

### Requirement: Productos repetidos en el mensaje
Al llenar las casillas desde un mensaje pegado, cuando varios renglones tienen el mismo producto elegido, aunque estén escritos distinto, el sistema SHALL tomar solo el último de ellos y MUST NOT sumar sus cajas. Los renglones anteriores de ese producto no llenan la casilla ni quedan pendientes. Un renglón sin producto elegido no se considera repetido de ningún otro.

#### Scenario: El último reemplaza al anterior
- **WHEN** el mensaje tiene "Quatro 1" y más abajo "Quatro 2", los dos con el producto Quatro, y se toca "Llenar casillas"
- **THEN** la casilla de Quatro de la persona elegida muestra 2

#### Scenario: Misma cantidad repetida
- **WHEN** el mensaje tiene "rosquitas 2" dos veces con el mismo producto y se llena
- **THEN** la casilla de ese producto muestra 2 y no 4

#### Scenario: Escrito distinto
- **WHEN** un renglón dice "P. arequipe: 50", otro más abajo dice "pastel arequipe 30" y los dos tienen elegido Pastel arequipe Jayapan
- **THEN** la casilla de Pastel arequipe Jayapan muestra 30

#### Scenario: Productos distintos con nombre parecido
- **WHEN** "club social 2" y "club social original 1" quedan con productos elegidos distintos
- **THEN** cada producto se llena con su propia cantidad

#### Scenario: El último está incompleto
- **WHEN** el mensaje tiene "Quatro 1" y más abajo un renglón de Quatro con las cajas vacías, y se toca "Llenar casillas"
- **THEN** la casilla de Quatro no se cambia, el último renglón queda pendiente y el primero no

#### Scenario: Un anterior está incompleto
- **WHEN** un renglón de Quatro tiene las cajas vacías y más abajo otro de Quatro tiene 2, y se llena
- **THEN** la casilla de Quatro muestra 2 y ningún renglón de Quatro queda pendiente

#### Scenario: Renglón sin producto
- **WHEN** un renglón no tiene producto elegido y otro más abajo tiene Quatro
- **THEN** el primero se revisa como cualquier renglón sin producto y no se toma como reemplazado

### Requirement: Señalar los renglones reemplazados
En la lista de renglones leídos de un mensaje, el sistema SHALL mostrar tachado y con la nota "reemplazado por un renglón de abajo" cada renglón que tenga un producto elegido que se repite más abajo, y SHALL actualizar la marca cuando cambia el producto elegido de cualquier renglón.

#### Scenario: Renglón reemplazado a la vista
- **WHEN** se lee un mensaje con "Quatro 1" y más abajo "Quatro 2", los dos con Quatro
- **THEN** "Quatro 1" aparece tachado con la nota y "Quatro 2" aparece normal

#### Scenario: Cambiar el producto quita la marca
- **WHEN** el renglón de abajo se cambia a otro producto
- **THEN** el de arriba deja de verse tachado

#### Scenario: Elegir el producto pone la marca
- **WHEN** un renglón sin producto se cambia a un producto que también tiene un renglón más abajo
- **THEN** ese renglón pasa a verse tachado con la nota

### Requirement: Cantidad pegada al nombre
Al leer un mensaje pegado, el sistema SHALL tomar como cantidad un número de una o dos cifras escrito pegado a la palabra siguiente, como si hubiera un espacio, salvo que esa palabra sea una unidad de medida (ml, l, lt, g, gr, kg, oz, cc), que se deja como parte del nombre.

#### Scenario: Cantidad pegada en medio de la línea
- **WHEN** se lee "rosquitas 2 Chao 1chocobarras 2 jumbo dots 1"
- **THEN** aparecen 4 renglones: rosquitas 2, Chao 1, chocobarras 2 y jumbo dots 1

#### Scenario: Cantidad pegada al inicio
- **WHEN** se lee "2chocobarras 3 doritos"
- **THEN** aparecen 2 renglones: chocobarras 2 y doritos 3

#### Scenario: Unidad de medida
- **WHEN** se lee "coca cola 2L 3 doritos 2"
- **THEN** aparecen 2 renglones: coca cola 2L con 3 y doritos con 2
