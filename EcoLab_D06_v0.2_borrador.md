# D06 v0.2 — Criterios ecológicos (borrador)
Conservar pruebas anteriores aplicables. La comparación numérica histórica se sustituirá únicamente para el nuevo catálogo de parámetros, conservando el registro anterior. ECO01–ECO12 de D07 siguen vigentes.

## Evidencia piloto
- Referencia estacionaria: comprobada derivada y trayectoria.
- Sin depredadores: ambas presas superan +20% y ambos recursos caen más de 15% dentro de 60 meses. Ratones y conejos disminuyen tras su máximo. No exigir colapso universal.
- Eliminaciones individuales: observar derivada inmediata y respuesta posterior, no exigir incremento sostenido de todas las presas.
- Sequía y restauración: comprobadas trayectorias con W acotado y recuperación diferencial.
- Descomponedores: retirada aumenta detrito en el ensayo; reciclaje mineral no implementado.
- 12 escenarios, no negatividad de estados muestreados, finitud, W<=1, concordancia entre tolerancias RK45 (<1%). No equivale a validación RK4.

## Pendiente antes de integración
Pruebas directas de signos y balance de biomasa, comparación con control de recurso fijo, estabilidad local y perturbaciones pequeñas, análisis de sensibilidad alrededor de candidata, combinaciones y extremos, estados intermedios RK4, extinciones, equivalencia de series Python/TS, sincronización visual y accesibilidad. Definir mecanismos de competencia y nutrientes antes de incluir retos que los enseñen. Distinguir objetivos didácticos de leyes universales. No declarar aprobación final.
