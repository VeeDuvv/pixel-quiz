import { create } from 'zustand'
import { FREE_CRITTER_IDS } from '../data/critters'
import { normalizeModeId } from '../data/modes'
import { makeChallenge } from '../lib/challenges'
import {
  clearRoom,
  disconnectSync,
  openGuestRoom,
  openHostRoom,
  persistRoom,
  publish,
  subscribe,
} from '../lib/sync'
import { makeId, makeRoomCode, normalizeCode } from '../lib/codes'
import { buildMatchPack } from '../lib/matchDeck'
import {
  applyModeAction,
  hasPendingActions,
  tickFactoryProduction,
} from '../lib/modeActions'
import {
  createOfflineArenaRivals,
  emptyModeState,
  isLiveQuizPlayer,
  refreshCafeCustomers,
  spawnTowerWave,
} from '../lib/modeWorld'
import { resolvePack, resolveRoomPack } from '../lib/packs'
import { isCorrectChoice } from '../lib/questions'
import { gameRewards, rankPlayers } from '../lib/results'
import {
  challengeBonusFor,
  challengeEveryFor,
  initModeState,
  QUESTION_MS,
  roundLimitFor,
  scoreForAnswer,
  startLivesFor,
  startPowerFor,
} from '../lib/scoring'
import { useAuthStore } from './authStore'
import { useInventoryStore } from './inventoryStore'
import type {
  CritterId,
  GameModeId,
  GamePhase,
  ModeActionKind,
  Player,
  RoomState,
  SyncMessage,
} from '../types'

export type MatchReward = { points: number; coins: number }

interface GameStore {
  phase: GamePhase
  selfId: string
  isHost: boolean
  isSolo: boolean
  room: RoomState | null
  joinCode: string
  joinName: string
  joinCritter: CritterId
  selectedPackId: string
  selectedModeId: GameModeId
  lastFeedback: 'correct' | 'wrong' | null
  /** Points + coins granted for the match that just ended (shown on Results). */
  lastMatchReward: MatchReward | null
  unsub: (() => void) | null

  setJoinCode: (code: string) => void
  setJoinName: (name: string) => void
  setJoinCritter: (id: CritterId) => void
  setSelectedPackId: (id: string) => void
  setSelectedModeId: (id: GameModeId) => void
  goHome: () => void
  beginGames: () => void
  beginShop: () => void
  beginCollection: () => void
  beginCreatePack: () => void
  beginSoloSetup: () => void
  beginPlayMyGame: (packId: string, mode?: 'solo' | 'host') => void
  beginWheel: () => void
  beginHostSetup: (modeId?: GameModeId) => void
  beginJoin: () => void
  createRoom: () => Promise<{ ok: true } | { ok: false; error: string }>
  startSoloGame: () => { ok: true } | { ok: false; error: string }
  joinRoom: () => Promise<{ ok: true } | { ok: false; error: string }>
  startGame: () => void
  submitAnswer: (choiceIndex: number) => void
  submitModeAction: (action: ModeActionKind, value?: string | number) => void
  advanceIfHost: () => void
  updateChallengeProgress: (amount: number) => void
  completeChallenge: (success: boolean) => void
  quitGame: () => void
  leaveRoom: () => void
  /** Safety net if Results opens without a payout already applied. */
  ensureMatchReward: () => void
}

/** Prevent double-pay if finish is triggered twice for the same match end. */
let paidRewardKey = ''

function sortedPlayers(players: Player[], modeId?: GameModeId) {
  const mode = modeId ? normalizeModeId(modeId) : null
  return [...players].sort((a, b) => {
    if (mode === 'arena-brawl' || mode === 'tower-guard') {
      const lifeDiff = (b.lives ?? 0) - (a.lives ?? 0)
      if (lifeDiff) return lifeDiff
    }
    return b.progress - a.progress || b.score - a.score
  })
}

function save(room: RoomState) {
  persistRoom(room.code, room)
  publish(room.code, { type: 'state', room })
}

function freshPlayer(id: string, name: string, critter: CritterId, modeId?: GameModeId): Player {
  const mode = modeId ? normalizeModeId(modeId) : null
  return {
    id,
    name,
    critter,
    progress: 0,
    score: 0,
    streak: 0,
    correctTotal: 0,
    answeredThisRound: false,
    lastCorrect: null,
    frozen: false,
    lives: mode ? startLivesFor(mode) : 0,
    power: mode ? startPowerFor(mode) : 0,
    pendingAction: 'none',
    pendingTarget: '',
    lastEvent: '',
    shield: 0,
  }
}

function normalizePlayer(p: Player, modeId: GameModeId): Player {
  return {
    ...p,
    frozen: p.frozen ?? false,
    correctTotal: p.correctTotal ?? 0,
    lives: p.lives ?? startLivesFor(modeId),
    power: p.power ?? startPowerFor(modeId),
    pendingAction: p.pendingAction ?? 'none',
    pendingTarget: p.pendingTarget ?? '',
    lastEvent: p.lastEvent ?? '',
    shield: p.shield ?? 0,
  }
}

function matchFinished(room: RoomState): boolean {
  const mode = normalizeModeId(room.modeId)
  const maxRounds = roundLimitFor(mode)
  if (room.round >= maxRounds) return true

  if (mode === 'arena-brawl') {
    const alive = room.players.filter((p) => (p.lives ?? 0) > 0)
    if (room.solo) {
      const humanAlive = alive.some((p) => isLiveQuizPlayer(p))
      const rivals = room.players.filter((p) => p.offline)
      const rivalsAlive = rivals.some((p) => (p.lives ?? 0) > 0)
      // Solo ends when you drop, or when every offline rival is KO'd.
      if (!humanAlive) return true
      if (rivals.length > 0 && !rivalsAlive) return true
    } else if (room.players.length > 1 && alive.length <= 1) {
      return true
    }
  }

  if (mode === 'tower-guard') {
    const anyAlive = room.players.some((p) => (p.lives ?? 0) > 0)
    if (!anyAlive) return true
  }

  return false
}

function isEliminated(modeId: GameModeId, player: Player) {
  const mode = normalizeModeId(modeId)
  return (
    (mode === 'arena-brawl' || mode === 'tower-guard') && (player.lives ?? 0) <= 0
  )
}

function requireUser() {
  const user = useAuthStore.getState().user
  if (!user) {
    useAuthStore.getState().openAuth('signup')
    return null
  }
  return user
}

function computeMatchReward(room: RoomState, selfId: string): MatchReward | null {
  const me = room.players.find((p) => p.id === selfId)
  if (!me) return null

  const ranking = rankPlayers(room)
  const myRank = ranking.findIndex((p) => p.id === selfId)
  const rounds = Math.max(1, room.round)
  const isMulti = !room.solo && room.players.filter((p) => !p.offline).length > 1
  const mode = normalizeModeId(room.modeId)
  const arenaSolo =
    Boolean(room.solo) &&
    mode === 'arena-brawl' &&
    room.players.some((p) => p.offline)
  const arenaWon =
    arenaSolo &&
    (me.lives ?? 0) > 0 &&
    room.players.filter((p) => p.offline).every((p) => p.lives <= 0)
  const arenaLost = arenaSolo && (me.lives ?? 0) <= 0

  const base = gameRewards({
    rank: myRank < 0 ? ranking.length : myRank,
    playerCount: room.players.length,
    correctTotal: me.correctTotal ?? 0,
    rounds,
    multiplayer: isMulti,
    won: (isMulti && myRank === 0) || arenaWon,
  })

  return {
    points: base.points + (arenaWon ? 40 : arenaLost ? 10 : 0),
    coins: base.coins + (arenaWon ? 25 : arenaLost ? 5 : 0),
  }
}

/** Pay points + coins as soon as a match ends (not only when Results mounts). */
function grantMatchReward(room: RoomState) {
  const { selfId } = useGameStore.getState()
  const user = useAuthStore.getState().user
  const reward = computeMatchReward(room, selfId)
  if (!reward) {
    useGameStore.setState({ lastMatchReward: null })
    return
  }

  // Always show the payout on Results, even if inventory grant fails.
  useGameStore.setState({ lastMatchReward: reward })

  if (!user) return

  const key = `${room.code}|${room.modeId}|${room.round}|${selfId}|${reward.points}|${reward.coins}`
  if (paidRewardKey === key) return
  paidRewardKey = key

  useInventoryStore.getState().awardMatchReward(reward)
}

function finishRoom(room: RoomState, isSolo: boolean) {
  const finished: RoomState = {
    ...room,
    phase: 'results',
    questionEndsAt: null,
    challenge: null,
    players: sortedPlayers(room.players, room.modeId).map((p) => ({
      ...p,
      pendingAction: 'none',
      pendingTarget: '',
    })),
  }
  if (!isSolo) {
    save(finished)
    publish(finished.code, { type: 'finish' })
  }
  useGameStore.setState({ room: finished, phase: 'results' })
  grantMatchReward(finished)
}

export const useGameStore = create<GameStore>((set, get) => ({
  phase: 'home',
  selfId: makeId(),
  isHost: false,
  isSolo: false,
  room: null,
  joinCode: '',
  joinName: '',
  joinCritter: 'sprout',
  selectedPackId: 'harbor-trivia',
  selectedModeId: 'chest-quest',
  lastFeedback: null,
  lastMatchReward: null,
  unsub: null,

  setJoinCode: (code) => set({ joinCode: normalizeCode(code) }),
  setJoinName: (name) => set({ joinName: name.slice(0, 14) }),
  setJoinCritter: (id) => set({ joinCritter: id }),
  setSelectedPackId: (id) => set({ selectedPackId: id }),
  setSelectedModeId: (id) => set({ selectedModeId: id }),

  goHome: () => {
    get().leaveRoom()
    set({
      phase: 'home',
      isHost: false,
      isSolo: false,
      room: null,
      lastFeedback: null,
      lastMatchReward: null,
      joinCode: '',
      joinName: '',
    })
  },

  beginGames: () => {
    if (!requireUser()) return
    set({ phase: 'games', isHost: false, isSolo: false })
  },

  beginShop: () => {
    if (!requireUser()) return
    set({ phase: 'shop', isHost: false })
  },

  beginCollection: () => {
    if (!requireUser()) return
    set({ phase: 'collection', isHost: false })
  },

  beginCreatePack: () => {
    if (!requireUser()) return
    set({ phase: 'create-pack', isHost: false })
  },

  beginSoloSetup: () => {
    if (!requireUser()) return
    set({ phase: 'solo-setup', isHost: true, isSolo: true })
  },

  beginPlayMyGame: (packId, mode = 'solo') => {
    if (!requireUser()) return
    set({ selectedPackId: packId })
    if (mode === 'host') {
      set({ phase: 'host-setup', isHost: true, isSolo: false })
      return
    }
    set({ phase: 'solo-setup', isHost: true, isSolo: true })
  },

  beginWheel: () => {
    if (!requireUser()) return
    set({ phase: 'wheel', isHost: false })
  },

  beginHostSetup: (modeId) => {
    if (!requireUser()) return
    set({
      phase: 'host-setup',
      isHost: true,
      isSolo: false,
      selectedModeId: normalizeModeId(modeId ?? get().selectedModeId),
    })
  },

  beginJoin: () => set({ phase: 'join', isHost: false, isSolo: false }),

  createRoom: async () => {
    const user = requireUser()
    if (!user) return { ok: false, error: 'Log in to host.' }
    const { selectedPackId, selectedModeId, joinCritter, joinName, selfId, unsub } = get()
    if (!useInventoryStore.getState().ownsPack(selectedPackId)) {
      set({ phase: 'shop' })
      return { ok: false, error: 'Buy or create a pack first.' }
    }
    if (!useInventoryStore.getState().ownsCritter(joinCritter)) {
      return { ok: false, error: 'Pick a character you own.' }
    }
    const modeId = normalizeModeId(selectedModeId)
    const pack = buildMatchPack(resolvePack(selectedPackId, user.id), modeId)
    const hostName = joinName.trim() || user.username
    unsub?.()
    await disconnectSync()
    const code = makeRoomCode(4)
    const room: RoomState = {
      code,
      hostId: user.id,
      packId: selectedPackId,
      packSnapshot: pack,
      modeId,
      solo: false,
      phase: 'lobby',
      players: [freshPlayer(selfId, hostName, joinCritter, modeId)],
      questionIndex: 0,
      questionEndsAt: null,
      round: 0,
      challenge: null,
      modeState: initModeState(modeId),
    }

    try {
      await openHostRoom(code)
    } catch {
      return {
        ok: false,
        error: 'Could not open the online lobby. Check your internet, then try again.',
      }
    }

    const nextUnsub = subscribe(code, (message) => handleMessage(message, true))
    save(room)
    set({
      room,
      phase: 'host-lobby',
      isHost: true,
      isSolo: false,
      unsub: () => {
        nextUnsub()
        void disconnectSync()
      },
      lastFeedback: null,
    })
    return { ok: true }
  },

  startSoloGame: () => {
    const user = requireUser()
    if (!user) return { ok: false, error: 'Log in first.' }

    useInventoryStore.getState().hydrate(user.id)

    const { selectedPackId, selectedModeId, joinCritter, joinName, selfId, unsub } = get()
    const inv = useInventoryStore.getState()
    let packId = selectedPackId
    if (!inv.ownsPack(packId)) {
      const fallback = inv.inventory?.ownedPackIds[0]
      if (!fallback) return { ok: false, error: 'Pick a pack you own or create one.' }
      packId = fallback
      set({ selectedPackId: packId })
    }
    let critter = joinCritter
    if (!inv.ownsCritter(critter)) {
      const fallbackCritter = inv.inventory?.ownedCritterIds[0] ?? FREE_CRITTER_IDS[0]
      if (!fallbackCritter) return { ok: false, error: 'Pick a character you own.' }
      critter = fallbackCritter
      set({ joinCritter: critter })
    }
    const name = joinName.trim() || user.username
    const modeId = normalizeModeId(selectedModeId)
    const basePack = resolvePack(packId, user.id)
    if (!basePack.questions.length) {
      return { ok: false, error: 'That pack has no questions.' }
    }
    const pack = buildMatchPack(basePack, modeId)
    unsub?.()

    const questionEndsAt = Date.now() + QUESTION_MS
    const you = freshPlayer(selfId, name, critter, modeId)
    const room: RoomState = {
      code: 'SOLO',
      hostId: user.id,
      packId,
      packSnapshot: pack,
      modeId,
      solo: true,
      phase: 'playing',
      players:
        modeId === 'arena-brawl'
          ? [you, ...createOfflineArenaRivals(3)]
          : [you],
      questionIndex: 0,
      questionEndsAt,
      round: 1,
      challenge: null,
      modeState: initModeState(modeId),
    }

    set({
      room,
      phase: 'playing',
      isHost: true,
      isSolo: true,
      unsub: null,
      lastFeedback: null,
    })
    return { ok: true }
  },

  joinRoom: async () => {
    const { joinCode, joinName, joinCritter, selfId, unsub } = get()
    const code = normalizeCode(joinCode)
    if (code.length < 4) return { ok: false, error: 'Scan the host QR first.' }
    const name = joinName.trim()
    if (name.length < 2) return { ok: false, error: 'Pick a nickname (2+ characters).' }

    const owned =
      useInventoryStore.getState().ownsCritter(joinCritter) ||
      FREE_CRITTER_IDS.includes(joinCritter)
    if (!owned) return { ok: false, error: 'Buy that character in the shop first.' }

    unsub?.()
    await disconnectSync()

    try {
      await openGuestRoom(code)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not reach the host. Stay on the same Wi‑Fi and keep the host lobby open.'
      return { ok: false, error: message }
    }

    const player = freshPlayer(selfId, name, joinCritter)
    const room: RoomState = {
      code,
      hostId: 'host',
      packId: 'joining',
      modeId: 'chest-quest',
      solo: false,
      phase: 'lobby',
      players: [player],
      questionIndex: 0,
      questionEndsAt: null,
      round: 0,
      challenge: null,
      modeState: emptyModeState(),
    }

    const nextUnsub = subscribe(code, (message) => handleMessage(message, false))
    publish(code, { type: 'join', player })
    publish(code, { type: 'request-state', from: selfId })

    set({
      room,
      phase: 'player-lobby',
      isHost: false,
      isSolo: false,
      unsub: () => {
        nextUnsub()
        void disconnectSync()
      },
      lastFeedback: null,
    })
    return { ok: true }
  },

  startGame: () => {
    const { room, isHost } = get()
    if (!room || !isHost || room.players.length === 0) return
    const modeId = normalizeModeId(room.modeId)
    const lives = startLivesFor(modeId)
    const power = startPowerFor(modeId)
    const base = resolveRoomPack(room)
    const packSnapshot = buildMatchPack(base, modeId)
    const questionEndsAt = Date.now() + QUESTION_MS
    const next: RoomState = {
      ...room,
      modeId,
      packSnapshot,
      phase: 'playing',
      questionIndex: 0,
      questionEndsAt,
      round: 1,
      challenge: null,
      modeState: initModeState(modeId),
      players: room.players.map((p) => ({
        ...p,
        progress: 0,
        score: 0,
        streak: 0,
        correctTotal: 0,
        answeredThisRound: false,
        lastCorrect: null,
        frozen: false,
        lives,
        power,
        pendingAction: 'none',
        pendingTarget: '',
        lastEvent: '',
      })),
    }
    save(next)
    publish(next.code, { type: 'start', questionEndsAt })
    set({ room: next, phase: 'playing', lastFeedback: null })
  },

  submitAnswer: (choiceIndex) => {
    const { room, selfId, isHost, isSolo } = get()
    if (!room || room.phase !== 'playing' || room.questionEndsAt == null) return

    const me = room.players.find((p) => p.id === selfId)
    if (!me || me.answeredThisRound) return
    if (isEliminated(room.modeId, me)) return
    if (me.pendingAction !== 'none') return

    const answeredAt = Date.now()

    if (isSolo) {
      applyAnswer(selfId, choiceIndex, answeredAt, false)
      return
    }

    publish(room.code, {
      type: 'answer',
      playerId: selfId,
      choiceIndex,
      answeredAt,
    })

    if (isHost) {
      applyAnswer(selfId, choiceIndex, answeredAt, true)
    } else {
      const pack = resolveRoomPack(room)
      const q = pack.questions[room.questionIndex]
      if (!q) return
      const correct = isCorrectChoice(q, choiceIndex)
      const { player: reward, modeState } = scoreForAnswer(
        room.modeId,
        me,
        correct,
        answeredAt,
        room.questionEndsAt,
        room,
      )
      set({
        lastFeedback: correct ? 'correct' : 'wrong',
        room: {
          ...room,
          modeState,
          players: room.players.map((p) =>
            p.id === selfId
              ? { ...p, ...reward, answeredThisRound: true, lastCorrect: correct }
              : p,
          ),
        },
      })
    }
  },

  submitModeAction: (action, value) => {
    const { room, selfId, isHost, isSolo } = get()
    if (!room || room.phase !== 'playing') return
    const me = room.players.find((p) => p.id === selfId)
    if (!me || me.pendingAction === 'none') return

    if (!isSolo) {
      publish(room.code, {
        type: 'mode-action',
        playerId: selfId,
        action,
        value,
      })
    }

    if (isHost || isSolo) {
      applyModeActionToRoom(selfId, action, value, !isSolo)
    }
  },

  updateChallengeProgress: (amount) => {
    const { room, selfId } = get()
    if (!room?.challenge || room.challenge.forPlayerId !== selfId) return
    const progress = Math.min(room.challenge.target, room.challenge.progress + amount)
    const challenge = { ...room.challenge, progress }
    set({ room: { ...room, challenge } })
    if (progress >= challenge.target) {
      get().completeChallenge(true)
    }
  },

  completeChallenge: (success) => {
    const { room, selfId, isSolo } = get()
    if (!room?.challenge) return
    const challenge = room.challenge
    const bonus = challengeBonusFor(room.modeId)
    const players = room.players.map((p) => {
      if (p.id !== challenge.forPlayerId) return p
      if (!success) return { ...p, lastEvent: 'Bonus failed.' }
      return {
        ...p,
        progress: p.progress + bonus,
        score: p.score + 280,
        lastEvent: `Bonus +${bonus}!`,
      }
    })
    const next: RoomState = { ...room, players, challenge: null }
    if (matchFinished(next)) {
      finishRoom(next, isSolo)
      return
    }
    if (!isSolo) {
      persistRoom(next.code, next)
      publish(next.code, { type: 'state', room: next })
    }
    const patch: Partial<GameStore> = { room: next }
    if (challenge.forPlayerId === selfId) {
      patch.lastFeedback = success ? 'correct' : 'wrong'
    }
    useGameStore.setState(patch)
  },

  advanceIfHost: () => {
    const { room, isHost, isSolo } = get()
    if (!room || !isHost || room.phase !== 'playing') return
    if (room.challenge) return

    const mode = normalizeModeId(room.modeId)
    const activePlayers = room.players.filter(
      (p) => isLiveQuizPlayer(p) && !isEliminated(mode, p),
    )
    const humans = room.players.filter(isLiveQuizPlayer)
    const pool = activePlayers.length ? activePlayers : humans
    const allAnswered = pool.length > 0 && pool.every((p) => p.answeredThisRound)
    const timeUp = room.questionEndsAt != null && Date.now() >= room.questionEndsAt - 50
    const pending = hasPendingActions(room.players)
    // Wait for bonus picks unless the question timer already expired.
    if (pending && !timeUp) return
    if (!allAnswered && !timeUp) return

    // Clear any stuck pending actions for players who didn't finish picks in time.
    let players = room.players.map((p) =>
      p.pendingAction !== 'none'
        ? {
            ...p,
            pendingAction: 'none' as const,
            pendingTarget: '',
            lastEvent: p.lastEvent || 'Timed out.',
          }
        : p,
    )

    let working: RoomState = { ...room, players }
    if (matchFinished(working)) {
      finishRoom(working, isSolo)
      return
    }

    const nextRound = room.round + 1
    if (nextRound > roundLimitFor(mode)) {
      finishRoom(working, isSolo)
      return
    }

    // Mode world ticks between rounds
    let modeState = working.modeState ?? emptyModeState()
    if (mode === 'gear-factory') {
      players = tickFactoryProduction(players)
    }
    if (mode === 'cafe-rush') {
      const remaining = modeState.customers ?? []
      modeState = {
        ...modeState,
        customers:
          remaining.length >= 2
            ? remaining.map((c) => ({ ...c, patience: Math.max(10, c.patience - 8) }))
            : refreshCafeCustomers(3),
      }
    }
    if (mode === 'tower-guard') {
      const enemies = modeState.enemies ?? []
      if (enemies.length === 0) {
        modeState = { ...modeState, ...spawnTowerWave((modeState.wave || 0) + 1) }
      } else {
        // Creep forward a little each round
        modeState = {
          ...modeState,
          enemies: enemies.map((e) => ({ ...e, x: Math.min(100, e.x + 6) })),
        }
        players = players.map((p) => {
          const hits = modeState.enemies.filter((e) => e.x >= 100).length
          if (!hits) return p
          return {
            ...p,
            lives: Math.max(0, p.lives - hits),
            lastEvent: hits ? `Base breached (−${hits})` : p.lastEvent,
          }
        })
        modeState = {
          ...modeState,
          enemies: modeState.enemies.filter((e) => e.x < 100),
        }
      }
    }

    working = { ...working, players, modeState }
    if (matchFinished(working)) {
      finishRoom(working, isSolo)
      return
    }

    const pack = resolveRoomPack(working)
    const nextIndex = (working.questionIndex + 1) % Math.max(1, pack.questions.length)
    const questionEndsAt = Date.now() + QUESTION_MS
    const next: RoomState = {
      ...working,
      questionIndex: nextIndex,
      questionEndsAt,
      round: nextRound,
      challenge: null,
      modeState,
      players: players.map((p) => ({
        ...p,
        // Offline rivals never answer — keep them marked done each round.
        answeredThisRound: Boolean(p.offline),
        lastCorrect: null,
      })),
    }
    if (!isSolo) save(next)
    set({ room: next, lastFeedback: null })
  },

  quitGame: () => {
    const { room, isSolo, phase } = get()
    // Mid-match finish still lands on Results so you get points + coins.
    if (room && phase === 'playing') {
      finishRoom(room, Boolean(isSolo || room.solo))
      return
    }
    get().goHome()
  },

  ensureMatchReward: () => {
    const { room, phase, lastMatchReward } = get()
    if (phase !== 'results' || !room || lastMatchReward) return
    grantMatchReward(room)
  },

  leaveRoom: () => {
    const { room, selfId, isHost, isSolo, unsub } = get()
    if (room && !isSolo) {
      if (isHost) {
        clearRoom(room.code)
      } else {
        publish(room.code, { type: 'leave', playerId: selfId })
      }
    }
    unsub?.()
    void disconnectSync()
    set({ unsub: null, room: null, isSolo: false })
  },
}))

function applyModeActionToRoom(
  playerId: string,
  action: ModeActionKind,
  value: string | number | undefined,
  broadcast: boolean,
) {
  const state = useGameStore.getState()
  const room = state.room
  if (!room) return
  const next = applyModeAction(room, playerId, action, value)
  if (!next) return

  if (matchFinished(next) && !hasPendingActions(next.players)) {
    finishRoom(next, Boolean(room.solo))
    return
  }

  if (broadcast && !room.solo) {
    persistRoom(next.code, next)
    publish(next.code, { type: 'state', room: next })
  }
  useGameStore.setState({ room: next })
}

function applyAnswer(
  playerId: string,
  choiceIndex: number,
  answeredAt: number,
  broadcast: boolean,
) {
  const state = useGameStore.getState()
  const room = state.room
  if (!room || room.phase !== 'playing' || room.questionEndsAt == null) return

  const player = room.players.find((p) => p.id === playerId)
  if (!player || player.answeredThisRound) return
  if (isEliminated(room.modeId, player)) return

  const pack = resolveRoomPack(room)
  const q = pack.questions[room.questionIndex]
  if (!q) return

  const correct = isCorrectChoice(q, choiceIndex)
  const { player: reward, modeState } = scoreForAnswer(
    room.modeId,
    player,
    correct,
    answeredAt,
    room.questionEndsAt,
    room,
  )

  const players = room.players.map((p) =>
    p.id === playerId
      ? {
          ...p,
          ...reward,
          answeredThisRound: true,
          lastCorrect: correct,
        }
      : p,
  )

  const updated = players.find((p) => p.id === playerId)!
  const every = challengeEveryFor(room.modeId)
  const shouldChallenge =
    correct &&
    updated.pendingAction === 'none' &&
    !room.challenge &&
    updated.correctTotal > 0 &&
    updated.correctTotal % every === 0

  let next: RoomState = {
    ...room,
    players,
    modeState,
    challenge: shouldChallenge ? makeChallenge(playerId) : room.challenge,
  }

  if (!next.challenge && !hasPendingActions(next.players) && matchFinished(next)) {
    finishRoom(next, Boolean(room.solo))
    if (playerId === state.selfId) {
      useGameStore.setState({ lastFeedback: correct ? 'correct' : 'wrong' })
    }
    return
  }

  if (broadcast && !room.solo) {
    persistRoom(next.code, next)
    publish(next.code, { type: 'state', room: next })
  }

  const patch: Partial<GameStore> = { room: next }
  if (playerId === state.selfId) {
    patch.lastFeedback = correct ? 'correct' : 'wrong'
  }
  useGameStore.setState(patch)
}

function handleMessage(message: SyncMessage, asHost: boolean) {
  const state = useGameStore.getState()
  const room = state.room
  if (!room) return

  switch (message.type) {
    case 'request-state':
      if (asHost) publish(room.code, { type: 'state', room })
      break
    case 'state': {
      const modeId = normalizeModeId(message.room.modeId ?? 'chest-quest')
      useGameStore.setState({
        room: {
          ...message.room,
          modeId,
          challenge: message.room.challenge ?? null,
          modeState: message.room.modeState ?? emptyModeState(),
          players: message.room.players.map((p) => normalizePlayer(p, modeId)),
        },
        phase:
          message.room.phase === 'lobby'
            ? asHost
              ? 'host-lobby'
              : 'player-lobby'
            : message.room.phase === 'playing'
              ? 'playing'
              : 'results',
      })
      break
    }
    case 'join':
      if (!asHost) break
      if (room.players.some((p) => p.id === message.player.id)) {
        publish(room.code, { type: 'state', room })
        break
      }
      {
        const next = {
          ...room,
          players: [
            ...room.players,
            normalizePlayer(message.player, room.modeId),
          ],
        }
        save(next)
        useGameStore.setState({ room: next })
      }
      break
    case 'leave':
      if (!asHost) break
      {
        const next = {
          ...room,
          players: room.players.filter((p) => p.id !== message.playerId),
        }
        save(next)
        useGameStore.setState({ room: next })
      }
      break
    case 'answer':
      if (asHost) applyAnswer(message.playerId, message.choiceIndex, message.answeredAt, true)
      break
    case 'mode-action':
      if (asHost) {
        applyModeActionToRoom(message.playerId, message.action, message.value, true)
      }
      break
    case 'start':
      if (asHost) break
      {
        const modeId = normalizeModeId(room.modeId)
        const lives = startLivesFor(modeId)
        const power = startPowerFor(modeId)
        useGameStore.setState({
          room: {
            ...room,
            phase: 'playing',
            questionIndex: 0,
            questionEndsAt: message.questionEndsAt,
            round: 1,
            challenge: null,
            modeState: initModeState(modeId),
            players: room.players.map((p) => ({
              ...p,
              progress: 0,
              score: 0,
              streak: 0,
              correctTotal: 0,
              answeredThisRound: false,
              lastCorrect: null,
              frozen: false,
              lives,
              power,
              pendingAction: 'none',
              pendingTarget: '',
              lastEvent: '',
            })),
          },
          phase: 'playing',
          lastFeedback: null,
        })
      }
      break
    case 'next-question':
      if (asHost) break
      useGameStore.setState((s) => ({
        lastFeedback: null,
        room: s.room
          ? {
              ...s.room,
              questionIndex: message.questionIndex,
              questionEndsAt: message.questionEndsAt,
              round: s.room.round + 1,
              challenge: null,
              players: s.room.players.map((p) => ({
                ...p,
                answeredThisRound: false,
                lastCorrect: null,
              })),
            }
          : s.room,
      }))
      break
    case 'finish':
      if (asHost) break
      {
        const prev = useGameStore.getState().room
        if (!prev) break
        const finished: RoomState = {
          ...prev,
          phase: 'results',
          questionEndsAt: null,
          players: sortedPlayers(prev.players, prev.modeId),
        }
        useGameStore.setState({ phase: 'results', room: finished })
        grantMatchReward(finished)
      }
      break
    default:
      break
  }
}

export { QUESTION_MS, TRACK_LENGTH } from '../lib/scoring'
