import type { Question, QuizPack } from '../types'

const STORAGE_KEY = 'pixel-quiz-custom-packs'
export const MIN_ANSWERS = 2
export const MAX_ANSWERS = 8

export type DraftQuestion = {
  prompt: string
  choices: string[]
  correctIndexes: number[]
}

function readAll(): Record<string, QuizPack[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, QuizPack[]>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeAll(all: Record<string, QuizPack[]>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

function normalizePack(pack: QuizPack): QuizPack {
  return {
    ...pack,
    questions: pack.questions.map((q) => {
      const legacy = q as Question & { correctIndex?: number }
      const indexes =
        legacy.correctIndexes?.length
          ? legacy.correctIndexes
          : typeof legacy.correctIndex === 'number'
            ? [legacy.correctIndex]
            : [0]
      return {
        ...q,
        correctIndexes: [...new Set(indexes)].filter((i) => i >= 0 && i < q.choices.length),
      }
    }),
  }
}

export function listCustomPacks(userId: string): QuizPack[] {
  return (readAll()[userId] ?? []).map(normalizePack)
}

export function getCustomPack(userId: string, packId: string): QuizPack | null {
  return listCustomPacks(userId).find((p) => p.id === packId) ?? null
}

export function findCustomPackAnywhere(packId: string): QuizPack | null {
  const all = readAll()
  for (const packs of Object.values(all)) {
    const hit = packs.map(normalizePack).find((p) => p.id === packId)
    if (hit) return hit
  }
  return null
}

export function saveCustomPack(
  userId: string,
  input: {
    id?: string
    title: string
    blurb: string
    questions: DraftQuestion[]
  },
): { ok: true; pack: QuizPack } | { ok: false; error: string } {
  const title = input.title.trim()
  if (title.length < 2) return { ok: false, error: 'Give your game a name.' }
  if (input.questions.length < 4) {
    return { ok: false, error: 'Add at least 4 questions.' }
  }

  for (const [i, q] of input.questions.entries()) {
    if (!q.prompt.trim()) return { ok: false, error: `Question ${i + 1} needs text.` }
    if (q.choices.length < MIN_ANSWERS || q.choices.length > MAX_ANSWERS) {
      return {
        ok: false,
        error: `Question ${i + 1} needs between ${MIN_ANSWERS} and ${MAX_ANSWERS} answers.`,
      }
    }
    if (q.choices.some((c) => !c.trim())) {
      return { ok: false, error: `Question ${i + 1} has an empty answer.` }
    }
    const validCorrect = q.correctIndexes.filter((idx) => idx >= 0 && idx < q.choices.length)
    if (validCorrect.length === 0) {
      return { ok: false, error: `Question ${i + 1} needs at least one correct answer.` }
    }
  }

  const questions: Question[] = input.questions.map((q, index) => ({
    id: `custom-${Date.now()}-${index}`,
    prompt: q.prompt.trim(),
    choices: q.choices.map((c) => c.trim()),
    correctIndexes: [...new Set(q.correctIndexes)].filter(
      (idx) => idx >= 0 && idx < q.choices.length,
    ),
  }))

  const pack: QuizPack = {
    id: input.id ?? `mine-${crypto.randomUUID()}`,
    title,
    blurb: input.blurb.trim() || 'A custom quiz made by you.',
    price: 0,
    custom: true,
    ownerId: userId,
    questions,
  }

  const all = readAll()
  const mine = all[userId] ?? []
  const idx = mine.findIndex((p) => p.id === pack.id)
  const next = [...mine]
  if (idx >= 0) next[idx] = pack
  else next.push(pack)
  all[userId] = next
  writeAll(all)
  return { ok: true, pack }
}

export function deleteCustomPack(userId: string, packId: string) {
  const all = readAll()
  all[userId] = (all[userId] ?? []).filter((p) => p.id !== packId)
  writeAll(all)
}

export function emptyDraftQuestion(): DraftQuestion {
  return {
    prompt: '',
    choices: ['', '', '', ''],
    correctIndexes: [0],
  }
}

export function choiceKey(index: number): string {
  return String.fromCharCode(65 + index)
}
