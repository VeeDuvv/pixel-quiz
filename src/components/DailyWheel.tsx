import { useMemo, useState } from 'react'
import { WHEEL_PRIZES } from '../data/wheel'
import { useInventoryStore } from '../store/inventoryStore'
import { useGameStore } from '../store/gameStore'

export function DailyWheel() {
  const goHome = useGameStore((s) => s.goHome)
  const beginGames = useGameStore((s) => s.beginGames)
  const inventory = useInventoryStore((s) => s.inventory)
  const canSpinWheel = useInventoryStore((s) => s.canSpinWheel)
  const spinWheel = useInventoryStore((s) => s.spinWheel)

  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const canSpin = canSpinWheel()
  const slices = useMemo(() => WHEEL_PRIZES, [])
  const sliceAngle = 360 / slices.length

  const onSpin = () => {
    if (spinning) return
    const outcome = spinWheel()
    if (!outcome.ok) {
      setError(outcome.error)
      return
    }
    setError(null)
    setSpinning(true)
    setResult(null)

    const index = slices.findIndex(
      (p) => p.label === outcome.prize.label && p.kind === outcome.prize.kind,
    )
    const prizeIndex = index >= 0 ? index : 0
    const target =
      360 * 5 + (360 - prizeIndex * sliceAngle - sliceAngle / 2) + Math.random() * 8 - 4
    setRotation((prev) => prev + target)

    window.setTimeout(() => {
      setSpinning(false)
      setResult(outcome.message)
    }, 4200)
  }

  return (
    <section className="screen panel-screen wheel-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={beginGames}>
          ← Games
        </button>
        <h2>Daily wheel</h2>
        <p>One free spin each day — coins or characters. Balance: {inventory?.coins ?? 0}c</p>
      </header>

      <div className="wheel-stage">
        <div className="wheel-pointer" aria-hidden />
        <div
          className={`wheel-disc ${spinning ? 'is-spinning' : ''}`}
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          {slices.map((prize, i) => (
            <div
              key={`${prize.label}-${i}`}
              className="wheel-slice"
              style={{
                transform: `rotate(${i * sliceAngle}deg)`,
                background: i % 2 === 0 ? '#f0c75e' : '#e07a3a',
              }}
            >
              <span style={{ transform: `rotate(${sliceAngle / 2}deg)` }}>{prize.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-actions" style={{ justifyContent: 'center' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onSpin}
          disabled={!canSpin || spinning}
        >
          {spinning ? 'Spinning…' : canSpin ? 'Spin now' : 'Come back tomorrow'}
        </button>
      </div>

      {error ? <p className="error">{error}</p> : null}
      {result ? <p className="shop-toast">{result}</p> : null}

      <div className="panel-actions">
        <button type="button" className="text-btn" onClick={goHome}>
          Home
        </button>
      </div>
    </section>
  )
}
