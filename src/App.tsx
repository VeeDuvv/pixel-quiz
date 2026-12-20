import { useEffect } from 'react'
import { AuthModal } from './components/AuthModal'
import { Collection } from './components/Collection'
import { CreatePack } from './components/CreatePack'
import { DailyWheel } from './components/DailyWheel'
import { GamesHub } from './components/GamesHub'
import { Home } from './components/Home'
import { HostLobby } from './components/HostLobby'
import { HostSetup } from './components/HostSetup'
import { JoinScreen } from './components/JoinScreen'
import { PlayerLobby } from './components/PlayerLobby'
import { RaceGame } from './components/RaceGame'
import { Results } from './components/Results'
import { Shop } from './components/Shop'
import { SoloSetup } from './components/SoloSetup'
import { TopBar } from './components/TopBar'
import { clearJoinQuery, readJoinCodeFromLocation } from './lib/joinQr'
import { useAuthStore } from './store/authStore'
import { useInventoryStore } from './store/inventoryStore'
import { useGameStore } from './store/gameStore'

export default function App() {
  const phase = useGameStore((s) => s.phase)
  const user = useAuthStore((s) => s.user)
  const hydrate = useInventoryStore((s) => s.hydrate)
  const setJoinCode = useGameStore((s) => s.setJoinCode)
  const beginJoin = useGameStore((s) => s.beginJoin)

  useEffect(() => {
    hydrate(user?.id ?? null)
  }, [user?.id, hydrate])

  // Dev helper: ?addCoins=2000 (or one-shot local grant) so shop testing works in any tab.
  useEffect(() => {
    if (!user) return
    const params = new URLSearchParams(window.location.search)
    const fromQuery = Number(params.get('addCoins'))
    const flagKey = `pixel-quiz-add-coins:${user.id}:2000`
    const shouldGrantQuery = Number.isFinite(fromQuery) && fromQuery > 0
    const shouldGrantOnce = !localStorage.getItem(flagKey)

    if (shouldGrantQuery) {
      useInventoryStore.getState().awardCoins(Math.floor(fromQuery))
      params.delete('addCoins')
      const qs = params.toString()
      window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
      return
    }

    if (shouldGrantOnce) {
      localStorage.setItem(flagKey, '1')
      useInventoryStore.getState().awardCoins(2000)
    }
  }, [user])

  useEffect(() => {
    const code = readJoinCodeFromLocation()
    if (!code) return
    setJoinCode(code)
    beginJoin()
    clearJoinQuery()
  }, [setJoinCode, beginJoin])

  return (
    <div className="app-shell">
      <TopBar />
      <main className="app-main">
        {phase === 'home' && <Home />}
        {phase === 'games' && <GamesHub />}
        {phase === 'shop' && <Shop />}
        {phase === 'collection' && <Collection />}
        {phase === 'create-pack' && <CreatePack />}
        {phase === 'solo-setup' && <SoloSetup />}
        {phase === 'wheel' && <DailyWheel />}
        {phase === 'host-setup' && <HostSetup />}
        {phase === 'host-lobby' && <HostLobby />}
        {phase === 'join' && <JoinScreen />}
        {phase === 'player-lobby' && <PlayerLobby />}
        {phase === 'playing' && <RaceGame />}
        {phase === 'results' && <Results />}
      </main>
      <AuthModal />
    </div>
  )
}
