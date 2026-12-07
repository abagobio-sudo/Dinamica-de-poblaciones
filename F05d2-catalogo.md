# Guía de campo · Cadenas tróficas

El simulador conserva sus ocho grupos y los detritos. En el juego, E representa a la encina a través de su alimento disponible. En el motor solo se sigue la biomasa de bellotas. No se cuentan árboles. La zarzamora se representa por sus moras. Los frutos no añaden eslabones. El agua es un distractor abiótico. Los niveles de consumidor dependen del recorrido concreto.

![Lámina de campo](../src/assets/guia.png)

Las posiciones de la lámina se leen por filas de izquierda a derecha. Las tres fichas restantes usan dibujos vectoriales. Véase [Fuentes y alcance](F05d2-fuentes.md).

## P · Herbáceas

Plantas herbáceas · Base EcoLab · Imagen 1

Fotosíntesis. Las hojas y tallos alimentan a distintos herbívoros.

Sirve de alimento a Conejo, Saltamontes, Oruga.

## E · Encina · bellotas

Quercus ilex · Base EcoLab · Imagen 2

Fotosíntesis. La encina produce las bellotas. El fruto forma parte de la planta y no añade otro nivel.

Sirve de alimento a Ratón de campo, Conejo.

## C · Conejo

Oryctolagus cuniculus · Base EcoLab · Imagen 3

Herbívoro. Pasta y sirve de presa a varias especies.

Recibe alimento de Herbáceas, Encina · bellotas.

Sirve de alimento a Zorro, Lince ibérico, Águila real.

## R · Ratón de campo

Apodemus sylvaticus · Base EcoLab · Imagen 4

Omnívoro. Come muchas semillas y también pequeños invertebrados.

Recibe alimento de Encina · bellotas.

Sirve de alimento a Zorro, Lechuza.

## Z · Zorro

Vulpes vulpes · Base EcoLab · Imagen 5

Omnívoro. Puede comer tanto presas como frutos.

Recibe alimento de Conejo, Ratón de campo, Zarzamora.


## L · Lechuza

Tyto alba · Base EcoLab · Imagen 6

Carnívora. Caza pequeños mamíferos por la noche.

Recibe alimento de Ratón de campo.


## X · Lince ibérico

Lynx pardinus · Base EcoLab · Imagen 7

Carnívoro. El conejo es su presa principal.

Recibe alimento de Conejo.


## S · Saltamontes

Caelifera · Solo juego · Imagen 8

Herbívoro en este ejemplo. Esta tarjeta representa saltamontes que comen pasto.

Recibe alimento de Herbáceas.

Sirve de alimento a Rana común, Lagarto ocelado.

## F · Rana común

Pelophylax perezi · Solo juego · Imagen 9

Carnívora adulta. La rana adulta captura insectos junto al agua.

Recibe alimento de Saltamontes, Oruga.

Sirve de alimento a Culebra viperina.

## N · Culebra viperina

Natrix maura · Solo juego · Imagen 10

Carnívora. Esta culebra acuática captura anfibios y peces.

Recibe alimento de Rana común.

Sirve de alimento a Culebrera europea.

## A · Culebrera europea

Circaetus gallicus · Solo juego · Imagen 11

Carnívora. Esta rapaz está especializada en cazar serpientes.

Recibe alimento de Culebra viperina.


## I · Lagarto ocelado

Timon lepidus · Solo juego · Imagen 12

Principalmente insectívoro. Entre sus presas se encuentran los ortópteros.

Recibe alimento de Saltamontes.

Sirve de alimento a Águila real.

## B · Carbonero común

Parus major · Solo juego · Imagen 13

Insectívoro y granívoro. Lleva orugas a sus polluelos.

Recibe alimento de Oruga.


## O · Oruga

Lepidoptera · larva · Solo juego · Imagen 14

Herbívora en este ejemplo. Representa orugas que comen hojas de gramíneas.

Recibe alimento de Herbáceas.

Sirve de alimento a Rana común, Carbonero común.

## M · Zarzamora

Rubus spp. · Solo juego · Imagen 15

Fotosíntesis. Sus frutos son las moras. Un animal puede comerlas sin consumir toda la planta.

Sirve de alimento a Zorro.

## G · Águila real

Aquila chrysaetos · Solo juego · Imagen 16

Carnívora. Caza conejos y también algunos reptiles.

Recibe alimento de Lagarto ocelado, Conejo.


## T · Detritos

Restos orgánicos · Base EcoLab · SVG

Materia no viva. Son restos que aprovechan los descomponedores.

Sirve de alimento a Descomponedores.

## D · Descomponedores

Hongos y bacterias · Base EcoLab · SVG

Descomposición. Obtienen materia y energía de restos orgánicos.

Recibe alimento de Detritos.


## W · Agua

H₂O · Solo juego · SVG

Factor abiótico. Es necesaria para vivir, pero no aporta energía alimentaria.

