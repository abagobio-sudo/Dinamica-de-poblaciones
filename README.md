# EcoLab F05a

Simulador de un ecosistema mediterráneo para 1.º de ESO. Abre **EcoLab-F05a.html** en un navegador de escritorio para usar la aplicación sin conexión. El ZIP contiene también el proyecto fuente, las especificaciones, las capturas y los resultados de las pruebas.

## Un primer experimento
1. Observa los cuatro zorros de referencia. Pulsa **+** en Zorro. Aparecen cinco figuras y la biomasa inicial aumenta un 25 %. Cada figura representa 0,125 kg/km².
2. Pulsa **Avanzar un mes** o **Iniciar**. Las tarjetas comparan la abundancia del mes activo con la referencia. En **Datos** puedes consultar el censo estimado, la biomasa y la variación de cada grupo. **Gráficas** incluye una tabla mensual.
3. **Reiniciar** vuelve al mes 0 del experimento. **Restaurar referencia** recupera las condiciones originales. Si editas tras avanzar el tiempo, se recalcula la serie completa desde el mes 0.
4. Arrastra para girar, usa la rueda para acercar la vista y el botón derecho o dos dedos para desplazarla. **Ver todo** encuadra la plataforma y **Ver animal** centra la especie seleccionada. **Modo proyección** y **Pantalla completa** permiten experimentar durante la demostración.

## Instalación y desarrollo
Con Node.js 24 y npm, desde la raíz del proyecto:

```sh
npm ci
npm run dev
npm run build
npm run preview
node scripts/standalone.mjs
```

Vite indica la dirección local. El último comando genera `dist/EcoLab-F05a.html`. La aplicación y sus modelos geométricos se ejecutan localmente.

## Pruebas
```sh
npm test
node tests/domain.mjs
npm run build
node scripts/standalone.mjs
npx playwright install chromium
npm run test:browser
node tests/classroom.mjs dist/EcoLab-F05a.html capturas
```

Para utilizar un Chrome ya instalado configura `ECOLAB_BROWSER` con su ruta. La suite funcional sirve la compilación en localhost y la de aula abre el HTML mediante file://. Sus resultados y las limitaciones se detallan en [el registro](logs/P-F05a-001.md).

## Modelo y documentación
El motor D02 v0.3 calcula ocho grupos y detrito con RK4 y 37 muestras mensuales. El nuevo modo básico usa cinco unidades de biomasa fijas, descritas en [D04 v0.2](docs/EcoLab_D04_v0.2.md). Una población puede tener biomasa positiva inferior a media figura. El panel de datos permite distinguirla de una población ausente.

[D01 v0.4](docs/EcoLab_D01_v0.4.md) recoge el alcance, [D03 v0.3](docs/EcoLab_D03_v0.3.md) el diseño y [D06 v0.2](docs/EcoLab_D06_v0.2.md) la validación. D02 v0.4 y las versiones anteriores se conservan en docs. La escena recibe biomasas y admite una futura disponibilidad hídrica. Las rutas y animaciones de los animales son visuales.
