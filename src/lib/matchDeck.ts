import { roundLimitFor } from './scoring'
import type { GameModeId, Question, QuizPack } from '../types'

/** Build a longer shuffled question deck so modes can run many rounds. */
export function buildMatchPack(pack: QuizPack, modeId: GameModeId | string): QuizPack {
  const source = pack.questions
  if (!source.length) return pack

  const rounds = roundLimitFor(modeId)
  const deck: Question[] = []

  // Repeat the pack enough times to cover the full match, then shuffle.
  while (deck.length < rounds) {
    const batch = [...source]
      .map((q, i) => ({
        ...q,
        id: `${q.id}-m${deck.length + i}`,
      }))
      .sort(() => Math.random() - 0.5)
    deck.push(...batch)
  }

  return {
    ...pack,
    questions: deck.slice(0, rounds),
  }
}
