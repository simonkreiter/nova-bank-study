import { useEffect, useRef, useState } from 'react'
import { FullApp } from './full/FullApp'
import { T as FT } from './full/strings'
import { Blocks, Words } from './screens/Blocks'
import { Drop } from './screens/Drop'
import { Home, gameTitle, type GameKey } from './screens/Home'
import { Jackpot } from './screens/Jackpot'
import { Result } from './screens/Result'
import { Spin } from './screens/Spin'
import { Tour } from './screens/Tour'
import { Trivia } from './screens/Trivia'
import { FLOWS, flow, lang, linkTo, post, type Flow, type Result as StudyResult } from './study'
import { Logo, S, f } from './ui'

// One fixed path per flow, as on the Figma page (sections 1 to 6). Each starts in Nova Points, ends back there
// with "Continue to survey", and reports to the questionnaire.

type Stage = 'start' | 'play' | 'result' | 'jackpot' | 'entered' | 'end'
const START_BALANCE = 1240
const ART: Record<GameKey, string> = { trivia: 'art-trivia.webp', spin: 'art-wheel.webp', words: 'art-words.webp', drop: 'art-drop.webp', blocks: 'art-blocks.webp' }

export function App() {
  useEffect(() => {
    document.documentElement.lang = lang
  }, [])
  if (new URLSearchParams(window.location.search).get('flow') === 'app') return <FullApp />
  if (!flow) return <Picker />
  return <Study flow={flow} />
}

function Study({ flow }: { flow: Flow }) {
  const game: GameKey = flow === 'tour' ? 'trivia' : flow === 'jackpot' ? 'spin' : flow
  const [stage, setStage] = useState<Stage>('start')
  const [balance, setBalance] = useState(flow === 'tour' || flow === 'jackpot' ? 1290 : START_BALANCE)
  const [correct, setCorrect] = useState<number | null>(null)
  const [entered, setEntered] = useState<boolean | null>(null)
  const [sent, setSent] = useState(false)
  const result = useRef<StudyResult>({ points: null, correct: null, jackpot: null })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [stage])

  // The flow is done once the person is back in Nova Points: report it once, automatically.
  useEffect(() => {
    if (stage === 'end') post(result.current, 'auto')
  }, [stage])

  function finishGame(points: number, right: number | null, score: number | null = null) {
    result.current = { points, correct: right, jackpot: null, score }
    setStage('result')
  }

  function toEnd(add = 0) {
    setBalance((value) => value + add)
    setStage('end')
  }

  function continueToSurvey() {
    post(result.current, 'button')
    setSent(true)
  }

  // Start and end, both in Nova Points.
  if (stage === 'start' || stage === 'end') {
    const end = stage === 'end'
    if (flow === 'tour') {
      return end ? (
        <Home balance={balance} game={game} played={false} target="continue" toast={S.tourComplete} toastCoin={false} sent={sent} onAction={continueToSurvey} />
      ) : (
        <Home balance={balance} game={game} played={false} target="missions" onMissions={() => setStage('play')} />
      )
    }
    if (flow === 'jackpot') {
      return end ? (
        <Home balance={balance} game={game} played target="continue" toast={entered ? S.entrySaved : S.noEntry} toastCoin={false} sent={sent} onAction={continueToSurvey} />
      ) : (
        <Home balance={balance} game={game} played target="jackpot" toast={S.jackpotOpen} toastCoin={false} actionLabel={S.seeJackpot} onAction={() => setStage('jackpot')} />
      )
    }
    if (end) {
      const won = (result.current.points ?? 0) > 0
      return <Home balance={balance} game={game} played target="continue" toast={won ? f(S.pointsFrom, { game: gameTitle(game) }) : f(S.rightOf3, { n: correct ?? 0 })} toastCoin={won} sent={sent} onAction={continueToSurvey} />
    }
    return <Home balance={balance} game={game} played={false} target="play" onPlay={() => setStage('play')} />
  }

  if (flow === 'tour') {
    return (
      <Tour
        onFinish={(final) => {
          result.current = { points: 5, correct: null, jackpot: null }
          setBalance(final)
          setStage('end')
        }}
      />
    )
  }

  if (flow === 'jackpot') {
    if (stage === 'entered') {
      return <Result image="art-jackpot.webp" title={S.youreIn} lines={[S.someoneWins, S.letYouKnow]} cta={S.backToPoints} onNext={() => toEnd()} />
    }
    return (
      <Jackpot
        balance={balance}
        onChoose={(yes) => {
          setEntered(yes)
          result.current = { points: null, correct: null, jackpot: yes ? 'entered' : 'not_today' }
          if (yes) setStage('entered')
          else toEnd()
        }}
      />
    )
  }

  if (stage === 'result') {
    const points = result.current.points ?? 0
    if (flow === 'trivia' && points === 0) {
      return <Result image={ART.trivia} win={false} title={f(S.rightOf3, { n: correct ?? 0 })} lines={[S.soClose, S.newQuestions]} cta={S.backToPoints} onNext={() => toEnd()} />
    }
    const lines =
      flow === 'trivia'
        ? [f(S.rightOf3Dot, { n: 3 }), f(S.completed, { game: 'Nova Trivia' })]
        : flow === 'blocks' || flow === 'words'
          ? [f(S.gameScore, { n: result.current.score ?? 0 }), f(S.completed, { game: gameTitle(game) })]
          : [f(S.completed, { game: gameTitle(game) }), S.spendInMarket]
    return <Result image={ART[game]} title={f(S.plusPoints, { n: 50 })} lines={lines} cta={flow === 'trivia' ? S.collectPoints : S.backToPoints} onNext={() => toEnd(50)} />
  }

  switch (flow) {
    case 'trivia':
      return (
        <Trivia
          balance={balance}
          onDone={(right) => {
            setCorrect(right)
            finishGame(right === 3 ? 50 : 0, right)
          }}
        />
      )
    case 'spin':
      return <Spin balance={balance} onCollect={() => finishGame(50, null)} />
    case 'words':
      return <Words balance={balance} onDone={(score) => finishGame(50, null, score)} />
    case 'drop':
      return <Drop balance={balance} onCollect={() => finishGame(50, null)} />
    case 'blocks':
      return <Blocks balance={balance} onDone={(score) => finishGame(50, null, score)} />
  }
}

// Without ?flow= the prototype shows the six flows in both languages, for the pretest and the supervisor.
function Picker() {
  return (
    <div className="screen">
      <div className="hero-bg" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 24 }}>
        <Logo size={40} />
        <span className="t-title-m">{S.pickerTitle}</span>
      </div>
      <div style={{ display: 'grid', gap: 10, marginTop: 40 }}>
        {FLOWS.map((item) => (
          <div key={item} className="glass" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 'var(--radius-card)' }}>
            <span className="t-body-l" style={{ flex: 1 }}>{S.flowNames[item]}</span>
            {(['de', 'en'] as const).map((code) => (
              <a key={code} href={linkTo(item, code)} style={{ color: '#000', background: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: 14, padding: '8px 14px', borderRadius: 999 }}>{code.toUpperCase()}</a>
            ))}
          </div>
        ))}
        <div className="glass" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 'var(--radius-card)', borderColor: 'var(--accent-cyan)' }}>
          <span className="t-body-l" style={{ flex: 1 }}>{FT.fullApp}</span>
          {(['de', 'en'] as const).map((code) => (
            <a key={code} href={`${import.meta.env.BASE_URL}study?flow=app&lang=${code}`} style={{ color: '#000', background: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: 600, fontSize: 14, padding: '8px 14px', borderRadius: 999 }}>{code.toUpperCase()}</a>
          ))}
        </div>
      </div>
    </div>
  )
}
