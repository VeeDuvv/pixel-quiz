import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  LOOT_PACKS,
  SEASONAL_LOOT_PACKS,
  type LootPack,
} from '../data/lootPacks'
import {
  CRITTERS,
  FREE_CRITTER_IDS,
  HIDDEN_CRITTER_IDS,
  getCritter,
  sellValueFor,
} from '../data/critters'
import type { CritterId } from '../types'
import { useGameStore } from '../store/gameStore'
import { useInventoryStore } from '../store/inventoryStore'
import { PixelCritter } from './PixelCritter'

interface PackSection {
  id: string
  title: string
  accent: string
  seasonal: boolean
  critterIds: CritterId[]
}

export function Collection() {
  const goHome = useGameStore((s) => s.goHome)
  const beginShop = useGameStore((s) => s.beginShop)
  const beginGames = useGameStore((s) => s.beginGames)
  const inventory = useInventoryStore((s) => s.inventory)
  const shopMessage = useInventoryStore((s) => s.shopMessage)
  const clearMessage = useInventoryStore((s) => s.clearMessage)
  const getCount = useInventoryStore((s) => s.getCount)
  const sellCritter = useInventoryStore((s) => s.sellCritter)
  const [selected, setSelected] = useState<CritterId | null>(null)
  const [showStarters, setShowStarters] = useState(true)
  const [sellError, setSellError] = useState<string | null>(null)

  useEffect(() => {
    if (!shopMessage) return
    const id = window.setTimeout(() => clearMessage(), 2600)
    return () => window.clearTimeout(id)
  }, [shopMessage, clearMessage])

  const owns = (id: CritterId) => {
    if (!inventory) return false
    return (inventory.critterCounts[id] ?? 0) > 0 || inventory.ownedCritterIds.includes(id)
  }

  const packSections = useMemo((): PackSection[] => {
    const packToSection = (pack: LootPack, seasonal: boolean): PackSection => ({
      id: pack.id,
      title: pack.title,
      accent: pack.accent,
      seasonal,
      critterIds: pack.pool.map((e) => e.id),
    })
    const starters: PackSection = {
      id: 'starters',
      title: 'Starters',
      accent: '#ffe066',
      seasonal: false,
      critterIds: [...FREE_CRITTER_IDS],
    }
    const seasonal = SEASONAL_LOOT_PACKS.map((p) => packToSection(p, true))
    const regular = LOOT_PACKS.map((p) => packToSection(p, false))
    const hidden: PackSection = {
      id: 'hidden',
      title: 'Hidden Blooks',
      accent: '#ffe066',
      seasonal: false,
      critterIds: [...HIDDEN_CRITTER_IDS],
    }
    const base = showStarters ? [starters, ...seasonal, ...regular] : [...seasonal, ...regular]
    return [...base, hidden]
  }, [showStarters])

  const ownedCount = inventory
    ? CRITTERS.filter(
        (c) =>
          (inventory.critterCounts[c.id] ?? 0) > 0 || inventory.ownedCritterIds.includes(c.id),
      ).length
    : 0

  const collectionValue = inventory
    ? CRITTERS.reduce((sum, c) => {
        const n =
          inventory.critterCounts[c.id] ?? (inventory.ownedCritterIds.includes(c.id) ? 1 : 0)
        return sum + n * sellValueFor(c)
      }, 0)
    : 0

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

  const selectedCritter = selected && owns(selected) ? getCritter(selected) : null
  const selectedCount = selected ? getCount(selected) : 0

  return (
    <section className="screen panel-screen collection-screen blooks-screen">
      <header className="panel-header blooks-header">
        <button type="button" className="text-btn" onClick={goHome}>
          ← Back
        </button>
        <h2>My Characters</h2>
        <label className="blooks-toggle">
          <input
            type="checkbox"
            checked={showStarters}
            onChange={(e) => setShowStarters(e.target.checked)}
          />
          Show starters
        </label>
        {shopMessage ? <p className="shop-toast">{shopMessage}</p> : null}
      </header>

      <div className="blooks-layout">
        <div className="blooks-main">
          {packSections.map((section) => {
            const ownedInSection = section.critterIds.filter((id) => owns(id)).length
            const isHidden = section.id === 'hidden'
            return (
              <section
                key={section.id}
                className={`blooks-pack ${isHidden ? 'blooks-pack-hidden' : ''}`}
                style={{ ['--loot-accent' as string]: section.accent }}
              >
                <h3 className="blooks-pack-title">
                  {section.title}
                  <span>
                    {ownedInSection}/{section.critterIds.length}
                  </span>
                </h3>
                {isHidden ? (
                  <p className="blooks-hidden-hint">
                    Not in any crate list. Every pack open has a 2% chance to pull one of these
                    ultra-rares instead.
                  </p>
                ) : null}
                <div className="blooks-row">
                  {section.critterIds.map((id) => {
                    const have = owns(id)
                    const count = getCount(id)
                    const critter = getCritter(id)
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`blook-tile ${have ? 'is-owned' : 'is-locked'} ${
                          selected === id ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          if (!have) return
                          setSellError(null)
                          setSelected(id)
                        }}
                        title={have ? critter.label : 'Locked'}
                      >
                        {have ? (
                          <>
                            <PixelCritter id={id} size={72} />
                            <span className="blook-count">{count}</span>
                          </>
                        ) : (
                          <>
                            <PixelCritter id={id} size={72} silhouette />
                            <span className="blook-lock" aria-hidden>
                              <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
                                <path
                                  d="M7 11V8a5 5 0 0 1 10 0v3"
                                  stroke="#fff"
                                  strokeWidth="2.4"
                                  strokeLinecap="round"
                                />
                                <rect
                                  x="5"
                                  y="11"
                                  width="14"
                                  height="10"
                                  rx="2.2"
                                  fill="#fff"
                                />
                                <circle cx="12" cy="15.2" r="1.35" fill="#2a1448" />
                                <path
                                  d="M12 16.4v2.1"
                                  stroke="#2a1448"
                                  strokeWidth="1.6"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </span>
                          </>
                        )}
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>

        <aside className="blooks-side">
          <div className="blooks-stats">
            <p className="blooks-stats-name">Collection</p>
            <p className="blooks-stats-big">{ownedCount}</p>
            <p className="blooks-stats-label">Characters</p>
            <p className="blooks-stats-value">{collectionValue.toLocaleString()}c value</p>
            <p className="blooks-stats-coins">{(inventory.points ?? 0).toLocaleString()} pts</p>
            <p className="blooks-stats-coins">{inventory.coins.toLocaleString()}c coins</p>
          </div>
          <p className="blooks-side-hint">Tap an unlocked character to view & sell.</p>
          <div className="panel-actions blooks-side-actions">
            <button type="button" className="btn btn-ghost" onClick={beginShop}>
              Shop
            </button>
            <button type="button" className="btn btn-primary" onClick={beginGames}>
              Play
            </button>
          </div>
        </aside>
      </div>

      {selectedCritter
        ? createPortal(
            <div className="blooks-dock" role="dialog" aria-label={selectedCritter.label}>
              <PixelCritter id={selectedCritter.id} size={110} />
              <div className="blooks-dock-info">
                <strong>
                  {selectedCritter.label}
                  {selectedCount > 1 ? ` ×${selectedCount}` : ''}
                </strong>
                <em className="blooks-detail-rarity">{selectedCritter.rarity}</em>
                <span>{selectedCritter.blurb}</span>
                <em>Sell for {sellValueFor(selectedCritter)}c</em>
                {sellError ? <p className="blooks-sell-error">{sellError}</p> : null}
              </div>
              <div className="blooks-dock-actions">
                <button
                  type="button"
                  className="btn btn-tiny btn-primary"
                  onClick={() => {
                    const result = sellCritter(selectedCritter.id)
                    if (!result.ok) {
                      setSellError(result.error)
                      return
                    }
                    setSellError(null)
                    if (getCount(selectedCritter.id) <= 0) setSelected(null)
                  }}
                >
                  Sell 1 · {sellValueFor(selectedCritter)}c
                </button>
                <button
                  type="button"
                  className="btn btn-tiny btn-ghost"
                  onClick={() => {
                    setSellError(null)
                    setSelected(null)
                  }}
                >
                  Close
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  )
}
