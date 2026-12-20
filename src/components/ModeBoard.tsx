import { normalizeModeId } from '../data/modes'
import { trackLengthFor } from '../lib/scoring'
import type { GameModeId, Player } from '../types'
import { PixelCritter } from './PixelCritter'

interface Props {
  modeId: GameModeId
  players: Player[]
  selfId: string
}

export function ModeBoard({ modeId, players, selfId }: Props) {
  const mode = normalizeModeId(modeId)
  const max = trackLengthFor(mode)
  const ordered = [...players].sort((a, b) => a.name.localeCompare(b.name))

  if (mode === 'summit-siege') {
    return (
      <div className="mode-board mode-summit-siege is-vertical" aria-label="Summit climb">
        <div className="board-backdrop" />
        <div className="summit-peak" aria-hidden>
          ▲ Peak
        </div>
        <div className="summit-columns">
          {ordered.map((p) => {
            const pct = Math.min(100, (p.progress / max) * 100)
            return (
              <div
                key={p.id}
                className={`summit-col ${p.id === selfId ? 'is-you' : ''}`}
              >
                <div className="summit-shaft">
                  <div
                    className="board-racer summit-racer"
                    style={{ bottom: `calc(${pct}% - 8px)` }}
                  >
                    <PixelCritter id={p.critter} size={40} mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'} />
                  </div>
                </div>
                <span className="racer-name">
                  {p.name}
                  {p.lastCorrect === false ? ' · slip!' : ''}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (mode === 'treasure-tide') {
    return (
      <div className="mode-board mode-treasure-tide" aria-label="Treasure vaults">
        <div className="board-backdrop" />
        {ordered.map((p) => {
          const pct = Math.min(100, (p.progress / max) * 100)
          return (
            <div
              key={p.id}
              className={`vault-row ${p.id === selfId ? 'is-you' : ''} ${
                p.lastCorrect === false ? 'is-washed' : ''
              }`}
            >
              <PixelCritter id={p.critter} size={36} mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'} />
              <div className="vault-meta">
                <span className="racer-name">
                  {p.name}
                  {p.streak > 1 ? ` · ×${p.streak}` : ''}
                </span>
                <div className="vault-bar">
                  <i style={{ width: `${pct}%` }} />
                </div>
              </div>
              <strong className="vault-coins">{p.progress}</strong>
            </div>
          )
        })}
      </div>
    )
  }

  if (mode === 'heart-heist') {
    return (
      <div className="mode-board mode-heart-heist" aria-label="Heart heist">
        <div className="board-backdrop" />
        {ordered.map((p) => {
          const pct = Math.min(100, (p.progress / max) * 100)
          const lives = p.lives ?? 0
          const out = lives <= 0
          return (
            <div
              key={p.id}
              className={`heist-row ${p.id === selfId ? 'is-you' : ''} ${out ? 'is-out' : ''}`}
            >
              <PixelCritter id={p.critter} size={40} mood={out ? 'sad' : p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'focus'} />
              <div className="heist-meta">
                <span className="racer-name">
                  {p.name}
                  {out ? ' · out' : ''}
                </span>
                <div className="heart-row" aria-label={`${lives} hearts`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={i < lives ? 'heart on' : 'heart off'}>
                      ♥
                    </span>
                  ))}
                </div>
                <div className="loot-bar">
                  <i style={{ width: `${pct}%` }} />
                </div>
              </div>
              <strong>{p.progress} loot</strong>
            </div>
          )
        })}
      </div>
    )
  }

  if (mode === 'storm-circuit') {
    return (
      <div className="mode-board mode-storm-circuit" aria-label="Storm circuit">
        <div className="board-backdrop" />
        {ordered.map((p) => {
          const pct = Math.min(100, (p.progress / max) * 100)
          return (
            <div
              key={p.id}
              className={`board-lane ${p.id === selfId ? 'is-you' : ''} ${
                p.frozen ? 'is-frozen' : ''
              }`}
            >
              <div className="board-path storm-path" />
              <div
                className="board-racer"
                style={{ left: `min(calc(${pct}% - 20px), calc(100% - 48px))` }}
              >
                <PixelCritter id={p.critter} size={42} mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'} />
                <span className="racer-name">
                  {p.name}
                  {p.frozen ? ' · frozen' : ''}
                </span>
              </div>
              <div className="board-goal" aria-hidden>
                ⛈
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // comet-cascade
  return (
    <div className="mode-board mode-comet-cascade" aria-label="Comet cascade">
      <div className="board-backdrop" />
      {ordered.map((p) => {
        const pct = Math.min(100, (p.progress / max) * 100)
        return (
          <div
            key={p.id}
            className={`board-lane ${p.id === selfId ? 'is-you' : ''} ${
              p.streak > 2 ? 'is-streaking' : ''
            }`}
          >
            <div className="board-path comet-path" />
            {p.streak > 1 ? (
              <div className="comet-trail" style={{ width: `${Math.min(pct, 80)}%` }} />
            ) : null}
            <div
              className="board-racer"
              style={{ left: `min(calc(${pct}% - 20px), calc(100% - 48px))` }}
            >
              <PixelCritter id={p.critter} size={42} mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'} />
              <span className="racer-name">
                {p.name}
                {p.streak > 1 ? ` · ×${Math.min(8, p.streak)}` : ''}
              </span>
            </div>
            <div className="board-goal" aria-hidden>
              ✦
            </div>
          </div>
        )
      })}
    </div>
  )
}
