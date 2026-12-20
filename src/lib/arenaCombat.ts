import type { Player } from '../types'

export function arenaCanPowerHit(streak: number): boolean {
  return streak >= 3
}

export function arenaCanUltimate(streak: number): boolean {
  return streak >= 5
}

export function arenaStrikeDamage(me: Player, powerHit: boolean): number {
  const base = 16 + Math.min(22, me.streak * 4) + Math.floor(me.power * 0.45)
  let mult = 1
  if (powerHit && arenaCanUltimate(me.streak)) mult = 2.5
  else if (powerHit && arenaCanPowerHit(me.streak)) mult = 1.8
  return Math.max(8, Math.round(base * mult))
}

export function arenaMoveLabel(streak: number, powerHit: boolean): string {
  if (powerHit && arenaCanUltimate(streak)) return 'Ultimate smash'
  if (powerHit && arenaCanPowerHit(streak)) return 'Power hit'
  return 'Quick strike'
}

export function arenaCounterDamage(): number {
  return 7 + Math.floor(Math.random() * 10)
}
