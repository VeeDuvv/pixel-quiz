import type { Player } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
}

export function ArenaBoard({ players, selfId }: Props) {
  const ordered = [...players].sort((a, b) => b.lives - a.lives || b.progress - a.progress)
  const me = players.find((p) => p.id === selfId)
  const rivals = players.filter((p) => p.id !== selfId)
  const rivalsLeft = rivals.filter((p) => p.lives > 0).length
  const youOut = (me?.lives ?? 0) <= 0
  const youWin = Boolean(me && me.lives > 0 && rivals.length > 0 && rivalsLeft === 0)

  return (
    <div className="mode-stage mode-arena-brawl" aria-label="Arena Brawl">
      <div className="stage-backdrop" />
      <div className="arena-hero-row">
        <p className="stage-title">Fight Arena</p>
        {me ? (
          <span className="arena-streak-badge">
            🔥 streak {me.streak}
            {(me.shield ?? 0) > 0 ? ` · 🛡️ ${me.shield}` : ''}
          </span>
        ) : null}
      </div>

      <div className="arena-howto" role="list">
        <div className="arena-howto-step" role="listitem">
          <span aria-hidden="true">✅</span>
          <p>
            <strong>Right</strong>
            <em>Pick who to hit</em>
          </p>
        </div>
        <div className="arena-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="arena-howto-step" role="listitem">
          <span aria-hidden="true">🔥</span>
          <p>
            <strong>Streak</strong>
            <em>Power & Ultimate</em>
          </p>
        </div>
        <div className="arena-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="arena-howto-step" role="listitem">
          <span aria-hidden="true">❌</span>
          <p>
            <strong>Miss</strong>
            <em>You take damage</em>
          </p>
        </div>
        <div className="arena-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="arena-howto-step is-win" role="listitem">
          <span aria-hidden="true">🏆</span>
          <p>
            <strong>Win</strong>
            <em>KO the ring</em>
          </p>
        </div>
      </div>

      {me ? (
        <div
          className={`arena-you-card ${youOut ? 'is-out' : ''} ${youWin ? 'is-win' : ''} ${
            me.pendingAction === 'attack' ? 'is-aiming' : ''
          }`}
        >
          <div className="arena-you-main">
            <span className="arena-you-label">Your fighter</span>
            <strong className="arena-you-hp">{me.lives}</strong>
            <span className="arena-you-unit">HP left</span>
          </div>
          <div className="arena-you-side">
            <span>
              💥 <b>{me.progress}</b> damage dealt
            </span>
            <span>
              🔥 streak <b>{me.streak}</b>
              {(me.shield ?? 0) > 0 ? ` · 🛡️ ${me.shield}` : ''}
            </span>
            {youWin ? (
              <em className="arena-you-pulse">Ring cleared — you win!</em>
            ) : youOut ? (
              <em>You're KO'd…</em>
            ) : me.pendingAction === 'attack' ? (
              <em className="arena-you-pulse">Choose a rival — land the hit!</em>
            ) : me.lastEvent ? (
              <em>{me.lastEvent}</em>
            ) : (
              <em>
                {rivalsLeft} rival{rivalsLeft === 1 ? '' : 's'} still up
              </em>
            )}
          </div>
        </div>
      ) : null}

      <div className="arena-ring">
        {ordered.map((p, i) => {
          const hpPct = Math.max(0, Math.min(100, p.lives))
          const out = p.lives <= 0
          return (
            <div
              key={p.id}
              className={`arena-fighter ${p.id === selfId ? 'is-you' : ''} ${
                out ? 'is-out' : ''
              } ${p.pendingAction === 'attack' ? 'is-aiming' : ''} ${
                i === 0 && !out ? 'is-lead' : ''
              }`}
            >
              <span className="arena-fighter-rank">{out ? '💀' : i === 0 ? '👑' : `#${i + 1}`}</span>
              <PixelCritter
                id={p.critter}
                size={52}
                mood={
                  out
                    ? 'sad'
                    : p.lastCorrect === true
                      ? 'happy'
                      : p.lastCorrect === false
                        ? 'sad'
                        : 'focus'
                }
              />
              <strong>
                {p.name}
                {p.id === selfId ? ' (you)' : ''}
              </strong>
              {p.offline ? <span className="arena-offline-tag">Offline rival</span> : null}
              <div className="hp-bar">
                <i style={{ width: `${hpPct}%` }} />
              </div>
              <span>
                {out ? 'KO' : `${p.lives} HP`}
                {(p.shield ?? 0) > 0 && !out ? ` · 🛡️${p.shield}` : ''}
                {' · '}
                {p.progress} dmg
              </span>
              {p.lastEvent ? <em className="stage-event">{p.lastEvent}</em> : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
