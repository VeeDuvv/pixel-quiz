import { normalizeModeId } from '../../data/modes'
import { factoryUpgradeCost } from '../../lib/modeWorld'
import type { GameModeId, Player } from '../../types'

interface Props {
  modeId: GameModeId
  me: Player
  rivals: Player[]
  onAction: (action: 'chest' | 'attack' | 'upgrade' | 'skip', value?: string | number) => void
}

export function ModeActionOverlay({ modeId, me, rivals, onAction }: Props) {
  const mode = normalizeModeId(modeId)
  if (me.pendingAction === 'none') return null

  if (mode === 'chest-quest' && me.pendingAction === 'chest') {
    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card">
          <p className="eyebrow">Bonus</p>
          <h3>Pick a chest!</h3>
          <p>One might be gold… one might steal… one might explode.</p>
          <div className="chest-picks">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                className="chest-pick-btn"
                onClick={() => onAction('chest', i)}
              >
                <span className="chest-icon">🧰</span>
                Chest {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'arena-brawl' && me.pendingAction === 'attack') {
    const targets = rivals.filter((p) => p.lives > 0)
    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card">
          <p className="eyebrow">Attack</p>
          <h3>Who do you hit?</h3>
          <div className="attack-picks">
            {targets.length === 0 ? (
              <button type="button" className="btn btn-primary" onClick={() => onAction('skip')}>
                No targets — continue
              </button>
            ) : (
              targets.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="attack-pick-btn"
                  onClick={() => onAction('attack', t.id)}
                >
                  Strike {t.name}
                  <span>{t.lives} HP</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'gear-factory' && me.pendingAction === 'upgrade') {
    const worker = factoryUpgradeCost('worker', me.power)
    const machine = factoryUpgradeCost('machine', me.power)
    const turbo = factoryUpgradeCost('turbo', me.power)
    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card">
          <p className="eyebrow">Factory shop</p>
          <h3>Spend parts?</h3>
          <p>You have {me.progress} parts. Rate is {me.power}/round.</p>
          <div className="upgrade-picks">
            <button
              type="button"
              className="btn btn-primary"
              disabled={me.progress < worker}
              onClick={() => onAction('upgrade', 'worker')}
            >
              Worker ({worker})
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={me.progress < machine}
              onClick={() => onAction('upgrade', 'machine')}
            >
              Machine ({machine})
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={me.progress < turbo}
              onClick={() => onAction('upgrade', 'turbo')}
            >
              Turbo ({turbo})
            </button>
            <button type="button" className="btn btn-tiny btn-ghost" onClick={() => onAction('skip')}>
              Skip
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'tower-guard' && me.pendingAction === 'upgrade') {
    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card">
          <p className="eyebrow">Fortify</p>
          <h3>Build a tower?</h3>
          <p>Extra towers deal more damage next round.</p>
          <div className="upgrade-picks">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onAction('upgrade', 'tower')}
            >
              Build tower (lv {(me.power ?? 0) + 1})
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => onAction('skip')}>
              Keep firing
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
