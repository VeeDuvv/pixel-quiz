import { getMode } from '../data/modes'
import { resolveRoomPack } from '../lib/packs'
import { PixelCritter } from './PixelCritter'
import { useGameStore } from '../store/gameStore'

export function PlayerLobby() {
  const room = useGameStore((s) => s.room)
  const selfId = useGameStore((s) => s.selfId)
  const goHome = useGameStore((s) => s.goHome)

  if (!room) return null
  const pack = resolveRoomPack(room)
  const mode = getMode(room.modeId)

  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={goHome}>
          ← Leave
        </button>
        <p className="eyebrow">
          {mode.title} · joined via QR
        </p>
        <h2>Waiting for host…</h2>
        <p>
          Pack: <strong>{pack.title}</strong>
        </p>
      </header>

      <div className="lobby-list">
        {room.players.map((p) => (
          <div key={p.id} className={`lobby-player ${p.id === selfId ? 'is-you' : ''}`}>
            <PixelCritter id={p.critter} size={48} bounce={p.id === selfId} />
            <span>
              {p.name}
              {p.id === selfId ? ' (you)' : ''}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
