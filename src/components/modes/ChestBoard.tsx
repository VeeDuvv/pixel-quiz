import type { Player } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
}

export function ChestBoard({ players, selfId }: Props) {
  const ordered = [...players].sort((a, b) => b.progress - a.progress)
  const me = players.find((p) => p.id === selfId)
  const lead = ordered[0]?.progress ?? 1
  const myRank = ordered.findIndex((p) => p.id === selfId)

  return (
    <div className="mode-stage mode-chest-quest" aria-label="Chest Quest vaults">
      <div className="stage-backdrop" />
      <div className="mode-hero-row">
        <p className="stage-title">Treasure Vaults</p>
        {me ? (
          <span className="mode-streak-badge chest-streak-badge">
            streak {me.streak}
            {me.power >= 2 ? ` · x${me.power}` : ''}
            {me.lives > 0 ? ` · shield ${me.lives}` : ''}
          </span>
        ) : null}
      </div>

      <div className="mode-howto" role="list">
        <div className="mode-howto-step" role="listitem">
          <span aria-hidden="true">1</span>
          <p>
            <strong>Right</strong>
            <em>Pick a chest</em>
          </p>
        </div>
        <div className="mode-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="mode-howto-step" role="listitem">
          <span aria-hidden="true">2</span>
          <p>
            <strong>Loot</strong>
            <em>Gold, charms, steals</em>
          </p>
        </div>
        <div className="mode-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="mode-howto-step" role="listitem">
          <span aria-hidden="true">!</span>
          <p>
            <strong>Risk</strong>
            <em>Bombs & swaps</em>
          </p>
        </div>
        <div className="mode-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="mode-howto-step is-win" role="listitem">
          <span aria-hidden="true">★</span>
          <p>
            <strong>Win</strong>
            <em>Most gold</em>
          </p>
        </div>
      </div>

      {me ? (
        <div
          className={`mode-you-card chest-you-card ${
            me.pendingAction === 'chest' ? 'is-open' : ''
          }`}
        >
          <div className="mode-you-main">
            <span className="mode-you-label">Your vault</span>
            <strong className="mode-you-big">{me.progress}</strong>
            <span className="mode-you-unit">gold</span>
          </div>
          <div className="mode-you-side">
            <span>
              {myRank === 0
                ? 'Leading the vault race'
                : `Need ${Math.max(0, lead - me.progress)} gold for #1`}
            </span>
            {me.pendingAction === 'chest' ? (
              <em className="mode-you-pulse">Mystery chests open — pick one!</em>
            ) : me.lastEvent ? (
              <em>{me.lastEvent}</em>
            ) : (
              <em>Answer right to crack open a chest</em>
            )}
          </div>
        </div>
      ) : null}

      <div className="chest-grid">
        {ordered.map((p, i) => (
          <div
            key={p.id}
            className={`chest-vault ${p.id === selfId ? 'is-you' : ''} ${
              p.pendingAction === 'chest' ? 'is-picking' : ''
            } ${i === 0 ? 'is-lead' : ''}`}
          >
            <div className="vault-rank">{i === 0 ? '#1' : `#${i + 1}`}</div>
            <PixelCritter
              id={p.critter}
              size={48}
              mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'}
            />
            <strong>
              {p.name}
              {p.id === selfId ? ' (you)' : ''}
            </strong>
            <span className="vault-gold">{p.progress} gold</span>
            {(p.power >= 2 || p.lives > 0) && (
              <span className="vault-buffs">
                {p.power >= 2 ? `x${p.power}` : ''}
                {p.power >= 2 && p.lives > 0 ? ' · ' : ''}
                {p.lives > 0 ? `shield ${p.lives}` : ''}
              </span>
            )}
            <div
              className="gold-stack"
              style={{ height: `${Math.min(72, 12 + p.progress / 8)}px` }}
            />
            {p.lastEvent ? <em className="stage-event">{p.lastEvent}</em> : null}
          </div>
        ))}
      </div>
    </div>
  )
}
