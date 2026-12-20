import type { CritterId } from '../types'

export type WheelPrize =
  | { kind: 'coins'; amount: number; label: string; weight: number }
  | { kind: 'critter'; critterId: CritterId; label: string; weight: number }
  | { kind: 'jackpot'; amount: number; label: string; weight: number }

export const WHEEL_PRIZES: WheelPrize[] = [
  { kind: 'coins', amount: 15, label: '15 coins', weight: 22 },
  { kind: 'coins', amount: 30, label: '30 coins', weight: 18 },
  { kind: 'coins', amount: 45, label: '45 coins', weight: 14 },
  { kind: 'coins', amount: 10, label: '10 coins', weight: 20 },
  { kind: 'critter', critterId: 'ripple', label: 'Unlock Otter', weight: 8 },
  { kind: 'critter', critterId: 'gust', label: 'Unlock Seagull', weight: 7 },
  { kind: 'coins', amount: 75, label: '75 coins', weight: 7 },
  { kind: 'jackpot', amount: 150, label: 'JACKPOT 150', weight: 4 },
]

export function todayKey(date = new Date()): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

export function pickWeightedPrize(prizes: WheelPrize[] = WHEEL_PRIZES): WheelPrize {
  const total = prizes.reduce((sum, p) => sum + p.weight, 0)
  let roll = Math.random() * total
  for (const prize of prizes) {
    roll -= prize.weight
    if (roll <= 0) return prize
  }
  return prizes[0]!
}
