# Incidencias de F05e

Alta afecta al significado científico o impide una tarea. Media dificulta comprender o manejar el recurso. Baja afecta a la eficiencia. El resultado distingue inspección de código, prueba automatizada y validación pendiente.

| ID | Módulo | Problema | Gravedad | Evidencia | Propuesta | Actuación realizada | Comprobación |
|---|---|---|---|---|---|---|---|
| E01 | Red del simulador | Nodos superpuestos y flechas hacia atrás | Alta | Centros en 605 y 624 para nodos de 182 unidades | Separar niveles | Columna intermedia en 365 | Los siete segmentos avanzan 74 unidades en las cuatro resoluciones. f05e-chrome |
| E02 | Juegos y red | Posible confusión entre encina, bellotas y dieta simulada | Alta | El enlace extra encina–conejo no existe en el motor | Identificar el alcance | Aclaraciones en ambas redes y clasificación de entorno | Inspección y 38 ejercicios recorridos. f05e-workshop y chains |
| E03 | Retos | Consumo ambiguo en el segundo y orden temporal demasiado tajante en sequía | Alta | Texto anterior «comen menos conejos» y precedencia fija | Explicitar quién consume y comparar meses | Revisión de pistas y explicaciones con magnitudes calculadas | f05e-challenges y expanded, once finales |
| E04 | Exploración | Se anunciaba referencia con clima alterado | Media | Anuncio dependiente solo de la intervención biológica | Incluir clima | Condición corregida en App | Inspección de condición y sincronía en environment-ui. Lectura con lector de pantalla pendiente |
| E05 | Retos | Continuar cambiaba el objetivo y dejaba el reloj parado | Alta | Faltaba reanudar | Vincular navegación y reproducción | Se reanuda al continuar | Once secuencias completadas |
| E06 | Retos | Pérdida de contexto al consultar datos | Media | Faltaba retorno explícito al activador | Gestionar foco y Escape | Referencia al botón y retorno al cerrar | Inspección de manejadores. Pendiente prueba con tecnología de apoyo |
| E07 | Comparación | Etiquetas superpuestas y curvas dependientes del color | Media | Ocho series coinciden en equilibrio | Separar rótulos y trazos | Etiquetas desplazadas con guías y patrones | Panel abierto a cuatro tamaños, alternativa tabular disponible. Pendiente proyección física |
| E08 | Vista 2D y juegos | Acción anunciada de forma imprecisa y controles pequeños | Media | «Ver gráfica» seleccionaba grupo. Red de 11,05 px | Nombrar acción, reforzar foco y tamaño | Seleccionar, ampliar y reducir con nombre, doble contorno y ajuste de tamaño | Red de 13 px. f05e-antes, despues y browser |
| E09 | Distribución | Imágenes incrustadas en JS web | Baja | 4102,50 kB | Separar recursos en web | Vite emite imágenes. HTML vuelve a integrarlas | 850,69 kB, dos imágenes decodificadas en f05e-dist. Persiste aviso de tamaño |
| E10 | Proyección | Fluidez limitada por software | Media | Entre 11,24 y 23,58 FPS medianos | Medir en equipos reales y usar 2D si procede | Conservada la calidad de escena y alternativa 2D | Abierta. Sin medición de GPU física |
| E11 | Compatibilidad | No se pudo evaluar Edge ni Firefox | Media | Cierre antes de cargar el HTML | Repetir en equipo de aula | Reintentos con perfiles independientes | Abierta. f05e-edge, edge2 y firefox |
