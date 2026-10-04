import type { Player } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
}

export function ChestBoard({ players, selfId }: Props) {
  const ordered = [...players].sort((a, b) => b.progress - a.progress)

  return (
    <div className="mode-stage mode-chest-quest" aria-label="Chest Quest vaults">
      <div className="stage-backdrop" />
      <p className="stage-title">Treasure Vaults</p>
      <div className="chest-grid">
        {ordered.map((p, i) => (
          <div
            key={p.id}
            className={`chest-vault ${p.id === selfId ? 'is-you' : ''} ${
              p.pendingAction === 'chest' ? 'is-picking' : ''
            }`}
          >
            <div className="vault-rank">#{i + 1}</div>
            <PixelCritter id={p.critter} size={48} bounce={p.lastCorrect === true} />
            <strong>{p.name}</strong>
            <span className="vault-gold">{p.progress} gold</span>
            <div className="gold-stack" style={{ height: `${Math.min(72, 12 + p.progress / 8)}px` }} />
            {p.lastEvent ? <em className="stage-event">{p.lastEvent}</em> : null}
          </div>
        ))}
      </div>
    </div>
  )
}
