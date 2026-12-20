import type { Player, TowerEnemy } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
  enemies: TowerEnemy[]
  wave: number
}

function enemyGlyph(label: string): string {
  const key = label.toLowerCase()
  if (key.includes('slug')) return '🐛'
  if (key.includes('bite')) return '🦷'
  if (key.includes('gloom')) return '🌑'
  if (key.includes('skitter')) return '🕷️'
  if (key.includes('rumble')) return '🪨'
  if (key.includes('wisp')) return '👻'
  return '👾'
}

function dangerClass(x: number): string {
  if (x >= 78) return 'is-critical'
  if (x >= 55) return 'is-close'
  return ''
}

export function TowerBoard({ players, selfId, enemies, wave }: Props) {
  const me = players.find((p) => p.id === selfId)
  const ordered = [...players].sort((a, b) => b.progress - a.progress || b.lives - a.lives)
  const baseHp = me?.lives ?? 0
  const towers = me?.power ?? 0
  const closest = enemies.reduce((best, e) => Math.max(best, e.x), 0)

  return (
    <div className="mode-stage mode-tower-guard" aria-label="Tower Guard">
      <div className="stage-backdrop" />
      <div className="tower-hero-row">
        <p className="stage-title">Tower Guard</p>
        <span className="tower-wave-badge">Wave {wave || 1}</span>
      </div>

      <div className="tower-howto" role="list">
        <div className="tower-howto-step" role="listitem">
          <span aria-hidden="true">✅</span>
          <p>
            <strong>Right</strong>
            <em>Blast monsters</em>
          </p>
        </div>
        <div className="tower-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="tower-howto-step" role="listitem">
          <span aria-hidden="true">🗼</span>
          <p>
            <strong>Build</strong>
            <em>Towers = more boom</em>
          </p>
        </div>
        <div className="tower-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="tower-howto-step" role="listitem">
          <span aria-hidden="true">❌</span>
          <p>
            <strong>Wrong</strong>
            <em>Monsters march closer</em>
          </p>
        </div>
        <div className="tower-howto-arrow" aria-hidden="true">
          →
        </div>
        <div className="tower-howto-step is-win" role="listitem">
          <span aria-hidden="true">🏆</span>
          <p>
            <strong>Win</strong>
            <em>Most kills · keep base up</em>
          </p>
        </div>
      </div>

      {me ? (
        <div
          className={`tower-you-card ${baseHp <= 2 ? 'is-low' : ''} ${
            me.pendingAction === 'upgrade' ? 'is-build' : ''
          }`}
        >
          <div className="tower-you-base">
            <span className="tower-you-label">Your castle</span>
            <div className="tower-hearts" aria-label={`${baseHp} base HP`}>
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={i < baseHp ? 'is-on' : 'is-off'} aria-hidden="true">
                  ❤️
                </span>
              ))}
            </div>
            <strong>{baseHp} HP left</strong>
          </div>
          <div className="tower-you-side">
            <span>
              🗼 <b>{towers}</b> tower{towers === 1 ? '' : 's'} (extra damage)
            </span>
            <span>
              💥 <b>{me.progress}</b> kills
            </span>
            {me.pendingAction === 'upgrade' ? (
              <em className="tower-you-pulse">Build a tower for bigger blasts!</em>
            ) : me.lastEvent ? (
              <em>{me.lastEvent}</em>
            ) : (
              <em>Stop the monsters before they reach the castle</em>
            )}
          </div>
        </div>
      ) : null}

      <div className={`tower-path ${closest >= 78 ? 'is-alarm' : ''}`}>
        <div className="tower-lane-labels" aria-hidden="true">
          <span>Spawn</span>
          <span>Danger!</span>
          <span>Castle</span>
        </div>
        <div className="tower-lineup" aria-hidden="true">
          {Array.from({ length: Math.min(6, towers) }, (_, i) => (
            <span key={i} className="tower-fort" style={{ right: `${14 + i * 9}%` }}>
              🗼
            </span>
          ))}
        </div>
        <div className="tower-base" aria-hidden>
          🏰
        </div>
        {enemies.map((e) => (
          <div
            key={e.id}
            className={`tower-enemy ${dangerClass(e.x)}`}
            style={{ left: `calc(${Math.min(90, e.x)}% - 20px)` }}
            title={`${e.label} ${e.hp}/${e.maxHp}`}
          >
            <span className="enemy-glyph">{enemyGlyph(e.label)}</span>
            <span className="enemy-name">{e.label}</span>
            <span className="enemy-hp-track">
              <i className="enemy-hp" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
            </span>
          </div>
        ))}
        {enemies.length === 0 ? (
          <p className="stage-empty path-empty">Path clear — next wave marching in…</p>
        ) : null}
      </div>

      <div className="tower-roster">
        {ordered.map((p, i) => (
          <div
            key={p.id}
            className={`tower-hero ${p.id === selfId ? 'is-you' : ''} ${
              p.pendingAction === 'upgrade' ? 'is-building' : ''
            } ${i === 0 ? 'is-lead' : ''}`}
          >
            <span className="tower-hero-rank">{i === 0 ? '👑' : `#${i + 1}`}</span>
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
                💥 {p.progress} kills · 🗼 {p.power} ·{' '}
                {'❤️'.repeat(Math.max(0, Math.min(5, p.lives)))}
                {p.lives <= 0 ? ' KO' : ''}
              </span>
              {p.id === selfId && p.lastEvent ? <em>{p.lastEvent}</em> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
