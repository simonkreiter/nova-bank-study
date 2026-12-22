import { useEffect, useRef, useState } from 'react'
import { FreeLine, S, ScreenHeader, f } from '../ui'

// Nova Trivia (Figma T1 to T3): three questions, 15 seconds each, a ring that runs down. After a wrong answer
// or when the time runs out, the person tries the same question again until it is right, so everyone ends with
// 3 right answers and the same 50 points as in the wheel. The points still depend on right answers. What differs
// between people is how many questions were right on the first try: that number goes to the questionnaire.

const SECONDS = 15
const QUESTIONS = [
  { q: S.q1, a: S.q1a, right: 1 },
  { q: S.q2, a: S.q2a, right: 2 },
  { q: S.q3, a: S.q3a, right: 1 },
]

export function Trivia({ balance, onDone }: { balance: number; onDone: (firstTry: number, attempts: number) => void }) {
  const [index, setIndex] = useState(0)
  const [left, setLeft] = useState(SECONDS)
  const [picked, setPicked] = useState<number | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [ruledOut, setRuledOut] = useState<number[]>([])
  const firstTry = useRef(0)
  const attempts = useRef(0)
  const retrying = useRef(false)
  const question = QUESTIONS[index]
  const answered = picked !== null || timedOut
  const solved = picked === question.right

  // The clock: one tick a second until an answer or zero.
  useEffect(() => {
    if (answered) return
    if (left <= 0) {
      attempts.current += 1
      setTimedOut(true)
      return
    }
    const timer = window.setTimeout(() => setLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [left, answered])

  // After an answer: a moment to see it, then the next question or the result, or the same question again.
  useEffect(() => {
    if (!answered) return
    const timer = window.setTimeout(() => {
      if (solved && index === QUESTIONS.length - 1) {
        onDone(firstTry.current, attempts.current)
        return
      }
      if (solved) {
        setIndex(index + 1)
        setRuledOut([])
      } else if (picked !== null) setRuledOut((options) => [...options, picked])
      retrying.current = !solved
      setLeft(SECONDS)
      setPicked(null)
      setTimedOut(false)
    }, 1700)
    return () => window.clearTimeout(timer)
  }, [answered, solved, picked, index, onDone])

  function choose(option: number) {
    if (answered || ruledOut.includes(option)) return
    attempts.current += 1
    setPicked(option)
    if (option === question.right && !retrying.current) firstTry.current += 1
  }

  const hint = !answered
    ? index === 2
      ? S.timeoutRule
      : S.triviaRule
    : timedOut
      ? S.timeUpRetry
      : solved
        ? S.correctNext
        : S.wrongRetry

  const ring = 2 * Math.PI * 24
  const urgent = left <= 5 && !answered

  return (
    <div className="screen">
      <div className="hero-bg dim" style={{ height: 300 }} />
      <ScreenHeader label={S.gameOfTheDay} title="Nova Trivia" balance={balance} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
        {QUESTIONS.map((_, step) => (
          <span key={step} style={{ height: 4, borderRadius: 9, background: step <= index ? 'var(--accent-cyan)' : 'rgba(255,255,255,.18)', transition: 'background .3s' }} />
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 14 }}>
        <span className="t-body-s muted">{f(S.questionOf, { i: index + 1 })}</span>
        <div style={{ position: 'relative', width: 56, height: 56, marginTop: -8 }} aria-label={`${left}s`}>
          <svg width="56" height="56" viewBox="0 0 56 56" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="28" cy="28" r="24" stroke="rgba(255,255,255,.12)" strokeWidth="3.5" fill="none" />
            <circle cx="28" cy="28" r="24" stroke={urgent ? 'var(--accent-gold)' : 'var(--accent-cyan)'} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={ring * (1 - left / SECONDS)} style={{ transition: 'stroke-dashoffset 1s linear, stroke .3s' }} />
          </svg>
          <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{left}s</span>
        </div>
      </div>

      <h1 key={index} className="t-title-l fade-in" style={{ fontSize: 26, lineHeight: 1.25, margin: '18px 0 34px' }}>{question.q}</h1>

      <div key={`a${index}`} style={{ display: 'grid', gap: 12 }}>
        {question.a.map((answer, option) => {
          const isRight = solved && option === picked
          const isWrong = ruledOut.includes(option) || (option === picked && !solved)
          const border = isRight ? 'var(--status-success)' : isWrong ? '#ff8a8a' : 'var(--glass-stroke)'
          const bg = isRight ? 'rgba(86,210,152,.14)' : isWrong ? 'rgba(255,107,107,.12)' : 'rgba(255,255,255,.06)'
          return (
            <button key={answer} onClick={() => choose(option)} disabled={answered || isWrong} className="fade-in" style={{ animationDelay: `${option * 0.05}s`, display: 'flex', alignItems: 'center', gap: 14, minHeight: 60, padding: '0 16px', borderRadius: 'var(--radius-m)', border: `1px solid ${border}`, background: bg, textAlign: 'left', transition: 'background .2s, border-color .2s' }}>
              <span style={{ width: 26, height: 26, borderRadius: 8, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 600, background: isRight ? 'var(--status-success)' : isWrong ? '#ff8a8a' : 'rgba(255,255,255,.12)', color: isRight || isWrong ? '#000' : '#fff' }}>{'ABCD'[option]}</span>
              <span className="t-body-l" style={{ fontWeight: 500, flex: 1 }}>{answer}</span>
              {isRight && <span className="t-label-s" style={{ color: 'var(--status-success)' }}>{S.correctAnswer}</span>}
              {isWrong && <span className="t-label-s" style={{ color: '#ff9d9d' }}>{S.yourAnswer}</span>}
            </button>
          )
        })}
      </div>

      <div className="bottom">
        <FreeLine text={hint} />
      </div>
    </div>
  )
}
