import type { Animal } from '../index.ts'

export function movement(id: Animal, time: number, phase: number) {
  if (id === 'L') {
    const cycle = ((time + phase * 2.8) % 18 + 18) % 18
    const airborne = Math.max(0, Math.min(1, (cycle - 4) / 2, (18 - cycle) / 2))
    const turn = (cycle - 4) * .46
    const flapping = cycle < 8 || cycle > 15
    return {
      x: airborne * 4.1 * (Math.cos(turn) - 1), z: airborne * 3.3 * Math.sin(turn),
      height: 2.8 * airborne, turn: airborne ? -turn : 0, pitch: 0,
      wing: airborne ? (flapping ? .74 * Math.sin(time * 16) : .11) : 1.24,
      mode: !airborne ? 'posada' : flapping ? 'aleteo' : 'planeo',
    }
  }
  const pace = { C: 1.28, R: 2.38, Z: .92, X: .64 }[id]
  const stride = { C: 1.1, R: .92, Z: 1.6, X: 1.36 }[id]
  const beat = time * pace + phase
  const pause = Math.max(0, Math.sin(beat * .53))
  const height = id === 'C' ? .26 * pause * Math.max(0, Math.sin(beat * 5))
    : .055 * pause * Math.abs(Math.sin(beat * 5))
  return {
    x: stride * pause * Math.cos(beat), z: stride * .48 * pause * Math.sin(beat),
    height, turn: .39 * Math.sin(beat), pitch: (id === 'X' ? .11 : .065) * pause * Math.sin(beat * 5),
    wing: 0, mode: pause ? 'marcha' : 'quieto',
  }
}
