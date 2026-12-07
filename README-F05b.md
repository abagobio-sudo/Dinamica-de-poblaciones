# EcoLab F05b

Abre **EcoLab-F05b.html** en un navegador de escritorio para usar el simulador sin conexión. El ZIP incluye el código fuente, las capturas, el piloto ambiental Python y el registro de pruebas.

## Una demostración de la sequía
1. Elige **Modo docente**. La plataforma y los controles de clima y animales comparten el mismo reloj.
2. En **Experimento climático**, selecciona **Sequía prolongada**. Comienza en el mes 6 con lluvia al 10 % de lo normal. Avanza hasta el mes 29 y observa el índice de agua, la orilla expuesta y la variación de las herbáceas.
3. En el mes 30 vuelve la lluvia normal. Compara los meses 30 y 60. El agua puede recuperarse mucho antes que las poblaciones.
4. Abre **Volver → Comparar poblaciones**. Marca herbáceas, conejo y zorro para observar cómo sus respuestas se suceden en el tiempo. La tabla permite elegir otro mes de comparación.
5. En **Exploración libre**, combina temperatura, precipitación y unidades animales. Los deslizadores editan desde el mes activo. Los botones de poblaciones recalculan desde el mes 0 conservando el clima programado. Restaurar condiciones normales conserva la historia hídrica; Restaurar referencia limpia el experimento completo.

**Vista 2D** ofrece controles y resultados equivalentes sin WebGL. El ajuste de movimiento reduce la animación decorativa. Las gotas representan un periodo de lluvia por encima de lo normal. La permanencia de un animal en la escena depende de su biomasa, según las unidades de F05a.

## Desarrollo
Con Node.js 24 y npm, desde la raíz del proyecto:

```sh
npm ci
npm run dev
npm run build
npm run preview
node scripts/standalone.mjs
```

El último comando genera `dist/EcoLab-F05b.html`. La aplicación calcula 60 meses con paso RK4 de 0,01 meses. [D02 v0.4](docs/EcoLab_D02_v0.4.md) define las ecuaciones y [su nota de aplicación](docs/EcoLab_D02_v0.4-aplicacion.md) explica su integración con el motor anterior.

## Repetir las pruebas
```sh
npm test
node tests/domain.mjs
node tests/climate-check.mjs
npm run build
node scripts/standalone.mjs
npx playwright install chromium
npm run test:browser
node tests/classroom.mjs
node tests/extremes.mjs
node tests/environment-ui.mjs dist/EcoLab-F05b.html capturas
node tests/performance.mjs
```

Con un Chrome instalado puedes indicar su ruta en `ECOLAB_BROWSER`. Para ejecutar el piloto Python, usa NumPy y SciPy y una copia de pilot antes de ejecutar model_clima.py: el script regenera series_clima.csv en su carpeta. Consulta los resultados, las condiciones de medición y los límites en [el registro de F05b](logs/P-F05b-001.md).
