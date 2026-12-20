import { useEffect, useState } from 'react'
import { getMode } from '../data/modes'
import { isLocalOnlyOrigin, makeJoinQrDataUrl } from '../lib/joinQr'
import { resolveRoomPack } from '../lib/packs'
import { PixelCritter } from './PixelCritter'
import { useGameStore } from '../store/gameStore'

export function HostLobby() {
  const room = useGameStore((s) => s.room)
  const startGame = useGameStore((s) => s.startGame)
  const goHome = useGameStore((s) => s.goHome)
  const [qrUrl, setQrUrl] = useState<string | null>(null)
  const [joinUrl, setJoinUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!room) return
    let alive = true
    void makeJoinQrDataUrl(room.code).then(({ dataUrl, joinUrl: url }) => {
      if (!alive) return
      setQrUrl(dataUrl)
      setJoinUrl(url)
    })
    return () => {
      alive = false
    }
  }, [room?.code])

  if (!room) return null
  const pack = resolveRoomPack(room)
  const mode = getMode(room.modeId)
  const localOnly = joinUrl ? isLocalOnlyOrigin(joinUrl) : false

  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={goHome}>
          ← Leave lobby
        </button>
        <p className="eyebrow">{mode.title} · scan to join</p>
        <h2>Code {room.code}</h2>
        <p>
          Pack: <strong>{pack.title}</strong> · Friends must be on the <strong>same Wi‑Fi</strong>,
          then scan this QR or type the code on Join.
        </p>
      </header>

      <div className="qr-host-block">
        <p className="qr-room-code" aria-label="Room code">
          {room.code}
        </p>
        {qrUrl ? (
          <img className="qr-host-image" src={qrUrl} alt="Join QR code" />
        ) : (
          <div className="qr-host-placeholder">Making QR…</div>
        )}
        {joinUrl ? <p className="qr-join-url">{joinUrl}</p> : null}
        {localOnly ? (
          <p className="error">
            This QR still says localhost, so phones can’t open it. Restart with `npm run dev` and
            open the app using your computer’s Wi‑Fi address (shown in the terminal).
          </p>
        ) : (
          <p className="hint">Keep this lobby open while friends join.</p>
        )}
      </div>

      <div className="lobby-list">
        {room.players.map((p) => (
          <div key={p.id} className="lobby-player">
            <PixelCritter id={p.critter} size={48} bounce />
            <span>{p.name}</span>
          </div>
        ))}
        <p className="hint">Waiting for more players is optional — you can start with just you.</p>
      </div>

      <div className="panel-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={startGame}
          disabled={room.players.length === 0}
        >
          Start {mode.title} ({room.players.length})
        </button>
      </div>
    </section>
  )
}
