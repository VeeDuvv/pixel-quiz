import { GAME_MODES, getMode } from './modes'
import { FREE_PACK_IDS, QUIZ_PACKS } from './quizzes'
import { todayKey } from './wheel'
import type { GameModeId } from '../types'

export const DAILY_CHALLENGE_BONUS = 45

export interface DailyChallenge {
  date: string
  modeId: GameModeId
  packId: string
  title: string
  blurb: string
  bonusCoins: number
}

function hashSeed(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function dailyChallengeFor(date = todayKey()): DailyChallenge {
  const h = hashSeed(`daily-challenge:${date}`)
  const mode = GAME_MODES[h % GAME_MODES.length]!
  const freePacks = FREE_PACK_IDS.map((id) => QUIZ_PACKS.find((p) => p.id === id)).filter(
    Boolean,
  ) as typeof QUIZ_PACKS
  const packPool = freePacks.length ? freePacks : QUIZ_PACKS
  const pack = packPool[(h >>> 8) % packPool.length]!
  const modeMeta = getMode(mode.id)

  return {
    date,
    modeId: mode.id,
    packId: pack.id,
    title: `${modeMeta.title} · ${pack.title}`,
    blurb: `Clear today's ${modeMeta.title} run on ${pack.title} for +${DAILY_CHALLENGE_BONUS} bonus coins.`,
    bonusCoins: DAILY_CHALLENGE_BONUS,
  }
}
