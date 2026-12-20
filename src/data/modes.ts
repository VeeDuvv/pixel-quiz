import type { GameMode, GameModeId } from '../types'

export const GAME_MODES: GameMode[] = [
  {
    id: 'chest-quest',
    title: 'Chest Quest',
    blurb:
      'Correct answers unlock a chest. Gold, charms, shields, steals — or a bomb. Highest gold wins.',
    tag: 'loot',
    accent: '#ffd24a',
  },
  {
    id: 'cafe-rush',
    title: 'Cafe Rush',
    blurb:
      'Correct answers let you serve the order on screen. Match the dish for tips. Misses cost you.',
    tag: 'serve',
    accent: '#ff8a4a',
  },
  {
    id: 'gear-factory',
    title: 'Gear Factory',
    blurb:
      'Earn parts from the quiz, upgrade machines, and let production run between rounds. Most parts wins.',
    tag: 'build',
    accent: '#7dffb3',
  },
  {
    id: 'tower-guard',
    title: 'Tower Guard',
    blurb:
      'Hold the wall as monsters advance. Correct answers deal damage; upgrades raise firepower. Most kills wins.',
    tag: 'defend',
    accent: '#5ad0ff',
  },
  {
    id: 'arena-brawl',
    title: 'Arena Brawl',
    blurb:
      'Correct answers fuel attacks, streaks, and shields. Solo mode includes offline rivals. Last standing wins.',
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
