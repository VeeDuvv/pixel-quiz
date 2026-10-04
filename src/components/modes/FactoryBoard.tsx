import { factoryUpgradeCost } from '../../lib/modeWorld'
import type { Player } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
}

export function FactoryBoard({ players, selfId }: Props) {
  const ordered = [...players].sort((a, b) => b.progress - a.progress)

  return (
    <div className="mode-stage mode-gear-factory" aria-label="Gear Factory">
      <div className="stage-backdrop" />
      <p className="stage-title">Production Floor</p>
      <div className="factory-grid">
        {ordered.map((p) => {
          const workerCost = factoryUpgradeCost('worker', p.power)
          return (
            <div
              key={p.id}
              className={`factory-cell ${p.id === selfId ? 'is-you' : ''} ${
                p.pendingAction === 'upgrade' ? 'is-shopping' : ''
              }`}
            >
              <PixelCritter id={p.critter} size={44} bounce={p.lastCorrect === true} />
              <strong>{p.name}</strong>
              <span className="factory-rate">Rate {p.power}/round</span>
              <div className="factory-gears">
                {Array.from({ length: Math.min(6, p.power) }, (_, i) => (
                  <i key={i} className="gear-dot" />
                ))}
              </div>
              <span className="factory-parts">{p.progress} parts</span>
              {p.id === selfId ? (
                <em className="stage-event">
                  {p.pendingAction === 'upgrade'
                    ? `Upgrade ready (worker ${workerCost})`
                    : p.lastEvent}
                </em>
              ) : (
                <em className="stage-event">{p.lastEvent}</em>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
