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
        <p className="eyebrow">classroom · party · practice</p>
        <h1 className="title-mark">Quest Quiz</h1>
        <p className="lede">
          Write a quiz once. Play it in modes built around chests, cafes, factories, towers, and arena fights.
        </p>
        <div className="cta-row">
          <button type="button" className="btn btn-ghost" onClick={beginJoin}>
            Join with QR
          </button>
          {user ? (
            <>
              <button type="button" className="btn btn-primary" onClick={beginGames}>
                Play
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginCreatePack}>
                Create
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginWheel}>
                Wheel
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginCollection}>
                Characters
              </button>
              <button type="button" className="btn btn-ghost" onClick={beginShop}>
                Shop
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => openAuth('signup')}>
              Sign up
            </button>
          )}
        </div>
        <p className="hint">
          {user
            ? `Signed in as ${user.username}`
            : 'Sign in to create quizzes, play solo, and collect characters.'}
        </p>
      </div>
    </section>
  )
}
