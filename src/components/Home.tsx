import { useAuthStore } from '../store/authStore'
import { useGameStore } from '../store/gameStore'

export function Home() {
  const user = useAuthStore((s) => s.user)
  const openAuth = useAuthStore((s) => s.openAuth)
  const beginJoin = useGameStore((s) => s.beginJoin)
  const beginGames = useGameStore((s) => s.beginGames)
  const beginShop = useGameStore((s) => s.beginShop)
  const beginCollection = useGameStore((s) => s.beginCollection)
  const beginCreatePack = useGameStore((s) => s.beginCreatePack)
  const beginWheel = useGameStore((s) => s.beginWheel)

  return (
    <section className="screen home">
      <div className="home-sky" aria-hidden />
      <div className="home-water" aria-hidden />
      <div className="home-pier" aria-hidden />

      <div className="home-content">
        <p className="eyebrow">party quiz</p>
        <h1 className="title-mark">Quest Quiz</h1>
        <p className="lede">
          Make your own quiz, then play unique modes — open chests, run a cafe, build a factory, defend towers, or brawl in the arena!
        </p>
        <div className="cta-row">
          <button type="button" className="btn btn-ghost" onClick={beginJoin}>
            Scan QR to join
          </button>
          {user ? (
            <>
              <button type="button" className="btn btn-primary" onClick={beginGames}>
                Play hub
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginCreatePack}>
                Make a game
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginWheel}>
                Daily wheel
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginCollection}>
                My characters
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginShop}>
                Shop
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => openAuth('signup')}>
              Sign up free
            </button>
          )}
        </div>
        <p className="hint">
          {user
            ? `Hi ${user.username}! Create a quiz, then play it solo or host a mode.`
            : 'Accounts can create games, play solo, and spin the daily wheel.'}
        </p>
      </div>
    </section>
  )
}
