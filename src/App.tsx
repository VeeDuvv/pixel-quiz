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
