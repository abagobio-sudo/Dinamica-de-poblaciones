# EcoLab · fase 2

Simulador educativo 2D de una red trófica mediterránea. La aplicación compara una referencia con un experimento de una sola variable, en 37 muestras mensuales del mes 0 al 36. Los parámetros proceden de D02 y son didácticos.

## Instalación, ejecución y previsualización

Requisitos: Node.js 24 y npm. Desde la raíz del proyecto:

```sh
npm ci
npm run dev
```

Abre la dirección local que muestra Vite. Para compilar y revisar el resultado de producción:

```sh
npm run build
npm run preview
```

También puedes generar un HTML autocontenido con `node scripts/standalone.mjs` después de compilar. Abre `dist/EcoLab-F02.html` desde el navegador para usar el simulador sin servidor local.

## Uso

1. Elige un parámetro, organismo o enlace y valor. Aplica el experimento para volver al mes 0 con esa modificación.
2. Inicia, pausa, avanza un mes o elige un mes con el deslizador. Reiniciar conserva el experimento. Restaurar referencia elimina la modificación.
3. Selecciona un grupo en el panel o en la gráfica. Usa la tabla de la serie mensual para consultar ambos escenarios y la tabla de censos y biomasa para ver todos los grupos en el mes activo.

La aplicación expresa la biomasa seca equivalente en kg/km² y estima censos para cinco animales en 100 km² virtuales. Las bellotas, las herbáceas, los descomponedores y el detrito se representan por biomasa. Los cambios de abundancia inicial se aplican en el mes 0. Las tasas temporales se aplican en [6, 12). El motor F01 calcula todas las series mediante RK4 con paso de 0,01 meses. Los controles temporales seleccionan muestras de las series ya calculadas.

## Pruebas

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

`npm test` ejecuta SCI01–SCI07. La suite de navegador ejecuta FUN01–FUN04 y comprobaciones de ACC01–ACC03 contra la compilación local. Si ya tienes un Chromium instalado, puedes establecer `ECOLAB_BROWSER` a la ruta de su ejecutable y omitir la descarga. La suite servirá `dist/` en el puerto local 4192.

El piloto Python y sus datos de referencia siguen disponibles en [pilot/](pilot/). La comparación de F01 con SciPy está en [su registro](logs/P-F01-001.md). Los resultados de esta fase y las comprobaciones pendientes se detallan en el [registro de F02](logs/P-F02-001.md).

La interfaz usa tipografía y pictogramas emoji del sistema. Las gráficas y los indicadores se dibujan con código propio.
