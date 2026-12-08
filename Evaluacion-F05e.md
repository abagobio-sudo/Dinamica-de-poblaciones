# EcoLab 0.5.8 · Evaluación para 1.º de ESO

8 de diciembre de 2026 · Revisión de código, ensayos numéricos, inspección pedagógica y pruebas automatizadas. La recomendación es realizar una sesión piloto supervisada antes de extender su uso. No se ha observado a alumnado ni se ha probado un proyector de aula.

## Qué se puede deducir del modelo

EcoLab es un modelo didáctico, sin validación empírica ni capacidad predictiva demostrada. Las magnitudes comparan escenarios bajo supuestos fijos. Un aumento del 20 % respecto a la referencia no equivale a crecer un 20 % desde el mes anterior. Los animales dibujados son símbolos. Para contar hay que consultar el censo estimado, que se deriva de la biomasa.

Las siete transferencias van del recurso al consumidor. Las herbáceas alimentan al conejo y las bellotas al ratón. El conejo alimenta al lince y al zorro, el ratón al zorro y a la lechuza. El detrito alimenta a los descomponedores. Las bellotas representan un recurso producido por la encina. El detrito es materia orgánica y no una población. Los descomponedores aprovechan restos procedentes de varios niveles. El modelo no cierra un ciclo mineral completo. La disponibilidad de agua condiciona la capacidad de los recursos vegetales. La temperatura no mata directamente a los animales en estas ecuaciones.

Se comprobaron los signos de los siete flujos y la concordancia del piloto v2 en los doce casos de logs/f05e-v2.txt. El máximo relativo de 1,29 × 10⁻⁸ aparece al retirar el conejo. Al reducir el paso de 0,01 a 0,005 meses la mayor diferencia registrada fue de 1,50 × 10⁻¹² o inferior. En 128 combinaciones extremas el agua permaneció entre 0,00000446 y 0,94118. Esto apoya la estabilidad numérica en los ensayos. El equilibrio de referencia y el autovalor próximo a cero descrito en D02 no garantizan la recuperación tras cualquier perturbación.

### Catálogo y explicaciones

El catálogo ampliado se revisó con [la ficha de relaciones](F05d2-catalogo.md) y [sus fuentes](F05d2-fuentes.md). Los vínculos con insectos, aves, frutos y otros organismos sirven para construir ejemplos de alimentación. Los códigos de grupos amplios no implican que todas sus especies tengan la misma dieta. La evidencia de consumo de frutos por zorros en otras regiones no mide su frecuencia local. El consumo de bellotas por conejos es una opción del juego y queda fuera de las siete transferencias simuladas. El nivel trófico depende de la ruta que se siga, especialmente en omnívoros. Una flecha ausente del catálogo significa que el ejercicio no la admite. No prueba que la relación sea imposible en la naturaleza.

| Actividad | Pregunta que permite contrastar la explicación |
|---|---|
| Retos 1–2 | Al retirar un componente, ¿qué presa deja de ser consumida o qué alimento queda disponible? Distinguir la presión sobre la hierba de la cantidad de conejos. |
| 3–4 | ¿Cómo cambian agua, hierba y consumidores durante la sequía y la recuperación? Restaurar la lluvia no restablece de golpe las biomasas. Comparar desde el mes de intervención de cada ensayo. |
| 5–6 | ¿Qué cambia en ratones, bellotas y zorros al duplicar ratones o retirar lechuzas? Una presa compartida permite una interacción indirecta sin que un depredador se coma al otro. |
| 7–8 | ¿Qué muestran las curvas al duplicar conejos o quitar zorros? Separar demanda de hierba, disponibilidad de presas y respuestas de otros depredadores. |
| 9–10 | Comparar agua, plantas y animales a los 6, 30 y 60 meses. Cambiar solo temperatura o lluvia y justificar con los datos cualquier diferencia de velocidad. |
| Investigación | Registrar una hipótesis antes del cambio. Citar mes, unidad y referencia y aceptar como conclusión que la hipótesis no se sostiene. |

Las secuencias automatizadas comprueban los recorridos y valores mostrados. No evalúan la calidad de una respuesta libre. En cadenas se diagnostica cada flecha y se puede recolocar una tarjeta. En redes se puede rectificar una conexión sin descartar el trabajo correcto. En entorno se explica la categoría del elemento y se puede reintentar. Las consecuencias plausibles de los juegos se deben comprobar con un reto solo cuando el simulador contiene los enlaces necesarios.

## Uso en una sesión de 55 minutos

| Minutos | Propuesta y criterio de avance |
|---|---|
| 0–5 | Proyectar el menú. Localizar el mes y distinguir una bellota de una encina. |
| 5–13 | En parejas, clasificar un ser vivo, un recurso y un factor ambiental. Leer la pista tras el primer intento. |
| 13–23 | Construir una cadena y leer cada flecha como «sirve de alimento a». Corregir una inversión. |
| 23–31 | Conectar dos consumidores de una misma presa. Anticipar qué podría suceder si falta uno. |
| 31–45 | Resolver el reto 6. Una persona maneja los controles y otra anota datos de los meses 12, 30 y 60. Intercambiar papeles. |
| 45–51 | Contrastar el censo con la referencia en modo docente. Pedir una cifra y una explicación alternativa. |
| 51–55 | Entregar una conclusión y una limitación. Reservar la investigación abierta para otra sesión. |

Estimación de aula. Empezar por «cantidad de seres vivos» y «masa total» antes de introducir censo y biomasa. Presentar una curva cada vez y después comparar dos. Las pistas funcionan mejor tras una predicción. Abrir simultáneamente todas las series aumenta la carga de lectura. Para valorar el razonamiento pedir evidencia temporal, dirección de la flecha y una distinción entre observación e hipótesis.

## Inspección según las [diez heurísticas de Nielsen](https://www.nngroup.com/articles/ten-usability-heuristics/)

| Heurística | Observación y actuación |
|---|---|
| 1. Estado visible | Reloj y clima acompañan la exploración. Se corrigió el anuncio de referencia en un experimento solo climático. |
| 2. Lenguaje del mundo real | La red identifica el sentido del alimento y distingue bellotas de árboles. Leer el censo al interpretar los iconos. |
| 3. Control y libertad | Pausa, avance, restauración y salida de los paneles. Escape devuelve el foco en los datos de retos. |
| 4. Consistencia | Menú con entradas independientes para explorar, investigar, jugar y proyectar. Los controles de ampliación de la red indican su objeto. |
| 5. Prevención | Los límites de controles y el restablecimiento evitan valores inválidos. La ayuda aclara qué se reinicia. |
| 6. Reconocimiento | La guía de campo y los nombres en tarjetas reducen la memorización. La comparación conserva etiquetas incluso con valores iguales. |
| 7. Eficiencia | Selección por pasos como alternativa al arrastre. El docente puede saltar de mes y ampliar la escena. |
| 8. Diseño minimalista | Los paneles secundarios evitan mostrar todos los datos a la vez. Se acortaron explicaciones repetidas. |
| 9. Recuperación | Diagnóstico por enlace y reintento en juegos. Si se pierde WebGL queda disponible la vista 2D. |
| 10. Ayuda | Ayuda breve sobre modelo, unidades y restauración. El registro CSV permite retomar la discusión fuera de la aplicación. |

Véanse [incidencias](../logs/Incidencias-F05e.md) y [mediciones y límites de la evaluación](../logs/P-F05e-001.md).
