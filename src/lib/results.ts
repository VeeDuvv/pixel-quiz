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

/** Coins + points for finishing any match. */
export function gameRewards(opts: {
  rank: number
  playerCount: number
  correctTotal: number
  rounds: number
  multiplayer: boolean
  won: boolean
}): { coins: number; points: number } {
  const accuracy = opts.correctTotal / Math.max(1, opts.rounds)
  const playPoints = 30 + Math.round(accuracy * 40) + opts.correctTotal * 2
  const playCoins = 35 + Math.round(accuracy * 45) + opts.correctTotal

  if (!opts.multiplayer) {
    return {
      coins: playCoins,
      points: playPoints,
    }
  }

  const placeBonus =
    opts.rank === 0 ? 80 : opts.rank === 1 ? 45 : opts.rank === 2 ? 25 : 10
  const winBonus = opts.won ? 40 : 0

  return {
    coins: playCoins + placeBonus + winBonus,
    points: playPoints + placeBonus + winBonus,
  }
}
