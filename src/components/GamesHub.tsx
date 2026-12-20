import { useMemo } from 'react'
import { GAME_MODES } from '../data/modes'
import { listCustomPacks } from '../lib/customPacks'
import { useAuthStore } from '../store/authStore'
import { useInventoryStore } from '../store/inventoryStore'
import { useGameStore } from '../store/gameStore'

export function GamesHub() {
  const user = useAuthStore((s) => s.user)
  const goHome = useGameStore((s) => s.goHome)
  const beginHostSetup = useGameStore((s) => s.beginHostSetup)
  const beginShop = useGameStore((s) => s.beginShop)
  const beginCollection = useGameStore((s) => s.beginCollection)
  const beginCreatePack = useGameStore((s) => s.beginCreatePack)
  const beginSoloSetup = useGameStore((s) => s.beginSoloSetup)
  const beginPlayMyGame = useGameStore((s) => s.beginPlayMyGame)
  const beginWheel = useGameStore((s) => s.beginWheel)
  const canSpin = useInventoryStore((s) => s.canSpinWheel())

  const myGames = useMemo(() => (user ? listCustomPacks(user.id) : []), [user])

  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={goHome}>
          ← Back
        </button>
        <h2>Play</h2>
        <p>Your quizzes, solo runs, daily wheel, and hosted modes.</p>
      </header>

      <div className="hub-actions">
        <button type="button" className="hub-tile hub-create" onClick={beginCreatePack}>
          <strong>Create</strong>
          <span>Build a question pack and use it in any mode.</span>
        </button>
        <button type="button" className="hub-tile hub-solo" onClick={beginSoloSetup}>
          <strong>Solo</strong>
          <span>One player, one pack, one mode.</span>
        </button>
        <button type="button" className="hub-tile hub-wheel" onClick={beginWheel}>
          <strong>Daily wheel</strong>
          <span>{canSpin ? 'One free spin available today.' : 'Already used — resets tomorrow.'}</span>
        </button>
      </div>

      <h3 className="shop-heading">Your games</h3>
      {myGames.length === 0 ? (
        <div className="empty-box">
          <p>No custom packs yet. Create one to play across modes.</p>
          <button type="button" className="btn btn-primary" onClick={beginCreatePack}>
            Create
          </button>
        </div>
      ) : (
        <div className="shop-grid">
          {myGames.map((pack) => (
            <div key={pack.id} className="shop-card is-owned">
              <strong>{pack.title}</strong>
              <span>{pack.blurb}</span>
              <em>{pack.questions.length} questions · yours</em>
              <div className="mini-actions">
                <button
                  type="button"
                  className="btn btn-tiny btn-primary"
                  onClick={() => beginPlayMyGame(pack.id, 'solo')}
                >
                  Play solo
                </button>
                <button
                  type="button"
                  className="btn btn-tiny btn-ghost"
                  onClick={() => beginPlayMyGame(pack.id, 'host')}
                >
                  Host mode
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h3 className="shop-heading">Modes</h3>
      <p className="hint">Host a mode, then pick a pack to play with.</p>
      <div className="mode-grid">
        {GAME_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className="mode-card"
            style={{ ['--mode-accent' as string]: mode.accent }}
            onClick={() => beginHostSetup(mode.id)}
          >
            <span className="mode-tag">{mode.tag}</span>
            <strong>{mode.title}</strong>
            <span>{mode.blurb}</span>
          </button>
        ))}
      </div>

      <div className="panel-actions">
        <button type="button" className="btn btn-ghost" onClick={beginCollection}>
          Characters
        </button>
        <button type="button" className="btn btn-ghost" onClick={beginShop}>
          Shop
        </button>
      </div>
    </section>
  )
}
