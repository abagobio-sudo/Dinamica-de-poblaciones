# EcoLab F05c · 7 de diciembre de 2026

Abre EcoLab-F05c.html en Chrome o Edge para usar el simulador sin instalación. Si WebGL falla, utiliza la vista 2D. Los archivos de capturas y pruebas acompañan a la aplicación.

## En clase

En Retos ecológicos, elige una investigación, escribe una hipótesis y modifica la población o la lluvia indicada. Inicia la simulación. Se detiene en tres meses clave. Puedes avanzar hasta cada parada y, en Explica, revisar meses, gráficas y censos. Contrasta tu explicación con los datos. El navegador guarda localmente el último intento por reto. Repetir reto borra ese registro. Evita escribir datos personales. El almacenamiento de archivos locales depende del navegador.

En exploración y modo docente, + y − modifican el comienzo y recalculan el mes visible. El clima manual cambia desde el mes activo y sustituye la programación posterior. Los preajustes reemplazan el calendario climático y llevan al mes 6. El panel avanzado sustituye el ajuste de población y vuelve al comienzo. Restaurar referencia elimina las intervenciones.

La referencia dura 60 meses. Herbáceas y bellotas representan alimento accesible en kg de materia seca/km². Las figuras son simbólicas. Datos estima individuos en 100 km². El agua se expresa como porcentaje disponible, distinto del porcentaje de lluvia normal.

## Desarrollo

Con Node 24 y npm, desde la raíz del proyecto, ejecuta cada orden por separado.

~~~sh
npm ci
npm run dev
npm test
npm run build
npm run preview
node scripts/standalone.mjs EcoLab-F05c.html
~~~

Para reproducir las comprobaciones de navegador instala Chromium con npx playwright install chromium o define ECOLAB_BROWSER con la ruta del ejecutable de Chrome. Las pruebas aceptan el HTML local.

~~~sh
node tests/browser.mjs EcoLab-F05c.html
node tests/classroom.mjs EcoLab-F05c.html
node tests/environment-ui.mjs EcoLab-F05c.html
node tests/extremes.mjs EcoLab-F05c.html
node tests/challenges.mjs EcoLab-F05c.html capturas
node tests/flows.mjs
node tests/climate-check.mjs
node tests/v2.mjs
python tests/retos.py
node tests/retos-science.mjs
~~~

Python requiere NumPy y SciPy. Para regenerar series.csv ejecuta ensayos.py desde una carpeta temporal usando la ruta del script de pilot/v2 y pasa el CSV resultante como argumento de tests/v2.mjs. Los pilotos de la raíz de pilot y los informes F05b son históricos. Consulta logs/P-F05c-001.md y los anexos F05c de docs para interpretar esta entrega.
