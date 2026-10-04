import { useEffect, useMemo, useState } from 'react'
import { getMode } from '../data/modes'
import { listPlayablePacks } from '../lib/packs'
import { useAuthStore } from '../store/authStore'
import { useInventoryStore } from '../store/inventoryStore'
import { useGameStore } from '../store/gameStore'
import { CharacterPicker } from './CharacterPicker'

export function HostSetup() {
  const user = useAuthStore((s) => s.user)
  const openAuth = useAuthStore((s) => s.openAuth)
  const inventory = useInventoryStore((s) => s.inventory)
  const ownsCritter = useInventoryStore((s) => s.ownsCritter)
  const selectedPackId = useGameStore((s) => s.selectedPackId)
  const selectedModeId = useGameStore((s) => s.selectedModeId)
  const joinCritter = useGameStore((s) => s.joinCritter)
  const joinName = useGameStore((s) => s.joinName)
  const setSelectedPackId = useGameStore((s) => s.setSelectedPackId)
  const setJoinCritter = useGameStore((s) => s.setJoinCritter)
  const setJoinName = useGameStore((s) => s.setJoinName)
  const createRoom = useGameStore((s) => s.createRoom)
  const goHome = useGameStore((s) => s.goHome)
  const beginGames = useGameStore((s) => s.beginGames)
  const beginShop = useGameStore((s) => s.beginShop)
  const beginCreatePack = useGameStore((s) => s.beginCreatePack)
  const [error, setError] = useState<string | null>(null)

  const mode = getMode(selectedModeId)
  const ownedPacks = useMemo(
    () => (user && inventory ? listPlayablePacks(user.id, inventory.ownedPackIds) : []),
    [user, inventory],
  )
  const ownedIds = ownedPacks.map((p) => p.id).join('|')

  useEffect(() => {
    if (!user) {
      goHome()
      openAuth('signup')
    }
  }, [user, goHome, openAuth])

  useEffect(() => {
    if (ownedPacks.length === 0) return
    if (!ownedPacks.some((p) => p.id === selectedPackId)) {
      setSelectedPackId(ownedPacks[0]!.id)
    }
  }, [ownedIds, ownedPacks, selectedPackId, setSelectedPackId])

  if (!user) return null

  const onOpenLobby = async () => {
    if (!ownsCritter(joinCritter)) {
      setError('Pick a character you own first.')
      return
    }
    if (!(joinName.trim() || user.username)) {
      setError('Enter a display name.')
      return
    }
    setError(null)
    const result = await createRoom()
    if (!result.ok) setError(result.error)
  }

  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={beginGames}>
          ← Game modes
        </button>
        <p className="eyebrow">{mode.tag} · multiplayer</p>
        <h2>{mode.title}</h2>
        <p>Choose your character first, then pick a quiz pack.</p>
      </header>

      <h3 className="shop-heading">1. Who are you?</h3>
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

      <h3 className="shop-heading">2. Your quiz pack</h3>
      {ownedPacks.length === 0 ? (
        <div className="empty-box">
          <p>Make your own game or buy a pack first.</p>
          <button type="button" className="btn btn-primary" onClick={beginCreatePack}>
            Make a game
          </button>
          <button type="button" className="btn btn-ghost" onClick={beginShop}>
            Open shop
          </button>
        </div>
      ) : (
        <div className="pack-grid">
          {ownedPacks.map((pack) => {
            const active = pack.id === selectedPackId
            return (
              <button
                key={pack.id}
                type="button"
                className={`pack-card ${active ? 'is-active' : ''}`}
                onClick={() => setSelectedPackId(pack.id)}
              >
                <strong>
                  {pack.title}
                  {pack.custom ? ' · yours' : ''}
                </strong>
                <span>{pack.blurb}</span>
                <em>{pack.questions.length} questions</em>
              </button>
            )
          })}
        </div>
      )}

      {error ? <p className="error">{error}</p> : null}

      <div className="panel-actions">
        <button type="button" className="text-btn" onClick={goHome}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onOpenLobby}
          disabled={ownedPacks.length === 0 || !ownsCritter(joinCritter)}
        >
          Open lobby
        </button>
      </div>
    </section>
  )
}
