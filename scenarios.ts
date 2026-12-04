import type { Experiment, StateId } from '../src/index.ts'

export const scenarios = {
  disease: { kind: 'mortality', group: 'C', extra: 0.15 },
  drought: { kind: 'resources', group: 'P', factor: 0.5 },
  predation: { kind: 'predation', link: 'C-Z', factor: 0.5 },
  reduction: { kind: 'abundance', group: 'X', factor: 0.5 },
  increase: { kind: 'abundance', group: 'R', factor: 1.5 },
} as const satisfies Record<string, Experiment>

export const focalGroup = {
  disease: 'C', drought: 'P', predation: 'Z', reduction: 'X', increase: 'R',
} as const satisfies Record<keyof typeof scenarios, StateId>
