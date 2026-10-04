import { useEffect, useMemo, useState } from 'react'
import { FREE_CRITTER_IDS } from '../data/critters'
import { GAME_MODES } from '../data/modes'
import { listPlayablePacks } from '../lib/packs'
import { useAuthStore } from '../store/authStore'
import { useInventoryStore } from '../store/inventoryStore'
import { useGameStore } from '../store/gameStore'
import { CharacterPicker } from './CharacterPicker'

export function SoloSetup() {
  const user = useAuthStore((s) => s.user)
  const inventory = useInventoryStore((s) => s.inventory)
  const hydrate = useInventoryStore((s) => s.hydrate)
  const ownsCritter = useInventoryStore((s) => s.ownsCritter)
  const selectedPackId = useGameStore((s) => s.selectedPackId)
  const selectedModeId = useGameStore((s) => s.selectedModeId)
  const joinCritter = useGameStore((s) => s.joinCritter)
  const joinName = useGameStore((s) => s.joinName)
  const setSelectedPackId = useGameStore((s) => s.setSelectedPackId)
  const setSelectedModeId = useGameStore((s) => s.setSelectedModeId)
  const setJoinCritter = useGameStore((s) => s.setJoinCritter)
  const setJoinName = useGameStore((s) => s.setJoinName)
  const startSoloGame = useGameStore((s) => s.startSoloGame)
  const beginGames = useGameStore((s) => s.beginGames)
  const beginCreatePack = useGameStore((s) => s.beginCreatePack)
  const beginShop = useGameStore((s) => s.beginShop)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user) hydrate(user.id)
  }, [user, hydrate])

  const packs = useMemo(
    () => (user && inventory ? listPlayablePacks(user.id, inventory.ownedPackIds) : []),
    [user, inventory],
  )

  useEffect(() => {
    if (packs.length === 0) return
    if (!packs.some((p) => p.id === selectedPackId)) {
      setSelectedPackId(packs[0]!.id)
    }
  }, [packs, selectedPackId, setSelectedPackId])

  useEffect(() => {
    if (!ownsCritter(joinCritter) && FREE_CRITTER_IDS[0]) {
      setJoinCritter(FREE_CRITTER_IDS[0])
    }
  }, [ownsCritter, joinCritter, setJoinCritter])

  if (!user) return null

  const onStart = () => {
    if (!ownsCritter(joinCritter)) {
      setError('Pick a character before starting.')
      return
    }
    if (packs.length === 0) {
      setError('Pick or create a quiz pack first.')
      return
    }
    if (!packs.some((p) => p.id === selectedPackId)) {
      setSelectedPackId(packs[0]!.id)
    }
    const result = startSoloGame()
    if (!result.ok) setError(result.error)
    else setError(null)
  }

  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={beginGames}>
          ← Games
        </button>
        <h2>Solo game</h2>
        <p>Pick your character, a mode, and your quiz pack (including games you made).</p>
      </header>

      <h3 className="shop-heading">1. Choose character</h3>
      <div className="form-stack">
        <label>
          Display name
          <input
            value={joinName}
            onChange={(e) => setJoinName(e.target.value)}
            placeholder={user.username}
            maxLength={14}
          />
        </label>
      </div>
      <CharacterPicker selected={joinCritter} onSelect={setJoinCritter} />
      {!ownsCritter(joinCritter) ? (
        <div className="empty-box">
          <p>Need more characters? Open Ice, Fire, Forest, or Ocean crates.</p>
          <button type="button" className="btn btn-primary" onClick={beginShop}>
            Open shop
          </button>
        </div>
      ) : null}

      <h3 className="shop-heading">2. Pick a mode</h3>
      <div className="mode-grid">
        {GAME_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className={`mode-card ${selectedModeId === mode.id ? 'is-selected' : ''}`}
            style={{ ['--mode-accent' as string]: mode.accent }}
            onClick={() => setSelectedModeId(mode.id)}
          >
            <span className="mode-tag">{mode.tag}</span>
            <strong>{mode.title}</strong>
            <span>{mode.blurb}</span>
          </button>
        ))}
      </div>

      <h3 className="shop-heading">3. Pick your pack</h3>
      {packs.length === 0 ? (
        <div className="empty-box">
          <p>No packs yet. Make your own or buy one in the shop.</p>
          <button type="button" className="btn btn-primary" onClick={beginCreatePack}>
            Make a game
          </button>
        </div>
      ) : (
        <div className="pack-grid">
          {packs.map((pack) => (
            <button
              key={pack.id}
              type="button"
              className={`pack-card ${selectedPackId === pack.id ? 'is-active' : ''}`}
              onClick={() => setSelectedPackId(pack.id)}
            >
              <strong>
                {pack.title}
                {pack.custom ? ' · yours' : ''}
              </strong>
              <span>{pack.blurb}</span>
              <em>{pack.questions.length} questions</em>
            </button>
          ))}
        </div>
      )}

      {error ? <p className="error">{error}</p> : null}

      <div className="panel-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onStart}
          disabled={packs.length === 0 || !ownsCritter(joinCritter)}
        >
          Start solo
        </button>
      </div>
    </section>
  )
}
