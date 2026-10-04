import { useEffect, useMemo, useState } from 'react'
import {
  getExclusivePackFor,
  isSeasonalOnly,
} from '../data/lootPacks'
import {
  CRITTERS,
  RARITY_ORDER,
  sellValueFor,
} from '../data/critters'
import type { CritterRarity } from '../types'
import { useGameStore } from '../store/gameStore'
import { useInventoryStore } from '../store/inventoryStore'
import { PixelCritter } from './PixelCritter'
import { RarityBadge } from './RarityBadge'

type Filter = 'all' | CritterRarity

export function Collection() {
  const goHome = useGameStore((s) => s.goHome)
  const beginShop = useGameStore((s) => s.beginShop)
  const beginGames = useGameStore((s) => s.beginGames)
  const inventory = useInventoryStore((s) => s.inventory)
  const shopMessage = useInventoryStore((s) => s.shopMessage)
  const clearMessage = useInventoryStore((s) => s.clearMessage)
  const getCount = useInventoryStore((s) => s.getCount)
  const sellCritter = useInventoryStore((s) => s.sellCritter)
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => {
    if (!shopMessage) return
    const id = window.setTimeout(() => clearMessage(), 2600)
    return () => window.clearTimeout(id)
  }, [shopMessage, clearMessage])

  const owned = useMemo(() => {
    if (!inventory) return []
    return CRITTERS.filter((c) => (inventory.critterCounts[c.id] ?? 0) > 0 || inventory.ownedCritterIds.includes(c.id))
      .map((c) => ({
        critter: c,
        count: getCount(c.id),
        sellValue: sellValueFor(c),
      }))
      .sort((a, b) => {
        const ra = RARITY_ORDER.indexOf(a.critter.rarity)
        const rb = RARITY_ORDER.indexOf(b.critter.rarity)
        return rb - ra || a.critter.label.localeCompare(b.critter.label)
      })
  }, [inventory, getCount])

  const visible = filter === 'all' ? owned : owned.filter((o) => o.critter.rarity === filter)

  if (!inventory) {
    return (
      <section className="screen panel-screen">
        <p>Log in to see your collection.</p>
        <button type="button" className="btn btn-primary" onClick={goHome}>
          Back
        </button>
      </section>
    )
  }

  return (
    <section className="screen panel-screen collection-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={goHome}>
          ← Back
        </button>
        <h2>My Characters</h2>
        <p>
          View ranks, sell copies for coins.{' '}
          <strong className="coin-pill">{inventory.coins} coins</strong>
        </p>
        {shopMessage ? <p className="shop-toast">{shopMessage}</p> : null}
      </header>

      <div className="rarity-legend">
        {RARITY_ORDER.map((r) => (
          <RarityBadge key={r} rarity={r} />
        ))}
      </div>

      <div className="collection-filters">
        <button
          type="button"
          className={`btn btn-tiny ${filter === 'all' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setFilter('all')}
        >
          All ({owned.length})
        </button>
        {RARITY_ORDER.map((r) => {
          const n = owned.filter((o) => o.critter.rarity === r).length
          if (n === 0) return null
          return (
            <button
              key={r}
              type="button"
              className={`btn btn-tiny ${filter === r ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilter(r)}
            >
              {r} ({n})
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <div className="empty-box">
          <p>No characters in this filter yet. Open crates in the shop!</p>
          <button type="button" className="btn btn-primary" onClick={beginShop}>
            Go to shop
          </button>
        </div>
      ) : (
        <div className="shop-grid collection-grid">
          {visible.map(({ critter, count, sellValue }) => (
            <div key={critter.id} className={`shop-card collection-card rarity-border-${critter.rarity}`}>
              <PixelCritter id={critter.id} size={80} />
              <strong>
                {critter.label}
                {count > 1 ? ` ×${count}` : ''}
              </strong>
              <RarityBadge rarity={critter.rarity} />
              <span>
                {critter.kind} · {critter.blurb}
              </span>
              <em className="exclusive-tag">
                {(() => {
                  const pack = getExclusivePackFor(critter.id)
                  if (!pack) return 'Starter (not from crates)'
                  if (isSeasonalOnly(critter.id)) return `Seasonal only · ${pack.title}`
                  return `Only from ${pack.title}`
                })()}
              </em>
              <em>Sell for {sellValue}c</em>
              <button
                type="button"
                className="btn btn-tiny btn-ghost"
                onClick={() => {
                  const result = sellCritter(critter.id)
                  if (!result.ok) window.alert(result.error)
                }}
              >
                Sell 1
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="panel-actions">
        <button type="button" className="btn btn-ghost" onClick={beginShop}>
          Shop
        </button>
        <button type="button" className="btn btn-primary" onClick={beginGames}>
          Play
        </button>
      </div>
    </section>
  )
}
