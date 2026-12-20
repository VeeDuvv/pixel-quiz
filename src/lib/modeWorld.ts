import { FREE_CRITTER_IDS } from '../data/critters'
import { randomCafeFoodId } from '../data/cafeFoods'
import type { CafeCustomer, CritterId, Player, RoomModeState, TowerEnemy } from '../types'

/** Keep in sync with scoring RULES for arena-brawl (avoid import cycle). */
const ARENA_START_LIVES = 100
const ARENA_START_POWER = 12

const CUSTOMER_NAMES = [
  'Mabel',
  'Otto',
  'Pix',
  'Nori',
  'Baz',
  'Luma',
  'Kip',
  'Zed',
  'Faye',
  'Remy',
]

const ENEMY_NAMES = ['Sluggo', 'Bitey', 'Gloom', 'Skitter', 'Rumble', 'Wisp-fiend']

export function emptyModeState(): RoomModeState {
  return { customers: [], enemies: [], wave: 0 }
}

export function refreshCafeCustomers(count = 3): CafeCustomer[] {
  const n = Math.max(2, Math.min(4, count))
  return Array.from({ length: n }, (_, i) => {
    const label = CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)]!
    return {
      id: `cust-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      tip: 12 + Math.floor(Math.random() * 28),
      patience: 55 + Math.floor(Math.random() * 45),
      want: randomCafeFoodId(),
    }
  })
}

export function spawnTowerWave(wave: number): Pick<RoomModeState, 'enemies' | 'wave'> {
  const count = Math.min(6, 2 + Math.floor(wave / 2))
  const enemies: TowerEnemy[] = Array.from({ length: count }, (_, i) => {
    const maxHp = 42 + wave * 14 + i * 8
    return {
      id: `mob-${wave}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      label: ENEMY_NAMES[i % ENEMY_NAMES.length]!,
      hp: maxHp,
      maxHp,
      x: 8 + i * 10,
    }
  })
  return { enemies, wave }
}

export function factoryUpgradeCost(kind: 'worker' | 'machine' | 'turbo', power: number): number {
  if (kind === 'worker') return 12 + power * 4
  if (kind === 'machine') return 22 + power * 6
  return 18 + power * 5
}

const OFFLINE_ARENA_NAMES = ['Pixel', 'Blaze', 'Nori', 'Echo', 'Zap', 'Moss']

/** Training dummies for solo Arena Brawl — attackable, never answer quizzes. */
export function createOfflineArenaRivals(count = 3): Player[] {
  const n = Math.max(2, Math.min(4, count))
  const critters = FREE_CRITTER_IDS.length
    ? FREE_CRITTER_IDS
    : (['sprout', 'ember', 'ripple'] as CritterId[])
  const names = [...OFFLINE_ARENA_NAMES].sort(() => Math.random() - 0.5)

  return Array.from({ length: n }, (_, i) => {
    const critter = critters[i % critters.length]!
    return {
      id: `offline-${i}-${Math.random().toString(36).slice(2, 7)}`,
      name: names[i % names.length]!,
      critter,
      progress: 0,
      score: 0,
      streak: 0,
      correctTotal: 0,
      answeredThisRound: true,
      lastCorrect: null,
      frozen: false,
      // Slight HP variety so fights feel less samey
      lives: ARENA_START_LIVES - 10 + i * 8,
      power: ARENA_START_POWER,
      pendingAction: 'none' as const,
      pendingTarget: '',
      lastEvent: 'Offline rival',
      offline: true,
      shield: 0,
    }
  })
}

export function isLiveQuizPlayer(p: Player): boolean {
  return !p.offline
}
