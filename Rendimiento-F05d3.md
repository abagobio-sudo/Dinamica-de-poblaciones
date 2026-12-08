# Rendimiento gráfico · F05d2 y F05d3

Chrome 158.0.8127.108, Playwright, SwiftShader, proyección, animación activa. Se observa frameTime del lienzo durante 4 segundos. Se informa 1000 dividido por la mediana de los intervalos (ms). El clima normal corresponde al inicio. La lluvia abundante se observa en el mes 18. Una medición por caso. Son muestras locales y no una garantía para un aula concreta.

## Comparación con resolución interna fija

Se ejecutó tests/compare-weather.mjs con los dos HTML en el mismo proceso de Chrome, en orden F05d2 y F05d3 para cada clima. Calidad baja, ventana 1280 × 720, lienzo 554 × 224 y 2,3 s iniciales de espera. Datos en f05d3-fija.txt, con source 2 para la versión previa y 3 para la nueva.

| Clima | F05d2 fps | F05d3 fps | Intervalos antes / después | Llamadas antes / después | Triángulos antes / después |
|---|---:|---:|---:|---:|---:|
| Normal | 22,17 | 21,69 | 89 / 87 | 74 / 75 | 89 683 / 90 483 |
| Lluvia | 19,69 | 21,05 | 80 / 84 | 78 / 79 | 90 155 / 92 955 |

Las nubes suman una llamada de dibujo. El coste geométrico adicional corresponde a 10 o 35 volúmenes de 80 triángulos. La variación observada de −2,2 % y +6,9 % puede incluir ruido del equipo. No se deduce una mejora causada por las nubes.

## Calidad automática

Pruebas separadas con tests/performance.mjs y 5 s de espera. Registros base-normal.txt, base-rain.txt, final-normal.txt y final-rain.txt.

| Clima y ventana | F05d2 fps | F05d3 fps | Lienzo anterior | Lienzo nuevo |
|---|---:|---:|---|---|
| Normal 1280 × 720 | 24,63 | 19,92 | 752 × 304 | 507 × 205 |
| Lluvia 1280 × 720 | 24,15 | 21,23 | 639 × 258 | 507 × 205 |
| Normal 1920 × 1080 | 15,80 | 11,59 | 802 × 399 | 802 × 399 |
| Lluvia 1920 × 1080 | 14,79 | 11,98 | 802 × 399 | 802 × 399 |

Las cuatro muestras automáticas son más lentas en F05d3. La calidad automática adapta la resolución a la carga. A 1080p la bajada también aparece a igual tamaño interno. Los ensayos no aíslan carga de CPU, efectos de composición ni variación entre ejecuciones. Si la proyección resulta entrecortada, usar calidad baja, desactivar animaciones o cambiar a 2D. Queda pendiente medir con aceleración gráfica real.

Para repetir la comparación fija desde la raíz, configura ECOLAB_BROWSER y ejecuta:

~~~sh
node tests/compare-weather.mjs ruta/EcoLab-F05d2.html EcoLab-F05d3.html
~~~
