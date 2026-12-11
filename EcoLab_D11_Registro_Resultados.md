# D11 · Registro y resultados individuales

## Antes de comenzar

En el menú pulsa **Usar código**. Escribe el código de alumno y, si te lo han facilitado, el de grupo o sesión. Usa entre 1 y 30 letras latinas sin acentos, números, guiones o guiones bajos. Las mayúsculas cuentan. No escribas nombres, correos ni contraseñas. El código de sesión puede quedar vacío. Comprueba el perfil en la cabecera. Para dejar el ordenador, descarga primero el archivo y vuelve a **Cambiar alumno → Modo libre**.

Los códigos separan registros en el navegador. Cualquier persona que conozca los códigos y tenga acceso al perfil del navegador puede abrirlos. No hay autenticación, envío al profesor ni recuperación remota. Usa una sola pestaña por alumno. En modo libre se comparte el historial anónimo, incluidos los datos de las versiones anteriores disponibles en el mismo origen. Para separar trabajos hace falta activar los códigos antes de empezar. Cambiar de archivo HTML, ruta, equipo o navegador puede impedir recuperar lo guardado. Borrar datos del navegador o cerrar una ventana privada puede hacer que se pierdan.

## Pruebas

Realiza primero la evaluación inicial. Cada selección y cambio de pregunta guarda el intento. Para continuar, abre el mismo archivo con el mismo navegador y perfil, activa los mismos códigos y pulsa Continuar. Revisa las respuestas y confirma la entrega. Aunque queden preguntas en blanco se puede entregar. Las pruebas entregadas quedan cerradas. Para consultar las explicaciones abre el postest entregado.

D09.1 contiene diez preguntas comunes. Se guardan el orden y las opciones barajadas, junto con los identificadores originales. El perfil activo se conserva en sessionStorage de la pestaña. storage.ts centraliza localStorage. Las claves identificadas usan el prefijo ecolab.profile seguido del par alumno y sesión serializado en JSON. Las anónimas conservan sus nombres anteriores sin prefijo. Las pruebas usan ecolab.d09.Pretest y ecolab.d09.Postest. Cada intento contiene UUID, versión, perfil, inicio, índice, orden, opciones y respuestas. Al entregar se añaden fecha, detalle por pregunta y total. Las fechas son ISO 8601 UTC.

Cada acierto suma uno. Cada error u omisión suma cero. La diferencia es postest menos pretest y queda vacía si falta una entrega. Por ejemplo, pasar de 7 a 10 representa tres puntos más. El cambio no permite atribuir causalidad a EcoLab. El instrumento no se ha validado con alumnado.

## Actividades y exportación

En **Evaluación del aprendizaje** descarga el XLSX o el ZIP con cinco CSV en UTF-8 con BOM, delimitados por punto y coma. En Juegos educativos se mantiene además el CSV histórico. Solo se consulta el perfil activo. En el nombre del archivo se usa libre si no hay sesión y anonimo si no hay alumno. En las tablas los códigos ausentes se dejan vacíos. Los textos se escriben como cadenas en Excel. El CSV antepone un apóstrofo a texto que pueda interpretarse como fórmula.

| Hoja | Unidad y campos |
|---|---|
| Resumen | Un perfil. Puntuaciones y estados, diferencia, retos distintos completados, juegos con al menos un ejercicio completado y número de ejercicios distintos completados. |
| Pretest y Postest | Una fila por P01–P10, en orden estable. Dimensión, opción original, texto, resultado, puntos, inicio, entrega, estado e intento. Las pruebas sin iniciar o en curso carecen de puntos. |
| Retos | Una fila por intento. Predicción, intervención y resultados en JSON según D10, reflexión, autoevaluación y estado. No se califica el texto libre. Los datos no recogidos en versiones anteriores quedan vacíos. |
| Juegos | Una fila por comprobación. C indica cadenas, R redes y E entorno. Siguen modalidad y ejercicio numerados desde 1. Intento es el ordinal por ejercicio. Se guardan fecha, resultado, error, elementos, superación posterior y estado. |

Se registran las verificaciones explícitas y las respuestas que reciben una corrección inmediata. Mover una ficha no suma intentos. Superar posteriormente el mismo paso aporta evidencia de corrección en el juego. No demuestra comprensión ni convierte un fallo de interacción en diagnóstico conceptual. Los historiales antiguos de juegos siguen disponibles en el CSV anterior. No se reconstruyen comprobaciones estructuradas a partir de esos movimientos.

**Eliminar mis registros** pide confirmación y borra las claves del perfil activo, incluidas las primeras entregas. En modo libre afecta al historial anónimo del mismo origen. Las descargas previas se conservan. Antes de dejar un equipo compartido comprueba que la descarga se ha completado y guarda el archivo en un lugar privado.
