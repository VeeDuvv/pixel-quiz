import type { Player } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
}

function factoryTitle(power: number): string {
  if (power >= 10) return 'Mega Plant'
  if (power >= 7) return 'Busy Mill'
  if (power >= 4) return 'Gear Garage'
  if (power >= 2) return 'Tiny Workshop'
  return 'Starter Shed'
}

export function FactoryBoard({ players, selfId }: Props) {
  const ordered = [...players].sort((a, b) => b.progress - a.progress)
  const me = players.find((p) => p.id === selfId)
  const lead = ordered[0]?.progress ?? 1
  const maxParts = Math.max(40, lead)

  return (
    <div className="mode-stage mode-gear-factory" aria-label="Gear Factory">
      <div className="stage-backdrop" />
      <div className="factory-hero-row">
        <p className="stage-title">Gear Factory</p>
        <div className="factory-spin" aria-hidden="true">
          <i className="factory-cog factory-cog--lg" />
          <i className="factory-cog factory-cog--sm" />
        </div>
      </div>

      <div className="factory-howto" role="list">
        <div className="factory-howto-step" role="listitem">
          <span aria-hidden="true">✅</span>
          <p>
            <strong>Answer</strong>
            <em>Get parts</em>
          </p>
        </div>
        <div className="factory-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="factory-howto-step" role="listitem">
          <span aria-hidden="true">🛒</span>
          <p>
            <strong>Shop</strong>
            <em>Buy speed</em>
          </p>
        </div>
        <div className="factory-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="factory-howto-step" role="listitem">
          <span aria-hidden="true">🏭</span>
          <p>
            <strong>Auto-make</strong>
            <em>+parts each round</em>
          </p>
        </div>
        <div className="factory-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="factory-howto-step is-win" role="listitem">
          <span aria-hidden="true">🏆</span>
          <p>
            <strong>Win</strong>
            <em>Most parts!</em>
          </p>
        </div>
      </div>

      <div className="factory-conveyor" aria-hidden="true">
        <div className="factory-belt">
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} className="factory-belt-part">
              {i % 3 === 0 ? '🔩' : i % 3 === 1 ? '⚙️' : '🟧'}
            </span>
          ))}
        </div>
      </div>

      {me ? (
        <div className={`factory-you-card ${me.pendingAction === 'upgrade' ? 'is-open' : ''}`}>
          <div className="factory-you-main">
            <span className="factory-you-label">Your factory</span>
            <strong className="factory-you-parts">{me.progress}</strong>
            <span className="factory-you-unit">parts in the bin</span>
          </div>
          <div className="factory-you-side">
            <span className="factory-you-rate">
              ⚙️ making <b>+{me.power}</b> every round
            </span>
            <span className="factory-you-level">{factoryTitle(me.power)}</span>
            {me.pendingAction === 'upgrade' ? (
              <em className="factory-you-pulse">Shop open — pick a boost!</em>
            ) : me.lastEvent ? (
              <em>{me.lastEvent}</em>
            ) : (
              <em>Answer right to earn more parts</em>
            )}
          </div>
        </div>
      ) : null}

      <div className="factory-grid">
        {ordered.map((p, i) => {
          const fill = Math.min(100, Math.round((p.progress / maxParts) * 100))
          return (
            <div
              key={p.id}
              className={`factory-cell ${p.id === selfId ? 'is-you' : ''} ${
                p.pendingAction === 'upgrade' ? 'is-shopping' : ''
              } ${i === 0 ? 'is-lead' : ''}`}
            >
              <div className="factory-rank">{i === 0 ? '👑' : `#${i + 1}`}</div>
              <PixelCritter
                id={p.critter}
                size={44}
                mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'}
              />
              <strong>
                {p.name}
                {p.id === selfId ? ' (you)' : ''}
              </strong>
              <span className="factory-level-tag">{factoryTitle(p.power)}</span>
              <div className="factory-bin" aria-label={`${p.progress} parts`}>
                <i style={{ height: `${Math.max(8, fill)}%` }} />
                <b>{p.progress}</b>
              </div>
              <span className="factory-rate">
                ⚙️ <b>+{p.power}</b>/round
              </span>
              <div className="factory-gears" aria-hidden="true">
                {Array.from({ length: Math.min(8, Math.max(1, p.power)) }, (_, gi) => (
                  <i
                    key={gi}
                    className="gear-dot"
                    style={{ animationDelay: `${gi * 0.12}s` }}
                  />
                ))}
              </div>
              {p.pendingAction === 'upgrade' ? (
                <em className="stage-event">🛒 Shopping…</em>
              ) : p.lastEvent ? (
                <em className="stage-event">{p.lastEvent}</em>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
