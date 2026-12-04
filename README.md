# EcoLab · fase 4a3

Simulador educativo 3D y 2D de una red trófica mediterránea. La aplicación compara una referencia con un experimento, en 37 muestras mensuales del mes 0 al 36. Los parámetros proceden de D02 y son didácticos.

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

También puedes generar un HTML autocontenido con `node scripts/standalone.mjs` después de compilar. Abre `dist/EcoLab-F04a3.html` desde el navegador para usar el simulador sin servidor local.

## Uso

1. Pulsa + o − junto a una especie para añadir o quitar un individuo en el mes 0. Puedes combinar las cinco especies. Para estudiar una sola variable con porcentajes o tasas, abre **Modo avanzado** y aplica un parámetro. Aplicar un modo sustituye el experimento del otro.
2. Inicia, pausa, avanza un mes o elige un mes con el deslizador. Reiniciar conserva el experimento. Restaurar referencia elimina la modificación.
3. Selecciona un grupo en el panel o en la gráfica. Usa la tabla de la serie mensual para consultar ambos escenarios y la tabla de censos y biomasa para ver todos los grupos en el mes activo.

La aplicación expresa la biomasa seca equivalente en kg/km² y estima censos para cinco animales en 100 km² virtuales. Las bellotas, las herbáceas, los descomponedores y el detrito se representan por biomasa. Los cambios de abundancia inicial se aplican en el mes 0. Las tasas temporales se aplican en [6, 12). El motor F01 calcula todas las series mediante RK4 con paso de 0,01 meses. Los controles temporales seleccionan muestras de las series ya calculadas.

El cambio unitario equivale a la masa individual dividida por 100 km². El visor identifica el último censo editado y ajusta la muestra de figuras hasta su límite de representación (1–12 por especie con biomasa positiva). El censo conserva la precisión del motor.

## Bosque mediterráneo en 3D

La vista inicial usa una cámara ortográfica en perspectiva isométrica. El bosque, el claro, la ribera y el relieve son geometría procedural. Arrastra sobre la escena para girar, usa el botón secundario para desplazar y la rueda para acercar o alejar. Pulsa **Restaurar cámara** para recuperar la perspectiva inicial. Puedes seleccionar un animal con el puntero o elegir cualquier grupo con **Organismo en la escena**. La selección actualiza la gráfica y la lectura del grupo.

Elige **Vista 2D** para usar el panel de indicadores de F02. El mes, el experimento y el grupo se conservan al cambiar de vista. Si WebGL 2 no está disponible o se pierde el contexto gráfico, la aplicación continúa en 2D. La animación decorativa se puede desactivar. El sistema también la desactiva cuando el navegador indica movimiento reducido.

Los animales visibles son símbolos. En la referencia y en el modo avanzado, cada especie tiene una escala fija basada en su biomasa inicial de D02, con 8 conejos, 10 ratones, 4 zorros, 3 lechuzas y 2 linces en la referencia inicial. El límite es de 12 por especie y cualquier biomasa positiva conserva al menos un modelo. La biomasa de herbáceas controla las manchas visibles y su tamaño. Las bellotas cambian como unidades discretas. Los hongos y el símbolo microbiano aparecen por focos, con una respuesta de raíz cuadrada. En el detrito cambia la extensión de la hojarasca. El número de encinas se mantiene. Los censos se presentan como enteros aproximados. La etiqueta `<1` indica un censo positivo inferior a un individuo. El motor conserva toda su precisión.

Consulta el [registro de recursos procedurales y licencias](src/scene/RECURSOS.md).

## Proyección y calidad

Selecciona **Modo proyección** para mostrar la escena, el reloj y los ocho grupos con sus valores de referencia. El botón **Pantalla completa** usa la API del navegador. **Salir de proyección** devuelve los controles de experimentación sin perder el mes activo. En pantallas estrechas los paneles se apilan y se pueden recorrer con teclado.

La vista inicial se acerca al valle y la laguna. El terreno continuo añade laderas boscosas y una sierra integrada en el relieve. Arrastra con el botón secundario para explorar el paisaje más allá del encuadre inicial. Los animales conservan su escala representativa. Los movimientos se pueden pausar y la calidad puede ser automática, baja o alta. En automática se ajusta la densidad de píxeles según los intervalos observados; fuera de pantalla se pausa la animación.

La escena admite biomasa de herbáceas, bellotas y un valor futuro de W. La laguna conserva el nivel visual fijo durante el uso actual. El motor científico sigue siendo D02 v0.3. [D02 v0.4](docs/EcoLab_D02_v0.4.md) es el borrador ambiental.

## Pruebas

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

`npm test` ejecuta SCI01–SCI07. La suite de navegador ejecuta FUN01–FUN04 y comprobaciones de ACC01–ACC03 y F03 contra la compilación local. La suite fuerza WebGL por software para reproducibilidad. Si ya tienes un Chromium instalado, puedes establecer `ECOLAB_BROWSER` a la ruta de su ejecutable y omitir la descarga. La suite servirá `dist/` en el puerto local 4193.

El piloto Python y sus datos de referencia siguen disponibles en [pilot/](pilot/). La comparación de F01 con SciPy está en [su registro](logs/P-F01-001.md). Los resultados de esta fase y las comprobaciones pendientes se detallan en el [registro de F04a3](logs/P-F04a-003.md). La [iteración F03b](logs/P-F03-002.md) sirve de referencia de rendimiento. El [registro de F03](logs/P-F03-001.md) conserva la primera medición. El [registro de F02](logs/P-F02-001.md) conserva la evidencia anterior.

La interfaz usa tipografía y pictogramas emoji del sistema. Las gráficas y los indicadores se dibujan con código propio.

