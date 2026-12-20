import { cafeFoodById } from '../data/cafeFoods'
import { normalizeModeId } from '../data/modes'
import type { ModeActionKind, Player, RoomState } from '../types'
import {
  arenaCounterDamage,
  arenaMoveLabel,
  arenaStrikeDamage,
} from './arenaCombat'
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
          ? {
              ...p,
              pendingAction: 'none',
              pendingTarget: '',
              lastEvent: 'Skipped bonus.',
            }
          : p,
      ),
    }
  }

  if (mode === 'chest-quest' && action === 'chest' && player.pendingAction === 'chest') {
    return applyChest(room, playerId)
  }

  if (mode === 'cafe-rush' && action === 'serve' && player.pendingAction === 'serve') {
    return applyServe(room, playerId, String(value ?? ''))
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

function applyServe(room: RoomState, playerId: string, foodId: string): RoomState {
  const players = room.players.map((p) => ({ ...p }))
  const me = players.find((p) => p.id === playerId)!
  const customers = [...(room.modeState.customers ?? [])]
  const buyer =
    customers.find((c) => c.id === me.pendingTarget) ??
    [...customers].sort((a, b) => b.tip - a.tip)[0]

  me.pendingAction = 'none'
  me.pendingTarget = ''

  if (!buyer) {
    const tip = 8
    me.progress += tip
    me.score += tip * 8
    me.lastEvent = `Counter empty — pocketed ${tip} tips.`
    return { ...room, players, modeState: { ...room.modeState, customers } }
  }

  const food = cafeFoodById(foodId)
  const want = cafeFoodById(buyer.want || 'pizza')
  const match = Boolean(food && want && food.id === want.id)

  if (match) {
    const tip = buyer.tip + Math.min(10, me.streak * 2)
    me.progress += tip
    me.score += tip * 10
    me.power += 1
    me.lastEvent = `Served ${want!.icon} ${want!.label} to ${buyer.label} — +${tip} tips!`
    return {
      ...room,
      players,
      modeState: {
        ...room.modeState,
        customers: customers.filter((c) => c.id !== buyer.id),
      },
    }
  }

  // Wrong dish — buyer gets mad, smaller tip or walks.
  const wrong = food?.label ?? 'mystery mush'
  const nextPatience = buyer.patience - 40
  if (nextPatience <= 0) {
    me.lastEvent = `${buyer.label} hated the ${wrong} and left!`
    return {
      ...room,
      players,
      modeState: {
        ...room.modeState,
        customers: customers.filter((c) => c.id !== buyer.id),
      },
    }
  }

  const tip = Math.max(4, Math.round(buyer.tip * 0.35))
  me.progress += tip
  me.score += tip * 6
  me.lastEvent = `Wrong order (${wrong})! ${buyer.label} tipped only ${tip}.`
  return {
    ...room,
    players,
    modeState: {
      ...room.modeState,
      customers: customers.map((c) =>
        c.id === buyer.id ? { ...c, patience: nextPatience, tip: Math.max(6, c.tip - 6) } : c,
      ),
    },
  }
}

function grantGold(me: Player, amount: number): number {
  const mult = me.power >= 2 ? me.power : 1
  const gained = Math.max(0, Math.round(amount * mult))
  me.progress += gained
  me.score += gained
  if (mult > 1) me.power = 0
  return gained
}

function applyChest(room: RoomState, playerId: string): RoomState {
  const roll = Math.random()
  let event = ''
  const players = room.players.map((p) => ({ ...p }))
  const me = players.find((p) => p.id === playerId)!
  me.pendingAction = 'none'
  me.pendingTarget = ''

  const rivals = players.filter((p) => p.id !== playerId)
  const richest = [...rivals].sort((a, b) => b.progress - a.progress)[0]
  const randomRival =
    rivals.length > 0 ? rivals[Math.floor(Math.random() * rivals.length)]! : null
  const avg =
    players.reduce((sum, p) => sum + p.progress, 0) / Math.max(1, players.length)
  const charmNote = me.power >= 2 ? ` (×${me.power} charm!)` : ''

  if (roll < 0.1) {
    // Bomb — shield (lives) blocks once
    if (me.lives > 0) {
      me.lives -= 1
      event = '🛡️ Shield blocked a bomb!'
    } else {
      const loss = Math.min(me.progress, 35 + Math.floor(Math.random() * 35))
      me.progress = Math.max(0, me.progress - loss)
      event = `💣 Bomb! Lost ${loss} gold.`
    }
  } else if (roll < 0.18) {
    if (richest && richest.progress > 0) {
      const steal = Math.max(12, Math.round(richest.progress * 0.2))
      richest.progress = Math.max(0, richest.progress - steal)
      const got = grantGold(me, steal)
      event = `🕵️ Stole ${got} gold from ${richest.name}!${charmNote}`
    } else {
      const got = grantGold(me, 40)
      event = `✨ Empty vault — found ${got} gold.${charmNote}`
    }
  } else if (roll < 0.24) {
    let taken = 0
    for (const r of rivals) {
      const cut = Math.min(r.progress, 8 + Math.floor(Math.random() * 10))
      r.progress -= cut
      taken += cut
    }
    const got = grantGold(me, Math.max(20, taken))
    event = `💸 Tax raid! Collected ${got} gold.${charmNote}`
  } else if (roll < 0.3) {
    if (richest && richest.progress > me.progress) {
      const copy = Math.max(15, Math.round((richest.progress - me.progress) * 0.5))
      const got = grantGold(me, copy)
      event = `🪞 Mirrored ${got} gold from ${richest.name}!${charmNote}`
    } else {
      const got = grantGold(me, 50)
      event = `🪞 Mirror fog — found ${got} gold.${charmNote}`
    }
  } else if (roll < 0.36) {
    const boost = Math.max(20, Math.round(me.progress * (0.18 + Math.random() * 0.12)))
    const got = grantGold(me, boost)
    event = `🐷 Piggy smash! +${got} gold.${charmNote}`
  } else if (roll < 0.42) {
    const got = grantGold(me, 20 + me.streak * 18 + Math.floor(Math.random() * 20))
    event = `🔥 Streak purse: +${got} gold.${charmNote}`
  } else if (roll < 0.47) {
    const before = me.progress
    me.progress = Math.round((me.progress + avg) / 2)
    const delta = me.progress - before
    if (delta >= 0) me.score += delta
    event =
      delta >= 0
        ? `⚖️ Equalizer: +${delta} gold toward the pack average.`
        : `⚖️ Equalizer: ${delta} gold (shared the wealth).`
  } else if (roll < 0.52) {
    if (randomRival) {
      const mine = me.progress
      me.progress = randomRival.progress
      randomRival.progress = mine
      event = `🔀 Swapped gold with ${randomRival.name}!`
    } else {
      const got = grantGold(me, 45)
      event = `🔀 Nobody to swap — pocketed ${got} gold.${charmNote}`
    }
  } else if (roll < 0.58) {
    me.power = 2
    event = '×2 Double charm! Next chest gold is doubled.'
  } else if (roll < 0.63) {
    me.power = 3
    event = '×3 Triple charm! Next chest gold is TRIPLED.'
  } else if (roll < 0.69) {
    me.lives = Math.min(3, me.lives + 1)
    event = `🛡️ Bomb shield ready (${me.lives} charge${me.lives === 1 ? '' : 's'}).`
  } else if (roll < 0.74) {
    const got = grantGold(me, 8 + Math.floor(Math.random() * 12))
    event = `💨 Dusty pouch: +${got} gold.${charmNote}`
  } else if (roll < 0.86) {
    const got = grantGold(me, 30 + Math.floor(Math.random() * 25))
    event = `📦 Small chest: +${got} gold.${charmNote}`
  } else if (roll < 0.94) {
    const got = grantGold(me, 55 + Math.floor(Math.random() * 35))
    event = `💎 Rich chest: +${got} gold.${charmNote}`
  } else if (roll < 0.98) {
    const got = grantGold(me, 100 + Math.floor(Math.random() * 60))
    event = `👑 Legendary chest: +${got} gold!${charmNote}`
  } else {
    const got = grantGold(me, 160 + Math.floor(Math.random() * 90))
    event = `✨ Jackpot vault: +${got} gold!!!${charmNote}`
  }

  me.lastEvent = event
  return { ...room, players }
}

function applyAttack(room: RoomState, playerId: string, rawValue: string): RoomState {
  const players = room.players.map((p) => ({ ...p }))
  const me = players.find((p) => p.id === playerId)!
  me.pendingAction = 'none'
  me.pendingTarget = ''

  const [targetId = '', move = ''] = String(rawValue).split(':')
  const powerHit = move === 'power'

  const alive = players.filter((p) => p.id !== playerId && (p.lives ?? 0) > 0)
  const target =
    alive.find((p) => p.id === targetId) ??
    alive[Math.floor(Math.random() * alive.length)]

  if (!target) {
    me.lastEvent = 'No rivals left to hit.'
    return { ...room, players }
  }

  const moveName = arenaMoveLabel(me.streak, powerHit)
  const dmg = arenaStrikeDamage(me, powerHit)
  target.lives = Math.max(0, target.lives - dmg)
  me.progress += dmg
  me.score += dmg * 8

  let event = `⚔ ${moveName} on ${target.name} for ${dmg}!`

  if (target.lives <= 0) {
    target.frozen = true
    target.lastEvent = 'KO!'
    const heal = Math.min(18, 8 + Math.floor(dmg * 0.15))
    me.lives = Math.min(100, me.lives + heal)
    event = `⚔ KO'd ${target.name} with ${moveName}! (+${heal} HP)`
  } else if (target.offline) {
    const counter = arenaCounterDamage()
    const shield = me.shield ?? 0
    if (shield > 0) {
      me.shield = shield - 1
      event += ` 🛡️ Blocked their counter!`
      target.lastEvent = `Counter blocked by ${me.name}`
    } else {
      me.lives = Math.max(0, me.lives - counter)
      event += ` They hit back for ${counter}!`
      target.lastEvent = `Countered for ${counter}`
      if (me.lives <= 0) {
        me.frozen = true
        event += " You're KO'd!"
      }
    }
  } else {
    target.lastEvent = `Took ${dmg} from ${me.name}`
  }

  me.lastEvent = event
  return { ...room, players }
}

function applyUpgrade(room: RoomState, playerId: string, kind: string): RoomState {
  const mode = normalizeModeId(room.modeId)
  const players = room.players.map((p) => ({ ...p }))
  const me = players.find((p) => p.id === playerId)!
  me.pendingAction = 'none'
  me.pendingTarget = ''

  if (mode === 'tower-guard') {
    // Spend nothing; just place/upgrade a tower after a hit.
    me.power = Math.min(8, me.power + 1)
    me.lastEvent = `🗼 Tower #${me.power} up — blasts hit harder!`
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
    me.lastEvent = `👷 Helper hired! Clank speed +${me.power}`
  } else if (upgrade === 'machine') {
    me.power += 2
    me.score += 40
    me.lastEvent = `🤖 Machine online! Clank speed +${me.power}`
  } else {
    const bonus = Math.round(me.progress * 0.1)
    me.power += 1
    me.score += bonus
    me.lastEvent = `⚡ TURBO! Speed +${me.power} (bonus cheer)`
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
      lastEvent:
        p.pendingAction === 'none'
          ? `🏭 Clank! Factory dumped +${gain} parts`
          : p.lastEvent,
    }
  })
}

export function hasPendingActions(players: Player[]): boolean {
  return players.some((p) => p.pendingAction && p.pendingAction !== 'none')
}
