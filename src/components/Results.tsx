import { useEffect, useMemo, useRef } from 'react'
import { getMode } from '../data/modes'
import { progressLabel } from '../lib/scoring'
import {
  gameRewards,
  playerAccuracy,
  rankByAccuracy,
  rankPlayers,
} from '../lib/results'
import { useAuthStore } from '../store/authStore'
import { useInventoryStore } from '../store/inventoryStore'
import { PixelCritter } from './PixelCritter'
import { useGameStore } from '../store/gameStore'

export function Results() {
  const room = useGameStore((s) => s.room)
  const selfId = useGameStore((s) => s.selfId)
  const goHome = useGameStore((s) => s.goHome)
  const beginGames = useGameStore((s) => s.beginGames)
  const user = useAuthStore((s) => s.user)
  const awardCoins = useInventoryStore((s) => s.awardCoins)
  const awardPoints = useInventoryStore((s) => s.awardPoints)
  const inventory = useInventoryStore((s) => s.inventory)
  const awarded = useRef(false)

  const isMulti = Boolean(room && !room.solo && room.players.length > 1)
  const ranking = useMemo(() => (room ? rankPlayers(room) : []), [room])
  const accuracyRanking = useMemo(() => (room ? rankByAccuracy(room) : []), [room])
  const rounds = Math.max(1, room?.round ?? 1)
  const me = room?.players.find((p) => p.id === selfId)
  const myRank = ranking.findIndex((p) => p.id === selfId)
  const myAccuracy = me ? playerAccuracy(me, rounds) : 0
  const myAccRank = accuracyRanking.findIndex((p) => p.id === selfId)
  const above = myAccRank > 0 ? accuracyRanking[myAccRank - 1] : null
  const below =
    myAccRank >= 0 && myAccRank < accuracyRanking.length - 1
      ? accuracyRanking[myAccRank + 1]
      : null

  const lastReward = useMemo(() => {
    if (!room || !me) return null
    return gameRewards({
      rank: myRank < 0 ? ranking.length : myRank,
      playerCount: room.players.length,
      correctTotal: me.correctTotal ?? 0,
      rounds,
      multiplayer: isMulti,
      won: isMulti && myRank === 0,
    })
  }, [room, me, myRank, ranking.length, rounds, isMulti])

  useEffect(() => {
    if (!room || !user || !lastReward || awarded.current) return
    awardCoins(lastReward.coins)
    awardPoints(lastReward.points)
    awarded.current = true
  }, [room, user, lastReward, awardCoins, awardPoints])

  if (!room) return null

  const mode = getMode(room.modeId)
  const label = progressLabel(room.modeId)
  const second = ranking[1]
  const first = ranking[0]
  const third = ranking[2]

  return (
    <section className="screen panel-screen results">
      <header className="panel-header">
        <p className="eyebrow">{mode.title}</p>
        <h2>{isMulti ? 'Podium finish!' : 'Match report'}</h2>
        <p>
          {isMulti
            ? `Top three take the stage. Best ${label} wins.`
            : 'Your accuracy this run — see who sits above and below.'}
          {user && lastReward ? ` +${lastReward.points} pts · +${lastReward.coins}c` : ''}
        </p>
        {user ? (
          <p className="hint results-points-total">
            Lifetime points: <strong>{inventory?.points ?? 0}</strong>
          </p>
        ) : null}
      </header>

      {isMulti ? (
        <>
          <div className="podium" aria-label="Podium">
            {second ? (
              <div className={`podium-slot place-2 ${second.id === selfId ? 'is-you' : ''}`}>
                <div className="podium-char">
                  <PixelCritter id={second.critter} size={72} />
                </div>
                <div className="podium-block place-2">
                  <span className="podium-place">2</span>
                  <strong>{second.name}</strong>
                  <span>
                    {second.progress} {label}
                  </span>
                </div>
              </div>
            ) : (
              <div />
            )}

            {first ? (
              <div className={`podium-slot place-1 ${first.id === selfId ? 'is-you' : ''}`}>
                <div className="podium-char">
                  <PixelCritter id={first.critter} size={88} bounce />
                </div>
                <div className="podium-block place-1">
                  <span className="podium-place">1</span>
                  <strong>{first.name}</strong>
                  <span>
                    {first.progress} {label}
                  </span>
                </div>
              </div>
            ) : null}

            {third ? (
              <div className={`podium-slot place-3 ${third.id === selfId ? 'is-you' : ''}`}>
                <div className="podium-char">
                  <PixelCritter id={third.critter} size={72} />
                </div>
                <div className="podium-block place-3">
                  <span className="podium-place">3</span>
                  <strong>{third.name}</strong>
                  <span>
                    {third.progress} {label}
                  </span>
                </div>
              </div>
            ) : (
              <div />
            )}
          </div>

          {ranking.length > 3 ? (
            <ol className="standings">
              {ranking.slice(3).map((p, i) => (
                <li key={p.id} className={p.id === selfId ? 'is-you' : ''}>
                  <span className="rank">#{i + 4}</span>
                  <PixelCritter id={p.critter} size={44} />
                  <div className="standing-meta">
                    <strong>
                      {p.name}
                      {p.id === selfId ? ' (you)' : ''}
                    </strong>
                    <span>
                      {p.progress} {label} · {playerAccuracy(p, rounds)}% accuracy
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </>
      ) : (
        <div className="accuracy-report">
          <div className="accuracy-hero">
            {me ? <PixelCritter id={me.critter} size={96} bounce /> : null}
            <div>
              <p className="eyebrow">Your accuracy</p>
              <p className="accuracy-big">{myAccuracy}%</p>
              <p>
                {me?.correctTotal ?? 0} correct / {rounds} rounds
              </p>
            </div>
          </div>

          <div className="accuracy-ladder" aria-label="Accuracy neighbors">
            {above ? (
              <div className="accuracy-row is-above">
                <span className="acc-tag">Above</span>
                <PixelCritter id={above.critter} size={40} />
                <div>
                  <strong>{above.name}</strong>
                  <span>{playerAccuracy(above, rounds)}% accuracy</span>
                </div>
              </div>
            ) : (
              <div className="accuracy-row is-ghost">
                <span className="acc-tag">Above</span>
                <p>Nobody above you — top of the board!</p>
              </div>
            )}

            {me ? (
              <div className="accuracy-row is-you">
                <span className="acc-tag">You</span>
                <PixelCritter id={me.critter} size={48} bounce />
                <div>
                  <strong>{me.name} (you)</strong>
                  <span>
                    {myAccuracy}% · {me.progress} {label}
                  </span>
                </div>
              </div>
            ) : null}

            {below ? (
              <div className="accuracy-row is-below">
                <span className="acc-tag">Below</span>
                <PixelCritter id={below.critter} size={40} />
                <div>
                  <strong>{below.name}</strong>
                  <span>{playerAccuracy(below, rounds)}% accuracy</span>
                </div>
              </div>
            ) : (
              <div className="accuracy-row is-ghost">
                <span className="acc-tag">Below</span>
                <p>Nobody below — keep practicing!</p>
              </div>
            )}
          </div>

          {accuracyRanking.length > 1 ? (
            <ol className="standings">
              {accuracyRanking.map((p, i) => (
                <li key={p.id} className={p.id === selfId ? 'is-you' : ''}>
                  <span className="rank">#{i + 1}</span>
                  <PixelCritter id={p.critter} size={44} />
                  <div className="standing-meta">
                    <strong>
                      {p.name}
                      {p.id === selfId ? ' (you)' : ''}
                    </strong>
                    <span>
                      {playerAccuracy(p, rounds)}% · {p.correctTotal ?? 0} correct
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      )}

      <div className="panel-actions">
        {user ? (
          <button type="button" className="btn btn-ghost" onClick={beginGames}>
            More modes
          </button>
        ) : null}
        <button type="button" className="btn btn-primary" onClick={goHome}>
          Back to title
        </button>
      </div>
    </section>
  )
}
