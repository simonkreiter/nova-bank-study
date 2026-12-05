import { useEffect, useRef, useState } from 'react'
import { lang } from '../study'
import { FreeLine, S, ScreenHeader, f } from '../ui'

// Jungle Block, the skill game: the Low6 block puzzle (Rivalz minigame) in a 30 second round, running inside the
// Nova screen. The game sends GAME_ENDED with its score and QUIT_VIEW when the player taps finish. Every player
// gets the same blocks, because the match id is fixed.

type GameMessage = { eventName?: string; context?: { score?: number } }

export function Blocks({ balance, onDone }: { balance: number; onDone: (score: number) => void }) {
  const [score, setScore] = useState<number | null>(null)
  const finished = useRef(false)
  const last = useRef(0)
  const src = `${import.meta.env.BASE_URL}games/blocks/index.html?lang=${lang}`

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

  return (
    <div className="screen" style={{ paddingBottom: score === null ? 16 : 120 }}>
      <div className="hero-bg dim" style={{ height: 300 }} />
      <ScreenHeader label={S.gameOfTheDay} title="Jungle Block" balance={balance} />
      {/* The game is 750 x 1396: keep that shape, as large as the screen allows. */}
      <div style={{ alignSelf: 'center', height: 'min(calc(100dvh - 150px), calc((100vw - 32px) * 1396 / 750))', aspectRatio: '750 / 1396', maxWidth: '100%', borderRadius: 22, overflow: 'hidden', border: '1px solid var(--glass-stroke)', background: '#000' }}>
        <iframe title="Jungle Block" src={src} style={{ display: 'block', width: '100%', height: '100%', border: 0 }} allow="autoplay" />
      </div>
      {score === null ? (
        <p className="t-body-s center" style={{ color: 'var(--text-secondary)', margin: '8px 0 0' }}>{S.blocksHint}</p>
      ) : (
        <div className="bottom pop">
          <button className="cta pulse" onClick={collect}>{f(S.collectN, { n: 50 })}</button>
          <FreeLine text={f(S.gameScore, { n: score })} />
        </div>
      )}
    </div>
  )
}
