# Procedencia de los recursos 3D

| Recurso | Procedencia |
|---|---|
| Terreno triangulado, sendero, rocas, hierbas, arbustos y encinas | Geometrías y paleta procedurales creadas para EcoLab F03 en `terrain.ts`, `landscape.ts` y `models.ts`. |
| Conejo, ratón de campo, zorro, lince ibérico y lechuza | Modelos procedurales originales de EcoLab F03, compuestos en `models.ts` con siluetas y rasgos de cada especie. |
| Bellotas, hongos, bacterias y detrito | Símbolos procedurales originales de EcoLab F03. Los pequeños elementos próximos a los hongos representan de forma simbólica la biomasa de microorganismos. |
| Iluminación, cámara orbital y renderizado | Three.js 0.181.2 y sus módulos OrbitControls y BufferGeometryUtils, licencia MIT. La copia de su aviso se incluye en `THREE-LICENSE.txt`. |

F03b modificó el relieve, la colocación y las siluetas con geometría propia. Los recursos procedurales forman parte del código fuente entregado y no incluyen modelos, texturas, sonidos ni imágenes de terceros. La escena no descarga recursos durante el uso. Los elementos visuales representan el modelo didáctico y no aportan nuevos parámetros ecológicos.

F03c añade la laguna, el fondo paisajístico y las siluetas de pino, ciprés y madroño. Estos recursos se generan con código propio en biome.ts y landscape.ts y se incluyen en el paquete.

F04a amplía la geometría local y añade alas instanciadas con articulación procedural. Las siluetas y las poses proceden de models.ts y motion.ts. Se conserva Three.js 0.181.2 y su aviso MIT.

F04a2 extiende el terreno procedural y añade sectores periféricos con los modelos y materiales locales existentes. Los nuevos elementos no requieren recursos adicionales.

## F05a
Se emplean mallas procedurales locales con materiales y geometrías compartidos. Frente a incorporar GLB o GLTF de terceros, esta elección permite instanciar el cuerpo y las alas, verificar la escala y mantener un único HTML autónomo. El sombreado de contacto usa una textura radial calculada en el navegador. Los pasos y los recorridos no intervienen en el modelo trófico.
