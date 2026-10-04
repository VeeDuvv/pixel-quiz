import type { CafeCustomer, Player } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
  customers: CafeCustomer[]
}

export function CafeBoard({ players, selfId, customers }: Props) {
  const me = players.find((p) => p.id === selfId)
  const ordered = [...players].sort((a, b) => b.progress - a.progress)

  return (
    <div className="mode-stage mode-cafe-rush" aria-label="Cafe Rush">
      <div className="stage-backdrop" />
      <p className="stage-title">Order Window</p>
      <div className="cafe-line">
        {customers.length === 0 ? (
          <p className="stage-empty">No customers — next rush incoming…</p>
        ) : (
          customers.map((c) => (
            <div key={c.id} className="cafe-customer">
              <div className="customer-face" style={{ ['--tip' as string]: `${c.tip}` }}>
                {c.label.slice(0, 1)}
              </div>
              <strong>{c.label}</strong>
              <span>{c.tip} tip</span>
              <div className="patience-bar">
                <i style={{ width: `${c.patience}%` }} />
              </div>
            </div>
          ))
        )}
      </div>
      <div className="cafe-scores">
        {ordered.map((p) => (
          <div key={p.id} className={`cafe-chef ${p.id === selfId ? 'is-you' : ''}`}>
            <PixelCritter id={p.critter} size={36} bounce={p.lastCorrect === true} />
            <div>
              <strong>
                {p.name}
                {p.id === selfId ? ' (you)' : ''}
              </strong>
              <span>
                {p.progress} tips · {p.power} served
              </span>
              {p.id === me?.id && p.lastEvent ? <em>{p.lastEvent}</em> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
