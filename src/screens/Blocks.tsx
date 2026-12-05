import { useEffect, useRef, useState } from 'react'
import { lang } from '../study'
import { FreeLine, S, ScreenHeader, f } from '../ui'

// The two Low6 skill games, each running inside the Nova screen and paying a flat 50 points:
// Jungle Block, the block puzzle (Rivalz minigame), in a 30 second round, and Mystic Words, the word search, with a
// Nova money theme: five short money words in one small grid, across and down only, 45 seconds.
// Both send GAME_ENDED with their score and QUIT_VIEW when the player taps finish. Every player gets the same game.

type GameMessage = { eventName?: string; context?: { score?: number } }
type Props = { balance: number; onDone: (score: number) => void }

function SkillGame({ balance, onDone, title, path, hint, ratio }: Props & { title: string; path: string; hint: string; ratio?: [number, number] }) {
  const [score, setScore] = useState<number | null>(null)
  const finished = useRef(false)
  const last = useRef(0)
  const src = `${import.meta.env.BASE_URL}games/${path}?lang=${lang}`

  useEffect(() => {
    function onMessage(event: MessageEvent<GameMessage>) {
      const name = event.data?.eventName
      if (name === 'GAME_ENDED') {
        last.current = Number(event.data.context?.score) || 0
        setScore(last.current)
      }
      if (name === 'QUIT_VIEW' && !finished.current) {
        finished.current = true
        onDone(last.current)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onDone])

  function collect() {
    if (finished.current) return
    finished.current = true
    onDone(last.current)
  }

  // A fixed-shape game keeps its shape, as large as the screen allows; a responsive one fills the space.
  const box = ratio
    ? { height: `min(calc(100dvh - 150px), calc((100vw - 32px) * ${ratio[1]} / ${ratio[0]}))`, aspectRatio: `${ratio[0]} / ${ratio[1]}` }
    : { height: 'calc(100dvh - 150px)', width: '100%' }

  return (
    <div className="screen" style={{ paddingBottom: score === null ? 16 : 120 }}>
      <div className="hero-bg dim" style={{ height: 300 }} />
      <ScreenHeader label={S.gameOfTheDay} title={title} balance={balance} />
      <div style={{ alignSelf: 'center', ...box, maxWidth: '100%', borderRadius: 22, overflow: 'hidden', border: '1px solid var(--glass-stroke)', background: '#000' }}>
        <iframe title={title} src={src} style={{ display: 'block', width: '100%', height: '100%', border: 0 }} allow="autoplay" />
      </div>
      {score === null ? (
        <p className="t-body-s center" style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>{hint}</p>
      ) : (
        <div className="bottom pop">
          <button className="cta pulse" onClick={collect}>{f(S.collectN, { n: 50 })}</button>
          <FreeLine text={f(S.gameScore, { n: score })} />
        </div>
      )}
    </div>
  )
}

export function Blocks(props: Props) {
  return <SkillGame {...props} title="Jungle Block" path="blocks/index.html" hint={S.blocksHint} ratio={[750, 1396]} />
}

export function Words(props: Props) {
  return <SkillGame {...props} title="Mystic Words" path="words/index.html" hint={S.wordsHint} />
}
