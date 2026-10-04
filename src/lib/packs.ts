import { loadSession } from './auth'
import { getPack as getBuiltInPack, QUIZ_PACKS } from '../data/quizzes'
import { findCustomPackAnywhere, getCustomPack, listCustomPacks } from './customPacks'
import { getCorrectIndexes } from './questions'
import type { QuizPack, RoomState } from '../types'

function normalizePack(pack: QuizPack): QuizPack {
  return {
    ...pack,
    questions: pack.questions.map((q) => ({
      ...q,
      correctIndexes: getCorrectIndexes(q),
    })),
  }
}

export function resolvePack(packId: string, userId?: string | null): QuizPack {
  const builtIn = QUIZ_PACKS.find((p) => p.id === packId)
  if (builtIn) return normalizePack(builtIn)
  if (userId) {
    const mine = getCustomPack(userId, packId)
    if (mine) return normalizePack(mine)
  }
  const anywhere = findCustomPackAnywhere(packId)
  if (anywhere) return normalizePack(anywhere)
  return normalizePack(getBuiltInPack('harbor-trivia'))
}

export function resolveRoomPack(room: RoomState): QuizPack {
  if (room.packSnapshot) return normalizePack(room.packSnapshot)
  const userId = loadSession()?.id
  return resolvePack(room.packId, userId)
}

export function listPlayablePacks(userId: string, ownedPackIds: string[]): QuizPack[] {
  const ownedBuiltIn = QUIZ_PACKS.filter((p) => ownedPackIds.includes(p.id))
  const custom = listCustomPacks(userId)
  return [...custom, ...ownedBuiltIn]
}
