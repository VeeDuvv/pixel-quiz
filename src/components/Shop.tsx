import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getCritter } from '../data/critters'
import { getActiveLootPacks, type LootPack } from '../data/lootPacks'
import { QUIZ_PACKS } from '../data/quizzes'
import type { LootOpenResult } from '../store/inventoryStore'
import { useInventoryStore } from '../store/inventoryStore'
import { useGameStore } from '../store/gameStore'
import { ConfettiBurst } from './ConfettiBurst'
import { PixelCritter } from './PixelCritter'
import { RarityBadge } from './RarityBadge'

export function Shop() {
  const goHome = useGameStore((s) => s.goHome)
  const beginGames = useGameStore((s) => s.beginGames)
  const beginCollection = useGameStore((s) => s.beginCollection)
  const inventory = useInventoryStore((s) => s.inventory)
  const buyPack = useInventoryStore((s) => s.buyPack)
  const openLootPacks = useInventoryStore((s) => s.openLootPacks)
  const ownsPack = useInventoryStore((s) => s.ownsPack)

  const lootPacks = useMemo(() => getActiveLootPacks(), [])

  const [activePack, setActivePack] = useState<LootPack | null>(null)
  const [qtyText, setQtyText] = useState('1')
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<LootOpenResult[] | null>(null)
  const [revealIndex, setRevealIndex] = useState(0)
  const [opening, setOpening] = useState(false)
  const shopRef = useRef<HTMLElement>(null)
  const savedScroll = useRef(0)

  const openPackModal = (pack: LootPack) => {
    savedScroll.current = shopRef.current?.scrollTop ?? 0
    setActivePack(pack)
    setQtyText('1')
    setError(null)
    setResults(null)
    setRevealIndex(0)
  }

  useEffect(() => {
    if (!activePack || !shopRef.current) return
    const el = shopRef.current
    el.scrollTop = savedScroll.current
    const prevOverflow = el.style.overflow
    el.style.overflow = 'hidden'
    return () => {
      el.style.overflow = prevOverflow
      el.scrollTop = savedScroll.current
    }
  }, [activePack])

  if (!inventory) {
    return (
      <section className="screen panel-screen">
        <p>Log in to use the shop.</p>
        <button type="button" className="btn btn-primary" onClick={goHome}>
          Back
        </button>
      </section>
    )
  }

  const qty = Math.max(1, Math.floor(Number(qtyText) || 0))
  const totalCost = activePack ? activePack.price * qty : 0
  const current = results?.[revealIndex] ?? null
  const currentCritter = current ? getCritter(current.critterId) : null

  const closeModal = () => {
    setActivePack(null)
    setQtyText('1')
    setError(null)
    setResults(null)
    setRevealIndex(0)
    setOpening(false)
  }

  const openSelected = () => {
    if (!activePack) return
    setOpening(true)
    setError(null)
    const outcome = openLootPacks(activePack.id, qty)
    setOpening(false)
    if (!outcome.ok) {
      setError(outcome.error)
      return
    }
    setResults(outcome.results)
    setRevealIndex(0)
  }

  return (
    <section ref={shopRef} className="screen panel-screen shop-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={goHome}>
          ← Back
        </button>
        <h2>Shop</h2>
        <p>
          Tap a crate to open a floating buy box.{' '}
          <strong className="coin-pill">{inventory.coins} coins</strong>
        </p>
      </header>

      <p className="hint">
        Each character drops from only one crate. Every open also has a 2% shot at a Hidden Blook.
      </p>
      <div className="shop-grid">
        {lootPacks.map((pack) => (
          <LootCard
            key={pack.id}
            pack={pack}
            seasonal={pack.kind === 'seasonal'}
            onOpen={() => openPackModal(pack)}
          />
        ))}
      </div>

      <h3 className="shop-heading">Question packs</h3>
      <div className="shop-grid">
        {QUIZ_PACKS.map((pack) => {
          const owned = ownsPack(pack.id)
          return (
            <div key={pack.id} className={`shop-card ${owned ? 'is-owned' : ''}`}>
              <strong>{pack.title}</strong>
              <span>{pack.blurb}</span>
              <em>{pack.questions.length} questions</em>
              {owned ? (
                <span className="owned-badge">{pack.price === 0 ? 'Free' : 'Owned'}</span>
              ) : (
                <button
                  type="button"
                  className="btn btn-tiny btn-primary"
                  onClick={() => buyPack(pack.id)}
                >
                  Buy · {pack.price}c
                </button>
              )}
            </div>
          )
        })}
      </div>

      <div className="panel-actions">
        <button type="button" className="btn btn-ghost" onClick={beginCollection}>
          My characters
        </button>
        <button type="button" className="btn btn-primary" onClick={beginGames}>
          Play a game mode
        </button>
      </div>

      {activePack
        ? createPortal(
            <div
              className="modal-backdrop pack-modal-backdrop"
              role="presentation"
              onClick={closeModal}
            >
              <div
                className="pack-modal"
                role="dialog"
                aria-modal="true"
                aria-label={`Open ${activePack.title}`}
                style={{ ['--loot-accent' as string]: activePack.accent }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className="modal-close"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  ×
                </button>

                {!results || !current || !currentCritter ? (
                  <>
                    <div className="pack-modal-preview">
                      {activePack.preview.map((id) => (
                        <PixelCritter key={id} id={id} size={56} />
                      ))}
                    </div>
                    <p className="eyebrow">{activePack.kind} crate</p>
                    <h2>{activePack.title}</h2>
                    <p className="modal-blurb">{activePack.blurb}</p>
                    <p className="hint">
                      {activePack.price}c each · you have {inventory.coins}c
                    </p>

                    <label className="pack-qty-label">
                      How many do you want?
                      <input
                        type="number"
                        min={1}
                        max={50}
                        inputMode="numeric"
                        value={qtyText}
                        onChange={(e) => setQtyText(e.target.value)}
                        className="pack-qty-input"
                      />
                    </label>

                    <p className="pack-total">
                      Total: <strong>{totalCost}c</strong> for {qty} open{qty === 1 ? '' : 's'}
                    </p>

                    {error ? <p className="error">{error}</p> : null}

                    <div className="pack-modal-actions">
                      <button type="button" className="btn btn-ghost" onClick={closeModal}>
                        Cancel
                      </button>
                      <button
                        type="button"
                        className={`btn btn-primary ${opening ? 'is-cracking' : ''}`}
                        disabled={opening}
                        onClick={openSelected}
                      >
                        {opening ? 'Opening…' : `Buy & open`}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="eyebrow">
                      Reveal {revealIndex + 1} / {results.length}
                    </p>
                    <div
                      key={`${current.critterId}-${revealIndex}`}
                      className={`pack-reveal rarity-reveal-${currentCritter.rarity} ${
                        current.duplicate ? 'is-dupe' : 'is-new'
                      }`}
                    >
                      <ConfettiBurst
                        fireKey={`${current.critterId}-${revealIndex}`}
                        rarity={currentCritter.rarity}
                      />
                      <div className="pack-reveal-burst" aria-hidden />
                      <div className="pack-reveal-stage">
                        <PixelCritter id={current.critterId} size={168} bounce />
                      </div>
                      <RarityBadge rarity={currentCritter.rarity} />
                      <h2 className="pack-reveal-name">
                        {currentCritter.rarity === 'hidden'
                          ? current.duplicate
                            ? `Duplicate Hidden ${current.label}!`
                            : `Hidden Blook — ${current.label}!`
                          : `${current.duplicate ? 'Duplicate ' : 'New '}${current.label}!`}
                      </h2>
                      <p className="pack-reveal-blurb">
                        {current.duplicate
                          ? `+${current.dupCoins} coins for a duplicate`
                          : currentCritter.rarity === 'hidden'
                            ? `Ultra-rare secret pull! ${currentCritter.blurb}`
                            : currentCritter.blurb}
                      </p>
                    </div>

                    <div className="pack-modal-actions pack-reveal-actions">
                      {revealIndex < results.length - 1 ? (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => setRevealIndex((i) => i + 1)}
                        >
                          Next reveal
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => {
                              setResults(null)
                              setRevealIndex(0)
                              setError(null)
                            }}
                          >
                            Open more
                          </button>
                          <button type="button" className="btn btn-primary" onClick={closeModal}>
                            Done
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  )
}

function LootCard({
  pack,
  onOpen,
  seasonal = false,
}: {
  pack: LootPack
  onOpen: () => void
  seasonal?: boolean
}) {
  return (
    <div
      className={`shop-card loot-card ${seasonal ? 'is-seasonal' : ''}`}
      style={{ ['--loot-accent' as string]: pack.accent }}
    >
      <div className="loot-preview-row">
        {pack.preview.map((id) => (
          <PixelCritter key={id} id={id} size={36} />
        ))}
      </div>
      <strong>
        {seasonal ? '🎉 ' : ''}
        {pack.title}
      </strong>
      <span>{pack.blurb}</span>
      <em>
        {pack.kind} · {pack.pool.length} possible
      </em>
      <button type="button" className="btn btn-tiny btn-primary" onClick={onOpen}>
        Open · {pack.price}c each
      </button>
    </div>
  )
}
