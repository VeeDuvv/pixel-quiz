import { useState } from 'react'
import { cafeFoodById, cafeFoodChoices, type CafeFoodId } from '../../data/cafeFoods'
import { CHEST_LOOT_TEASERS } from '../../data/chestLoot'
import { normalizeModeId } from '../../data/modes'
import {
  arenaCanPowerHit,
  arenaCanUltimate,
  arenaMoveLabel,
  arenaStrikeDamage,
} from '../../lib/arenaCombat'
import { factoryUpgradeCost } from '../../lib/modeWorld'
import type { CafeCustomer, GameModeId, ModeActionKind, Player } from '../../types'

interface Props {
  modeId: GameModeId
  me: Player
  rivals: Player[]
  customers?: CafeCustomer[]
  onAction: (action: ModeActionKind, value?: string | number) => void
}

export function ModeActionOverlay({ modeId, me, rivals, customers = [], onAction }: Props) {
  const mode = normalizeModeId(modeId)
  if (me.pendingAction === 'none') return null

  if (mode === 'cafe-rush' && me.pendingAction === 'serve') {
    const buyer =
      customers.find((c) => c.id === me.pendingTarget) ??
      [...customers].sort((a, b) => b.tip - a.tip)[0]
    const wantId = (buyer?.want || 'pizza') as CafeFoodId
    const want = cafeFoodById(wantId)
    const tray = cafeFoodChoices(wantId, `${me.id}:${buyer?.id ?? 'empty'}`, 4)

    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card mode-action-card--cafe">
          <p className="eyebrow">Order up</p>
          <h3>{buyer ? `${buyer.label} wants…` : 'Grab an order!'}</h3>
          {buyer && want ? (
            <p className="cafe-order-callout">
              <span aria-hidden="true">{want.icon}</span>
              <strong>{want.label}</strong>
              <em>{buyer.tip} tip waiting</em>
            </p>
          ) : (
            <p>Nobody left — tap any dish for a pocket tip.</p>
          )}
          <div className="cafe-food-picks">
            {tray.map((food) => (
              <button
                key={food.id}
                type="button"
                className="cafe-food-btn"
                onClick={() => onAction('serve', food.id)}
              >
                <span className="cafe-food-icon" aria-hidden="true">
                  {food.icon}
                </span>
                {food.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'chest-quest' && me.pendingAction === 'chest') {
    const buffs: string[] = []
    if (me.power >= 2) buffs.push(`×${me.power} charm ready`)
    if (me.lives > 0) buffs.push(`${me.lives} bomb shield${me.lives === 1 ? '' : 's'}`)

    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card mode-action-card--chest">
          <p className="eyebrow">Bonus</p>
          <h3>Pick a chest!</h3>
          <p>
            Mystery loot inside — gold, charms, steals, shields… or a bomb.
            {buffs.length ? ` Active: ${buffs.join(' · ')}.` : ''}
          </p>
          <div className="chest-picks">
            {[0, 1, 2, 3, 4].map((i) => (
              <button
                key={i}
                type="button"
                className="chest-pick-btn"
                onClick={() => onAction('chest', i)}
              >
                <span className="chest-icon">{['🧰', '🎁', '🏺', '🗝️', '💎'][i]}</span>
                Chest {i + 1}
              </button>
            ))}
          </div>
          <ul className="chest-loot-legend" aria-label="Possible chest finds">
            {CHEST_LOOT_TEASERS.map((item) => (
              <li key={item.name}>
                <span aria-hidden="true">{item.icon}</span>
                <strong>{item.name}</strong>
                <em>{item.blurb}</em>
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  if (mode === 'arena-brawl' && me.pendingAction === 'attack') {
    return (
      <ArenaAttackPicker me={me} rivals={rivals} onAction={onAction} />
    )
  }

  if (mode === 'gear-factory' && me.pendingAction === 'upgrade') {
    const worker = factoryUpgradeCost('worker', me.power)
    const machine = factoryUpgradeCost('machine', me.power)
    const turbo = factoryUpgradeCost('turbo', me.power)
    const shops = [
      {
        id: 'worker' as const,
        icon: '👷',
        title: 'Hire a helper',
        tag: 'Solid pick',
        blurb: `Factory jumps to +${me.power + 1} parts every round`,
        cost: worker,
        next: me.power + 1,
        accent: 'worker',
      },
      {
        id: 'machine' as const,
        icon: '🤖',
        title: 'Build a machine',
        tag: 'Best boost',
        blurb: `Biggest jump! Factory goes to +${me.power + 2} parts/round`,
        cost: machine,
        next: me.power + 2,
        accent: 'machine',
      },
      {
        id: 'turbo' as const,
        icon: '⚡',
        title: 'Slam the turbo',
        tag: 'Zippy',
        blurb: `+${me.power + 1}/round AND a score cheer from your parts bin`,
        cost: turbo,
        next: me.power + 1,
        accent: 'turbo',
      },
    ]
    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card mode-action-card--factory">
          <p className="eyebrow">Clank shop</p>
          <h3>Power up the factory!</h3>
          <div className="factory-shop-meter">
            <div>
              <span>Parts in bin</span>
              <strong>{me.progress}</strong>
            </div>
            <div className="factory-shop-meter-arrow" aria-hidden="true">
              ⚙️
            </div>
            <div>
              <span>Making now</span>
              <strong>+{me.power}/round</strong>
            </div>
          </div>
          <p className="factory-shop-hint">
            Buy something → your factory keeps making free parts while you quiz. Race for the biggest bin!
          </p>
          <div className="factory-shop-picks">
            {shops.map((item) => {
              const canBuy = me.progress >= item.cost
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`factory-shop-btn is-${item.accent}`}
                  disabled={!canBuy}
                  onClick={() => onAction('upgrade', item.id)}
                >
                  <span className="factory-shop-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="factory-shop-copy">
                    <span className="factory-shop-tag">{item.tag}</span>
                    <strong>{item.title}</strong>
                    <em>{item.blurb}</em>
                  </span>
                  <span className="factory-shop-cost">
                    <b>{item.cost}</b>
                    parts
                    <small>→ +{item.next}</small>
                  </span>
                </button>
              )
            })}
            <button type="button" className="btn btn-tiny btn-ghost" onClick={() => onAction('skip')}>
              Save parts for a bigger buy
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'tower-guard' && me.pendingAction === 'upgrade') {
    const nextLevel = (me.power ?? 0) + 1
    return (
      <div className="mode-action-overlay">
        <div className="mode-action-card mode-action-card--tower">
          <p className="eyebrow">Fortify!</p>
          <h3>Raise a tower?</h3>
          <div className="tower-build-meter">
            <div>
              <span>Castle HP</span>
              <strong>{'❤️'.repeat(Math.max(0, Math.min(5, me.lives))) || '💔'}</strong>
            </div>
            <div>
              <span>Your towers</span>
              <strong>🗼 × {me.power}</strong>
            </div>
            <div>
              <span>Kills</span>
              <strong>💥 {me.progress}</strong>
            </div>
          </div>
          <p className="tower-build-hint">
            Each tower makes your next blasts stronger. Stop the monsters before they smack the
            castle!
          </p>
          <div className="tower-build-picks">
            <button
              type="button"
              className="tower-build-btn"
              onClick={() => onAction('upgrade', 'tower')}
            >
              <span className="tower-build-icon" aria-hidden="true">
                🗼
              </span>
              <span className="tower-build-copy">
                <span className="tower-build-tag">Power up</span>
                <strong>Build tower #{nextLevel}</strong>
                <em>Bigger boom on every right answer</em>
              </span>
              <span className="tower-build-go">Build!</span>
            </button>
            <button type="button" className="btn btn-tiny btn-ghost" onClick={() => onAction('skip')}>
              Skip — keep blasting
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}

function ArenaAttackPicker({
  me,
  rivals,
  onAction,
}: {
  me: Player
  rivals: Player[]
  onAction: (action: ModeActionKind, value?: string | number) => void
}) {
  const canPower = arenaCanPowerHit(me.streak)
  const [powerHit, setPowerHit] = useState(canPower)
  const targets = rivals.filter((p) => p.lives > 0)
  const dmg = arenaStrikeDamage(me, powerHit)
  const move = arenaMoveLabel(me.streak, powerHit)

  return (
    <div className="mode-action-overlay">
      <div className="mode-action-card mode-action-card--arena">
        <p className="eyebrow">Your move</p>
        <h3>Who do you hit?</h3>
        <div className="arena-attack-meter">
          <div>
            <span>Streak</span>
            <strong>🔥 {me.streak}</strong>
          </div>
          <div>
            <span>Your HP</span>
            <strong>❤️ {me.lives}</strong>
          </div>
          <div>
            <span>Shields</span>
            <strong>🛡️ {me.shield ?? 0}</strong>
          </div>
        </div>
        {canPower ? (
          <label className="arena-power-toggle">
            <input
              type="checkbox"
              checked={powerHit}
              onChange={(e) => setPowerHit(e.target.checked)}
            />
            <span>
              {arenaCanUltimate(me.streak) ? '⚡ Ultimate smash' : '💥 Power hit'}
              <em>
                ~{dmg} damage · {move}
              </em>
            </span>
          </label>
        ) : (
          <p className="arena-attack-hint">
            Streak 3 unlocks Power hit · streak 5 unlocks Ultimate. Offline rivals hit back!
          </p>
        )}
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
                className="attack-pick-btn arena-strike-btn"
                onClick={() => onAction('attack', powerHit ? `${t.id}:power` : t.id)}
              >
                <span>
                  {move} {t.name}
                  {t.offline ? ' · offline' : ''}
                </span>
                <span>
                  {t.lives} HP · ~{dmg} dmg
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
