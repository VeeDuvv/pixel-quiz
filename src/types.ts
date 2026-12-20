export type GamePhase =
  | 'home'
  | 'games'
  | 'shop'
  | 'collection'
  | 'create-pack'
  | 'solo-setup'
  | 'wheel'
  | 'host-setup'
  | 'host-lobby'
  | 'join'
  | 'player-lobby'
  | 'playing'
  | 'results'

export type CritterRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythic'
  | 'chroma'
  | 'hidden'

export type GameModeId =
  | 'chest-quest'
  | 'cafe-rush'
  | 'gear-factory'
  | 'tower-guard'
  | 'arena-brawl'
  /** @deprecated legacy ids remapped in normalizeModeId */
  | 'summit-siege'
  | 'treasure-tide'
  | 'heart-heist'
  | 'storm-circuit'
  | 'comet-cascade'
  | 'quest-trail'
  | 'coin-dive'
  | 'tower-hop'
  | 'freeze-wave'
  | 'star-rush'
  | 'dock-duel'
  | 'pier-dash'

export type PendingAction = 'none' | 'chest' | 'attack' | 'upgrade' | 'serve'

export type ChallengeKind = 'tap-rush' | 'color-pick' | 'hold-steady'

export interface ChallengeState {
  id: string
  forPlayerId: string
  kind: ChallengeKind
  title: string
  blurb: string
  target: number
  progress: number
  color?: string
  options?: string[]
  endsAt: number
}

export type CritterKind = 'animal' | 'monster' | 'starter' | 'cosmo'

export type CritterId =
  | 'sprout'
  | 'ember'
  | 'ripple'
  | 'pebble'
  | 'gust'
  | 'bloom'
  | 'nova'
  | 'moss'
  | 'pixel'
  | 'coral'
  | 'thunder'
  | 'mimic'
  | 'fox'
  | 'owl'
  | 'whale'
  | 'beetle'
  | 'slime'
  | 'shadow'
  | 'fang'
  | 'golem'
  | 'bunny'
  | 'wolf'
  | 'crab'
  | 'bat'
  | 'ghost'
  | 'robot'
  | 'prism'
  | 'aurora'
  | 'wisp'
  | 'kraken'
  | 'phoenix'
  | 'hydra'
  | 'panda'
  | 'deer'
  | 'parrot'
  | 'goblin'
  | 'cyclops'
  | 'mummy'
  | 'starbit'
  | 'jellypop'
  | 'voltbot'
  | 'jackolantern'
  | 'scarecrow'
  | 'reindeer'
  | 'snowman'
  | 'heartpup'
  | 'leprechaun'
  | 'shamrock'
  | 'chick'
  | 'chocobunny'
  | 'sunfish'
  | 'sandpiper'
  | 'seal'
  | 'polar'
  | 'moose'
  | 'ahare'
  | 'puffin'
  | 'lynx'
  | 'ermine'
  | 'frostbite'
  | 'icicle'
  | 'blizzard'
  | 'snowgolem'
  | 'chillgeist'
  | 'glacier'
  | 'freezeimp'
  | 'iceworm'
  | 'tiger'
  | 'camel'
  | 'scorpion'
  | 'lizard'
  | 'hawk'
  | 'cobra'
  | 'salamander'
  | 'lavaimp'
  | 'magma'
  | 'ifrit'
  | 'flamewisp'
  | 'ashfiend'
  | 'cinder'
  | 'volcano'
  | 'hellhound'
  | 'raccoon'
  | 'squirrel'
  | 'hedgehog'
  | 'badger'
  | 'woodpecker'
  | 'fawn'
  | 'chipmunk'
  | 'redpanda'
  | 'koala'
  | 'monkey'
  | 'tapir'
  | 'pangolin'
  | 'civet'
  | 'gibbon'
  | 'bamboosnake'
  | 'leafling'
  | 'dolphin'
  | 'seahorse'
  | 'starfish'
  | 'oceanjelly'
  | 'sealion'
  | 'leviathan'
  | 'siren'
  | 'shark'
  | 'abyss'
  | 'angler'
  | 'tidegeist'
  | 'coralrex'
  | 'deepone'
  | 'whirlpool'
  | 'toucan'
  | 'capuchin'
  | 'iguana'
  | 'flamingo'
  | 'sloth'
  | 'chameleon'
  | 'macaw'
  | 'kiwi'
  | 'sphinx'
  | 'scarab'
  | 'anubis'
  | 'stonegolem'
  | 'djinn'
  | 'basilisk'
  | 'minotaur'
  | 'nebula'
  | 'comet'
  | 'alien'
  | 'moonbit'
  | 'saturnbit'
  | 'raygun'
  | 'voidling'
  | 'vampire'
  | 'witchcat'
  | 'zombie'
  | 'spider'
  | 'elf'
  | 'gingerbread'
  | 'nutcracker'
  | 'holly'
  | 'cupid'
  | 'rosebud'
  | 'lovecat'
  | 'kissfish'
  | 'teddy'
  | 'lovecard'
  | 'potogold'
  | 'greenfox'
  | 'luckydog'
  | 'clovercat'
  | 'rainbow'
  | 'faerie'
  | 'harp'
  | 'emerald'
  | 'eggbird'
  | 'tulip'
  | 'springlamb'
  | 'basket'
  | 'pastelpup'
  | 'bunnykin'
  | 'daffodil'
  | 'hopfrog'
  | 'icecream'
  | 'palmsnail'
  | 'surfseal'
  | 'watermelon'
  | 'seashell'
  | 'beachball'
  | 'mango'
  | 'tropicfish'
  | 'wisecrawl'
  | 'goldscarab'
  | 'moonmoth'
  | 'luckylady'
  | 'crystalslug'
  | 'dogcorgi'
  | 'doghusky'
  | 'dogpug'
  | 'dogdalmatian'
  | 'dogbulldog'
  | 'dogpoodle'
  | 'dogshiba'
  | 'dogbeagle'
  | 'dogsheepdog'
  | 'dogchroma'
  | 'cattabby'
  | 'catsiamese'
  | 'catorange'
  | 'catcalico'
  | 'catpersian'
  | 'catbengal'
  | 'catragdoll'
  | 'catsphynx'
  | 'catmaine'
  | 'catchroma'
  | 'snakegarter'
  | 'snakepython'
  | 'snakerattle'
  | 'snakemilk'
  | 'snakeking'
  | 'snakeviper'
  | 'snakeanaconda'
  | 'snakemamba'
  | 'snakefeather'
  | 'snakechroma'
  | 'dinotri'
  | 'dinostego'
  | 'dinoptero'
  | 'dinobrach'
  | 'dinoraptor'
  | 'dinoankylo'
  | 'dinospino'
  | 'dinopara'
  | 'dinodilo'
  | 'dinochroma'
  | 'birdrobin'
  | 'birdbluejay'
  | 'birdsparrow'
  | 'birdcardinal'
  | 'birdcrow'
  | 'birdeagle'
  | 'birdfinch'
  | 'birdheron'
  | 'birdtoucanet'
  | 'birdchroma'
  | 'fennec'
  | 'catlion'
  | 'catleopard'
  | 'catcheetah'
  | 'catpanther'
  | 'catjaguar'
  | 'ashfox'
  | 'pirateparrot'
  | 'piratecrab'
  | 'pirateskull'
  | 'piratecap'
  | 'piratepeg'
  | 'pirateship'
  | 'piratecannon'
  | 'piratecaptain'
  | 'pirategold'
  | 'piratechroma'
  | 'botgear'
  | 'botbolt'
  | 'botwheel'
  | 'botantenna'
  | 'botdrone'
  | 'botarm'
  | 'botcore'
  | 'botmecha'
  | 'botoverlord'
  | 'botchroma'
  | 'wiztoad'
  | 'wizhat'
  | 'wizowl'
  | 'wizcat'
  | 'wizwand'
  | 'wizcrystal'
  | 'wizdragon'
  | 'wizarchon'
  | 'wizarchmage'
  | 'wizchroma'
  | 'knightdog'
  | 'knighthorse'
  | 'knightsquire'
  | 'knightshield'
  | 'knightdragon'
  | 'knightarmor'
  | 'knightgriffin'
  | 'knightpaladin'
  | 'knightking'
  | 'knightchroma'
  | 'foodapple'
  | 'foodcookie'
  | 'foodpizza'
  | 'foodburger'
  | 'foodsushi'
  | 'foodtaco'
  | 'fooddonut'
  | 'foodramen'
  | 'foodfeast'
  | 'foodchroma'

export interface Critter {
  id: CritterId
  label: string
  primary: string
  accent: string
  eye: string
  price: number
  blurb: string
  kind: CritterKind
  rarity: CritterRarity
}

export interface Question {
  id: string
  prompt: string
  /** 2–8 answer options */
  choices: string[]
  /** One or more correct answer indexes */
  correctIndexes: number[]
  /** @deprecated older packs may still have this; prefer correctIndexes */
  correctIndex?: number
}

export interface QuizPack {
  id: string
  title: string
  blurb: string
  price: number
  questions: Question[]
  custom?: boolean
  ownerId?: string
}

export interface GameMode {
  id: GameModeId
  title: string
  blurb: string
  tag: string
  accent: string
}

export interface CafeCustomer {
  id: string
  label: string
  tip: number
  patience: number
  /** Dish this buyer ordered */
  want: string
}

export interface TowerEnemy {
  id: string
  label: string
  hp: number
  maxHp: number
  x: number
}

export interface RoomModeState {
  customers: CafeCustomer[]
  enemies: TowerEnemy[]
  wave: number
}

export interface Player {
  id: string
  name: string
  critter: CritterId
  /** Primary ranking value (gold / tips / output / kills / damage) */
  progress: number
  score: number
  streak: number
  correctTotal: number
  answeredThisRound: boolean
  lastCorrect: boolean | null
  frozen: boolean
  /** Arena HP or tower base HP */
  lives: number
  /** Factory rate or tower count */
  power: number
  pendingAction: PendingAction
  /** Mode target id (cafe customer, etc.) while a pending action is open */
  pendingTarget: string
  /** Short UI log line for the last mode event */
  lastEvent: string
  /** CPU / training dummy — present in solo Arena, does not answer questions */
  offline?: boolean
  /** Arena: blocks the next chunk of incoming damage */
  shield?: number
}

export interface RoomState {
  code: string
  hostId: string
  packId: string
  packSnapshot?: QuizPack
  modeId: GameModeId
  solo?: boolean
  phase: 'lobby' | 'playing' | 'results'
  players: Player[]
  questionIndex: number
  questionEndsAt: number | null
  round: number
  challenge: ChallengeState | null
  modeState: RoomModeState
}

export type ModeActionKind = 'chest' | 'attack' | 'upgrade' | 'serve' | 'skip'

export type SyncMessage =
  | { type: 'hello'; from: string }
  | { type: 'request-state'; from: string }
  | { type: 'state'; room: RoomState }
  | { type: 'join'; player: Player }
  | { type: 'leave'; playerId: string }
  | { type: 'answer'; playerId: string; choiceIndex: number; answeredAt: number }
  | { type: 'mode-action'; playerId: string; action: ModeActionKind; value?: string | number }
  | { type: 'start'; questionEndsAt: number }
  | { type: 'next-question'; questionIndex: number; questionEndsAt: number }
  | { type: 'finish' }
