# D10 · Retroalimentación en EcoLab F05e2a

## Recorrido del alumno

1. **Predice.** Escribe una hipótesis antes de intervenir. En la investigación libre elige primero la variable.
2. **Experimenta.** Modifica la población o el clima indicado y pulsa «Iniciar simulación».
3. **Observa.** Compara los tres meses. El agua aparece como porcentaje disponible y las biomasas como diferencias frente a la referencia.
4. **Reflexiona.** Consulta las gráficas y los censos. Escribe con tus palabras qué ocurrió y pulsa «Guardar reflexión». Revisa el texto antes de guardarlo porque se conserva tal como lo escribiste.
5. **Aprende.** Pulsa «Ver explicación». Compara la lectura con tu predicción y tu reflexión. Marca cómo valoras tu propia explicación y pulsa «Finalizar reto». Cualquiera de las tres opciones permite terminar.

La explicación resume un mecanismo ecológico. Para justificar el resultado concreto hay que citar datos del experimento. En la investigación abierta se ofrece una orientación y se aceptan conclusiones distintas apoyadas en los datos.

## Autoevaluación sin nota

En los retos guiados se elige «Mi explicación era correcta.», «Mi explicación era parcialmente correcta.» o «Necesito revisar este concepto.». En la investigación se valora si se pueden interpretar y justificar los resultados, si cuesta justificarlos o si hace falta practicar su interpretación. El programa no evalúa el texto. Una respuesta marcada como correcta expresa la percepción del alumno. Para revisarla en clase se puede preguntar qué dato la respalda y con qué referencia lo comparó.

## Registro local y CSV

El navegador guarda la predicción, la intervención, los resultados y la reflexión antes de revelar el texto. La elección se guarda al marcarla y la finalización al pulsar el botón. Repetir inicia una hoja nueva. Al guardar la siguiente predicción el intento anterior se incorpora al historial. Se conservan las claves ecolab.f05c.reto.1 a .11.

La exportación de Juegos educativos mantiene las seis primeras columnas. «Respuesta o intentos» recoge la reflexión. Se añaden ID de reto, identificador único de intento, fecha ISO de inicio, resultados experimentales y autoevaluación. Los campos nuevos desconocidos quedan vacíos. Los datos de los tres meses se guardan en JSON con mes, agua en fracción de 0 a 1, biomasa y referencia en kg/km² y censo estimado. Los códigos de los grupos corresponden a src/data/catalog.ts. La intervención recoge unidades iniciales, lluvia en porcentaje, temperatura en °C y mes de inicio. El cuarto reto parte de una sequía de 30 meses.

Los registros dependen del perfil, origen y ruta del archivo local. Exporta antes de cambiar de archivo o equipo. Si el navegador bloquea el almacenamiento, se muestra un aviso y no se garantiza la conservación tras salir. No incluyas datos personales.

## Preguntas y textos de la aplicación

### Reto 1. Un bosque sin depredadores

Explicación:

Al desaparecer los depredadores, los herbívoros pueden aumentar porque menos animales se alimentan de ellos. Sin embargo, el alimento disponible es limitado, lo que condiciona el crecimiento de sus poblaciones.

Reflexión:

¿Por qué las poblaciones de herbívoros no pueden crecer indefinidamente aunque desaparezcan sus depredadores?

### Reto 2. ¿Dónde están los conejos?

Explicación:

Al disminuir la población de conejos, sus depredadores disponen de menos alimento y sus poblaciones pueden reducirse. Al mismo tiempo, las plantas pueden crecer más porque disminuye el número de animales que las consumen.

Reflexión:

¿Por qué la desaparición de una parte de los conejos puede afectar tanto a los linces como a las plantas?

### Reto 3. El bosque se seca

Explicación:

La disminución de las precipitaciones reduce la cantidad de agua disponible y limita el crecimiento de las plantas. Al haber menos alimento, pueden disminuir las poblaciones de herbívoros y, posteriormente, las de sus depredadores.

Reflexión:

¿Por qué una disminución de las precipitaciones puede afectar a los zorros, aunque estos no se alimenten de plantas?

### Reto 4. Vuelve la lluvia

Explicación:

Cuando vuelven las precipitaciones, aumenta la disponibilidad de agua y las plantas pueden recuperarse. Sin embargo, las poblaciones animales pueden necesitar más tiempo para recuperarse, ya que dependen de la disponibilidad de alimento y de su reproducción.

Reflexión:

¿Por qué los depredadores pueden tardar más tiempo en recuperarse que la vegetación?

### Reto 5. Una invasión de ratones

Explicación:

El aumento de los ratones provoca un mayor consumo de bellotas y proporciona más alimento a sus depredadores. La reducción del alimento disponible y el aumento de la depredación pueden provocar posteriormente una disminución de los ratones.

Reflexión:

¿Qué dos factores pueden limitar el crecimiento de la población de ratones?

### Reto 6. El bosque pierde sus lechuzas

Explicación:

Al desaparecer las lechuzas, los ratones tienen menos depredadores y su población puede aumentar. Este aumento puede favorecer a los zorros, que también se alimentan de ratones.

Reflexión:

¿Por qué la desaparición de las lechuzas puede beneficiar a los zorros?

### Reto 7. Demasiados conejos

Explicación:

Cuando aumenta la población de conejos, también aumenta el consumo de vegetación. Si el alimento empieza a escasear, la población de conejos puede disminuir. Además, su aumento inicial puede favorecer a los depredadores que se alimentan de ellos.

Reflexión:

¿Por qué una población muy numerosa de conejos puede terminar disminuyendo aunque inicialmente disponga de alimento abundante?

### Reto 8. El misterio de los zorros

Explicación:

Los zorros se alimentan de conejos y ratones. Su desaparición puede aumentar la disponibilidad de estas presas para otros depredadores, como los linces y las lechuzas, modificando indirectamente sus poblaciones.

Reflexión:

¿Por qué la desaparición de los zorros puede afectar a las lechuzas, aunque estas no se alimenten de zorros?

### Reto 9. Una ola de calor

Explicación:

El aumento de la temperatura puede favorecer la evaporación y reducir el agua disponible, incluso si las precipitaciones no disminuyen. La menor disponibilidad de agua puede limitar el crecimiento vegetal y afectar indirectamente a las poblaciones animales.

Reflexión:

¿Cómo puede afectar un aumento de la temperatura a los herbívoros aunque siga lloviendo lo mismo?

### Reto 10. Un bosque más lluvioso

Explicación:

El aumento de las precipitaciones puede incrementar la disponibilidad de agua y favorecer el crecimiento de las plantas. Esto puede proporcionar más alimento a los herbívoros y, posteriormente, a sus depredadores.

Reflexión:

¿Por qué el aumento de las precipitaciones no provoca un incremento inmediato de todas las poblaciones animales?

### Reto 11. Conviértete en ecólogo

Orientación final:

Los componentes de un ecosistema están relacionados entre sí. Una modificación puede producir consecuencias directas e indirectas sobre diferentes organismos y recursos. Para comprender estos cambios es necesario observar los resultados y compararlos con la situación inicial.

Preguntas:

- ¿Se ha cumplido tu hipótesis inicial?
- ¿Qué cambios has observado?
- ¿Cómo explicarías los resultados de tu experimento?

