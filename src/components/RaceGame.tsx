import { useEffect, useState } from 'react'
import { getMode, normalizeModeId } from '../data/modes'
import { choiceKey } from '../lib/customPacks'
import { hasPendingActions } from '../lib/modeActions'
import { isLiveQuizPlayer } from '../lib/modeWorld'
import { resolveRoomPack } from '../lib/packs'
import { isCorrectChoice } from '../lib/questions'
import {
  challengeEveryFor,
  feedbackFor,
  QUESTION_MS,
  roundLimitFor,
} from '../lib/scoring'
import { useGameStore } from '../store/gameStore'
import { ChallengeOverlay } from './ChallengeOverlay'
import { ModeActionOverlay } from './modes/ModeActionOverlay'
import { ModeStage } from './modes/ModeStage'

export function RaceGame() {
  const room = useGameStore((s) => s.room)
  const selfId = useGameStore((s) => s.selfId)
  const isHost = useGameStore((s) => s.isHost)
  const isSolo = useGameStore((s) => s.isSolo)
  const lastFeedback = useGameStore((s) => s.lastFeedback)
  const submitAnswer = useGameStore((s) => s.submitAnswer)
  const submitModeAction = useGameStore((s) => s.submitModeAction)
  const advanceIfHost = useGameStore((s) => s.advanceIfHost)
  const quitGame = useGameStore((s) => s.quitGame)
  const [now, setNow] = useState(Date.now())

  const answeredKey =
    room?.players
      .map((p) => `${p.id}:${p.answeredThisRound ? 1 : 0}:${p.pendingAction}:${p.lives}`)
      .join('|') ?? ''
  const challengeId = room?.challenge?.id ?? null
  const pendingKey = room?.players.map((p) => p.pendingAction).join('|') ?? ''

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 200)
    return () => window.clearInterval(id)
  }, [])

  // Auto-skip stuck bonus actions after a few seconds.
  useEffect(() => {
    if (!room) return
    const me = room.players.find((p) => p.id === selfId)
    if (!me || me.pendingAction === 'none') return
    const timer = window.setTimeout(() => {
      const current = useGameStore.getState().room
      const still = current?.players.find((p) => p.id === selfId)
      if (still && still.pendingAction !== 'none') {
        useGameStore.getState().submitModeAction('skip')
      }
    }, 9000)
    return () => window.clearTimeout(timer)
  }, [pendingKey, selfId, room?.questionIndex])

  // Advance when everyone ready (no open bonus picks / challenges).
  useEffect(() => {
    if (!room || !isHost || room.phase !== 'playing' || room.challenge) return
    if (hasPendingActions(room.players)) return
    const mode = normalizeModeId(room.modeId)
    const active = room.players.filter((p) => {
      if (!isLiveQuizPlayer(p)) return false
      return mode === 'arena-brawl' || mode === 'tower-guard' ? (p.lives ?? 0) > 0 : true
    })
    const humans = room.players.filter(isLiveQuizPlayer)
    const pool = active.length ? active : humans
    const allAnswered = pool.length > 0 && pool.every((p) => p.answeredThisRound)
    if (!allAnswered) return
    const timer = window.setTimeout(() => advanceIfHost(), 900)
    return () => window.clearTimeout(timer)
  }, [answeredKey, challengeId, pendingKey, room?.phase, room?.questionIndex, isHost, advanceIfHost, room])

  useEffect(() => {
    if (!room || !isHost || room.phase !== 'playing' || room.questionEndsAt == null) return
    if (room.challenge || hasPendingActions(room.players)) return
    const delay = Math.max(0, room.questionEndsAt - Date.now()) + 200
    const timer = window.setTimeout(() => advanceIfHost(), delay)
    return () => window.clearTimeout(timer)
  }, [room?.questionIndex, room?.questionEndsAt, room?.phase, challengeId, pendingKey, isHost, advanceIfHost, room])

  useEffect(() => {
    if (!room?.challenge || !isHost) return
    const challenge = room.challenge
    const delay = Math.max(0, challenge.endsAt - Date.now()) + 80
    const timer = window.setTimeout(() => {
      const current = useGameStore.getState().room
      if (current?.challenge?.id === challenge.id) {
        useGameStore.getState().completeChallenge(false)
      }
    }, delay)
    return () => window.clearTimeout(timer)
  }, [challengeId, isHost, room?.challenge])

  if (!room) return null

  const pack = resolveRoomPack(room)
  const mode = getMode(room.modeId)
  const question = pack.questions[room.questionIndex]
  if (!question) return null

  const me = room.players.find((p) => p.id === selfId)
  const modeId = normalizeModeId(room.modeId)
  const eliminated =
    Boolean(me) &&
    (modeId === 'arena-brawl' || modeId === 'tower-guard') &&
    (me?.lives ?? 0) <= 0
  const answered = Boolean(me?.answeredThisRound)
  const picking = Boolean(me && me.pendingAction !== 'none')
  const canAnswer = Boolean(me) && !eliminated && !picking
  const myChallenge = room.challenge?.forPlayerId === selfId ? room.challenge : null
  const remainingMs = room.questionEndsAt ? Math.max(0, room.questionEndsAt - now) : 0
  const timerPct = (remainingMs / QUESTION_MS) * 100
  const showReveal =
    remainingMs === 0 ||
    ((isHost || isSolo) &&
      room.players.filter(isLiveQuizPlayer).every((p) => p.answeredThisRound))

  const every = challengeEveryFor(room.modeId)
  const correctTotal = me?.correctTotal ?? 0
  const untilChallenge =
    correctTotal > 0 && correctTotal % every === 0 ? 0 : every - (correctTotal % every)
  const maxRounds = roundLimitFor(room.modeId)

  return (
    <section className="screen play-screen">
      <header className="play-header">
        <div>
          <p className="eyebrow">
            {isSolo ? 'Solo · ' : ''}
            {mode.title} · Round {room.round}/{maxRounds}
          </p>
          <h2>
            {eliminated
              ? 'You are out!'
              : picking
                ? 'Bonus action!'
                : canAnswer
                  ? 'Answer fast!'
                  : 'Host view'}
          </h2>
          {me ? (
            <p className="challenge-meter">
              {me.lastEvent || mode.blurb}
              {canAnswer ? ` · Bonus in ${untilChallenge === 0 ? '!' : untilChallenge}` : ''}
            </p>
          ) : null}
        </div>
        <div className="play-header-right">
          <button
            type="button"
            className="finish-flag-btn btn btn-tiny btn-primary"
            onClick={quitGame}
            title="Quit game"
          >
            <span aria-hidden>⚑</span> Quit
          </button>
          <div className="timer-block">
            <span>{Math.ceil(remainingMs / 1000)}s</span>
            <div className="timer-bar">
              <i style={{ width: `${timerPct}%` }} />
            </div>
          </div>
        </div>
      </header>

      <ModeStage
        modeId={room.modeId}
        players={room.players}
        selfId={selfId}
        modeState={room.modeState}
      />

      <div className="question-panel">
        <p className="prompt">{question.prompt}</p>
        <div className={`choices ${question.choices.length > 4 ? 'many' : ''}`}>
          {question.choices.map((choice, index) => {
            const isCorrect = isCorrectChoice(question, index)
            const revealClass = showReveal
              ? isCorrect
                ? 'is-correct'
                : 'is-dim'
              : ''
            return (
              <button
                key={`${index}-${choice}`}
                type="button"
                className={`choice color-${index % 8} ${revealClass}`}
                disabled={!canAnswer || answered || remainingMs === 0 || Boolean(myChallenge)}
                onClick={() => submitAnswer(index)}
              >
                <span className="choice-key">{choiceKey(index)}</span>
                <span>{choice}</span>
              </button>
            )
          })}
        </div>

        {room.challenge && room.challenge.forPlayerId !== selfId ? (
          <p className="hint">
            {room.players.find((p) => p.id === room.challenge!.forPlayerId)?.name ?? 'Someone'} is on a
            bonus challenge…
          </p>
        ) : picking ? (
          <p className="hint">Finish your bonus action above…</p>
        ) : eliminated ? (
          <p className="hint">You are out — watch the rest of the match.</p>
        ) : isHost && !isSolo && !canAnswer ? (
          <p className="hint">
            {room.players.filter((p) => p.answeredThisRound).length}/{room.players.length} answered
            {showReveal ? ' · advancing…' : ''}
          </p>
        ) : lastFeedback ? (
          <p className={`feedback is-${lastFeedback}`}>
            {me?.lastEvent || feedbackFor(room.modeId, lastFeedback === 'correct')}
          </p>
        ) : answered ? (
          <p className="hint">Locked in. Waiting for the round…</p>
        ) : (
          <p className="hint">{mode.blurb}</p>
        )}
      </div>

      {me && me.pendingAction !== 'none' ? (
        <ModeActionOverlay
          modeId={room.modeId}
          me={me}
          rivals={room.players.filter((p) => p.id !== selfId)}
          customers={room.modeState?.customers ?? []}
          onAction={submitModeAction}
        />
      ) : null}

      {myChallenge ? <ChallengeOverlay challenge={myChallenge} /> : null}
    </section>
  )
}
