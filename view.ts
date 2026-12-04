import { animals, type Animal, type MonthlySample, type StateId } from '../index.ts'

export const organisms = {
  P: { name: 'Herbáceas', icon: '🌿', role: 'Recurso vegetal' },
  E: { name: 'Bellotas', icon: '🌰', role: 'Recurso de encina' },
  C: { name: 'Conejo', icon: '🐇', role: 'Herbívoro' },
  R: { name: 'Ratón de campo', icon: '🐁', role: 'Consumidor' },
  Z: { name: 'Zorro', icon: '🦊', role: 'Depredador' },
  L: { name: 'Lechuza', icon: '🦉', role: 'Depredador' },
  X: { name: 'Lince', icon: '🐾', role: 'Depredador' },
  D: { name: 'Hongos y bacterias', icon: '🍄', role: 'Descomponedores' },
  T: { name: 'Detrito', icon: '🍂', role: 'Materia orgánica' },
} satisfies Record<StateId, { name: string; icon: string; role: string }>

export const isAnimal = (id: StateId): id is Animal => animals.some(animal => animal === id)
export const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 3 })
const percent = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2, signDisplay: 'exceptZero', style: 'percent' })

export function variation(value: number, baseline: number) {
  return baseline === 0 ? '—' : percent.format((value - baseline) / baseline)
}

export type Metric = 'biomass' | 'census'

export function valueAt(sample: MonthlySample, id: StateId, metric: Metric) {
  return metric === 'census' && isAnimal(id) ? sample.census[id] : sample.biomass[id]
}

const integer = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 })

export function formatReading(value: number, metric: Metric) {
  if (metric === 'biomass') return number.format(value)
  if (value === 0) return '0'
  if (value < 1) return '<1'
  return integer.format(value)
}