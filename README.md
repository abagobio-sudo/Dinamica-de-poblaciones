# EcoLab 1.0.0

Simulador educativo de dinámica de poblaciones para 1.º de ESO. Incluye la exploración de una reserva mediterránea, once retos, tres juegos y evaluación individual.

## Empezar

Abre **EcoLab.html** con Chrome. El archivo funciona sin conexión y no requiere instalación. Para conservar resultados, usa el mismo navegador y la misma ubicación. Introduce los códigos antes de comenzar y descarga los datos antes de cambiar de equipo o de versión. Las partidas anónimas se comparten dentro del mismo origen. Los códigos no son contraseñas.

- [Manual para profesorado y alumnado](docs/Manual-EcoLab.md)
- [Informe final y limitaciones](docs/Informe-final-EcoLab.md)
- [Cuestionario D09](docs/EcoLab_D09_Cuestionario.md), [retroalimentación D10](docs/EcoLab_D10_Retroalimentacion.md) y [registros D11](docs/EcoLab_D11_Registro_Resultados.md)
- [Pruebas de cierre](logs/P-F06-001.md) y [cambios](CHANGELOG.md)

## Distribución y desarrollo

Para uso web conserva juntos dist/index.html y dist/assets. Utiliza un servidor estático autorizado para esa carpeta. Para abrir el recurso con doble clic utiliza el HTML autónomo de la raíz. El proyecto también incluye las licencias de terceros, las capturas y ejemplos ficticios. No se envían resultados a ningún servidor.

Para trabajar con el código instala Node 24 y npm. Desde la raíz ejecuta cada orden por separado.

~~~sh
npm ci
npm run dev
~~~

Detén el servidor de desarrollo antes de continuar si utilizas el mismo terminal.

~~~sh
npm run build
node scripts/standalone.mjs EcoLab.html
npm run preview
~~~

La instalación inicial de dependencias requiere acceso al registro de npm o una caché completa. El uso del HTML distribuido no requiere Node. El piloto Python se conserva como referencia científica. Los documentos y registros de fases anteriores describen sus versiones respectivas. Los guiones que hacen referencia al modo docente o de proyección son históricos.