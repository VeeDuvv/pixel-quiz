import { TRACK_LENGTH } from '../store/gameStore'
import type { Player } from '../types'
import { PixelCritter } from './PixelCritter'

interface Props {
  players: Player[]
  selfId: string
}

export function RaceTrack({ players, selfId }: Props) {
  const ordered = [...players].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="race-track" aria-label="Race progress">
      <div className="track-sky" />
      <div className="track-water" />
      {ordered.map((p) => {
        const pct = (p.progress / TRACK_LENGTH) * 100
        return (
          <div key={p.id} className={`lane ${p.id === selfId ? 'is-you' : ''}`}>
            <div className="lane-plank" />
            <div className="racer" style={{ left: `min(calc(${pct}% - 20px), calc(100% - 48px))` }}>
              <PixelCritter
                id={p.critter}
                size={36}
                mood={p.lastCorrect === true ? 'happy' : p.lastCorrect === false ? 'sad' : 'idle'}
              />
              <span className="racer-name">{p.name}</span>
            </div>
            <div className="finish-flag" aria-hidden>
              ▮
            </div>
          </div>
        )
      })}
    </div>
  )
}
