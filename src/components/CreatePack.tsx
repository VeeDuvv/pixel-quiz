import { useMemo, useState } from 'react'
import {
  MAX_ANSWERS,
  MIN_ANSWERS,
  choiceKey,
  deleteCustomPack,
  emptyDraftQuestion,
  listCustomPacks,
  saveCustomPack,
  type DraftQuestion,
} from '../lib/customPacks'
import { useAuthStore } from '../store/authStore'
import { useGameStore } from '../store/gameStore'

export function CreatePack() {
  const user = useAuthStore((s) => s.user)
  const goHome = useGameStore((s) => s.goHome)
  const beginGames = useGameStore((s) => s.beginGames)
  const beginPlayMyGame = useGameStore((s) => s.beginPlayMyGame)
  const setSelectedPackId = useGameStore((s) => s.setSelectedPackId)

  const [title, setTitle] = useState('')
  const [blurb, setBlurb] = useState('')
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    emptyDraftQuestion(),
    emptyDraftQuestion(),
    emptyDraftQuestion(),
    emptyDraftQuestion(),
  ])
  const [error, setError] = useState<string | null>(null)
  const [savedNote, setSavedNote] = useState<string | null>(null)
  const [lastSavedId, setLastSavedId] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  const mine = useMemo(
    () => (user ? listCustomPacks(user.id) : []),
    [user, tick],
  )

  if (!user) return null

  const updateQuestion = (index: number, patch: Partial<DraftQuestion>) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)))
  }

  const updateChoice = (qIndex: number, cIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q
        const choices = [...q.choices]
        choices[cIndex] = value
        return { ...q, choices }
      }),
    )
  }

  const addAnswer = (qIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex || q.choices.length >= MAX_ANSWERS) return q
        return { ...q, choices: [...q.choices, ''] }
      }),
    )
  }

  const removeAnswer = (qIndex: number, cIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex || q.choices.length <= MIN_ANSWERS) return q
        const choices = q.choices.filter((_, idx) => idx !== cIndex)
        const correctIndexes = q.correctIndexes
          .filter((idx) => idx !== cIndex)
          .map((idx) => (idx > cIndex ? idx - 1 : idx))
        return {
          ...q,
          choices,
          correctIndexes: correctIndexes.length ? correctIndexes : [0],
        }
      }),
    )
  }

  const toggleCorrect = (qIndex: number, cIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q
        const has = q.correctIndexes.includes(cIndex)
        const correctIndexes = has
          ? q.correctIndexes.filter((idx) => idx !== cIndex)
          : [...q.correctIndexes, cIndex].sort((a, b) => a - b)
        return {
          ...q,
          correctIndexes: correctIndexes.length ? correctIndexes : [cIndex],
        }
      }),
    )
  }

  const onSave = () => {
    const result = saveCustomPack(user.id, { title, blurb, questions })
    if (!result.ok) {
      setError(result.error)
      setSavedNote(null)
      return
    }
    setError(null)
    setSavedNote(`Saved “${result.pack.title}”! Play it on a game mode next.`)
    setLastSavedId(result.pack.id)
    setSelectedPackId(result.pack.id)
    setTick((n) => n + 1)
  }

  return (
    <section className="screen panel-screen create-screen">
      <header className="panel-header">
        <button type="button" className="text-btn" onClick={beginGames}>
          ← Games
        </button>
        <h2>Make your own game</h2>
        <p>
          Write questions with {MIN_ANSWERS}–{MAX_ANSWERS} answers each. Check every answer that
          should count as right.
        </p>
      </header>

      <div className="form-stack">
        <label>
          Game name
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ocean Brain Blast"
            maxLength={40}
          />
        </label>
        <label>
          Short description
          <input
            value={blurb}
            onChange={(e) => setBlurb(e.target.value)}
            placeholder="My class quiz about tides"
            maxLength={80}
          />
        </label>
      </div>

      <div className="question-editor-list">
        {questions.map((q, qIndex) => (
          <div key={qIndex} className="question-editor">
            <div className="question-editor-top">
              <strong>Question {qIndex + 1}</strong>
              {questions.length > 4 ? (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIndex))}
                >
                  Remove
                </button>
              ) : null}
            </div>
            <input
              value={q.prompt}
              onChange={(e) => updateQuestion(qIndex, { prompt: e.target.value })}
              placeholder="Type the question…"
            />
            <div className="choice-editor-grid">
              {q.choices.map((choice, cIndex) => (
                <label key={cIndex} className="choice-editor">
                  <input
                    type="checkbox"
                    checked={q.correctIndexes.includes(cIndex)}
                    onChange={() => toggleCorrect(qIndex, cIndex)}
                    aria-label={`Mark ${choiceKey(cIndex)} as correct`}
                  />
                  <span className="choice-key soft">{choiceKey(cIndex)}</span>
                  <input
                    value={choice}
                    onChange={(e) => updateChoice(qIndex, cIndex, e.target.value)}
                    placeholder={`Answer ${choiceKey(cIndex)}`}
                  />
                  {q.choices.length > MIN_ANSWERS ? (
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => removeAnswer(qIndex, cIndex)}
                    >
                      Remove
                    </button>
                  ) : null}
                </label>
              ))}
            </div>
            <div className="mini-actions">
              <button
                type="button"
                className="btn btn-tiny btn-ghost"
                onClick={() => addAnswer(qIndex)}
                disabled={q.choices.length >= MAX_ANSWERS}
              >
                Add answer ({q.choices.length}/{MAX_ANSWERS})
              </button>
            </div>
            <p className="hint">
              Check every right answer (you can mark more than one). Up to {MAX_ANSWERS} choices.
            </p>
          </div>
        ))}
      </div>

      <div className="panel-actions" style={{ justifyContent: 'space-between' }}>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setQuestions((prev) => [...prev, emptyDraftQuestion()])}
        >
          Add question
        </button>
        <button type="button" className="btn btn-primary" onClick={onSave}>
          Save game pack
        </button>
      </div>

      {error ? <p className="error">{error}</p> : null}
      {savedNote && lastSavedId ? (
        <div className="empty-box">
          <p className="shop-toast">{savedNote}</p>
          <div className="mini-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => beginPlayMyGame(lastSavedId, 'solo')}
            >
              Play my game (solo)
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => beginPlayMyGame(lastSavedId, 'host')}
            >
              Host with friends
            </button>
          </div>
        </div>
      ) : null}

      {mine.length > 0 ? (
        <>
          <h3 className="shop-heading">Your saved games</h3>
          <p className="hint">Play these in Chest Quest, Cafe Rush, Gear Factory, and other modes.</p>
          <div className="shop-grid">
            {mine.map((pack) => (
              <div key={pack.id} className="shop-card is-owned">
                <strong>{pack.title}</strong>
                <span>{pack.blurb}</span>
                <em>{pack.questions.length} questions</em>
                <div className="mini-actions">
                  <button
                    type="button"
                    className="btn btn-tiny btn-primary"
                    onClick={() => beginPlayMyGame(pack.id, 'solo')}
                  >
                    Play solo
                  </button>
                  <button
                    type="button"
                    className="btn btn-tiny btn-ghost"
                    onClick={() => beginPlayMyGame(pack.id, 'host')}
                  >
                    Host mode
                  </button>
                  <button
                    type="button"
                    className="btn btn-tiny btn-ghost"
                    onClick={() => {
                      deleteCustomPack(user.id, pack.id)
                      setTick((n) => n + 1)
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : null}

      <div className="panel-actions">
        <button type="button" className="text-btn" onClick={goHome}>
          Home
        </button>
      </div>
    </section>
  )
}
