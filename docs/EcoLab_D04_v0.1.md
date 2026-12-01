# EcoLab | D04 · v0.1
## Especificación funcional del simulador
1 de diciembre de 2026 · MVP · Borrador operativo

## 1. Flujo de uso
Al abrir, mostrar referencia D02, red y valores iniciales. El usuario elige un parámetro y un grupo/enlace, introduce un valor y aplica; se genera un experimento desde la misma referencia. Ejecutar, pausar, avanzar un mes, cambiar velocidad y reiniciar. Mostrar censo, biomasa y gráficas sincronizados. Reiniciar restaura el estado inicial del experimento; restaurar referencia elimina la modificación. No sobrescribir referencia ni acumular cambios no visibles.

| Control | Rango inicial didáctico |
|---|---|
| Abundancia animal inicial | 50–150 % del valor base (evento mes 0). |
| Recursos vegetales K | 50–150 % del valor base. |
| Mortalidad adicional animal | 0–0,15 mes⁻¹. |
| Depredación por enlace | 50–150 % de a base. |
| Tiempo | 0–36 meses; salida mensual. |
| Reproducción visual | ×0,5, ×1, ×2, ×4; no altera cálculo. |

Para MVP, tasas modificadas se aplican meses 6–12, con aviso visible; abundancia solo al inicio. No editor temporal libre. El rango incluye el caso sin cambio. Impedir valores fuera de rango y entradas no finitas. Si se selecciona otra variable, iniciar un experimento nuevo. Comparar con referencia a igual tiempo.

## 2. Datos y pantallas
Estado común: catálogo, enlaces, versión de parámetros, escenario inicial, evento, series de 37 estados, mes activo. Motor recibe configuración inmutable y devuelve series; vista 3D y 2D leen el mismo estado. Censos calculados según D02; cifras estimadas identificadas. Los datos se mantienen en memoria; persistencia y CSV opcionales. No recoger datos personales ni usar servicios externos de IA. La aplicación no genera hipótesis ni conclusiones del alumno.

## 3. Actividades externas
Ficha Bachillerato: predecir tres efectos antes de modificar mortalidad de conejo; comparar referencia y experimento a meses 6, 12 y 36; identificar ruta directa y otra indirecta; justificar con cifras y limitaciones. Segundo reto: reducir recursos vegetales o depredación, manteniendo otras variables constantes. Para 1.º ESO: identificar organismos y flechas, predecir aumenta/disminuye, observar y explicar con frases sencillas; docente limita los controles utilizados sin crear otra aplicación.

Temporalización propuesta: pretest 10 min, familiarización 5, observación 10, experimentación 20, conclusiones 10 y postest 10. Total 65 min, dos sesiones; instrumentos externos. No es ensayo realizado. D06 comprueba funcionalidad; una eventual evaluación de aprendizaje requiere diseño e instrumento propios.

Este documento reemplaza D04.1–D04.4; D04.5 nunca fue aprobado ni redactado.
