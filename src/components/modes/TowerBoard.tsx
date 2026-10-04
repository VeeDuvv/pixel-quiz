import type { Player, TowerEnemy } from '../../types'
import { PixelCritter } from '../PixelCritter'

interface Props {
  players: Player[]
  selfId: string
  enemies: TowerEnemy[]
  wave: number
}

export function TowerBoard({ players, selfId, enemies, wave }: Props) {
  const me = players.find((p) => p.id === selfId)
  const ordered = [...players].sort((a, b) => b.progress - a.progress || b.lives - a.lives)

  return (
    <div className="mode-stage mode-tower-guard" aria-label="Tower Guard">
      <div className="stage-backdrop" />
      <p className="stage-title">Wave {wave || 1} · Base HP {me?.lives ?? 0}</p>
      <div className="tower-path">
        <div className="tower-base" aria-hidden>
          🏰
        </div>
        {enemies.map((e) => (
          <div
            key={e.id}
            className="tower-enemy"
            style={{ left: `calc(${Math.min(92, e.x)}% - 18px)` }}
            title={`${e.label} ${e.hp}/${e.maxHp}`}
          >
            <span className="enemy-glyph">👾</span>
            <i className="enemy-hp" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
          </div>
        ))}
        {enemies.length === 0 ? (
          <p className="stage-empty path-empty">Path clear — next wave soon</p>
        ) : null}
      </div>
      <div className="tower-roster">
        {ordered.map((p) => (
          <div key={p.id} className={`tower-hero ${p.id === selfId ? 'is-you' : ''}`}>
            <PixelCritter id={p.critter} size={36} bounce={p.lastCorrect === true} />
            <div>
              <strong>{p.name}</strong>
              <span>
                {p.progress} kills · 🗼{p.power} · ❤️{p.lives}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
