# Auditoría inicial F05b
Fuente: EcoLab-F05b.zip, src/core/model.ts, pilot/base_f03c.py, pilot/model_clima.py, docs/EcoLab_D02_v0.3.md.

El consumo ya presenta saturación tipo Holling II generalizada con denominador H + suma de recursos. No es necesario añadirlo de nuevo. Los productores tienen crecimiento logístico y mortalidad; los consumidores dependen de alimento y mortalidad. La referencia se construye por balance estacionario. No hay compartimento mineral ni retorno de nutrientes a productores; tampoco balance energético explícito. El recurso E representa bellotas, no árboles completos. El clima actúa sobre W y capacidad vegetal, no directamente sobre fauna.

En referencia, consumo herbáceo 12 frente a biomasa 10000 (0,12% mensual) y consumo de bellotas 5 frente a 1500 (0,333% mensual). Consumo de conejo por zorro y lince: 0,12 frente a 30 (0,4% mensual). Consumo de ratón por zorro y lechuza: 0,07 frente a 8 (0,875% mensual). Los flujos son didácticos. La baja presión relativa ayuda a explicar respuestas débiles.

Cinco simulaciones ejecutadas con SciPy solve_ivp, tolerancias 1e-9/1e-10, paso máximo 0,2 meses, 120 meses, clima normal, retirada inicial completa de los depredadores indicados. Series en pilot/auditoria/series_auditoria.csv. No se modificaron los parámetros. No es una ejecución independiente de TypeScript.

Al mes 60 sin los tres depredadores: C +26,71%, R +64,54%, P -0,56%, E -3,19%. Al mes 120: C +58,31%, R +140,92%, P -1,64%, E -9,26%. La limitación de recursos es débil en este escenario.

Siguiente etapa: ensayar escalas de flujos de referencia, biomasa y renovación vegetal con balances recalculados, estudiar estabilidad local, explorar perturbaciones y comprobar convergencia. No modificar código de producción hasta seleccionar una variante justificable. No forzar un colapso. Mantener el modelo climático y comprobar sus regresiones.
