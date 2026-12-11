# EcoLab F05e2b · 11 de diciembre de 2026

## Identificación y evaluación

Pulsa **Usar código** antes de empezar o continúa en modo libre. Abre **Evaluación del aprendizaje** para las pruebas, el resumen y las descargas individuales. Descarga los datos antes de cambiar de alumno en un equipo compartido. Ejemplos ficticios en ejemplos/. La prueba de lectura requiere openpyxl. Consulta [D09](docs/EcoLab_D09_Cuestionario.md), [D11](docs/EcoLab_D11_Registro_Resultados.md) y [el registro actual](logs/P-F05e2b-001.md).

Abre EcoLab-F05e2b.html en Chrome para usar el simulador sin instalación. Si WebGL falla, utiliza la vista 2D. Consulta [D10](docs/EcoLab_D10_Retroalimentacion.md) y [las pruebas de F05e2a](logs/P-F05e2a-001.md). Como antecedentes se conservan [la evaluación para el aula](docs/Evaluacion-F05e.md), [las incidencias](logs/Incidencias-F05e.md) y [las pruebas](logs/P-F05e-001.md). Versión 0.5.10. Modelo didáctico sin validación empírica. Edge y Firefox siguen pendientes de comprobación.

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

En Juegos educativos pulsa **Exportar retos y juegos en CSV**. El CSV usa UTF-8 y punto y coma. Añade una fila por intento guardado y deja en blanco las autoevaluaciones históricas desconocidas. Consulta D10 para interpretar los campos.

El navegador mantiene las partidas antiguas en ecolab.f05d.juego.1 a .3. Si se bloquea el almacenamiento, el juego avisa y el progreso nuevo no persistirá. Para separar los historiales en equipos compartidos, utiliza un perfil de navegador distinto por grupo y exporta antes de cambiar.

## Diez retos guiados y una investigación libre

Inicial agrupa los retos 1–3, intermedio los retos 4–7 y avanzado los retos 8–10 y la investigación final. No hay requisitos de acceso. Cada tarjeta indica el concepto, el tiempo orientativo y si ya has terminado.

En el reto final elige una población, la lluvia o la temperatura antes de escribir tu hipótesis. En Experimenta puedes probar un valor inferior o superior al habitual. Los animales y la lluvia admiten el 50 % o el 150 % de la referencia. Para temperatura elige 15 o 30 °C. Observa los meses 6, 30 y 60. Cita dos datos en tu conclusión. Solo cambias una variable por intento.

## Conservar los registros de F05c y F05c2

Se mantienen las claves ecolab.f05c.reto.1 a .4 y se añaden .5 a .11. Si abres el HTML con otro nombre, el navegador puede mostrar un almacén distinto. Para actualizar sin perder el acceso, conserva una copia de seguridad de F05c y utiliza la misma ruta y nombre originales en el mismo perfil de navegador. Si usas un servidor local conserva el origen y puerto. Esta entrega deja intacto el HTML anterior. El botón Repetir reto elimina el registro de ese reto y guardar otra predicción lo sustituye.

## En clase

En Retos ecológicos sigue Predice, Experimenta, Observa, Reflexiona y Aprende. Guarda tu reflexión antes de ver la explicación. Consulta las gráficas y los censos, selecciona una autoevaluación sin nota y pulsa Finalizar reto. Repetir conserva el historial. No escribas datos personales.

En exploración libre, + y − modifican el comienzo y recalculan el mes visible. El clima manual cambia desde el mes activo y sustituye la programación posterior. Los preajustes reemplazan el calendario climático y llevan al mes 6. El panel avanzado sustituye el ajuste de población y vuelve al comienzo. Restaurar referencia elimina las intervenciones.

La referencia dura 60 meses. Herbáceas y bellotas representan alimento accesible en kg de materia seca/km². Las figuras son simbólicas. Datos estima individuos en 100 km². El agua se expresa como porcentaje disponible, distinto del porcentaje de lluvia normal.

## Desarrollo

Con Node 24 y npm, desde la raíz del proyecto, ejecuta cada orden por separado.

~~~sh
npm ci
npm run dev
npm test
npm run build
npm run preview
node scripts/standalone.mjs EcoLab-F05e2b.html
~~~

Para reproducir las comprobaciones de navegador instala Chromium con npx playwright install chromium o define ECOLAB_BROWSER con la ruta del ejecutable de Chrome. Las pruebas aceptan el HTML local.

~~~sh
node tests/learning.mjs EcoLab-F05e2b.html
python tests/verify-export.py
node tests/challenges.mjs EcoLab-F05e2b.html capturas
node tests/expanded.mjs EcoLab-F05e2b.html capturas
node tests/chains.mjs EcoLab-F05e2b.html capturas
node tests/workshop.mjs EcoLab-F05e2b.html capturas
node tests/rain-d4.mjs EcoLab-F05e2b.html
~~~

Define ECOLAB_BROWSER con la ruta del ejecutable de Chrome. Para la comparación de tamaño de interface-e2a coloca EcoLab-F05e.html junto al nuevo HTML. Los guiones históricos que acceden al modo docente o al botón de proyección corresponden a versiones anteriores.
