import type { CSSProperties } from 'react'
import { getCritter } from '../data/critters'
import type { CritterId } from '../types'

interface Props {
  id: CritterId
  size?: number
  bounce?: boolean
  label?: string
}

/** Blooket-style character token (illustrated asset). */
export function PixelCritter({ id, size = 48, bounce = false, label }: Props) {
  const c = getCritter(id)
  const name = label ?? c.label
  return (
    <div
      className={`critter-wrap rarity-${c.rarity} ${bounce ? 'is-bounce' : ''}`}
      style={
        {
          width: size,
          height: size,
          ['--critter-fallback' as string]: c.primary,
        } as CSSProperties
      }
      title={name}
    >
      <img
        className="critter-art"
        src={`/blooks/${id}.jpg?v=breakout`}
        alt={name}
        draggable={false}
        loading="lazy"
      />
    </div>
  )
}
