import { animals, type Animal, type MonthlySample } from '../index.ts'
import { formatReading, organisms } from './view.ts'

export const noEdits = { C: 0, R: 0, Z: 0, L: 0, X: 0 }
export type Edits = Record<Animal, number>

export function AnimalControls({ edits, reference, onEdit }: {
  edits: Edits
  reference: MonthlySample
  onEdit: (id: Animal, direction: number) => void
}) {
  return <section className="card animal-controls" aria-labelledby="direct-heading">
    <span className="eyebrow">MODO BÁSICO</span><h2 id="direct-heading">Ajusta los animales</h2>
    <p>Cada pulsación añade o quita un individuo en el mes 0. Después, avanza el tiempo para observar su efecto.</p>
    {animals.map(id => {
      const name = organisms[id].name
      const limit = Math.floor(reference.census[id] / 2)
      return <div key={id} className="animal-row">
        <div><strong>{name}</strong><small>Mes 0 · {formatReading(reference.census[id] + edits[id], 'census')} ind.</small></div>
        {[-1, 1].map(direction => <button key={direction} type="button" aria-label={(direction > 0 ? 'Añadir ' : 'Quitar ') + name}
          disabled={Math.abs(edits[id] + direction) > limit} onClick={() => onEdit(id, direction)}>{direction > 0 ? '+' : '−'}</button>)}
      </div>
    })}
  </section>
}
