# EcoLab | D03 · v0.2
## Diseño de interfaz única
1 de diciembre de 2026 · MVP · Borrador operativo

## 1. Identidad y distribución
Low poly naturalista, colores verdes/tierra, fondo claro; ordenador de aula como prioridad. Paleta: #253D35 (principal), #73956F (vegetación), #E4D7B5 (tierra), #F5F6F2 (fondo), #243029 (texto). Verificar contraste real de cada combinación; no emplear verde claro como texto pequeño sobre blanco. Tipografía sans serif legible, base 16 px. Controles con texto y foco visible.

| Zona | Contenido |
|---|---|
| Cabecera | EcoLab, ayuda, selector 3D/2D y ajustes. |
| Centro izquierdo | Escenario 3D orbital, selección de organismos, alternativa 2D. |
| Centro derecho | Parámetro, grupo/enlace, valor, unidad y aplicar/reiniciar. |
| Barra temporal | Inicio, pausa, avance, velocidad y mes 0–36. |
| Panel inferior | Gráficas referencia/experimento, selección de grupo y tabla de censos. |

Sin navegación entre módulos. Red consultable como panel secundario, no obligatorio para manipular parámetros. En ventana estrecha apilar paneles, no ocultar controles. Una sola escena 3D del experimento; referencia en gráficas y tablas. Evitar doble renderizado.

## 2. Representaciones científicas
Cámara orbital con límites y botón de restauración. Modelos animales representativos (máximo inicial 12 por grupo), no censo literal; etiqueta persistente de escala simbólica. Cantidad visible aumenta con abundancia, al menos un símbolo si B>0; cero solo cuando el estado es cero. Vegetación cambia cobertura, no número de árboles si la magnitud es bellota disponible. Descomponedores: indicador de biomasa y representación simbólica. Movimiento decorativo independiente del motor; opción de desactivarlo. Ninguna animación altera los resultados.

Gráficas de líneas con eje temporal, unidad, leyenda, trazos distinguibles y tabla equivalente. Comparar solo magnitudes homogéneas; no mezclar biomasa y número de individuos en el mismo eje. Selector por grupo, referencia y experimento en la misma gráfica. La red 2D muestra flechas alimento→consumidor y ruta detrito; no confundir con flechas causales.

## 3. Interacción accesible
Controles nativos, teclado y puntero, sin arrastre obligatorio. Avisos de errores comprensibles; no anunciar cada fotograma a lector de pantalla. Valores numéricos editables junto a sliders. Modo 2D equivalente y recuperación ante fallo WebGL. Ajustes de texto, contraste y movimiento reducido. WCAG AA objetivo; verificar con D06, incluyendo zoom, foco y contraste. Eliminar cuaderno, partículas energéticas, progreso de misiones y recompensas. Las fichas externas proporcionan guía pedagógica.

Decisiones provisionales: límite de modelos, distribución y paleta sujetos a pruebas en ordenador real.
