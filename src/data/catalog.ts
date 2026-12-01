export const groups = ['P', 'E', 'C', 'R', 'Z', 'L', 'X', 'D'] as const
export const states = [...groups, 'T'] as const
export const animals = ['C', 'R', 'Z', 'L', 'X'] as const
export const producers = ['P', 'E'] as const

export type Group = typeof groups[number]
export type StateId = typeof states[number]
export type Animal = typeof animals[number]
export type Producer = typeof producers[number]

export const catalog = {
  P: { name: 'Herbáceas', initial: 10000, mortality: 0.03, K: 20000, r: 0.0624 },
  E: { name: 'Bellotas de encina (Quercus ilex)', initial: 1500, mortality: 0.04, K: 3000, r: 0.0866666667 },
  C: { name: 'Conejo (Oryctolagus cuniculus)', initial: 30, mortality: 0.076, H: 5000, mass: 0.45 },
  R: { name: 'Ratón de campo (Apodemus sylvaticus)', initial: 8, mortality: 0.10375, H: 750, mass: 0.008 },
  Z: { name: 'Zorro (Vulpes vulpes)', initial: 0.5, mortality: 0.06, H: 19, mass: 2 },
  L: { name: 'Lechuza (Tyto alba)', initial: 0.15, mortality: 0.05, H: 4, mass: 0.15 },
  X: { name: 'Lince (Lynx pardinus)', initial: 0.25, mortality: 0.04, H: 15, mass: 3 },
  D: { name: 'Hongos y bacterias', initial: 100, mortality: 0.05, H: 500 },
} as const

export const detritus = { initial: 1000, decay: 0.362143 } as const
export const area = 100
export const links = [
  { id: 'P-C', resource: 'P', consumer: 'C', a: 0.6, e: 0.20 },
  { id: 'E-R', resource: 'E', consumer: 'R', a: 0.9375, e: 0.18 },
  { id: 'C-Z', resource: 'C', consumer: 'Z', a: 0.304, e: 0.25 },
  { id: 'R-Z', resource: 'R', consumer: 'Z', a: 0.57, e: 0.25 },
  { id: 'R-L', resource: 'R', consumer: 'L', a: 0.3, e: 0.25 },
  { id: 'C-X', resource: 'C', consumer: 'X', a: 0.24, e: 0.25 },
  { id: 'T-D', resource: 'T', consumer: 'D', a: 0.375, e: 0.20 },
] as const
export const unassimilated = 0.45
export const units = {
  time: 'mes', biomass: 'kg/km²', rate: 'mes⁻¹', mass: 'kg/ind.', area: 'km²',
  fraction: 'adimensional', flux: 'kg/(km²·mes)', census: 'individuos estimados',
} as const

export type LinkId = typeof links[number]['id']
