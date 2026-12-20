import { create } from 'zustand'
import {
  CRITTERS,
  FREE_CRITTER_IDS,
  getCritter,
  rarityDupCoins,
  sellValueFor,
} from '../data/critters'
import {
  canEarnSeasonalCritter,
  getLootPack,
  isSeasonActive,
  isSeasonalOnly,
  rollPackLoot,
} from '../data/lootPacks'
import { FREE_PACK_IDS, QUIZ_PACKS } from '../data/quizzes'
import { pickWeightedPrize, todayKey, type WheelPrize } from '../data/wheel'
import type { CritterId } from '../types'
import { loadSession } from '../lib/auth'

export interface UserInventory {
  coins: number
  /** Lifetime score from finishing games */
  points: number
  ownedPackIds: string[]
  ownedCritterIds: CritterId[]
  critterCounts: Partial<Record<CritterId, number>>
  lastWheelDate: string | null
}

export type LootOpenResult = {
  critterId: CritterId
  duplicate: boolean
  dupCoins: number
  label: string
}

const START_COINS = 200
const STORAGE_KEY = 'pixel-quiz-inventory'

function countsFromOwned(owned: CritterId[]): Partial<Record<CritterId, number>> {
  const counts: Partial<Record<CritterId, number>> = {}
  for (const id of owned) counts[id] = Math.max(1, counts[id] ?? 0)
  return counts
}

function defaultInventory(): UserInventory {
  const ownedCritterIds = [...FREE_CRITTER_IDS]
  return {
    coins: START_COINS,
    points: 0,
    ownedPackIds: [...FREE_PACK_IDS],
    ownedCritterIds,
    critterCounts: countsFromOwned(ownedCritterIds),
    lastWheelDate: null,
  }
}

function readAll(): Record<string, UserInventory> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, UserInventory>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeAll(all: Record<string, UserInventory>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

function loadForUser(userId: string): UserInventory {
  const all = readAll()
  const existing = all[userId]
  if (!existing) {
    const fresh = defaultInventory()
    all[userId] = fresh
    writeAll(all)
    return fresh
  }
  const ownedCritterIds = Array.from(
    new Set([...FREE_CRITTER_IDS, ...(existing.ownedCritterIds ?? [])]),
  ) as CritterId[]
  const critterCounts = {
    ...countsFromOwned(ownedCritterIds),
    ...(existing.critterCounts ?? {}),
  }
  for (const id of ownedCritterIds) {
    critterCounts[id] = Math.max(1, critterCounts[id] ?? 1)
  }
  const next: UserInventory = {
    coins: existing.coins ?? START_COINS,
    points: Math.max(0, existing.points ?? 0),
    ownedPackIds: Array.from(new Set([...FREE_PACK_IDS, ...(existing.ownedPackIds ?? [])])),
    ownedCritterIds,
    critterCounts,
    lastWheelDate: existing.lastWheelDate ?? null,
  }
  if (existing.points == null) {
    all[userId] = next
    writeAll(all)
  }
  return next
}

function persist(userId: string, inventory: UserInventory) {
  const all = readAll()
  all[userId] = inventory
  writeAll(all)
}

function addCritterCopy(inv: UserInventory, critterId: CritterId): {
  next: UserInventory
  duplicate: boolean
  dupCoins: number
} {
  const already = (inv.critterCounts[critterId] ?? 0) > 0 || inv.ownedCritterIds.includes(critterId)
  const critter = getCritter(critterId)
  if (already) {
    const dupCoins = rarityDupCoins(critter.rarity)
    return {
      duplicate: true,
      dupCoins,
      next: {
        ...inv,
        coins: inv.coins + dupCoins,
        critterCounts: {
          ...inv.critterCounts,
          [critterId]: (inv.critterCounts[critterId] ?? 1) + 1,
        },
      },
    }
  }
  return {
    duplicate: false,
    dupCoins: 0,
    next: {
      ...inv,
      ownedCritterIds: [...inv.ownedCritterIds, critterId],
      critterCounts: {
        ...inv.critterCounts,
        [critterId]: 1,
      },
    },
  }
}

interface InventoryStore {
  inventory: UserInventory | null
  shopMessage: string | null
  lastLoot: LootOpenResult | null
  hydrate: (userId: string | null) => void
  clearMessage: () => void
  clearLoot: () => void
  buyPack: (packId: string) => { ok: true } | { ok: false; error: string }
  buyCritter: (critterId: CritterId) => { ok: true } | { ok: false; error: string }
  sellCritter: (critterId: CritterId) => { ok: true; coins: number } | { ok: false; error: string }
  openLootPack: (lootId: string) => { ok: true; result: LootOpenResult } | { ok: false; error: string }
  openLootPacks: (
    lootId: string,
    amount: number,
  ) => { ok: true; results: LootOpenResult[] } | { ok: false; error: string }
  awardCoins: (amount: number) => void
  /** Award finish rewards (points + coins) after a match. */
  awardMatchReward: (reward: { points: number; coins: number }) => void
  grantCritter: (critterId: CritterId) => boolean
  ownsPack: (packId: string) => boolean
  ownsCritter: (critterId: CritterId) => boolean
  getCount: (critterId: CritterId) => number
  totalOwnedCopies: () => number
  canSpinWheel: () => boolean
  spinWheel: () =>
    | { ok: true; prize: WheelPrize; message: string }
    | { ok: false; error: string }
}

export const useInventoryStore = create<InventoryStore>((set, get) => ({
  inventory: (() => {
    const session = loadSession()
    return session ? loadForUser(session.id) : null
  })(),
  shopMessage: null,
  lastLoot: null,

  hydrate: (userId) => {
    if (!userId) {
      set({ inventory: null, shopMessage: null, lastLoot: null })
      return
    }
    set({ inventory: loadForUser(userId), shopMessage: null, lastLoot: null })
  },

  clearMessage: () => set({ shopMessage: null }),
  clearLoot: () => set({ lastLoot: null }),

  ownsPack: (packId) => {
    const inv = get().inventory
    if (!inv) return FREE_PACK_IDS.includes(packId)
    if (packId.startsWith('mine-')) return true
    return inv.ownedPackIds.includes(packId)
  },

  ownsCritter: (critterId) => {
    const inv = get().inventory
    if (!inv) return FREE_CRITTER_IDS.includes(critterId)
    return inv.ownedCritterIds.includes(critterId)
  },

  getCount: (critterId) => {
    const inv = get().inventory
    if (!inv) return FREE_CRITTER_IDS.includes(critterId) ? 1 : 0
    return inv.critterCounts[critterId] ?? (inv.ownedCritterIds.includes(critterId) ? 1 : 0)
  },

  totalOwnedCopies: () => {
    const inv = get().inventory
    if (!inv) return FREE_CRITTER_IDS.length
    return inv.ownedCritterIds.reduce((sum, id) => sum + (inv.critterCounts[id] ?? 1), 0)
  },

  buyPack: (packId) => {
    const user = loadSession()
    const inv = get().inventory
    if (!user || !inv) return { ok: false, error: 'Log in to buy packs.' }
    const pack = QUIZ_PACKS.find((p) => p.id === packId)
    if (!pack) return { ok: false, error: 'Pack not found.' }
    if (inv.ownedPackIds.includes(packId)) return { ok: false, error: 'You already own this pack.' }
    if (inv.coins < pack.price) return { ok: false, error: 'Not enough coins.' }

    const next: UserInventory = {
      ...inv,
      coins: inv.coins - pack.price,
      ownedPackIds: [...inv.ownedPackIds, packId],
    }
    persist(user.id, next)
    set({ inventory: next, shopMessage: `Bought ${pack.title}!` })
    return { ok: true }
  },

  buyCritter: (critterId) => {
    const user = loadSession()
    const inv = get().inventory
    if (!user || !inv) return { ok: false, error: 'Log in to buy characters.' }
    const critter = CRITTERS.find((c) => c.id === critterId)
    if (!critter) return { ok: false, error: 'Character not found.' }
    if (isSeasonalOnly(critterId) && !canEarnSeasonalCritter(critterId)) {
      return { ok: false, error: 'That character is seasonal — wait for its holiday crate!' }
    }
    if (inv.ownedCritterIds.includes(critterId)) {
      return { ok: false, error: 'You already own this character. Open crates for more copies!' }
    }
    if (inv.coins < critter.price) return { ok: false, error: 'Not enough coins.' }

    const paid = { ...inv, coins: inv.coins - critter.price }
    const { next } = addCritterCopy(paid, critterId)
    persist(user.id, next)
    set({ inventory: next, shopMessage: `Unlocked ${critter.label}!` })
    return { ok: true }
  },

  sellCritter: (critterId) => {
    const user = loadSession()
    const inv = get().inventory
    if (!user || !inv) return { ok: false, error: 'Log in to sell characters.' }
    const critter = getCritter(critterId)
    const count = inv.critterCounts[critterId] ?? (inv.ownedCritterIds.includes(critterId) ? 1 : 0)
    if (count < 1) return { ok: false, error: 'You do not own this character.' }

    const totalCopies = inv.ownedCritterIds.reduce(
      (sum, id) => sum + (inv.critterCounts[id] ?? 1),
      0,
    )
    if (totalCopies <= 1) {
      return { ok: false, error: 'Keep at least one character to play with!' }
    }

    // Don't sell your last free starter if you have no other unique characters.
    const otherOwned = inv.ownedCritterIds.filter((id) => id !== critterId)
    if (
      FREE_CRITTER_IDS.includes(critterId) &&
      count === 1 &&
      otherOwned.length === 0
    ) {
      return { ok: false, error: 'Keep a starter character so you can still play.' }
    }

    const coins = sellValueFor(critter)
    const nextCount = count - 1
    const critterCounts = { ...inv.critterCounts, [critterId]: nextCount }
    const ownedCritterIds =
      nextCount <= 0
        ? inv.ownedCritterIds.filter((id) => id !== critterId)
        : inv.ownedCritterIds

    if (nextCount <= 0) delete critterCounts[critterId]

    const next: UserInventory = {
      ...inv,
      coins: inv.coins + coins,
      ownedCritterIds,
      critterCounts,
    }
    persist(user.id, next)
    set({
      inventory: next,
      shopMessage: `Sold ${critter.label} for ${coins} coins!`,
    })
    return { ok: true, coins }
  },

  openLootPack: (lootId) => {
    const multi = get().openLootPacks(lootId, 1)
    if (!multi.ok) return multi
    return { ok: true, result: multi.results[0]! }
  },

  openLootPacks: (lootId, amount) => {
    const user = loadSession()
    const inv = get().inventory
    if (!user || !inv) return { ok: false, error: 'Log in to open crates.' }
    const loot = getLootPack(lootId)
    if (!loot) return { ok: false, error: 'Crate not found.' }
    if (loot.season && !isSeasonActive(loot.season)) {
      return { ok: false, error: 'That seasonal crate is closed right now.' }
    }

    const count = Math.floor(amount)
    if (!Number.isFinite(count) || count < 1) {
      return { ok: false, error: 'Type how many crates to open (1 or more).' }
    }
    if (count > 50) return { ok: false, error: 'You can open at most 50 at once.' }

    const totalCost = loot.price * count
    if (inv.coins < totalCost) {
      return { ok: false, error: `Need ${totalCost} coins for ${count}× (you have ${inv.coins}).` }
    }

    let next: UserInventory = { ...inv, coins: inv.coins - totalCost }
    const results: LootOpenResult[] = []
    for (let i = 0; i < count; i++) {
      const pulled = rollPackLoot(loot.pool)
      const critter = getCritter(pulled)
      const added = addCritterCopy(next, pulled)
      next = added.next
      results.push({
        critterId: pulled,
        duplicate: added.duplicate,
        dupCoins: added.dupCoins,
        label: critter.label,
      })
    }

    const last = results[results.length - 1]!
    persist(user.id, next)
    set({
      inventory: next,
      lastLoot: last,
      shopMessage: null,
    })
    return { ok: true, results }
  },

  awardCoins: (amount) => {
    const user = loadSession()
    const inv = get().inventory
    if (!user || !inv || amount <= 0) return
    const next = { ...inv, coins: inv.coins + amount }
    persist(user.id, next)
    set({ inventory: next })
  },

  awardMatchReward: (reward) => {
    const user = loadSession()
    if (!user) return
    // Reload from disk if store inventory is missing (avoids silent no-op).
    const inv = get().inventory ?? loadForUser(user.id)
    const points = Math.max(0, Math.round(reward.points))
    const coins = Math.max(0, Math.round(reward.coins))
    if (points <= 0 && coins <= 0) return
    const next: UserInventory = {
      ...inv,
      points: Math.max(0, inv.points ?? 0) + points,
      coins: Math.max(0, inv.coins ?? 0) + coins,
    }
    persist(user.id, next)
    set({ inventory: next })
  },

  grantCritter: (critterId) => {
    const user = loadSession()
    const inv = get().inventory
    if (!user || !inv) return false
    const { next, duplicate } = addCritterCopy(inv, critterId)
    persist(user.id, next)
    set({ inventory: next })
    return !duplicate
  },

  canSpinWheel: () => {
    const inv = get().inventory
    if (!inv) return false
    return inv.lastWheelDate !== todayKey()
  },

  spinWheel: () => {
    const user = loadSession()
    const inv = get().inventory
    if (!user || !inv) return { ok: false, error: 'Log in to spin the daily wheel.' }
    if (inv.lastWheelDate === todayKey()) {
      return { ok: false, error: 'You already spun today. Come back tomorrow!' }
    }

    const prize = pickWeightedPrize()
    let next: UserInventory = { ...inv, lastWheelDate: todayKey() }
    let message = ''

    if (prize.kind === 'coins' || prize.kind === 'jackpot') {
      next = { ...next, coins: next.coins + prize.amount }
      message = `You won ${prize.amount} coins!`
    } else {
      const added = addCritterCopy(next, prize.critterId)
      next = added.next
      message = added.duplicate
        ? `Duplicate ${getCritter(prize.critterId).label}! +${added.dupCoins} coins`
        : `New character unlocked: ${getCritter(prize.critterId).label}!`
    }

    persist(user.id, next)
    set({ inventory: next, shopMessage: message })
    return { ok: true, prize, message }
  },
}))
