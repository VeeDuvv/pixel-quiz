import { normalizeModeId } from '../data/modes'
import type { Player, RoomState } from '../types'

export function rankPlayers(room: RoomState): Player[] {
  const mode = normalizeModeId(room.modeId)
  return [...room.players].sort((a, b) => {
    if (mode === 'arena-brawl' || mode === 'tower-guard') {
      const lifeDiff = (b.lives ?? 0) - (a.lives ?? 0)
      if (lifeDiff) return lifeDiff
    }
    return b.progress - a.progress || b.score - a.score
  })
}

export function playerAccuracy(player: Player, rounds: number): number {
  const asked = Math.max(1, rounds)
  return Math.round(((player.correctTotal ?? 0) / asked) * 100)
}

export function rankByAccuracy(room: RoomState): Player[] {
  const rounds = Math.max(1, room.round)
  return [...room.players].sort((a, b) => {
    const accDiff = playerAccuracy(b, rounds) - playerAccuracy(a, rounds)
    if (accDiff) return accDiff
    return (b.correctTotal ?? 0) - (a.correctTotal ?? 0) || b.score - a.score
  })
}

/** Points + coins earned for finishing any match. */
export function gameRewards(opts: {
  rank: number
  playerCount: number
  correctTotal: number
  rounds: number
  multiplayer: boolean
  won: boolean
}): { points: number; coins: number } {
  const rounds = Math.max(1, opts.rounds)
  const accuracy = opts.correctTotal / rounds
  // Base finish payout — always something for completing a run
  let points = 40 + Math.round(accuracy * 50) + opts.correctTotal * 6
  let coins = 18 + Math.round(accuracy * 22) + opts.correctTotal * 2

  if (opts.multiplayer) {
    const placeBonus =
      opts.rank === 0 ? 60 : opts.rank === 1 ? 35 : opts.rank === 2 ? 18 : 8
    const winBonus = opts.won ? 30 : 0
    points += placeBonus + winBonus
    coins += Math.round(placeBonus * 0.45) + (opts.won ? 12 : 0)
  } else if (opts.won) {
    points += 35
    coins += 15
  }

  return {
    points: Math.max(25, points),
    coins: Math.max(10, coins),
  }
}
