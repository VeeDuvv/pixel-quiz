import type { CritterId } from '../types'

export interface LootEntry {
  id: CritterId
  weight: number
}

export type LootTheme =
  | 'ice'
  | 'fire'
  | 'forest'
  | 'ocean'
  | 'meadow'
  | 'monster'
  | 'cosmo'
  | 'seasonal'

export type SeasonId =
  | 'halloween'
  | 'christmas'
  | 'valentine'
  | 'st-patrick'
  | 'easter'
  | 'summer'

export interface LootPack {
  id: string
  title: string
  blurb: string
  price: number
  kind: LootTheme
  accent: string
  preview: CritterId[]
  pool: LootEntry[]
  /** If set, pack only shows/opens when this season window is active. */
  season?: {
    id: SeasonId
    startMonth: number
    startDay: number
    endMonth: number
    endDay: number
  }
}

/**
 * Each character appears in EXACTLY one crate.
 * Free starters (Frog, Chili) are not in crates — everyone already owns them.
 * Seasonal characters ONLY drop from their holiday crate.
 */
export const LOOT_PACKS: LootPack[] = [
  {
    id: 'ice-pack',
    title: 'Ice Pack',
    blurb: 'Icy animals only — Owl, Wolf, and Narwhal. Exclusive to this crate!',
    price: 130,
    kind: 'ice',
    accent: '#8fd0ff',
    preview: ['owl', 'wolf', 'nova'],
    pool: [
      { id: 'owl', weight: 34 },
      { id: 'wolf', weight: 34 },
      { id: 'nova', weight: 22 },
    ],
  },
  {
    id: 'ice-monster-crate',
    title: 'Ice Monster Crate',
    blurb: 'Frozen monsters only — Slime and Hydra. Exclusive to this crate!',
    price: 145,
    kind: 'monster',
    accent: '#b8d4f0',
    preview: ['slime', 'hydra', 'slime'],
    pool: [
      { id: 'slime', weight: 55 },
      { id: 'hydra', weight: 30 },
    ],
  },
  {
    id: 'fire-pack',
    title: 'Fire Pack',
    blurb: 'Warm animals only — Fox, Clownfish, Seagull. Exclusive to this crate!',
    price: 120,
    kind: 'fire',
    accent: '#ff8a4a',
    preview: ['fox', 'coral', 'gust'],
    pool: [
      { id: 'fox', weight: 34 },
      { id: 'coral', weight: 28 },
      { id: 'gust', weight: 28 },
    ],
  },
  {
    id: 'fire-monster-crate',
    title: 'Fire Monster Crate',
    blurb: 'Lava monsters only — Dragon and Phoenix. Exclusive to this crate!',
    price: 155,
    kind: 'monster',
    accent: '#ff6a2a',
    preview: ['fang', 'phoenix', 'fang'],
    pool: [
      { id: 'fang', weight: 55 },
      { id: 'phoenix', weight: 30 },
    ],
  },
  {
    id: 'forest-crate',
    title: 'Forest Pack',
    blurb: 'Woodland animals only — Beetle, Deer, Toad. Exclusive to this crate!',
    price: 110,
    kind: 'forest',
    accent: '#6fbf6a',
    preview: ['beetle', 'deer', 'moss'],
    pool: [
      { id: 'beetle', weight: 34 },
      { id: 'deer', weight: 30 },
      { id: 'moss', weight: 30 },
    ],
  },
  {
    id: 'bamboo-pack',
    title: 'Bamboo Pack',
    blurb: 'Bamboo pals only — Panda. Exclusive to this crate!',
    price: 135,
    kind: 'forest',
    accent: '#7dffb3',
    preview: ['panda', 'panda', 'panda'],
    pool: [{ id: 'panda', weight: 100 }],
  },
  {
    id: 'ocean-crate',
    title: 'Ocean Pack',
    blurb: 'Sea animals only — Otter, Hermit, Crab, Turtle, Whale. Exclusive!',
    price: 130,
    kind: 'ocean',
    accent: '#3aa8c9',
    preview: ['ripple', 'whale', 'golem'],
    pool: [
      { id: 'ripple', weight: 22 },
      { id: 'pebble', weight: 20 },
      { id: 'crab', weight: 20 },
      { id: 'golem', weight: 16 },
      { id: 'whale', weight: 10 },
    ],
  },
  {
    id: 'ocean-monster-crate',
    title: 'Ocean Monster Crate',
    blurb: 'Deep monsters only — Kraken. Exclusive to this crate!',
    price: 160,
    kind: 'monster',
    accent: '#2a4a78',
    preview: ['kraken', 'kraken', 'kraken'],
    pool: [{ id: 'kraken', weight: 100 }],
  },
  {
    id: 'tropics-pack',
    title: 'Tropics Pack',
    blurb: 'Sunny animals only — Parrot and Hamster. Exclusive to this crate!',
    price: 140,
    kind: 'meadow',
    accent: '#3dce6a',
    preview: ['parrot', 'pixel', 'parrot'],
    pool: [
      { id: 'parrot', weight: 55 },
      { id: 'pixel', weight: 35 },
    ],
  },
  {
    id: 'ruins-monster-crate',
    title: 'Ruins Monster Crate',
    blurb: 'Desert ruins monsters only — Goblin, Mummy, Cyclops. Exclusive!',
    price: 155,
    kind: 'monster',
    accent: '#c4a06a',
    preview: ['goblin', 'mummy', 'cyclops'],
    pool: [
      { id: 'goblin', weight: 36 },
      { id: 'mummy', weight: 30 },
      { id: 'cyclops', weight: 24 },
    ],
  },
  {
    id: 'cosmo-crate',
    title: 'Cosmo Crate',
    blurb: 'Cosmo-only drops — Jellypop, Starbit, Voltbot. Exclusive to this crate!',
    price: 165,
    kind: 'cosmo',
    accent: '#b388ff',
    preview: ['jellypop', 'starbit', 'voltbot'],
    pool: [
      { id: 'jellypop', weight: 40 },
      { id: 'starbit', weight: 32 },
      { id: 'voltbot', weight: 18 },
    ],
  },
]

/** Holiday crates — exclusive characters you can ONLY get during that season. */
export const SEASONAL_LOOT_PACKS: LootPack[] = [
  {
    id: 'halloween-crate',
    title: 'Halloween Crate',
    blurb: 'Halloween-only! Bat, Owlghost, Shade, Mimic, Jack-o, Scarecrow.',
    price: 175,
    kind: 'seasonal',
    accent: '#ff8a4a',
    preview: ['jackolantern', 'ghost', 'mimic'],
    season: {
      id: 'halloween',
      startMonth: 10,
      startDay: 1,
      endMonth: 11,
      endDay: 2,
    },
    pool: [
      { id: 'bat', weight: 18 },
      { id: 'ghost', weight: 16 },
      { id: 'shadow', weight: 16 },
      { id: 'scarecrow', weight: 14 },
      { id: 'jackolantern', weight: 12 },
      { id: 'mimic', weight: 6 },
    ],
  },
  {
    id: 'christmas-crate',
    title: 'Holiday Ice Crate',
    blurb: 'Holiday-only! Penguin, Yeti, Wisp, Arctic Fox, Reindeer, Snowman.',
    price: 180,
    kind: 'seasonal',
    accent: '#ff6bcb',
    preview: ['reindeer', 'snowman', 'aurora'],
    season: {
      id: 'christmas',
      startMonth: 12,
      startDay: 1,
      endMonth: 12,
      endDay: 31,
    },
    pool: [
      { id: 'robot', weight: 18 },
      { id: 'wisp', weight: 16 },
      { id: 'reindeer', weight: 16 },
      { id: 'snowman', weight: 14 },
      { id: 'thunder', weight: 10 },
      { id: 'aurora', weight: 3 },
    ],
  },
  {
    id: 'valentine-crate',
    title: 'Valentine Crate',
    blurb: 'Valentine-only! Bunny, Butterfly, Heartpup, and rare Peacock.',
    price: 165,
    kind: 'seasonal',
    accent: '#ff6bcb',
    preview: ['heartpup', 'bunny', 'prism'],
    season: {
      id: 'valentine',
      startMonth: 2,
      startDay: 1,
      endMonth: 2,
      endDay: 16,
    },
    pool: [
      { id: 'bunny', weight: 28 },
      { id: 'bloom', weight: 24 },
      { id: 'heartpup', weight: 22 },
      { id: 'prism', weight: 4 },
    ],
  },
  {
    id: 'st-patrick-crate',
    title: 'Lucky Green Crate',
    blurb: 'St. Patrick’s-only! Leprechaun and Shamrock — nowhere else.',
    price: 155,
    kind: 'seasonal',
    accent: '#3dce6a',
    preview: ['leprechaun', 'shamrock', 'leprechaun'],
    season: {
      id: 'st-patrick',
      startMonth: 3,
      startDay: 10,
      endMonth: 3,
      endDay: 18,
    },
    pool: [
      { id: 'leprechaun', weight: 55 },
      { id: 'shamrock', weight: 45 },
    ],
  },
  {
    id: 'easter-crate',
    title: 'Spring Basket Crate',
    blurb: 'Easter-only! Chick and Choco Bunny — nowhere else.',
    price: 160,
    kind: 'seasonal',
    accent: '#ffe066',
    preview: ['chick', 'chocobunny', 'chick'],
    season: {
      id: 'easter',
      startMonth: 3,
      startDay: 25,
      endMonth: 4,
      endDay: 20,
    },
    pool: [
      { id: 'chick', weight: 55 },
      { id: 'chocobunny', weight: 45 },
    ],
  },
  {
    id: 'summer-crate',
    title: 'Summer Splash Crate',
    blurb: 'Summer-only! Sunfish and Sandpiper — nowhere else.',
    price: 165,
    kind: 'seasonal',
    accent: '#5ad0ff',
    preview: ['sunfish', 'sandpiper', 'sunfish'],
    season: {
      id: 'summer',
      startMonth: 6,
      startDay: 20,
      endMonth: 7,
      endDay: 10,
    },
    pool: [
      { id: 'sunfish', weight: 55 },
      { id: 'sandpiper', weight: 45 },
    ],
  },
]

/** Critter → which season (if any) is the only way to get it. */
export const SEASONAL_ONLY_CRITTERS: Partial<Record<CritterId, SeasonId>> = {
  bat: 'halloween',
  ghost: 'halloween',
  shadow: 'halloween',
  mimic: 'halloween',
  jackolantern: 'halloween',
  scarecrow: 'halloween',
  robot: 'christmas',
  thunder: 'christmas',
  wisp: 'christmas',
  aurora: 'christmas',
  reindeer: 'christmas',
  snowman: 'christmas',
  bunny: 'valentine',
  bloom: 'valentine',
  prism: 'valentine',
  heartpup: 'valentine',
  leprechaun: 'st-patrick',
  shamrock: 'st-patrick',
  chick: 'easter',
  chocobunny: 'easter',
  sunfish: 'summer',
  sandpiper: 'summer',
}

function dayOfYearIndex(month: number, day: number) {
  return month * 100 + day
}

export function isSeasonActive(
  season: NonNullable<LootPack['season']>,
  date = new Date(),
): boolean {
  const now = dayOfYearIndex(date.getMonth() + 1, date.getDate())
  const start = dayOfYearIndex(season.startMonth, season.startDay)
  const end = dayOfYearIndex(season.endMonth, season.endDay)
  if (start <= end) return now >= start && now <= end
  return now >= start || now <= end
}

export function getActiveLootPacks(date = new Date()): LootPack[] {
  const seasonal = SEASONAL_LOOT_PACKS.filter((p) => p.season && isSeasonActive(p.season, date))
  return [...seasonal, ...LOOT_PACKS]
}

export function getLootPack(id: string) {
  return (
    LOOT_PACKS.find((p) => p.id === id) ??
    SEASONAL_LOOT_PACKS.find((p) => p.id === id) ??
    null
  )
}

export function rollLoot(pool: LootEntry[]): CritterId {
  const total = pool.reduce((sum, e) => sum + e.weight, 0)
  let roll = Math.random() * total
  for (const entry of pool) {
    roll -= entry.weight
    if (roll <= 0) return entry.id
  }
  return pool[0]!.id
}

/** Which crate owns this character (for UI / debugging). */
export function getExclusivePackFor(critterId: CritterId): LootPack | null {
  for (const pack of [...LOOT_PACKS, ...SEASONAL_LOOT_PACKS]) {
    if (pack.pool.some((e) => e.id === critterId)) return pack
  }
  return null
}

export function isSeasonalOnly(critterId: CritterId): boolean {
  return Boolean(SEASONAL_ONLY_CRITTERS[critterId])
}

/** True if this seasonal-only character can be earned today. */
export function canEarnSeasonalCritter(critterId: CritterId, date = new Date()): boolean {
  const seasonId = SEASONAL_ONLY_CRITTERS[critterId]
  if (!seasonId) return true
  const pack = SEASONAL_LOOT_PACKS.find((p) => p.season?.id === seasonId)
  if (!pack?.season) return false
  return isSeasonActive(pack.season, date)
}

/** Dev/runtime check: every loot character appears in exactly one pool. */
export function assertExclusiveLootPools(): string[] {
  const seen = new Map<CritterId, string>()
  const errors: string[] = []
  for (const pack of [...LOOT_PACKS, ...SEASONAL_LOOT_PACKS]) {
    for (const entry of pack.pool) {
      const prev = seen.get(entry.id)
      if (prev) errors.push(`${entry.id} is in both ${prev} and ${pack.id}`)
      else seen.set(entry.id, pack.id)
    }
  }
  for (const [id, seasonId] of Object.entries(SEASONAL_ONLY_CRITTERS) as [CritterId, SeasonId][]) {
    const pack = getExclusivePackFor(id)
    if (!pack?.season) errors.push(`${id} marked seasonal-only but not in a seasonal pack`)
    else if (pack.season.id !== seasonId) {
      errors.push(`${id} seasonal map says ${seasonId} but pack is ${pack.season.id}`)
    }
    if (LOOT_PACKS.some((p) => p.pool.some((e) => e.id === id))) {
      errors.push(`${id} is seasonal-only but also in a year-round pack`)
    }
  }
  return errors
}
