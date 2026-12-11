# EcoLab 1.0.0 · Informe final de evaluación

**11 de diciembre de 2026.** El conjunto de comprobaciones esenciales permite cerrar F06 para distribución local y preparar su distribución web. No se ha publicado. Se conservaron los 53 archivos de la aplicación de F05e2b, incluidos los 16 del motor, los datos científicos y la escena. El cambio de versión se aplicó a los metadatos después de las pruebas. El HTML y los cinco archivos de la compilación web mantuvieron sus hashes SHA-256.

## Alcance educativo

EcoLab permite experimentar durante 60 meses con poblaciones y condiciones ambientales de una reserva mediterránea. La escena 3D y la alternativa 2D comparten los datos con los censos, las gráficas y la red trófica. Incluye diez retos guiados y una investigación abierta con predicción, observación, reflexión y autoevaluación. Los tres juegos reúnen 38 ejercicios. La evaluación inicial y final utiliza D09, con diez preguntas y orden aleatorio. Los resultados se almacenan por código y sesión. Las respuestas abiertas quedan disponibles para revisión docente sin corrección automática.

## Resultados de cierre

Las pruebas de navegador se ejecutaron con Chrome 158.0.8127.108 sobre Windows. Se usaron perfiles temporales con datos ficticios. Los nombres de evidencia remiten a la carpeta logs.

| Comprobación | Resultado observado | Evidencia |
|---|---|---|
| Exploración libre | A 1280 × 720 y 1440 × 900 se avanzó un mes, se reinició, se aplicó lluvia, se cambió a 2D manteniendo el mes 18 y se abrieron gráfica, censo y pantalla completa sin conexión | f06-free-f06.txt |
| Retos | 11 de 11 completados. Se guardó la reflexión antes de la explicación, se verificó la autoevaluación y se comparó la biomasa final con el motor. Se comprobó la repetición con historial | f06-challenges.txt y f06-expanded.txt |
| Juegos | 13 ejercicios de cadenas y 25 de redes y entorno. En los últimos se registraron 59 comprobaciones y 10 errores superados después | f06-chains.txt y f06-workshop.txt |
| D09 | Se comprobó la corrección por identificador con opciones y preguntas barajadas. Se recuperó el intento en curso y se comprobó la conservación de la primera entrega. Resultado ficticio de 7 a 10, diferencia +3. La diferencia quedó pendiente al faltar una prueba | f06-learning.txt |
| Separación | Dos alumnos, dos sesiones y un registro histórico anónimo. Se verificaron la cancelación del borrado y la eliminación limitada al perfil elegido | f06-learning.txt |
| Descargas | openpyxl 3.1.5 leyó cinco hojas. Se contrastaron las 24 filas de datos con los cinco CSV, incluidos textos iniciados por = y @. Sin fórmulas ni datos de los otros perfiles en la muestra | f06-export.txt |
| Teclado | Identificación, selección con Espacio y flechas, avance y retroceso, reanudación, revisión, entrega, consulta de explicaciones, ambas descargas y cancelación del borrado | f06-close-access.txt |
| Accesibilidad automática | Siete estados a 1280 × 800 sin infracciones en las reglas A y AA ejecutadas por axe-core. Quedó indeterminado el contraste del diálogo. La comprobación complementaria de texto y fondo calculados en Chrome dio un mínimo de 8,49 a 1 | f06-close-access.txt y f06-contrast.txt |
| HTML autónomo | Los recorridos de evaluación y teclado se ejecutaron sin conexión, sin solicitudes HTTP ni errores de página registrados | f06-learning.txt y f06-close-access.txt |
| Web | TypeScript y Vite completaron la compilación. Se abrió el menú, se entró en cadenas y se decodificaron las dos imágenes de dist mediante rutas locales interceptadas en Playwright | f06-release.txt y f06-dist-e.txt |
| Conservación científica | Coincidencia SHA-256 de todos los archivos de src frente a F05e2b, incluidas las ecuaciones, los parámetros, D09 y las actividades | f06-integridad.txt y f06-distribucion.txt |

## Incidencias y límites

Las correcciones anteriores de las flechas tróficas, la continuidad de los retos, la lectura de curvas y la separación de intentos se conservaron. En F06 se adaptó la prueba de exploración que dependía del nombre de una versión histórica y se actualizó el nombre de salida predeterminado del empaquetador. No se reprodujeron fallos de la aplicación que justificaran cambios en esta fase.

El paquete web de JavaScript mide 884,33 kB sin comprimir y 257,11 kB con gzip. Vite mantiene el aviso por superar 500 kB. El tamaño no impide compilar. El rendimiento 3D depende del equipo. Las pruebas 3D utilizaron renderizado por software. Conviene comprobar el equipo de aula y utilizar 2D si la navegación resulta lenta.

La revisión de teclado y contraste es parcial. No se acredita conformidad íntegra con WCAG 2.2 AA. Quedan fuera de esta comprobación los lectores de pantalla, otros navegadores, el proyector físico, Excel de escritorio y el alojamiento de producción. No ha habido validación experimental con alumnado. La diferencia entre pruebas no demuestra causalidad. El modelo es didáctico y no se ha validado con datos de campo.

## Requisitos y distribución

Para el alumnado basta un navegador moderno con JavaScript, permiso para descargar y almacenamiento local para conservar resultados. WebGL es necesario para la vista 3D. Se probaron equipos de escritorio con vistas de 1280 × 720 o superiores. Para reconstruir el proyecto se usó Node 24, npm y las versiones fijadas en package-lock.json.

**Uso local.** Distribuye EcoLab.html. Se puede abrir directamente sin servidor. Conserva las licencias de terceros con los materiales. Antes de cambiar la ruta o sustituir una versión, descarga los resultados desde el archivo anterior. Un navegador puede separar el almacenamiento de dos archivos locales aunque tengan el mismo contenido.

**Uso web.** Cuando haya autorización, copia el contenido completo de dist a un alojamiento estático manteniendo la carpeta assets junto a index.html. Comprueba las imágenes y las descargas en el dominio definitivo. No publiques los registros, el código de pruebas ni las muestras de resultados como parte de la web. Los códigos de alumno separan datos locales sin autenticar a las personas.

Consulta el [manual breve](Manual-EcoLab.md) y el [registro técnico](../logs/P-F06-001.md).