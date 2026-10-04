import type { Question } from '../types'

export function getCorrectIndexes(question: Question): number[] {
  if (question.correctIndexes?.length) {
    return [...new Set(question.correctIndexes)].filter(
      (i) => i >= 0 && i < question.choices.length,
    )
  }
  if (typeof question.correctIndex === 'number') {
    return question.correctIndex >= 0 && question.correctIndex < question.choices.length
      ? [question.correctIndex]
      : []
  }
  return []
}

export function isCorrectChoice(question: Question, choiceIndex: number): boolean {
  return getCorrectIndexes(question).includes(choiceIndex)
}
