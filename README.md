# EcoLab · fase 1

Motor científico TypeScript para la dinámica de ocho grupos y el detrito. Los parámetros didácticos proceden de D02 v0.3. El proyecto incorpora React y Vite como base. Vite compila el motor como una biblioteca ES.

## Ejecutar y verificar

Con Node.js 24 y npm, desde la raíz del proyecto:

```sh
npm ci
npm test
npm run build
node tests/report.ts
```

Para volver a generar los resultados de referencia a precisión completa, instalar las versiones de Python indicadas en el registro y ejecutar:

```sh
python -m pip install numpy==2.5.5 scipy==1.18.1
python pilot/model_pilot.py
python pilot/export_reference.py
npm test
node tests/report.ts
```

## Usar el motor

```ts
import { simulate } from './src/index.ts'

const reference = simulate()
const experiment = simulate({ kind: 'mortality', group: 'C', extra: 0.15 })
const rabbitsAtMonth36 = experiment[36].census.C
```

Cada ejecución devuelve 37 muestras (meses enteros 0–36), con biomasa seca equivalente en kg/km² y censos estimados para C, R, Z, L y X. Las tasas temporales se aplican en el intervalo [6, 12) y los cambios de abundancia inicial se aplican antes de devolver el mes 0. La integración usa RK4 a 0,01 meses. El paso 0,005 sirve para comprobar convergencia. Una biomasa negativa o no finita produce un error explícito.

Las tasas y masas son supuestos didácticos. La comparación numérica comprueba la concordancia de dos implementaciones del modelo y sus casos definidos.

Consulta el [registro de fase 1](logs/P-F01-001.md) y la [comparación completa](logs/P-F01-001-comparacion.json).
