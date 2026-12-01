# EcoLab | D02 · v0.3
## Modelo científico y piloto numérico
1 de diciembre de 2026 · MVP · Borrador operativo

## 1. Catálogo y red
Ocho grupos: P herbáceas; E recurso de bellotas de encina (Quercus ilex); C conejo (Oryctolagus cuniculus); R ratón de campo (Apodemus sylvaticus); Z zorro (Vulpes vulpes); L lechuza (Tyto alba); X lince (Lynx pardinus); D hongos y bacterias. T es detrito, no un noveno grupo biológico. Enlaces recurso→consumidor: P→C, E→R, C→Z, R→Z, R→L, C→X, T→D. Mortalidad y fracción de consumo no incorporada alimentan T. No se simula el retorno mineral cuantitativo ni el flujo energético. La red es parcial; no implica exclusividad de dietas reales.

## 2. Ecuaciones y unidades
B: biomasa seca equivalente (kg/km²); t: meses; A = 100 km² virtuales. Flujo F(j,i) = a(j,i) B_i B_j / (H_i + suma B_j de recursos del consumidor i). Productor: B' = r B(1−B/K) − m B − suma consumos salientes. Consumidor: B' = suma e F entrantes − m B − suma consumos salientes. Detrito T' = suma m B + suma q F − F(T,D) − λ T. Para T→D se usa B_j=T; no duplicar el flujo de consumo. 0 ≤ e+q ≤ 1; resto representa respiración/otras pérdidas de biomasa equivalente. No es balance cerrado de elementos químicos. Censos estimados N=A B/w; w es masa seca media, sin redondeo interno. No calcular individuos de productores ni microbios.

## 3. Parametrización piloto (todos los valores didácticos)
| Grupo | B inicial | m (mes⁻¹) | K / H (kg/km²) | w (kg/ind.) |
|---|---:|---:|---:|---:|
| P | 10000 | 0,03 | K=20000 | — |
| E | 1500 | 0,04 | K=3000 | — |
| C | 30 | 0,076 | H=5000 | 0,45 |
| R | 8 | 0,10375 | H=750 | 0,008 |
| Z | 0,5 | 0,06 | H=19 | 2 |
| L | 0,15 | 0,05 | H=4 | 0,15 |
| X | 0,25 | 0,04 | H=15 | 3 |
| D | 100 | 0,05 | H=500 | — |

T inicial=1000; λ=0,362143 mes⁻¹; r_P=0,0624; r_E=0,0866666667 mes⁻¹. q=0,45 para todos los enlaces. Las masas w son supuestos de conversión ilustrativos no usados en las ecuaciones. Sustituir por valores documentados si se dispone de ellos. El escenario inicial se construyó por balances estacionarios, no mediante ajuste a datos de campo.

| Enlace | a (mes⁻¹) | e |
|---|---:|---:|
| P→C | 0,6 | 0,20 |
| E→R | 0,9375 | 0,18 |
| C→Z | 0,304 | 0,25 |
| R→Z | 0,57 | 0,25 |
| R→L | 0,3 | 0,25 |
| C→X | 0,24 | 0,25 |
| T→D | 0,375 | 0,20 |

## 4. Prueba preliminar ejecutada y límites
Script Python/SciPy adjunto (pilot/model_pilot.py). Integrador adaptativo solve_ivp, tolerancias 1e-9/1e-10, paso máximo 0,05 meses; salida mensual 0–36. Referencia estacionaria: todas las derivadas iniciales prácticamente cero. Cinco ensayos individuales conservaron estados positivos en las muestras mensuales. Cociente final experimento/referencia para el grupo directamente afectado: enfermedad C 0,394; sequía P 0,925; depredación C→Z reducida, Z 0,891; reducción X 0,503; aumento R 1,483. Enfermedad +0,15 mes⁻¹, sequía K_P×0,5 y depredación a_CZ×0,5 durante meses 6–12; reducción X×0,5 y aumento R×1,5 en mes 0. No implican pronóstico ecológico real. No se ha comprobado aún estabilidad local asintótica, convergencia del motor TypeScript ni toda la envolvente de parámetros. Referencia constante es válida como equilibrio didáctico; no añadir oscilaciones artificiales.

Motor final: RK4 paso 0,01 meses o integrador equivalente, comprobar convergencia con mitad de paso y tratamiento exacto de eventos; rechazar estados negativos/no finitos con reducción de paso o error explícito. D06 fija criterios. Registrar origen, unidades, categoría y justificación por parámetro; las fuentes de dieta no validan tasas. Fallback de cinco grupos: recurso vegetal agregado, conejo, ratón, zorro y lince; requiere nueva parametrización y pruebas, no borrar nodos sin recalibrar.

Referencias heredadas de D02 v0.2 para revisión: Yodzis e Innes (1992), https://doi.org/10.1086/285380 ; dieta zorro https://doi.org/10.1111/j.1365-2907.2011.00206.x ; ratón https://pubmed.ncbi.nlm.nih.gov/24004078/ ; lechuza https://nora.nerc.ac.uk/id/eprint/533041/ ; cascadas https://pubmed.ncbi.nlm.nih.gov/10686157/ . No se ha realizado una revisión bibliográfica de cada parámetro.
