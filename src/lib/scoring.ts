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
  | 'pendingTarget'
  | 'lastEvent'
> & { shield?: number }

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
            pendingTarget: '',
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
          pendingTarget: '',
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
              pendingTarget: '',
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
            pendingTarget: '',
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
            pendingTarget: '',
            lastEvent: 'No one in line — pocket tip.',
          },
          modeState,
        }
      }
      // Claim a buyer, then pick their food in the overlay.
      const claimedIds = new Set(
        room.players
          .filter((p) => p.id !== player.id && p.pendingAction === 'serve' && p.pendingTarget)
          .map((p) => p.pendingTarget),
      )
      const sorted = [...customers].sort((a, b) => b.tip - a.tip)
      const buyer = sorted.find((c) => !claimedIds.has(c.id)) ?? sorted[0]!
      return {
        player: {
          score: player.score + Math.round(10 + ratio * 15),
          progress: player.progress,
          streak: player.streak + 1,
          frozen: false,
          correctTotal: nextCorrect,
          lives: player.lives,
          power: player.power,
          pendingAction: 'serve',
          pendingTarget: buyer.id,
          lastEvent: `${buyer.label} is waiting — grab their order!`,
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
            pendingTarget: '',
            lastEvent: 'Oops — conveyor jammed. No parts.',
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
          pendingTarget: '',
          lastEvent: `🔩 +${parts} parts — shop time!`,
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
            pendingTarget: '',
            lastEvent: breached.length
              ? `🏰 Castle hit! −${breached.length} HP`
              : '👾 Monsters crept closer…',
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
          pendingTarget: '',
          lastEvent:
            kills > 0
              ? `💥 Blasted ${kills} monster${kills > 1 ? 's' : ''}!`
              : '💥 Hit the horde — keep firing!',
        },
        modeState,
      }
    }
    case 'arena-brawl':
    default: {
      if (!correct) {
        const hit = 12 + Math.min(10, Math.round((1 - ratio) * 8))
        const shield = player.shield ?? 0
        if (shield > 0) {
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
              pendingTarget: '',
              lastEvent: '🛡️ Shield blocked the miss hit!',
              shield: shield - 1,
            },
            modeState,
          }
        }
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
            pendingTarget: '',
            lastEvent: lives <= 0 ? 'KO! You dropped!' : `💢 Miss — took ${hit} damage!`,
            shield: 0,
          },
          modeState,
        }
      }
      const streak = player.streak + 1
      const earnedShield = streak > 0 && streak % 3 === 0
      const shield = Math.min(2, (player.shield ?? 0) + (earnedShield ? 1 : 0))
      const streakNote =
        streak >= 5
          ? ' Ultimate ready!'
          : streak >= 3
            ? ' Power hit ready!'
            : earnedShield
              ? ' Shield earned!'
              : ''
      return {
        player: {
          score: player.score + Math.round(50 + ratio * 50),
          progress: player.progress,
          streak,
          frozen: false,
          correctTotal: nextCorrect,
          lives: player.lives,
          power: player.power,
          pendingAction: 'attack',
          pendingTarget: '',
          lastEvent: `Pick a rival to strike!${streakNote}`,
          shield,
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
