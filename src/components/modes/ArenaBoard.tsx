import type { Player } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
}

export function ArenaBoard({ players, selfId }: Props) {
  const ordered = [...players].sort((a, b) => b.lives - a.lives || b.progress - a.progress)

  return (
    <div className="mode-stage mode-arena-brawl" aria-label="Arena Brawl">
      <div className="stage-backdrop" />
      <p className="stage-title">Fight Arena</p>
      <div className="arena-ring">
        {ordered.map((p) => {
          const hpPct = Math.max(0, Math.min(100, p.lives))
          const out = p.lives <= 0
          return (
            <div
              key={p.id}
              className={`arena-fighter ${p.id === selfId ? 'is-you' : ''} ${
                out ? 'is-out' : ''
              } ${p.pendingAction === 'attack' ? 'is-aiming' : ''}`}
            >
              <PixelCritter id={p.critter} size={52} bounce={p.lastCorrect === true && !out} />
              <strong>{p.name}</strong>
              <div className="hp-bar">
                <i style={{ width: `${hpPct}%` }} />
              </div>
              <span>
                {out ? 'KO' : `${p.lives} HP`} · {p.progress} dmg
              </span>
              {p.lastEvent ? <em className="stage-event">{p.lastEvent}</em> : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
