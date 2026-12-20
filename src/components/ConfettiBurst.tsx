import { useMemo } from 'react'
import type { CritterRarity } from '../types'

const COLORS = [
  '#ff6b6b',
  '#ffe066',
  '#7dffb3',
  '#5ad0ff',
  '#b388ff',
  '#ff8a4a',
  '#ff6bcb',
  '#fff8c4',
]

function countForRarity(rarity: CritterRarity): number {
  switch (rarity) {
    case 'hidden':
      return 72
    case 'chroma':
      return 64
    case 'mythic':
    case 'legendary':
      return 52
    case 'epic':
      return 44
    default:
      return 36
  }
}

interface Props {
  /** Change this to re-fire (e.g. critterId + reveal index). */
  fireKey: string
  rarity?: CritterRarity
}

/** One-shot confetti burst for pack reveals. */
export function ConfettiBurst({ fireKey, rarity = 'common' }: Props) {
  const pieces = useMemo(() => {
    const n = countForRarity(rarity)
    return Array.from({ length: n }, (_, i) => {
      const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4
      const dist = 40 + Math.random() * 120
      return {
        id: i,
        color: COLORS[i % COLORS.length]!,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 20,
        rot: Math.random() * 720 - 360,
        delay: Math.random() * 0.12,
        size: 6 + Math.random() * 7,
        round: Math.random() > 0.55,
      }
    })
  }, [fireKey, rarity])

  return (
    <div className="confetti-layer" aria-hidden key={fireKey}>
      {pieces.map((p) => (
        <span
          key={p.id}
          className={`confetti-piece ${p.round ? 'is-round' : ''}`}
          style={{
            ['--cx' as string]: `${p.x}px`,
            ['--cy' as string]: `${p.y}px`,
            ['--rot' as string]: `${p.rot}deg`,
            ['--delay' as string]: `${p.delay}s`,
            ['--size' as string]: `${p.size}px`,
            background: p.color,
          }}
        />
      ))}
    </div>
  )
}
