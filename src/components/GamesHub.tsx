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
        <h2>Play hub</h2>
        <p>Play a game you made, go solo, spin the wheel, or host friends.</p>
      </header>

      <div className="hub-actions">
        <button type="button" className="hub-tile hub-create" onClick={beginCreatePack}>
          <strong>Make a game</strong>
          <span>Write your own questions, then play them in any mode.</span>
        </button>
        <button type="button" className="hub-tile hub-solo" onClick={beginSoloSetup}>
          <strong>Solo game</strong>
          <span>Practice alone with your pack and a game mode.</span>
        </button>
        <button type="button" className="hub-tile hub-wheel" onClick={beginWheel}>
          <strong>Daily wheel</strong>
          <span>{canSpin ? 'Free spin ready today!' : 'Already spun — come back tomorrow.'}</span>
        </button>
      </div>

      <h3 className="shop-heading">Your games</h3>
      {myGames.length === 0 ? (
        <div className="empty-box">
          <p>No custom games yet. Make one, then play it in Chest Quest, Cafe Rush, and more.</p>
          <button type="button" className="btn btn-primary" onClick={beginCreatePack}>
            Make a game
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

      <h3 className="shop-heading">Multiplayer modes</h3>
      <p className="hint">Pick a mode, then choose your own game pack (or a shop pack) to play.</p>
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
