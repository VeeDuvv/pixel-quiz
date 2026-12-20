import { useAuthStore } from '../store/authStore'
import { useInventoryStore } from '../store/inventoryStore'
import { useGameStore } from '../store/gameStore'

export function TopBar() {
  const user = useAuthStore((s) => s.user)
  const openAuth = useAuthStore((s) => s.openAuth)
  const logOut = useAuthStore((s) => s.logOut)
  const inventory = useInventoryStore((s) => s.inventory)
  const goHome = useGameStore((s) => s.goHome)
  const beginGames = useGameStore((s) => s.beginGames)
  const beginShop = useGameStore((s) => s.beginShop)
  const beginCollection = useGameStore((s) => s.beginCollection)
  const beginCreatePack = useGameStore((s) => s.beginCreatePack)
  const beginWheel = useGameStore((s) => s.beginWheel)
  const quitGame = useGameStore((s) => s.quitGame)
  const phase = useGameStore((s) => s.phase)
  const inMatch =
    phase === 'playing' ||
    phase === 'host-lobby' ||
    phase === 'player-lobby' ||
    phase === 'results'

  return (
    <header className="top-bar">
      <button
        type="button"
        className="top-bar-brand text-btn"
        onClick={() => {
          // Leaving mid-match via the brand still finishes so rewards pay out.
          if (phase === 'playing') quitGame()
          else goHome()
        }}
      >
        <span className="top-dot" aria-hidden />
        <span>Quest Quiz</span>
      </button>

      <div className="top-bar-actions">
        {inMatch ? (
          <button
            type="button"
            className="btn btn-tiny btn-primary finish-flag-btn"
            onClick={quitGame}
            title="Quit game"
          >
            <span aria-hidden>⚑</span> Finish / Quit
          </button>
        ) : null}

        {user ? (
          <>
            {!inMatch ? (
              <>
                <button type="button" className="btn btn-tiny btn-ghost" onClick={beginGames}>
                  Play
                </button>
                <button type="button" className="btn btn-tiny btn-ghost" onClick={beginCreatePack}>
                  Create
                </button>
                <button type="button" className="btn btn-tiny btn-ghost" onClick={beginWheel}>
                  Wheel
                </button>
                <button type="button" className="btn btn-tiny btn-ghost" onClick={beginCollection}>
                  Characters
                </button>
                <button type="button" className="btn btn-tiny btn-ghost" onClick={beginShop}>
                  Shop
                </button>
              </>
            ) : null}
            <span className="points-pill" title="Lifetime points from finishing games">
              {inventory?.points ?? 0} pts
            </span>
            <span className="coin-pill" title="Coins">
              {inventory?.coins ?? 0}c
            </span>
            <span className="top-user">
              <strong>{user.username}</strong>
            </span>
            {!inMatch ? (
              <button type="button" className="btn btn-tiny btn-ghost" onClick={logOut}>
                Log out
              </button>
            ) : null}
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-tiny btn-ghost"
              onClick={() => openAuth('login')}
            >
              Log in
            </button>
            <button
              type="button"
              className="btn btn-tiny btn-primary"
              onClick={() => openAuth('signup')}
            >
              Sign up
            </button>
          </>
        )}
      </div>
    </header>
  )
}
