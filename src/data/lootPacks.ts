import { HIDDEN_CRITTER_IDS } from './critters'
import type { CritterId } from '../types'

/** 2% chance any crate open yields a Hidden Blook instead of the pack pool. */
export const HIDDEN_DROP_CHANCE = 0.02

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
  | 'species'
  | 'seasonal'

const W = {
  common: 28,
  uncommon: 18,
  rare: 10,
  epic: 5,
  legendary: 3,
  mythic: 2,
  chroma: 1,
} as const

function entry(id: CritterId, rarity: keyof typeof W): LootEntry {
  return { id, weight: W[rarity] }
}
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
    blurb: 'Frosty animals from the snow fields — exclusive to this crate!',
    price: 58,
    kind: 'ice',
    accent: '#8fd0ff',
    preview: ['owl', 'seal', 'moose'],
    pool: [
      entry('owl', 'uncommon'),
      entry('wolf', 'uncommon'),
      entry('seal', 'common'),
      entry('moose', 'common'),
      entry('ahare', 'common'),
      entry('puffin', 'uncommon'),
      entry('ermine', 'rare'),
      entry('lynx', 'legendary'),
      entry('polar', 'uncommon'),
      entry('nova', 'chroma'),
    ],
  },
  {
    id: 'ice-monster-crate',
    title: 'Ice Monster Crate',
    blurb: 'Frozen monsters only — exclusive chill from this crate!',
    price: 65,
    kind: 'monster',
    accent: '#b8d4f0',
    preview: ['slime', 'frostbite', 'icicle'],
    pool: [
      entry('slime', 'uncommon'),
      entry('frostbite', 'common'),
      entry('icicle', 'common'),
      entry('snowgolem', 'uncommon'),
      entry('freezeimp', 'uncommon'),
      entry('blizzard', 'rare'),
      entry('chillgeist', 'rare'),
      entry('hydra', 'mythic'),
      entry('glacier', 'legendary'),
      entry('iceworm', 'mythic'),
    ],
  },
  {
    id: 'fire-pack',
    title: 'Fire Pack',
    blurb: 'Warm animals from deserts and sun — exclusive to this crate!',
    price: 54,
    kind: 'fire',
    accent: '#ff8a4a',
    preview: ['fox', 'camel', 'lizard'],
    pool: [
      entry('fox', 'uncommon'),
      entry('coral', 'common'),
      entry('gust', 'common'),
      entry('camel', 'common'),
      entry('scorpion', 'common'),
      entry('lizard', 'common'),
      entry('cobra', 'rare'),
      entry('hawk', 'epic'),
      entry('fennec', 'common'),
      entry('ashfox', 'chroma'),
    ],
  },
  {
    id: 'fire-monster-crate',
    title: 'Fire Monster Crate',
    blurb: 'Lava monsters and flame fiends — exclusive to this crate!',
    price: 70,
    kind: 'monster',
    accent: '#ff6a2a',
    preview: ['fang', 'lavaimp', 'cinder'],
    pool: [
      entry('fang', 'epic'),
      entry('lavaimp', 'common'),
      entry('cinder', 'common'),
      entry('flamewisp', 'common'),
      entry('ashfiend', 'uncommon'),
      entry('magma', 'uncommon'),
      entry('hellhound', 'rare'),
      entry('ifrit', 'rare'),
      entry('volcano', 'epic'),
      entry('salamander', 'legendary'),
      entry('phoenix', 'legendary'),
    ],
  },
  {
    id: 'forest-crate',
    title: 'Forest Pack',
    blurb: 'Woodland animals only — exclusive to this crate!',
    price: 50,
    kind: 'forest',
    accent: '#6fbf6a',
    preview: ['beetle', 'squirrel', 'chipmunk'],
    pool: [
      entry('beetle', 'uncommon'),
      entry('moss', 'common'),
      entry('squirrel', 'common'),
      entry('chipmunk', 'common'),
      entry('raccoon', 'uncommon'),
      entry('hedgehog', 'rare'),
      entry('fawn', 'rare'),
      entry('woodpecker', 'epic'),
      entry('badger', 'legendary'),
      entry('deer', 'chroma'),
    ],
  },
  {
    id: 'bamboo-pack',
    title: 'Bamboo Pack',
    blurb: 'Bamboo grove pals — exclusive to this crate!',
    price: 61,
    kind: 'forest',
    accent: '#7dffb3',
    preview: ['panda', 'monkey', 'tapir'],
    pool: [
      entry('panda', 'epic'),
      entry('monkey', 'common'),
      entry('tapir', 'common'),
      entry('civet', 'common'),
      entry('gibbon', 'uncommon'),
      entry('bamboosnake', 'uncommon'),
      entry('koala', 'rare'),
      entry('pangolin', 'epic'),
      entry('redpanda', 'legendary'),
      entry('leafling', 'chroma'),
    ],
  },
  {
    id: 'ocean-crate',
    title: 'Ocean Pack',
    blurb: 'Sea animals only — exclusive waves from this crate!',
    price: 58,
    kind: 'ocean',
    accent: '#3aa8c9',
    preview: ['ripple', 'crab', 'seahorse'],
    pool: [
      entry('ripple', 'common'),
      entry('pebble', 'common'),
      entry('crab', 'uncommon'),
      entry('golem', 'uncommon'),
      entry('seahorse', 'common'),
      entry('starfish', 'common'),
      entry('oceanjelly', 'rare'),
      entry('sealion', 'rare'),
      entry('dolphin', 'legendary'),
      entry('whale', 'chroma'),
    ],
  },
  {
    id: 'ocean-monster-crate',
    title: 'Ocean Monster Crate',
    blurb: 'Deep-sea monsters — exclusive to this crate!',
    price: 72,
    kind: 'monster',
    accent: '#2a4a78',
    preview: ['deepone', 'whirlpool', 'angler'],
    pool: [
      entry('deepone', 'common'),
      entry('whirlpool', 'common'),
      entry('tidegeist', 'common'),
      entry('coralrex', 'uncommon'),
      entry('angler', 'uncommon'),
      entry('shark', 'rare'),
      entry('siren', 'rare'),
      entry('abyss', 'epic'),
      entry('kraken', 'mythic'),
      entry('leviathan', 'mythic'),
    ],
  },
  {
    id: 'tropics-pack',
    title: 'Tropics Pack',
    blurb: 'Sunny jungle animals — exclusive to this crate!',
    price: 63,
    kind: 'meadow',
    accent: '#3dce6a',
    preview: ['parrot', 'capuchin', 'iguana'],
    pool: [
      entry('parrot', 'epic'),
      entry('pixel', 'common'),
      entry('capuchin', 'common'),
      entry('iguana', 'common'),
      entry('kiwi', 'common'),
      entry('toucan', 'uncommon'),
      entry('sloth', 'uncommon'),
      entry('flamingo', 'rare'),
      entry('chameleon', 'legendary'),
      entry('macaw', 'chroma'),
    ],
  },
  {
    id: 'ruins-monster-crate',
    title: 'Ruins Monster Crate',
    blurb: 'Desert ruins monsters — exclusive to this crate!',
    price: 70,
    kind: 'monster',
    accent: '#c4a06a',
    preview: ['goblin', 'scarab', 'stonegolem'],
    pool: [
      entry('goblin', 'common'),
      entry('mummy', 'uncommon'),
      entry('cyclops', 'epic'),
      entry('scarab', 'common'),
      entry('stonegolem', 'common'),
      entry('basilisk', 'rare'),
      entry('minotaur', 'rare'),
      entry('djinn', 'epic'),
      entry('sphinx', 'legendary'),
      entry('anubis', 'mythic'),
    ],
  },
  {
    id: 'cosmo-crate',
    title: 'Cosmo Crate',
    blurb: 'Space-only drops — exclusive to this crate!',
    price: 74,
    kind: 'cosmo',
    accent: '#b388ff',
    preview: ['jellypop', 'alien', 'moonbit'],
    pool: [
      entry('jellypop', 'rare'),
      entry('starbit', 'rare'),
      entry('voltbot', 'epic'),
      entry('alien', 'common'),
      entry('moonbit', 'common'),
      entry('comet', 'uncommon'),
      entry('raygun', 'uncommon'),
      entry('saturnbit', 'rare'),
      entry('nebula', 'legendary'),
      entry('voidling', 'chroma'),
    ],
  },
  {
    id: 'dog-pack',
    title: 'Dog Pack',
    blurb: 'Every good dog breed — exclusive pups in this crate!',
    price: 68,
    kind: 'species',
    accent: '#e8a060',
    preview: ['dogcorgi', 'doghusky', 'dogpug'],
    pool: [
      entry('dogcorgi', 'common'),
      entry('doghusky', 'common'),
      entry('dogpug', 'common'),
      entry('dogdalmatian', 'uncommon'),
      entry('dogbulldog', 'uncommon'),
      entry('dogpoodle', 'rare'),
      entry('dogshiba', 'rare'),
      entry('dogbeagle', 'epic'),
      entry('dogsheepdog', 'legendary'),
      entry('dogchroma', 'chroma'),
    ],
  },
  {
    id: 'cat-pack',
    title: 'Cat Pack',
    blurb: 'House cats to big cats — exclusive felines in this crate!',
    price: 68,
    kind: 'species',
    accent: '#ff8a4a',
    preview: ['cattabby', 'catlion', 'tiger'],
    pool: [
      entry('cattabby', 'common'),
      entry('catorange', 'common'),
      entry('catsiamese', 'common'),
      entry('catcalico', 'uncommon'),
      entry('catpersian', 'uncommon'),
      entry('catlion', 'uncommon'),
      entry('catbengal', 'rare'),
      entry('tiger', 'rare'),
      entry('catleopard', 'rare'),
      entry('catragdoll', 'rare'),
      entry('catsphynx', 'epic'),
      entry('catcheetah', 'epic'),
      entry('catmaine', 'legendary'),
      entry('catpanther', 'legendary'),
      entry('catjaguar', 'legendary'),
      entry('catchroma', 'chroma'),
    ],
  },
  {
    id: 'snake-pack',
    title: 'Snake Pack',
    blurb: 'Slithery specialists — exclusive noodles in this crate!',
    price: 70,
    kind: 'species',
    accent: '#6fbf6a',
    preview: ['snakegarter', 'snakepython', 'snakerattle'],
    pool: [
      entry('snakegarter', 'common'),
      entry('snakepython', 'common'),
      entry('snakerattle', 'common'),
      entry('snakemilk', 'uncommon'),
      entry('snakeking', 'uncommon'),
      entry('snakeviper', 'rare'),
      entry('snakeanaconda', 'rare'),
      entry('snakemamba', 'epic'),
      entry('snakefeather', 'legendary'),
      entry('snakechroma', 'chroma'),
    ],
  },
  {
    id: 'dino-pack',
    title: 'Dino Pack',
    blurb: 'Prehistoric monsters — exclusive dinos in this crate!',
    price: 76,
    kind: 'species',
    accent: '#8abf6a',
    preview: ['dinotri', 'dinostego', 'dinoptero'],
    pool: [
      entry('dinotri', 'common'),
      entry('dinostego', 'common'),
      entry('dinoptero', 'common'),
      entry('dinobrach', 'uncommon'),
      entry('dinoraptor', 'uncommon'),
      entry('dinoankylo', 'rare'),
      entry('dinospino', 'rare'),
      entry('dinopara', 'epic'),
      entry('dinodilo', 'legendary'),
      entry('dinochroma', 'chroma'),
    ],
  },
  {
    id: 'bird-pack',
    title: 'Bird Pack',
    blurb: 'Feathered friends of every kind — exclusive to this crate!',
    price: 65,
    kind: 'species',
    accent: '#5ad0ff',
    preview: ['birdrobin', 'birdbluejay', 'birdsparrow'],
    pool: [
      entry('birdrobin', 'common'),
      entry('birdbluejay', 'common'),
      entry('birdsparrow', 'common'),
      entry('birdcardinal', 'uncommon'),
      entry('birdcrow', 'uncommon'),
      entry('birdeagle', 'rare'),
      entry('birdfinch', 'rare'),
      entry('birdheron', 'epic'),
      entry('birdtoucanet', 'legendary'),
      entry('birdchroma', 'chroma'),
    ],
  },
  {
    id: 'pirate-pack',
    title: 'Pirate Pack',
    blurb: 'Sea dogs and deckhands — exclusive to this crate!',
    price: 72,
    kind: 'species',
    accent: '#c4a06a',
    preview: ['pirateparrot', 'piratecrab', 'pirateskull'],
    pool: [
      entry('pirateparrot', 'common'),
      entry('piratecrab', 'common'),
      entry('pirateskull', 'common'),
      entry('piratecap', 'uncommon'),
      entry('piratepeg', 'uncommon'),
      entry('pirateship', 'rare'),
      entry('piratecannon', 'rare'),
      entry('piratecaptain', 'epic'),
      entry('pirategold', 'legendary'),
      entry('piratechroma', 'chroma'),
    ],
  },
  {
    id: 'bot-pack',
    title: 'Bot Pack',
    blurb: 'Gears, drones, and mechs — exclusive to this crate!',
    price: 74,
    kind: 'species',
    accent: '#5ad0ff',
    preview: ['botgear', 'botbolt', 'botwheel'],
    pool: [
      entry('botgear', 'common'),
      entry('botbolt', 'common'),
      entry('botwheel', 'common'),
      entry('botantenna', 'uncommon'),
      entry('botdrone', 'uncommon'),
      entry('botarm', 'rare'),
      entry('botcore', 'rare'),
      entry('botmecha', 'epic'),
      entry('botoverlord', 'legendary'),
      entry('botchroma', 'chroma'),
    ],
  },
  {
    id: 'wizard-pack',
    title: 'Wizard Pack',
    blurb: 'Familiars and spellcasters — exclusive to this crate!',
    price: 76,
    kind: 'species',
    accent: '#b388ff',
    preview: ['wiztoad', 'wizhat', 'wizowl'],
    pool: [
      entry('wiztoad', 'common'),
      entry('wizhat', 'common'),
      entry('wizowl', 'common'),
      entry('wizcat', 'uncommon'),
      entry('wizwand', 'uncommon'),
      entry('wizcrystal', 'rare'),
      entry('wizdragon', 'rare'),
      entry('wizarchon', 'epic'),
      entry('wizarchmage', 'legendary'),
      entry('wizchroma', 'chroma'),
    ],
  },
  {
    id: 'knight-pack',
    title: 'Knight Pack',
    blurb: 'Armor, steeds, and honor — exclusive to this crate!',
    price: 76,
    kind: 'species',
    accent: '#9aa0a8',
    preview: ['knightdog', 'knighthorse', 'knightsquire'],
    pool: [
      entry('knightdog', 'common'),
      entry('knighthorse', 'common'),
      entry('knightsquire', 'common'),
      entry('knightshield', 'uncommon'),
      entry('knightdragon', 'uncommon'),
      entry('knightarmor', 'rare'),
      entry('knightgriffin', 'rare'),
      entry('knightpaladin', 'epic'),
      entry('knightking', 'legendary'),
      entry('knightchroma', 'chroma'),
    ],
  },
  {
    id: 'food-pack',
    title: 'Food Pack',
    blurb: 'Snack heroes and feast bosses — exclusive to this crate!',
    price: 63,
    kind: 'species',
    accent: '#ff8a4a',
    preview: ['foodapple', 'foodcookie', 'foodpizza'],
    pool: [
      entry('foodapple', 'common'),
      entry('foodcookie', 'common'),
      entry('foodpizza', 'common'),
      entry('foodburger', 'uncommon'),
      entry('foodsushi', 'uncommon'),
      entry('foodtaco', 'rare'),
      entry('fooddonut', 'rare'),
      entry('foodramen', 'epic'),
      entry('foodfeast', 'legendary'),
      entry('foodchroma', 'chroma'),
    ],
  },
]

/** Holiday crates — exclusive characters you can ONLY get during that season. */
export const SEASONAL_LOOT_PACKS: LootPack[] = [
  {
    id: 'halloween-crate',
    title: 'Halloween Crate',
    blurb: 'Halloween-only spooks — exclusive to this crate!',
    price: 79,
    kind: 'seasonal',
    accent: '#ff8a4a',
    preview: ['bat', 'zombie', 'spider'],
    season: {
      id: 'halloween',
      startMonth: 10,
      startDay: 1,
      endMonth: 11,
      endDay: 2,
    },
    pool: [
      entry('bat', 'uncommon'),
      entry('ghost', 'uncommon'),
      entry('shadow', 'epic'),
      entry('scarecrow', 'common'),
      entry('jackolantern', 'rare'),
      entry('mimic', 'mythic'),
      entry('zombie', 'common'),
      entry('spider', 'common'),
      entry('witchcat', 'uncommon'),
      entry('vampire', 'legendary'),
    ],
  },
  {
    id: 'christmas-crate',
    title: 'Holiday Ice Crate',
    blurb: 'Holiday-only winter pals — exclusive to this crate!',
    price: 81,
    kind: 'seasonal',
    accent: '#ff6bcb',
    preview: ['reindeer', 'snowman', 'elf'],
    season: {
      id: 'christmas',
      startMonth: 12,
      startDay: 1,
      endMonth: 12,
      endDay: 31,
    },
    pool: [
      entry('robot', 'common'),
      entry('wisp', 'epic'),
      entry('reindeer', 'rare'),
      entry('snowman', 'common'),
      entry('thunder', 'legendary'),
      entry('elf', 'common'),
      entry('gingerbread', 'common'),
      entry('holly', 'common'),
      entry('nutcracker', 'rare'),
      entry('aurora', 'chroma'),
    ],
  },
  {
    id: 'valentine-crate',
    title: 'Valentine Crate',
    blurb: 'Valentine-only sweethearts — exclusive to this crate!',
    price: 74,
    kind: 'seasonal',
    accent: '#ff6bcb',
    preview: ['heartpup', 'bunny', 'rosebud'],
    season: {
      id: 'valentine',
      startMonth: 2,
      startDay: 1,
      endMonth: 2,
      endDay: 16,
    },
    pool: [
      entry('bunny', 'common'),
      entry('bloom', 'rare'),
      entry('heartpup', 'uncommon'),
      entry('rosebud', 'common'),
      entry('kissfish', 'common'),
      entry('lovecat', 'uncommon'),
      entry('teddy', 'uncommon'),
      entry('lovecard', 'rare'),
      entry('cupid', 'legendary'),
      entry('prism', 'chroma'),
    ],
  },
  {
    id: 'st-patrick-crate',
    title: 'Lucky Green Crate',
    blurb: 'St. Patrick’s-only luck — exclusive to this crate!',
    price: 70,
    kind: 'seasonal',
    accent: '#3dce6a',
    preview: ['leprechaun', 'luckydog', 'clovercat'],
    season: {
      id: 'st-patrick',
      startMonth: 3,
      startDay: 10,
      endMonth: 3,
      endDay: 18,
    },
    pool: [
      entry('leprechaun', 'epic'),
      entry('shamrock', 'common'),
      entry('luckydog', 'common'),
      entry('clovercat', 'common'),
      entry('harp', 'common'),
      entry('greenfox', 'uncommon'),
      entry('potogold', 'rare'),
      entry('faerie', 'rare'),
      entry('emerald', 'legendary'),
      entry('rainbow', 'chroma'),
    ],
  },
  {
    id: 'easter-crate',
    title: 'Spring Basket Crate',
    blurb: 'Easter-only spring pals — exclusive to this crate!',
    price: 72,
    kind: 'seasonal',
    accent: '#ffe066',
    preview: ['chick', 'tulip', 'basket'],
    season: {
      id: 'easter',
      startMonth: 3,
      startDay: 25,
      endMonth: 4,
      endDay: 20,
    },
    pool: [
      entry('chick', 'common'),
      entry('tulip', 'common'),
      entry('basket', 'common'),
      entry('daffodil', 'common'),
      entry('eggbird', 'uncommon'),
      entry('bunnykin', 'uncommon'),
      entry('pastelpup', 'rare'),
      entry('springlamb', 'epic'),
      entry('hopfrog', 'legendary'),
      entry('chocobunny', 'chroma'),
    ],
  },
  {
    id: 'summer-crate',
    title: 'Summer Splash Crate',
    blurb: 'Summer-only beach vibes — exclusive to this crate!',
    price: 74,
    kind: 'seasonal',
    accent: '#5ad0ff',
    preview: ['sunfish', 'seashell', 'beachball'],
    season: {
      id: 'summer',
      startMonth: 6,
      startDay: 20,
      endMonth: 7,
      endDay: 10,
    },
    pool: [
      entry('sunfish', 'epic'),
      entry('sandpiper', 'uncommon'),
      entry('palmsnail', 'common'),
      entry('seashell', 'common'),
      entry('beachball', 'common'),
      entry('icecream', 'uncommon'),
      entry('watermelon', 'uncommon'),
      entry('mango', 'rare'),
      entry('surfseal', 'epic'),
      entry('tropicfish', 'chroma'),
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
  zombie: 'halloween',
  spider: 'halloween',
  witchcat: 'halloween',
  vampire: 'halloween',
  robot: 'christmas',
  thunder: 'christmas',
  wisp: 'christmas',
  aurora: 'christmas',
  reindeer: 'christmas',
  snowman: 'christmas',
  elf: 'christmas',
  gingerbread: 'christmas',
  holly: 'christmas',
  nutcracker: 'christmas',
  bunny: 'valentine',
  bloom: 'valentine',
  prism: 'valentine',
  heartpup: 'valentine',
  rosebud: 'valentine',
  kissfish: 'valentine',
  lovecat: 'valentine',
  teddy: 'valentine',
  lovecard: 'valentine',
  cupid: 'valentine',
  leprechaun: 'st-patrick',
  shamrock: 'st-patrick',
  luckydog: 'st-patrick',
  clovercat: 'st-patrick',
  harp: 'st-patrick',
  greenfox: 'st-patrick',
  potogold: 'st-patrick',
  faerie: 'st-patrick',
  emerald: 'st-patrick',
  rainbow: 'st-patrick',
  chick: 'easter',
  chocobunny: 'easter',
  tulip: 'easter',
  basket: 'easter',
  daffodil: 'easter',
  eggbird: 'easter',
  bunnykin: 'easter',
  pastelpup: 'easter',
  springlamb: 'easter',
  hopfrog: 'easter',
  sunfish: 'summer',
  sandpiper: 'summer',
  palmsnail: 'summer',
  seashell: 'summer',
  beachball: 'summer',
  icecream: 'summer',
  watermelon: 'summer',
  mango: 'summer',
  surfseal: 'summer',
  tropicfish: 'summer',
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

/** Pick a random Hidden Blook (never listed in pack pools). */
export function rollHiddenLoot(): CritterId {
  const pool = HIDDEN_CRITTER_IDS
  return pool[Math.floor(Math.random() * pool.length)] ?? pool[0]!
}

/**
 * Roll a crate pull. ~2% of opens from ANY pack replace the normal pool
 * result with a Hidden Blook.
 */
export function rollPackLoot(pool: LootEntry[]): CritterId {
  if (HIDDEN_CRITTER_IDS.length > 0 && Math.random() < HIDDEN_DROP_CHANCE) {
    return rollHiddenLoot()
  }
  return rollLoot(pool)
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
  for (const id of HIDDEN_CRITTER_IDS) {
    if (seen.has(id)) errors.push(`${id} is Hidden but also listed in ${seen.get(id)}`)
  }
  return errors
}
