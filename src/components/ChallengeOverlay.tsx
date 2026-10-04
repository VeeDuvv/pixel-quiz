import { useEffect, useRef, useState } from 'react'
import type { ChallengeState } from '../types'
import { useGameStore } from '../store/gameStore'

interface Props {
  challenge: ChallengeState
}

export function ChallengeOverlay({ challenge }: Props) {
  const updateChallengeProgress = useGameStore((s) => s.updateChallengeProgress)
  const completeChallenge = useGameStore((s) => s.completeChallenge)
  const [now, setNow] = useState(Date.now())
  const holding = useRef(false)
  const holdTimer = useRef<number | null>(null)

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (now < challenge.endsAt) return
    completeChallenge(false)
  }, [now, challenge.endsAt, completeChallenge])

  useEffect(() => {
    return () => {
      if (holdTimer.current != null) window.clearInterval(holdTimer.current)
    }
  }, [])

  const remaining = Math.max(0, Math.ceil((challenge.endsAt - now) / 1000))
  const pct = Math.min(100, (challenge.progress / challenge.target) * 100)

  function startHold() {
    if (challenge.kind !== 'hold-steady' || holding.current) return
    holding.current = true
    holdTimer.current = window.setInterval(() => {
      updateChallengeProgress(1)
    }, 100)
  }

  function endHold() {
    if (challenge.kind !== 'hold-steady') return
    holding.current = false
    if (holdTimer.current != null) {
      window.clearInterval(holdTimer.current)
      holdTimer.current = null
    }
  }

  return (
    <div className="challenge-overlay" role="dialog" aria-label={challenge.title}>
      <div className="challenge-card">
        <p className="eyebrow">Bonus challenge · {remaining}s</p>
        <h3>{challenge.title}</h3>
        <p className="challenge-blurb">{challenge.blurb}</p>

        <div className="challenge-bar">
          <i style={{ width: `${pct}%` }} />
        </div>
        <p className="challenge-progress">
          {challenge.progress}/{challenge.target}
        </p>

        {challenge.kind === 'tap-rush' ? (
          <button
            type="button"
            className="btn btn-primary challenge-tap"
            onClick={() => updateChallengeProgress(1)}
          >
            TAP!
          </button>
        ) : null}

        {challenge.kind === 'hold-steady' ? (
          <button
            type="button"
            className="btn btn-primary challenge-hold"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onPointerCancel={endHold}
          >
            Hold me…
          </button>
        ) : null}

        {challenge.kind === 'color-pick' && challenge.options ? (
          <div className="challenge-colors">
            {challenge.options.map((color) => (
              <button
                key={color}
                type="button"
                className="challenge-swatch"
                style={{ background: color }}
                aria-label={`Pick ${color}`}
                onClick={() => completeChallenge(color === challenge.color)}
              />
            ))}
            <div
              className="challenge-target-swatch"
              style={{ background: challenge.color }}
              aria-hidden
            />
            <span className="challenge-match-label">Match this</span>
          </div>
        ) : null}

        <button type="button" className="btn btn-ghost btn-tiny" onClick={() => completeChallenge(false)}>
          Skip
        </button>
      </div>
    </div>
  )
}
