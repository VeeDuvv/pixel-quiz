import { useState, type CSSProperties } from 'react'
import { getCritter } from '../data/critters'
import type { CritterId } from '../types'

/** Kept for call-site compat — art is always the single Blooket face. */
export type CritterMood = 'idle' | 'happy' | 'sad' | 'focus'

interface Props {
  id: CritterId
  size?: number
  bounce?: boolean
  label?: string
  /** Dark animal shape — for unowned collection slots */
  silhouette?: boolean
  /** Ignored for art — one expression per character (Blooket-style). */
  mood?: CritterMood
}

/** One Blooket-style face per character. */
export function PixelCritter({
  id,
  size = 48,
  bounce = false,
  label,
  silhouette = false,
}: Props) {
  const c = getCritter(id)
  const name = label ?? c.label
  const [broken, setBroken] = useState(false)
  const src = `${import.meta.env.BASE_URL}blooks/${id}.png?v=blook18`

  return (
    <div
      className={`critter-wrap rarity-${c.rarity} critter-id-${id} ${bounce ? 'is-bounce' : ''} ${
        silhouette ? 'is-silhouette' : ''
      }`}
      style={
        {
          width: size,
          height: size,
          ['--critter-fallback' as string]: c.primary,
        } as CSSProperties
      }
      title={silhouette ? 'Not owned yet' : name}
    >
      {broken ? (
        <span className="critter-fallback" aria-hidden="true">
          {name.slice(0, 1).toUpperCase()}
        </span>
      ) : (
        <img
          className="critter-art"
          src={src}
          alt={silhouette ? 'Locked character shape' : name}
          draggable={false}
          loading="lazy"
          onError={() => setBroken(true)}
        />
      )}
    </div>
  )
}
