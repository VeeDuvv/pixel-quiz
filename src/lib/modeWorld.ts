import type { CafeCustomer, RoomModeState, TowerEnemy } from '../types'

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
    }
  })
}

export function spawnTowerWave(wave: number): Pick<RoomModeState, 'enemies' | 'wave'> {
  const count = Math.min(6, 2 + Math.floor(wave / 2))
  const enemies: TowerEnemy[] = Array.from({ length: count }, (_, i) => {
    const maxHp = 18 + wave * 6 + i * 4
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
