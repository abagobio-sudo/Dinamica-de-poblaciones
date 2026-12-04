# EcoLab | D05 · v0.2 (adaptación operativa a GitHub)
## Protocolo de generación y registro
1 de diciembre de 2026 · MVP · Borrador operativo

## 1. Flujo de desarrollo
Herramienta principal recomendada: Codex web conectado a GitHub (VS Code como alternativa), ChatGPT como apoyo científico/didáctico; confirmar disponibilidad, límites y prueba piloto. React + TypeScript + Vite, Three.js, SVG/HTML, Chart.js y Vitest como tecnologías candidatas. GitHub como repositorio, GitHub Pages para publicación estática. Sin backend, autenticación ni IA en uso. Usar recursos propios o licenciados y manifiesto de atribuciones.

| Fase | Entregable y condición de avance |
|---|---|
| F00 | Leer docs vigentes, preparar proyecto, versiones y scripts de prueba. |
| F01 | Motor TypeScript de ocho grupos; contrastar contra piloto y D06. |
| F02 | Controles, censos, gráficas y red 2D operables. |
| F03 | Escenario 3D conectado al motor; alternativa 2D intacta. |
| F04 | Pruebas globales, revisión humana, compilación y publicación. |

No empezar por los modelos 3D. Si ocho grupos no satisfacen pruebas tras correcciones razonables, revisar D02 y evaluar cinco. Hasta tres intentos ordinarios por tarea (uno inicial y dos correctivos); ampliar con justificación. No regenerar toda la app por un fallo localizado. Guardar evidencia y revisar diferencias antes de cada commit. Ramas cortas feature/*, main aceptada; versiones y lockfile conservados. No introducir módulos archivados.

## 2. Organización
/docs: especificaciones Markdown; /prompts: instrucciones íntegramente; /logs: respuestas y resultados; /pilot: prueba científica Python; /src/core: motor; /src/components: interfaz; /src/data: parámetros y fuentes; /src/assets: modelos y licencias; /tests: pruebas. Word es copia de lectura, Markdown fuente operativa. Excluir node_modules, dist local, credenciales y datos personales de Git. Mantener README y CHANGELOG.

## 3. Plantilla de prompt y registro
Prompt: contexto y documentos exactos; objetivo único; restricciones; tareas; entregables; criterios D06; pruebas y límites. No modificar ecuaciones ni requisitos sin aprobación. Registro por intento: ID, fecha, herramienta/modelo/modalidad, documentos/versiones, prompt íntegro, respuesta íntegra o archivo, archivos cambiados, error reproducible, corrección, pruebas y evidencia, resultado, commit, decisión humana. Plantilla adjunta en logs. Guardar intentos fallidos. No registrar como ejecutadas tareas propuestas.

Primer prompt incluido en prompts/P-F01-001.md (no ejecutado). El piloto Python fue ejecutado durante la revisión de documentos, no es la app ni una ejecución de Codex. D06 establece el protocolo de aceptación. No hay todavía código web, commits remotos ni despliegue.
