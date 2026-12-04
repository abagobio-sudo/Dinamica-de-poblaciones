# Origen y uso de los parámetros

Todos los valores de `catalog.ts` son didácticos y proceden de [D02 v0.3](../../docs/EcoLab_D02_v0.3.md). La tabla describe el origen y la justificación de cada campo del catálogo, el detrito y los enlaces.

| Campo | Unidad | Categoría | Justificación en el modelo |
|---|---|---|---|
| `catalog.*.initial`, `detritus.initial` | kg/km² | Estado inicial | Punto de partida común del piloto, construido cerca de un equilibrio estacionario. |
| `catalog.*.mortality` | mes⁻¹ | Mortalidad | Pérdida proporcional a la biomasa viva que entra en el detrito. El piloto eligió tasas para aproximar el equilibrio inicial. |
| `catalog.P.K`, `catalog.E.K` | kg/km² | Capacidad | Limita el crecimiento logístico de los dos recursos. |
| `catalog.P.r`, `catalog.E.r` | mes⁻¹ | Crecimiento | Fija el crecimiento logístico y reproduce el balance inicial del piloto. |
| `catalog.*.H` (consumidores) | kg/km² | Semisaturación | Regulariza el consumo de cada consumidor frente a la biomasa total de sus recursos. |
| `catalog.*.mass` (animales) | kg/ind. | Conversión ilustrativa | Convierte biomasa en censo estimado. |
| `detritus.decay` | mes⁻¹ | Pérdida de detrito | Cierra el balance estacionario aproximado del detrito. |
| `links.*.a` | mes⁻¹ | Consumo | Derivado de los flujos objetivo del piloto para el estado inicial. |
| `links.*.e` | adimensional | Incorporación | Fracción del flujo que se incorpora al consumidor. |
| `unassimilated` | adimensional | Aporte a detrito | Fracción común del flujo que entra en el detrito. |
| `area` | km² | Escala virtual | Área común para convertir densidades de biomasa a censos. |

D02 imprime `r_E = 0.0866666667`. El piloto deriva esta tasa a partir del balance y conserva todos sus decimales. El motor usa el valor publicado en D02 y la comparación usa la tasa derivada por el piloto.
