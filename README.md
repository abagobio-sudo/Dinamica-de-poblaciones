# EcoLab F05d4 · 8 de diciembre de 2026

Abre EcoLab-F05d4.html en Chrome o Edge para usar el simulador sin instalación. Si WebGL falla, utiliza la vista 2D. Los archivos de capturas y pruebas acompañan a la aplicación.

## Juegos educativos

Desde el menú principal abre Juegos educativos. Se pueden usar antes o después de los retos. Selecciona los botones con ratón, toque o Tab y Enter. Las tarjetas se barajan al iniciar una partida.

- **Construye una cadena trófica**. Se mantienen las cinco modalidades y trece ejercicios. Selecciona dos posiciones para intercambiarlas o arrastra la tarjeta. Abre la guía de campo para consultar dietas.
- **Conecta el ecosistema**. Cuatro modalidades y ocho ejercicios. Pulsa el alimento y luego quien lo consume. Para mover una tarjeta, arrástrala o enfócala con Tab y pulsa las teclas de dirección. Puedes elegir la flecha en la lista o directamente en la red. Usa Quitar flecha, Comprobar red y los botones de zoom. En Rompe la red elige el ratón o el conejo según el ejercicio, retíralo y razona qué podría cambiar. Las relaciones de las fichas ampliadas son didácticas. No generan nuevas poblaciones simuladas.
- **Descubre cómo funciona el ecosistema**. Cinco modalidades y diecisiete ejercicios. Clasifica varios elementos, explora un paisaje, relaciona seres vivos con condiciones ambientales, construye secuencias y argumenta correcciones. Puedes cambiar las respuestas y retirar pasos de una secuencia. Las fichas del paisaje señalan elementos visibles. Las secuencias expresan posibilidades.

En cadenas, Mis pasos conserva los intentos y correcciones. Cambiar de ejercicio abre su configuración inicial. Reiniciar ejercicio vuelve a barajar las tarjetas sin borrar el historial o los ejercicios ya resueltos. El navegador conserva el último tablero utilizado en ecolab.f05d2.cadenas.

En los dos juegos nuevos cada ejercicio tiene su propio registro local bajo ecolab.f05d3. Pulsa Mis respuestas y correcciones para consultarlo. Reiniciar ejercicio sustituye el tablero y mantiene el historial. Las pestañas y los números permiten cambiar de ejercicio sin requisitos previos.

## Meteorología de la reserva

El indicador muestra temperatura y lluvia del mes activo. El agua disponible es otra variable. El cielo y la iluminación vuelven a los de F05d2. Las gotas indican precipitaciones mensuales superiores a las normales y no representan una predicción diaria. Con movimiento reducido se detiene la animación de las gotas. Reiniciar vuelve al mes 0 del experimento y Restaurar referencia borra las intervenciones.

## Revisión docente

En Juegos educativos pulsa **Exportar retos y juegos en CSV**. Se descarga EcoLab-resultados.csv en UTF-8 con separador de punto y coma. Conserva las catorce filas históricas y añade Cadenas ampliadas al guardar la nueva actividad. Las tres filas de juegos originales corresponden a F05d. Se añade una fila por ejercicio nuevo guardado. Los retos incluyen predicción, configuración del experimento, respuesta y explicación. Los juegos incluyen los intentos y el último mensaje. Las entradas que podrían interpretarse como fórmulas se protegen con un apóstrofo. Las respuestas abiertas se revisan manualmente. No escribas datos personales.

El navegador mantiene las partidas antiguas en ecolab.f05d.juego.1 a .3. Si se bloquea el almacenamiento, el juego avisa y el progreso nuevo no persistirá. Para separar los historiales en equipos compartidos, utiliza un perfil de navegador distinto por grupo y exporta antes de cambiar.

## Diez retos guiados y una investigación libre

Inicial agrupa los retos 1–3, intermedio los retos 4–7 y avanzado los retos 8–10 y la investigación final. No hay requisitos de acceso. Cada tarjeta indica el concepto, el tiempo orientativo y si ya has terminado.

En el reto final elige una población, la lluvia o la temperatura antes de escribir tu hipótesis. En Experimenta puedes probar un valor inferior o superior al habitual. Los animales y la lluvia admiten el 50 % o el 150 % de la referencia. Para temperatura elige 15 o 30 °C. Observa los meses 6, 30 y 60. Cita dos datos en tu conclusión. Solo cambias una variable por intento.

## Conservar los registros de F05c y F05c2

Se mantienen las claves ecolab.f05c.reto.1 a .4 y se añaden .5 a .11. Si abres el HTML con otro nombre, el navegador puede mostrar un almacén distinto. Para actualizar sin perder el acceso, conserva una copia de seguridad de F05c y utiliza la misma ruta y nombre originales en el mismo perfil de navegador. Si usas un servidor local conserva el origen y puerto. Esta entrega deja intacto el HTML anterior. El botón Repetir reto elimina el registro de ese reto y guardar otra predicción lo sustituye.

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
node scripts/standalone.mjs EcoLab-F05d4.html
~~~

Para reproducir las comprobaciones de navegador instala Chromium con npx playwright install chromium o define ECOLAB_BROWSER con la ruta del ejecutable de Chrome. Las pruebas aceptan el HTML local.

~~~sh
node tests/browser.mjs EcoLab-F05d4.html
node tests/classroom.mjs EcoLab-F05d4.html
node tests/environment-ui.mjs EcoLab-F05d4.html
node tests/extremes.mjs EcoLab-F05d4.html
node tests/challenges.mjs EcoLab-F05d4.html capturas
node tests/flows.mjs
node tests/climate-check.mjs
node tests/v2.mjs
python tests/retos.py
node tests/retos-science.mjs
python tests/f05c2.py
node tests/f05c2.mjs
node tests/report-f05c2.mjs
node tests/expanded.mjs EcoLab-F05d4.html capturas
node tests/upgrade-d.mjs ruta/al/anterior/EcoLab-F05c2.html EcoLab-F05d4.html
node tests/workshop.mjs EcoLab-F05d4.html capturas
node tests/weather-d4.mjs EcoLab-F05d4.html
node tests/rain-d4.mjs EcoLab-F05d4.html
node tests/performance.mjs EcoLab-F05d4.html normal
node tests/performance.mjs EcoLab-F05d4.html rain
node tests/chains.mjs EcoLab-F05d4.html capturas
node scripts/catalog-d2.mjs
~~~

Python requiere NumPy y SciPy. Para regenerar series.csv ejecuta ensayos.py desde una carpeta temporal usando la ruta del script de pilot/v2 y pasa el CSV resultante como argumento de tests/v2.mjs. Los pilotos de la raíz de pilot y los informes F05b son históricos. Para comparar también las imágenes del lienzo, añade la ruta del HTML de F05d2 como segundo argumento de tests/weather-d4.mjs. El registro de esta versión está en logs/P-F05d-004.md. La prueba weather-d3.mjs se conserva como evidencia histórica de F05d3. La prueba games.mjs es histórica y corresponde a F05d2. Consulta logs/P-F05d-003.md, logs/Rendimiento-F05d3.md, docs/F05d2-catalogo.md, docs/F05d2-fuentes.md, logs/P-F05d-002.md, logs/P-F05d-001.md, logs/P-F05c-002.md, logs/Resultados-F05c2.md, logs/P-F05c-001.md y los anexos F05c de docs para interpretar esta entrega.
