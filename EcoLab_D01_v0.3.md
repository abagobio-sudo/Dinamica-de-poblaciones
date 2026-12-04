# EcoLab | D01 · v0.3
## Requisitos y alcance
1 de diciembre de 2026 · MVP · Borrador operativo

## 1. Propósito y alcance
EcoLab es un simulador web de dinámica poblacional de una red trófica mediterránea. Destinatario principal: 1.º de Bachillerato (Biología, Geología y Ciencias Ambientales); uso alternativo en 1.º ESO (Biología y Geología) con ficha guiada y lenguaje simplificado. No se compararán etapas en la investigación TIC. Referencias curriculares: Decretos 64/2022 y 65/2022 de Madrid, con sus modificaciones; concretar criterios en la programación del trabajo.

Problema educativo: dificultad para interpretar interdependencias y efectos indirectos. Objetivos: identificar relaciones tróficas, predecir cambios, interpretar censos y gráficas, explicar efectos directos e indirectos con evidencias. La investigación educativa pretest-postest de un grupo será externa a la app; sin grupo de control no permite atribución causal exclusiva. No requiere aplicación real para el trabajo TIC.

## 2. Requisitos del MVP
| ID | Requisito verificable |
|---|---|
| F01 | Pantalla única: escenario 3D, parámetros, reloj, censos y gráficas. |
| F02 | Ocho grupos D02; evaluar reducción a cinco solo si no supera D06. |
| F03 | Abundancia inicial, recursos, mortalidad y depredación manipulables por separado. |
| F04 | Referencia inmutable y experimento comparable durante 36 meses. |
| F05 | Inicio, pausa, avance mensual, velocidad y reinicio; cifras y gráficas sincronizadas. |
| F06 | Red trófica 2D consultable y fichas breves; sin editor de red. |
| F07 | Censos animales estimados, biomasa y gráficas seleccionables, tabla alternativa. |
| F08 | Modo 2D operable sin WebGL y sin pérdida de las tareas esenciales. |
| F09 | Datos didácticos identificados; motor desacoplado de animación. |
| F10 | Navegador de ordenador de aula, sin cuentas, backend ni IA en tiempo de uso. |

Fuera de alcance: cinco módulos, cuaderno virtual, balances energéticos interactivos, restauración, gamificación, informes automáticos, dashboard docente y registro de estudiantes. CSV de resultados es mejora opcional, no requisito de aceptación inicial. Las actividades y evaluación se realizan en ficha externa.

## 3. Calidad y aceptación
DUA 3.0: objetivos claros, múltiples representaciones, alternativas a interacción espacial, ritmo libre y ayuda contextual. WCAG 2.2 AA como objetivo, no certificación: contraste 4,5:1 texto normal y 3:1 texto grande/controles relevantes; teclado, foco visible, etiquetas semánticas, ampliación al 200 %, reflujo, alternativa a color y movimiento reducido. Usabilidad: eficacia, eficiencia y satisfacción (ISO 9241-11); heurísticas de Nielsen. D06 define pruebas y bloqueos.

Referencias: https://udlguidelines.cast.org/ ; https://www.w3.org/TR/WCAG22/ ; https://www.iso.org/standard/63500.html ; https://www.nngroup.com/articles/ten-usability-heuristics/ .

Esta versión sustituye el alcance de D01 v0.2. D02–D06 vigentes desarrollan exclusivamente este MVP.
