# EcoLab — D07 v0.1 · Fundamentos científicos y didácticos
5 de diciembre de 2026. Propuesta de requisitos; no certificación empírica.

## Alcance
1.º ESO como destinatario principal. Un único ecosistema mediterráneo, con los ocho grupos y detrito de F05b. Conservar su estética. El modelo es una representación parcial y didáctica, no un pronóstico de campo. Las actividades seguirán predicción, experimentación y explicación.

## Requisitos
| ID | Concepto | Requisito verificable |
|---|---|---|
| ECO01 | Referencia | Equilibrio positivo de referencia reproducible; comprobar respuesta a pequeñas perturbaciones. No presentar estabilidad como universal. |
| ECO02 | Recursos | Producción limitada; el consumo disminuye cuando se agota el recurso. |
| ECO03 | Dependencia | Sin entradas alimentarias, los consumidores con mortalidad positiva pierden biomasa. |
| ECO04 | Depredación | Eliminar un depredador reduce inmediatamente su flujo de consumo; su presa presenta mayor derivada inicial, a igualdad del resto. |
| ECO05 | Cascadas | En un escenario guiado sin los tres depredadores, aumento inicial de presas y reducción observable de sus respectivos recursos; comprobar desaceleración de crecimiento por escasez, sin exigir colapso universal. |
| ECO06 | Competencia | Solo afirmar competencia por recursos compartidos o mecanismos explícitamente representados; no atribuir competencia alimentaria directa a conejo y ratón con la red actual. |
| ECO07 | Transferencia | 0 <= e, q y e+q <= 1; contabilizar flujos sin duplicación. No identificar biomasa con energía ni imponer una eficiencia universal del 10%. |
| ECO08 | Materia | Menor descomposición biológica al reducir D, a igualdad de condiciones. No afirmar reciclaje mineral hacia productores sin introducir y comprobar dicho mecanismo. |
| ECO09 | Agua | Con el clima actual, menor lluvia o mayor temperatura reduce la derivada de W; verificar efectos vegetales y retardos tróficos. No afirmar mortalidad térmica directa. |
| ECO10 | Recuperación | Comparar recuperación hídrica y biológica tras restaurar lluvia. No garantizar recuperación completa o espontánea tras extinción. |
| ECO11 | Integridad | Estados no negativos, finitos, W en [0,1], ausencia de recolonización espontánea de animales, convergencia numérica y reproducibilidad. |
| ECO12 | Interfaz | Figuras, gráficas y censos derivados del mismo estado, sin exageración visual que altere la interpretación. |

## Criterios de visibilidad candidatos
Para el reto de ausencia de depredadores, ensayar un incremento de al menos 20% de cada presa y una disminución de al menos 15% de su recurso en algún momento dentro de 60 meses. Evaluar también desaceleración del crecimiento frente a un control diagnóstico con recurso fijo. Son criterios didácticos propuestos, no leyes naturales ni resultados obtenidos. Revisar si no son compatibles con una parametrización razonable. No exigir caída bajo la abundancia inicial. Examinar 120 meses como análisis complementario, no como duración obligatoria de la interfaz.

## Fuentes de partida
- RD 217/2022, bloque Ecología y sostenibilidad: https://www.boe.es/eli/es/rd/2022/03/29/217/con
- OpenStax Biology 2e, 45.4: https://openstax.org/books/biology-2e/pages/45-4-population-dynamics-and-regulation
- 45.6: https://openstax.org/books/biology-2e/pages/45-6-community-ecology
- 46.2: https://openstax.org/books/biology-2e/pages/46-2-energy-flow-through-ecosystems
- 46.3: https://openstax.org/books/biology-2e/pages/46-3-biogeochemical-cycles
Estas fuentes fundamentan conceptos, no validan los valores numéricos de EcoLab.
