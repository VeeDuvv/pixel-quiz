import { useCallback, useEffect, useState } from 'react'
import { FREE_CRITTER_IDS } from '../data/critters'
import { clearJoinQuery, readJoinCodeFromLocation } from '../lib/joinQr'
import { useAuthStore } from '../store/authStore'
import { useInventoryStore } from '../store/inventoryStore'
import { useGameStore } from '../store/gameStore'
import { CharacterPicker } from './CharacterPicker'
import { QrScanner } from './QrScanner'
import type { CritterId } from '../types'

export function JoinScreen() {
  const user = useAuthStore((s) => s.user)
  const joinCode = useGameStore((s) => s.joinCode)
  const joinName = useGameStore((s) => s.joinName)
  const joinCritter = useGameStore((s) => s.joinCritter)
  const setJoinCode = useGameStore((s) => s.setJoinCode)
  const setJoinName = useGameStore((s) => s.setJoinName)
  const setJoinCritter = useGameStore((s) => s.setJoinCritter)
  const joinRoom = useGameStore((s) => s.joinRoom)
  const goHome = useGameStore((s) => s.goHome)
  const ownsCritter = useInventoryStore((s) => s.ownsCritter)
  const [error, setError] = useState<string | null>(null)
  const [scanned, setScanned] = useState(() => Boolean(joinCode))

  useEffect(() => {
    if (joinCode) setScanned(true)
  }, [joinCode])

  useEffect(() => {
    const fromUrl = readJoinCodeFromLocation()
    if (!fromUrl) return
    setJoinCode(fromUrl)
    setScanned(true)
    clearJoinQuery()
  }, [setJoinCode])

  const onSelect = (id: CritterId) => {
    if (!user && !FREE_CRITTER_IDS.includes(id)) return
    setJoinCritter(id)
  }

  const onScanned = useCallback(
    (code: string) => {
      setJoinCode(code)
      setScanned(true)
      setError(null)
    },
    [setJoinCode],
  )

  const [joining, setJoining] = useState(false)

  const onJoin = async () => {
    if (!joinCode) {
      setError('Scan the host’s QR code first.')
      return
    }
    if (!joinName.trim()) {
      setError('Enter a nickname first.')
      return
    }
    if (user && !ownsCritter(joinCritter)) {
      setError('Pick a character you own.')
      return
    }
    setJoining(true)
    setError(null)
    const result = await joinRoom()
    setJoining(false)
    if (!result.ok) setError(result.error)
  }

  return (
    <section className="screen panel-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={goHome}>
          ← Back
        </button>
        <h2>Join a game</h2>
        <p>Scan the host’s QR, pick a character, then jump in.</p>
      </header>

      {!scanned || !joinCode ? (
        <QrScanner onCode={onScanned} />
      ) : (
        <div className="qr-scanned-banner">
          <p>
            Code <strong>{joinCode}</strong> · ✓ Ready to join
          </p>
          <button
            type="button"
            className="btn btn-tiny btn-ghost"
            onClick={() => {
              setScanned(false)
              setJoinCode('')
            }}
          >
            Scan again
          </button>
        </div>
      )}

      <div className="form-stack">
        <label>
          Nickname
          <input
            value={joinName}
            onChange={(e) => setJoinName(e.target.value)}
            placeholder="Captain Nova"
            maxLength={14}
          />
        </label>
      </div>

      <CharacterPicker
        selected={
          !user && !FREE_CRITTER_IDS.includes(joinCritter) ? 'sprout' : joinCritter
        }
        onSelect={onSelect}
        onlyOwned
        title="Choose your character"
      />
      {!user ? (
        <p className="hint">Guests can use free starters. Sign up to unlock animals & monsters.</p>
      ) : null}

      {error ? <p className="error">{error}</p> : null}

      <button
        type="button"
        className="btn btn-primary"
        onClick={() => void onJoin()}
        disabled={!joinCode || joining}
      >
        {joining ? 'Connecting…' : 'Join lobby'}
      </button>
    </section>
  )
}
