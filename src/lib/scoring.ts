import { normalizeModeId } from '../data/modes'
import type { GameModeId, Player, RoomModeState, RoomState } from '../types'
import { emptyModeState, refreshCafeCustomers, spawnTowerWave } from './modeWorld'

export const QUESTION_MS = 14_000

export interface ModeRules {
  rounds: number
  challengeEvery: number
  challengeBonus: number
  startLives: number
  startPower: number
}

const RULES: Record<string, ModeRules> = {
  'chest-quest': { rounds: 24, challengeEvery: 5, challengeBonus: 40, startLives: 0, startPower: 0 },
  'cafe-rush': { rounds: 26, challengeEvery: 5, challengeBonus: 25, startLives: 0, startPower: 0 },
  'gear-factory': { rounds: 28, challengeEvery: 6, challengeBonus: 30, startLives: 0, startPower: 1 },
  'tower-guard': { rounds: 30, challengeEvery: 5, challengeBonus: 1, startLives: 5, startPower: 1 },
  'arena-brawl': { rounds: 28, challengeEvery: 5, challengeBonus: 15, startLives: 100, startPower: 12 },
}

export const TRACK_LENGTH = 100

export function modeRules(modeId: GameModeId | string): ModeRules {
  return RULES[normalizeModeId(modeId)] ?? RULES['chest-quest']!
}

export function trackLengthFor(_modeId: GameModeId | string): number {
  // Modes no longer use a shared race track; keep a high ceiling for clamps.
  return 99_999
}

export function roundLimitFor(modeId: GameModeId | string): number {
  return modeRules(modeId).rounds
}

export function challengeEveryFor(modeId: GameModeId | string): number {
  return modeRules(modeId).challengeEvery
}

export function startLivesFor(modeId: GameModeId | string): number {
  return modeRules(modeId).startLives
}

export function startPowerFor(modeId: GameModeId | string): number {
  return modeRules(modeId).startPower
}

export function challengeBonusFor(modeId: GameModeId | string): number {
  return modeRules(modeId).challengeBonus
}

export function initModeState(modeId: GameModeId | string): RoomModeState {
  const mode = normalizeModeId(modeId)
  const base = emptyModeState()
  if (mode === 'cafe-rush') return { ...base, customers: refreshCafeCustomers() }
  if (mode === 'tower-guard') return { ...base, ...spawnTowerWave(1) }
  return base
}

export type AnswerResult = Pick<
  Player,
  | 'score'
  | 'progress'
  | 'streak'
  | 'frozen'
  | 'correctTotal'
  | 'lives'
  | 'power'
  | 'pendingAction'
  | 'lastEvent'
>

export function scoreForAnswer(
  modeId: GameModeId,
  player: Player,
  correct: boolean,
  answeredAt: number,
  endsAt: number,
  room: RoomState,
): { player: AnswerResult; modeState: RoomModeState } {
  const mode = normalizeModeId(modeId)
  const remaining = Math.max(0, endsAt - answeredAt)
  const ratio = remaining / QUESTION_MS
  const nextCorrect = correct ? (player.correctTotal ?? 0) + 1 : (player.correctTotal ?? 0)
  let modeState = room.modeState ?? emptyModeState()

  switch (mode) {
    case 'chest-quest': {
      if (!correct) {
        const loss = Math.min(player.progress, 15)
        return {
          player: {
            score: player.score,
            progress: Math.max(0, player.progress - loss),
            streak: 0,
            frozen: false,
            correctTotal: nextCorrect,
            lives: player.lives,
            power: player.power,
            pendingAction: 'none',
            lastEvent: loss ? `Trip! Lost ${loss} gold.` : 'Miss — no chest.',
          },
          modeState,
        }
      }
      return {
        player: {
          score: player.score + Math.round(40 + ratio * 40),
          progress: player.progress,
          streak: player.streak + 1,
          frozen: false,
          correctTotal: nextCorrect,
          lives: player.lives,
          power: player.power,
          pendingAction: 'chest',
          lastEvent: 'Pick a chest!',
        },
        modeState,
      }
    }
    case 'cafe-rush': {
      const customers = [...(modeState.customers ?? [])]
      if (!correct) {
        // Everyone loses patience; angriest leaves.
        const nextCust = customers
          .map((c) => ({ ...c, patience: c.patience - 35 }))
          .filter((c) => c.patience > 0)
        if (nextCust.length < customers.length) {
          modeState = { ...modeState, customers: nextCust }
          return {
            player: {
              score: player.score,
              progress: player.progress,
              streak: 0,
              frozen: false,
              correctTotal: nextCorrect,
              lives: player.lives,
              power: player.power,
              pendingAction: 'none',
              lastEvent: 'Customer stormed out!',
            },
            modeState,
          }
        }
        modeState = { ...modeState, customers: nextCust }
        return {
          player: {
            score: player.score,
            progress: player.progress,
            streak: 0,
            frozen: false,
            correctTotal: nextCorrect,
            lives: player.lives,
            power: player.power,
            pendingAction: 'none',
            lastEvent: 'Kitchen fumble — customers annoyed.',
          },
          modeState,
        }
      }
      if (!customers.length) {
        return {
          player: {
            score: player.score + 20,
            progress: player.progress + 10,
            streak: player.streak + 1,
            frozen: false,
            correctTotal: nextCorrect,
            lives: player.lives,
            power: player.power,
            pendingAction: 'none',
            lastEvent: 'No one in line — pocket tip.',
          },
          modeState,
        }
      }
      // Serve the highest tip customer still waiting.
      const sorted = [...customers].sort((a, b) => b.tip - a.tip)
      const served = sorted[0]!
      const tip = served.tip + Math.round(ratio * 12) + Math.min(8, player.streak * 2)
      modeState = {
        ...modeState,
        customers: customers.filter((c) => c.id !== served.id),
      }
      return {
        player: {
          score: player.score + tip * 10,
          progress: player.progress + tip,
          streak: player.streak + 1,
          frozen: false,
          correctTotal: nextCorrect,
          lives: player.lives,
          power: player.power + 1,
          pendingAction: 'none',
          lastEvent: `Served ${served.label} for ${tip} tips!`,
        },
        modeState,
      }
    }
    case 'gear-factory': {
      if (!correct) {
        return {
          player: {
            score: player.score,
            progress: player.progress,
            streak: 0,
            frozen: false,
            correctTotal: nextCorrect,
            lives: player.lives,
            power: player.power,
            pendingAction: 'none',
            lastEvent: 'Machine jammed.',
          },
          modeState,
        }
      }
      const parts = Math.round(8 + ratio * 10 + player.power * 2)
      return {
        player: {
          score: player.score + parts,
          progress: player.progress + parts,
          streak: player.streak + 1,
          frozen: false,
          correctTotal: nextCorrect,
          lives: player.lives,
          power: player.power,
          pendingAction: 'upgrade',
          lastEvent: `+${parts} parts — buy an upgrade!`,
        },
        modeState,
      }
    }
    case 'tower-guard': {
      let enemies = [...(modeState.enemies ?? [])]
      if (!correct) {
        enemies = enemies.map((e) => ({ ...e, x: Math.min(100, e.x + 18) }))
        let lives = player.lives
        const breached = enemies.filter((e) => e.x >= 100)
        if (breached.length) {
          lives = Math.max(0, lives - breached.length)
          enemies = enemies.filter((e) => e.x < 100)
        }
        modeState = { ...modeState, enemies }
        return {
          player: {
            score: player.score,
            progress: player.progress,
            streak: 0,
            frozen: false,
            correctTotal: nextCorrect,
            lives,
            power: player.power,
            pendingAction: 'none',
            lastEvent: breached.length
              ? `Base hit! −${breached.length} HP`
              : 'Monsters advanced…',
          },
          modeState,
        }
      }
      // Blast the front-most enemy; leftover damage hits next.
      let damage = Math.round(14 + ratio * 16 + player.power * 6 + Math.min(10, player.streak * 2))
      let kills = 0
      const nextEnemies = []
      for (const e of [...enemies].sort((a, b) => b.x - a.x)) {
        if (damage <= 0) {
          nextEnemies.push(e)
          continue
        }
        if (e.hp <= damage) {
          damage -= e.hp
          kills += 1
        } else {
          nextEnemies.push({ ...e, hp: e.hp - damage })
          damage = 0
        }
      }
      modeState = { ...modeState, enemies: nextEnemies }
      return {
        player: {
          score: player.score + kills * 120 + 40,
          progress: player.progress + kills,
          streak: player.streak + 1,
          frozen: false,
          correctTotal: nextCorrect,
          lives: player.lives,
          power: player.power,
          pendingAction: kills > 0 || player.power < 5 ? 'upgrade' : 'none',
          lastEvent:
            kills > 0
              ? `Blasted ${kills} monster${kills > 1 ? 's' : ''}!`
              : 'Damaged the horde!',
        },
        modeState,
      }
    }
    case 'arena-brawl':
    default: {
      if (!correct) {
        const hit = 12 + Math.min(10, Math.round((1 - ratio) * 8))
        const lives = Math.max(0, player.lives - hit)
        return {
          player: {
            score: player.score,
            progress: player.progress,
            streak: 0,
            frozen: lives <= 0,
            correctTotal: nextCorrect,
            lives,
            power: player.power,
            pendingAction: 'none',
            lastEvent: lives <= 0 ? 'KO!' : `Took ${hit} damage!`,
          },
          modeState,
        }
      }
      return {
        player: {
          score: player.score + Math.round(50 + ratio * 50),
          progress: player.progress,
          streak: player.streak + 1,
          frozen: false,
          correctTotal: nextCorrect,
          lives: player.lives,
          power: player.power,
          pendingAction: 'attack',
          lastEvent: 'Choose a rival to strike!',
        },
        modeState,
      }
    }
  }
}

export function progressLabel(modeId: GameModeId | string): string {
  switch (normalizeModeId(modeId)) {
    case 'chest-quest':
      return 'gold'
    case 'cafe-rush':
      return 'tips'
    case 'gear-factory':
      return 'output'
    case 'tower-guard':
      return 'kills'
    case 'arena-brawl':
      return 'damage'
    default:
      return 'score'
  }
}

export function feedbackFor(modeId: GameModeId | string, correct: boolean): string {
  // Prefer player.lastEvent in UI; these are fallbacks.
  if (correct) {
    switch (normalizeModeId(modeId)) {
      case 'chest-quest':
        return 'Chest time!'
      case 'cafe-rush':
        return 'Order up!'
      case 'gear-factory':
        return 'Parts secured!'
      case 'tower-guard':
        return 'Fire!'
      case 'arena-brawl':
        return 'Your move!'
      default:
        return 'Nice!'
    }
  }
  switch (normalizeModeId(modeId)) {
    case 'chest-quest':
      return 'No chest for that…'
    case 'cafe-rush':
      return 'Customer angry!'
    case 'gear-factory':
      return 'Jam!'
    case 'tower-guard':
      return 'They advanced!'
    case 'arena-brawl':
      return 'You got hit!'
    default:
      return 'Miss!'
  }
}
