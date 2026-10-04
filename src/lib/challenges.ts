import type { ChallengeKind, ChallengeState } from '../types'

const COLORS = ['#ff6bcb', '#5ad0ff', '#ffe066', '#7dffb3', '#ff8a4a']

export function makeChallenge(forPlayerId: string): ChallengeState {
  const kinds: ChallengeKind[] = ['tap-rush', 'color-pick', 'hold-steady']
  const kind = kinds[Math.floor(Math.random() * kinds.length)]!
  const id = crypto.randomUUID()
  const endsAt = Date.now() + 8_000

  if (kind === 'tap-rush') {
    return {
      id,
      forPlayerId,
      kind,
      title: 'Tap Rush!',
      blurb: 'Tap the big button 8 times fast for a bonus hop!',
      target: 8,
      progress: 0,
      endsAt,
    }
  }

  if (kind === 'hold-steady') {
    return {
      id,
      forPlayerId,
      kind,
      title: 'Hold Steady!',
      blurb: 'Hold the button for 1.5 seconds without letting go!',
      target: 15,
      progress: 0,
      endsAt,
    }
  }

  const color = COLORS[Math.floor(Math.random() * COLORS.length)]!
  const options = [...COLORS].sort(() => Math.random() - 0.5).slice(0, 4)
  if (!options.includes(color)) options[0] = color

  return {
    id,
    forPlayerId,
    kind: 'color-pick',
    title: 'Color Match!',
    blurb: 'Tap the matching color!',
    target: 1,
    progress: 0,
    color,
    options: options.sort(() => Math.random() - 0.5),
    endsAt,
  }
}

export const CHALLENGE_EVERY = 3
