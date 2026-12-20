import { cafeFoodById } from '../../data/cafeFoods'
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
  const claimed = new Set(
    players
      .filter((p) => p.pendingAction === 'serve' && p.pendingTarget)
      .map((p) => p.pendingTarget),
  )
  const myBuyer = customers.find((c) => c.id === me?.pendingTarget)
  const myFood = myBuyer ? cafeFoodById(myBuyer.want) : undefined

  return (
    <div className="mode-stage mode-cafe-rush" aria-label="Cafe Rush">
      <div className="stage-backdrop" />
      <div className="mode-hero-row">
        <p className="stage-title">Order Window</p>
        {me ? (
          <span className="mode-streak-badge cafe-streak-badge">
            {me.power} served · streak {me.streak}
          </span>
        ) : null}
      </div>

      <div className="mode-howto" role="list">
        <div className="mode-howto-step" role="listitem">
          <span aria-hidden="true">1</span>
          <p>
            <strong>Right</strong>
            <em>Get a buyer</em>
          </p>
        </div>
        <div className="mode-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="mode-howto-step" role="listitem">
          <span aria-hidden="true">2</span>
          <p>
            <strong>Match</strong>
            <em>Tap their food</em>
          </p>
        </div>
        <div className="mode-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="mode-howto-step" role="listitem">
          <span aria-hidden="true">!</span>
          <p>
            <strong>Miss</strong>
            <em>They get mad</em>
          </p>
        </div>
        <div className="mode-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="mode-howto-step is-win" role="listitem">
          <span aria-hidden="true">★</span>
          <p>
            <strong>Win</strong>
            <em>Most tips</em>
          </p>
        </div>
      </div>

      {me ? (
        <div
          className={`mode-you-card cafe-you-card ${
            me.pendingAction === 'serve' ? 'is-open' : ''
          }`}
        >
          <div className="mode-you-main">
            <span className="mode-you-label">Your tips</span>
            <strong className="mode-you-big">{me.progress}</strong>
            <span className="mode-you-unit">earned</span>
          </div>
          <div className="mode-you-side">
            {me.pendingAction === 'serve' && myBuyer && myFood ? (
              <em className="mode-you-pulse">
                {myBuyer.label} wants {myFood.icon} {myFood.label} — tap it!
              </em>
            ) : me.pendingAction === 'serve' ? (
              <em className="mode-you-pulse">Grab the matching dish!</em>
            ) : me.lastEvent ? (
              <em>{me.lastEvent}</em>
            ) : (
              <em>
                {customers.length
                  ? `${customers.length} buyers in line`
                  : 'Kitchen quiet — next rush soon'}
              </em>
            )}
          </div>
        </div>
      ) : null}

      <div className="cafe-line">
        {customers.length === 0 ? (
          <p className="stage-empty">No customers — next rush incoming…</p>
        ) : (
          customers.map((c) => {
            const food = cafeFoodById(c.want)
            const isMine = me?.pendingTarget === c.id
            return (
              <div
                key={c.id}
                className={`cafe-customer ${isMine ? 'is-yours' : ''} ${
                  claimed.has(c.id) && !isMine ? 'is-claimed' : ''
                }`}
              >
                <div className="customer-face">{c.label.slice(0, 1)}</div>
                <strong>{c.label}</strong>
                <span className="cafe-order">
                  {food ? `${food.icon} ${food.label}` : '???'}
                </span>
                <span>{c.tip} tip</span>
                <div className="patience-bar">
                  <i style={{ width: `${c.patience}%` }} />
                </div>
              </div>
            )
          })
        )}
      </div>

      <div className="cafe-scores">
        {ordered.map((p, i) => (
          <div
            key={p.id}
            className={`cafe-chef ${p.id === selfId ? 'is-you' : ''} ${
              p.pendingAction === 'serve' ? 'is-serving' : ''
            } ${i === 0 ? 'is-lead' : ''}`}
          >
            <span className="cafe-chef-rank">{i === 0 ? '#1' : `#${i + 1}`}</span>
            <PixelCritter
              id={p.critter}
              size={36}
              mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'}
            />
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
