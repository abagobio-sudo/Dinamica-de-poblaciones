# EcoLab — D02 v0.4 · Ampliación ambiental experimental
4 de diciembre de 2026. Borrador operativo; complemento de D02 v0.3. No sustituye aún el motor de producción.

## Modelo
Se conservan los ocho grupos P, E, C, R, Z, L (lechuza), X, D, el detrito T, las siete conexiones, biomasa inicial, masas individuales, superficie virtual y tasas de D02 v0.3. No se recalibran las interacciones tróficas en esta fase. Se añade W, índice de disponibilidad hídrica entre 0 y 1, no volumen ni humedad medida. Temperatura Tair (°C) y precipitación relativa R (1 = normal) son entradas externas. No confundir Tair con detrito T.

- dW/dt = 0,32 R (1−W) − 0,08 × 2^((Tair−20)/15) × W, con t en meses.
- K_P efectiva = K_P base × (0,15 + 0,85 W/0,8).
- K_E efectiva = K_E base × (0,35 + 0,65 W/0,8).
- Referencia: W=0,8; Tair=20 °C; R=1. Conserva el equilibrio de D02 v0.3.

Los coeficientes hídricos (mes⁻¹), la respuesta térmica y las funciones de K son hipótesis didácticas, no estimaciones de una cuenca mediterránea. No se modelan caudal, volumen, estrés térmico directo sobre fauna, estaciones ni retroalimentación hidrológica de plantas. La laguna representa W de forma simbólica. Lluvia y temperatura son condiciones medias de un escenario, no meteorología real.

## Ensayos
Horizonte 60 meses; cambios desde mes 6 hasta mes 30 excluido salvo sequía persistente hasta mes 60. Piloto RK4 con h=0,05 y 0,025 meses, eventos en fronteras exactas; 61 muestras. Se ejecutaron seis escenarios con cada paso, incluido control y combinación exploratoria (no ofrecer como experimento simple). Valores y series en pilot/resultados_clima.txt y series_clima.csv. Se verificó finitud y no negatividad en cada paso, W≤1, referencia estacionaria y concordancia inferior al 1 %. No se probaron todos los rangos ni el motor web.

## Interfaz propuesta
Temperatura 5–40 °C y lluvia 0–200 %: rangos candidatos, pendientes de pruebas de límites. En modo ESO un solo factor experimental; presets iniciales comprobados: sequía (10 % lluvia), calor (35 °C), lluvias (200 %). Duración 24 meses o persistente; no ofrecer combinaciones por defecto. Agua es resultado, no control durante el ensayo. Conservar modo técnico previo separado. No afirmar que calor aislado cause mortalidad directa. La intensidad visual de sequía deriva de W y biomasa, no del nombre del evento.

## Validación adicional
Antes de integrar: repetir pruebas originales a condiciones normales, adaptar horizonte a 60 sin perder comparabilidad de primeros 36 meses, portar ecuaciones a TypeScript RK4 h=0,01, contrastar las series con CSV, probar límites y duración, preservar referencia y exactitud de eventos, comprobar recuperación hídrica y retraso trófico. No sustituir pruebas por resultados simulados visualmente. Las antiguas pruebas de perturbaciones bióticas siguen siendo regresiones del motor anterior o deberán actualizarse justificadamente cuando se acople clima. No se certifica validez empírica.
