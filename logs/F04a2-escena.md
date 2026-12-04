# EcoLab F04a2 · Corrección espacial de la escena

Fecha: 4 de diciembre de 2026. Base: EcoLab F04a. Entorno: Windows, Node 24, Vite 7.2.2, Vitest 4.0.8 y Chrome 158.0.8127.37 con SwiftShader.

- Cámara ortográfica más cercana al valle. Semialtura de 26 a 17,6 unidades y radio de paneo de 27 a 55. La restauración devuelve al encuadre inicial.
- El terreno continuo sustituye el plano de relleno. La sierra pertenece a la misma malla de alturas que el valle. Se extendió el sendero y se añadieron ocho sectores con árboles, arbustos y rocas. Cada sector se agrupa para su descarte cuando queda fuera de cámara.
- Se redistribuyeron posiciones de animales hacia las laderas. Se verificó por SHA-256 que el motor, catálogo, animación de especies, aplicación, panel 2D, CSS, suite científica y borrador ambiental coinciden con F04a.

## Verificación

- Compilación TypeScript y Vite correcta. Vite mantiene el aviso por tamaño del bloque que contiene Three.js.
- SCI01–SCI07: 7/7. Navegador: 16/16, incluidas FUN01–FUN04, giro, paneo, zoom, restauración, selección por puntero, recuperación WebGL, cambio 2D/3D y movimiento reducido.
- Proyección: controles a la vista en 1280 × 720 y 1920 × 1080, pantalla completa, reflujo y conservación del mes activo.
- HTML autónomo: apertura local, experimento de mortalidad hasta el mes 36, paneo verificado, cambio a 2D y capturas sin peticiones HTTP ni errores JavaScript en el recorrido.
- La suite registró 19,31 FPS de mediana, 65 llamadas de dibujo y 68.845 triángulos con el lienzo en 722 × 384 px.

## Rendimiento comparado

Se ejecutaron los dos HTML por separado en una ventana de 1440 × 1050 px, con animación activa, vista inicial y referencia en el mes 0. Se registraron las actualizaciones de dibujo durante 4,2 s por versión. FPS equivale a 1.000 dividido por la mediana de intervalos de dibujo.

| Versión | Intervalos | FPS | Llamadas de dibujo | Triángulos | Resolución interna al cierre |
|---|---:|---:|---:|---:|---|
| F04a | 65 | 19,65 | 62 | 47.955 | 614 × 326 |
| F04a2 | 76 | 18,98 | 65 | 68.845 | 505 × 268 |

F04a2 se mantuvo cerca de 19 FPS con más geometría y menor resolución automática. Ambas versiones quedaron por debajo del objetivo provisional de 30 FPS con renderizado por software. Queda pendiente medir PERF01 en un ordenador de aula.
