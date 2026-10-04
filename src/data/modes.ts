import type { GameMode, GameModeId } from '../types'

export const GAME_MODES: GameMode[] = [
  {
    id: 'chest-quest',
    title: 'Chest Quest',
    blurb:
      'Answer right, then pick a mystery chest. Grab gold, steal from rivals — or hit a bomb. Most gold wins.',
    tag: 'loot',
    accent: '#ffd24a',
  },
  {
    id: 'cafe-rush',
    title: 'Cafe Rush',
    blurb:
      'Run a busy cafe. Correct answers serve waiting customers for tips. Miss and they storm out angry.',
    tag: 'serve',
    accent: '#ff8a4a',
  },
  {
    id: 'gear-factory',
    title: 'Gear Factory',
    blurb:
      'Earn parts with right answers, then buy workers and machines. Your factory keeps producing between rounds.',
    tag: 'build',
    accent: '#7dffb3',
  },
  {
    id: 'tower-guard',
    title: 'Tower Guard',
    blurb:
      'Monsters march on your base. Answer right to blast them or build towers. Wrong answers let them advance.',
    tag: 'defend',
    accent: '#5ad0ff',
  },
  {
    id: 'arena-brawl',
    title: 'Arena Brawl',
    blurb:
      'Fight with quiz power. Correct answers let you strike a rival. Miss and you take the hit. Last fighter standing wins.',
    tag: 'fight',
    accent: '#ff6bcb',
  },
]

const LEGACY: Record<string, GameModeId> = {
  'pier-dash': 'chest-quest',
  'quest-trail': 'chest-quest',
  'coin-dive': 'chest-quest',
  'treasure-tide': 'chest-quest',
  'tower-hop': 'tower-guard',
  'summit-siege': 'tower-guard',
  'freeze-wave': 'cafe-rush',
  'storm-circuit': 'cafe-rush',
  'star-rush': 'gear-factory',
  'comet-cascade': 'gear-factory',
  'dock-duel': 'arena-brawl',
  'heart-heist': 'arena-brawl',
}

export function normalizeModeId(id: GameModeId | string): GameModeId {
  if (LEGACY[id]) return LEGACY[id]!
  return (GAME_MODES.find((m) => m.id === id)?.id ?? 'chest-quest') as GameModeId
}

export function getMode(id: GameModeId | string): GameMode {
  return GAME_MODES.find((m) => m.id === normalizeModeId(id)) ?? GAME_MODES[0]!
}
