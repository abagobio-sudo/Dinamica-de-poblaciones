# EcoLab | D06 · v0.1
## Protocolo de pruebas y validación
1 de diciembre de 2026 · MVP · Borrador operativo

## 1. Método y estados
Pruebas por fase, antes de integrar. Cada registro: ID, fecha, versión/commit, entorno, entrada, resultado esperado/obtenido, evidencia, responsable y estado (pendiente/superada/fallida/no aplicable con justificación). Las siguientes son pruebas planificadas del producto; la prueba Python de D02 es evidencia preliminar independiente. No equivale a validación científica empírica ni prueba de aprendizaje.

## 2. Matriz de aceptación
| ID | Prueba y criterio observable |
|---|---|
| SCI01 | Catálogo 8 grupos + detrito y 7 enlaces exactos D02; unidades consistentes. |
| SCI02 | Referencia 36 meses: desviación relativa máxima ≤0,1 % en cada grupo; todos finitos y positivos. |
| SCI03 | RK4 h=0,01 vs h=0,005: diferencia ≤1 % por estado mensual, con denominador max(B_ref inicial×1e-6, valor absoluto de comparación). |
| SCI04 | Reproducir cinco casos piloto D02; cocientes finales dentro del 1 % relativo respecto a piloto sin redondear. |
| SCI05 | Prueba límites de cada control y valores intermedios; ningún estado negativo/no finito ni fallo silencioso; eventos en tiempos exactos. |
| SCI06 | Repetir entrada idéntica: series idénticas; no cambiar con velocidad, pausa o modo 2D/3D. |
| SCI07 | Flujo entrante/saliente sin doble cómputo; mortalidad y q alimentan detrito; cero animal sin entrada permanece cero. |
| FUN01 | Inicio, pausa, avance, velocidad, reinicio y restauración funcionan; mes 0–36. |
| FUN02 | Cambio de una variable crea experimento independiente; referencia no se altera. |
| FUN03 | Gráfica, tabla, censo y escena coinciden en mes y grupo; redondeo solo visual. |
| FUN04 | Unidades y etiquetas correctas; recurso bellota no se muestra como censo de árboles. |
| ACC01 | Completar experimento solo con teclado y modo 2D; foco visible y sin trampas. |
| ACC02 | Contraste, texto 200 %, reflujo y no dependencia del color; revisar criterios WCAG aplicables. |
| ACC03 | Lector de pantalla: controles con nombre/estado, tabla accesible, errores anunciados. |
| ACC04 | Fallo WebGL y reducción de movimiento: acceso a tareas esenciales sin pérdida. |
| USA01 | Revisor realiza dos retos sin ayuda externa al manual; registrar errores, tiempo y comentarios. |
| PERF01 | En ordenador de aula identificado: interacción fluida, objetivo ≥30 FPS mediana en 3D y cálculo de 36 meses ≤2 s; medir y documentar. |
| DEP01 | Build reproducible, sin secretos, licencias registradas y ejecución en navegador desde alojamiento estático. |

## 3. Decisión de avance
Bloqueantes: error de ecuaciones, estado inválido, incoherencia censo/gráfica, fallo de controles esenciales o alternativa accesible inutilizable. Corregir antes de avanzar. Si el modelo de ocho grupos falla, distinguir error numérico de problema de parametrización; revisar rangos y fuentes, ejecutar regresión. Tras tres intentos ordinarios documentados, evaluar cinco grupos y aprobar cambio de alcance explícitamente. No reducir grupos solo por estética; optimizar modelos 3D primero. Los objetivos de rendimiento son provisionales y deben verificarse en equipo real.

Revisión científica humana: contrastar supuestos, plausibilidad y limitaciones; no forzar resultados esperados si el modelo produce otra respuesta. Revisión didáctica: instrucciones, preguntas, gráficos y correspondencia con objetivos. Evaluación de aprendizaje externa: pre/post y rúbrica; no confundir aceptación técnica con eficacia educativa. No afirmar cumplimiento WCAG AA sin auditar todos los criterios pertinentes. Todas las pruebas de la app están pendientes.
