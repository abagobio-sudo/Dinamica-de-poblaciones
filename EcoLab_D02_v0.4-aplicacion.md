# Aplicación de D02 v0.4 en F05b

La versión de [D02 v0.4](EcoLab_D02_v0.4.md) recibida del repositorio describe la ampliación ambiental como experimental. F05b adopta sus ecuaciones tras contrastarlas con el piloto y las series, conservados en pilot. Los supuestos didácticos y sus limitaciones siguen vigentes. Las ecuaciones ecológicas restantes proceden de D02 v0.3.

En cada etapa RK4 se evalúan conjuntamente la derivada de W y las derivadas de biomasa con las dos capacidades vegetales que corresponden al W de esa etapa. El intervalo de integración es 0,01 meses. Los coeficientes térmicos e hídricos proceden del piloto. La referencia usa 20 °C, precipitación relativa 1 y W inicial 0,8. El detrito mantiene su variable T y su balance.

El motor emite 61 estados con biomasa, censos, W y las entradas climáticas vigentes en la frontera mensual. Las condiciones externas están definidas por intervalos cerrados al inicio y abiertos al final. El estado de la frontera conserva los efectos integrados hasta ese instante. El cambio siguiente afecta al intervalo posterior. La temperatura y la lluvia nunca se aplican directamente a una tasa de mortalidad animal.

La laguna representa W de forma simbólica. En planta, el área geométrica del agua es proporcional a W/0,8 y el nivel sube con W. El relieve puede ocultar una parte de la lámina. La biomasa herbácea determina el número y tamaño de los parches y el paso gradual al color seco. Las bellotas responden a su propio compartimento. Los árboles y las rutas de animales son componentes representativos de la plataforma. Los detalles de lluvia e iluminación son convenciones visuales.

Ver [registro científico y de aula](../logs/P-F05b-001.md).
