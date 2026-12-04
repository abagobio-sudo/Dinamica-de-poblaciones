# D04 v0.2 · Intervenciones en poblaciones
Actualización de [D04 v0.1](EcoLab_D04_v0.1.md), 4 de diciembre de 2026

| Especie | Figuras de referencia | Biomasa por figura (kg/km²) | Unidades iniciales permitidas |
|---|---:|---:|---:|
| Conejo | 8 | 3,75 | 0–16 |
| Ratón | 10 | 0,8 | 0–20 |
| Zorro | 4 | 0,125 | 0–8 |
| Lechuza | 4 | 0,0375 | 0–8 |
| Lince | 2 | 0,125 | 0–4 |

Una pulsación cambia la biomasa inicial en una unidad de la tabla. El modo básico admite cambios combinados. La unidad de una especie es su biomasa inicial en D02 dividida por sus figuras de referencia. El número dibujado se redondea al entero más cercano a la biomasa actual dividida por esa unidad, con empates hacia arriba. Una fracción inferior a media unidad puede dibujar cero figuras. Solo una biomasa exactamente nula representa ausencia en el motor.

El dominio inicial de 0–200 % se aplica a la botonera básica. La trayectoria temporal puede superar ese intervalo. La serie se calcula de nuevo desde el mes 0 con el integrador de F01. En Datos se conserva el censo estimado mediante área × biomasa / masa individual. Las tasas temporales y sus intervalos, el editor avanzado de una sola variable (50–150 % para la abundancia), la referencia y el reloj siguen D04 v0.1. Al editar tras una intervención avanzada de abundancia, los botones conservan su biomasa inicial y suman o restan una unidad completa. Si esa biomasa contenía una fracción de unidad, se conserva la fracción. Los límites desactivan cualquier paso que rebasaría el dominio. Una intervención temporal queda sustituida al configurar poblaciones iniciales.

La revisión se apoya en el ensayo de las 32 esquinas del dominio, las dos resoluciones temporales y los ejemplos ecológicos registrados en [el informe de F05a](../logs/P-F05a-001.md).
