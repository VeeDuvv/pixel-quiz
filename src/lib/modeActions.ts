import { normalizeModeId } from '../data/modes'
import type { ModeActionKind, Player, RoomState } from '../types'
import { factoryUpgradeCost } from './modeWorld'

export function applyModeAction(
  room: RoomState,
  playerId: string,
  action: ModeActionKind,
  value?: string | number,
): RoomState | null {
  const mode = normalizeModeId(room.modeId)
  const player = room.players.find((p) => p.id === playerId)
  if (!player || player.pendingAction === 'none') return null

  if (action === 'skip') {
    return {
      ...room,
      players: room.players.map((p) =>
        p.id === playerId
          ? { ...p, pendingAction: 'none', lastEvent: 'Skipped bonus.' }
          : p,
      ),
    }
  }

  if (mode === 'chest-quest' && action === 'chest' && player.pendingAction === 'chest') {
    return applyChest(room, playerId)
  }

  if (mode === 'arena-brawl' && action === 'attack' && player.pendingAction === 'attack') {
    return applyAttack(room, playerId, String(value ?? ''))
  }

  if (
    (mode === 'gear-factory' || mode === 'tower-guard') &&
    action === 'upgrade' &&
    player.pendingAction === 'upgrade'
  ) {
    return applyUpgrade(room, playerId, String(value ?? 'worker'))
  }

  return null
}

function applyChest(room: RoomState, playerId: string): RoomState {
  const roll = Math.random()
  let event = ''
  const players = room.players.map((p) => ({ ...p }))

  const me = players.find((p) => p.id === playerId)!
  me.pendingAction = 'none'

  if (roll < 0.12) {
    // Bomb
    const loss = Math.min(me.progress, 40 + Math.floor(Math.random() * 30))
    me.progress = Math.max(0, me.progress - loss)
    event = `💣 Bomb! Lost ${loss} gold.`
  } else if (roll < 0.28) {
    // Steal from richest other
    const target = [...players]
      .filter((p) => p.id !== playerId)
      .sort((a, b) => b.progress - a.progress)[0]
    if (target && target.progress > 0) {
      const steal = Math.max(15, Math.round(target.progress * 0.22))
      target.progress = Math.max(0, target.progress - steal)
      me.progress += steal
      me.score += steal
      event = `🕵️ Stole ${steal} gold from ${target.name}!`
    } else {
      const gain = 60
      me.progress += gain
      me.score += gain
      event = `✨ Empty room — found ${gain} gold.`
    }
  } else if (roll < 0.55) {
    const gain = 35 + Math.floor(Math.random() * 25)
    me.progress += gain
    me.score += gain
    event = `📦 Small chest: +${gain} gold`
  } else if (roll < 0.85) {
    const gain = 70 + Math.floor(Math.random() * 40)
    me.progress += gain
    me.score += gain
    event = `💎 Rich chest: +${gain} gold`
  } else {
    const gain = 120 + Math.floor(Math.random() * 80)
    me.progress += gain
    me.score += gain
    event = `👑 Legendary chest: +${gain} gold!`
  }

  me.lastEvent = event
  return { ...room, players }
}

function applyAttack(room: RoomState, playerId: string, targetId: string): RoomState {
  const players = room.players.map((p) => ({ ...p }))
  const me = players.find((p) => p.id === playerId)!
  me.pendingAction = 'none'

  const alive = players.filter((p) => p.id !== playerId && (p.lives ?? 0) > 0)
  const target =
    alive.find((p) => p.id === targetId) ??
    alive[Math.floor(Math.random() * alive.length)]

  if (!target) {
    me.lastEvent = 'No rivals left to hit.'
    return { ...room, players }
  }

  const dmg = 14 + Math.min(18, me.streak * 3) + Math.floor(me.power * 0.4)
  target.lives = Math.max(0, target.lives - dmg)
  me.progress += dmg
  me.score += dmg * 8
  me.lastEvent = `⚔ Hit ${target.name} for ${dmg}!`
  if (target.lives <= 0) {
    target.frozen = true
    target.lastEvent = 'KO!'
    me.lastEvent = `⚔ KO'd ${target.name}!`
  }
  return { ...room, players }
}

function applyUpgrade(room: RoomState, playerId: string, kind: string): RoomState {
  const mode = normalizeModeId(room.modeId)
  const players = room.players.map((p) => ({ ...p }))
  const me = players.find((p) => p.id === playerId)!
  me.pendingAction = 'none'

  if (mode === 'tower-guard') {
    // Spend nothing; just place/upgrade a tower after a hit.
    me.power = Math.min(8, me.power + 1)
    me.lastEvent = `🗼 Tower level ${me.power}!`
    return { ...room, players }
  }

  // gear-factory
  const upgrade = kind === 'machine' || kind === 'turbo' ? kind : 'worker'
  const cost = factoryUpgradeCost(upgrade, me.power)
  if (me.progress < cost) {
    me.lastEvent = `Need ${cost} parts for that.`
    me.pendingAction = 'none'
    return { ...room, players }
  }
  me.progress -= cost
  if (upgrade === 'worker') {
    me.power += 1
    me.lastEvent = `👷 Hired a worker (rate ${me.power})`
  } else if (upgrade === 'machine') {
    me.power += 2
    me.score += 40
    me.lastEvent = `⚙️ Machine installed (rate ${me.power})`
  } else {
    me.power += 1
    me.score += Math.round(me.progress * 0.1)
    me.lastEvent = `⚡ Turbo online (rate ${me.power})`
  }
  return { ...room, players }
}

export function tickFactoryProduction(players: Player[]): Player[] {
  return players.map((p) => {
    const gain = Math.max(0, p.power)
    if (!gain) return p
    return {
      ...p,
      progress: p.progress + gain,
      score: p.score + gain * 2,
      lastEvent: p.pendingAction === 'none' ? `Factory +${gain}` : p.lastEvent,
    }
  })
}

export function hasPendingActions(players: Player[]): boolean {
  return players.some((p) => p.pendingAction && p.pendingAction !== 'none')
}
