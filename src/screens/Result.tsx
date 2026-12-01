import { Confetti, FreeLine, S, art } from '../ui'

// The full-screen result after a game (Figma T4, T4b, S4, C4, D4, J2): the game's 3D art, a big headline,
// two lines and one button. Confetti only on a win.
export function Result({ image, title, lines, cta, onNext, win = true, footer = S.free }: { image: string; title: string; lines: string[]; cta: string; onNext: () => void; win?: boolean; footer?: string }) {
  return (
    <div className="screen" style={{ justifyContent: 'flex-start', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(60% 40% at 50% 34%, rgba(47,107,255,.32), transparent 70%)' }} />
      {win && <Confetti />}
      <div className="pop" style={{ display: 'grid', placeItems: 'center', marginTop: 70 }}>
        <img className="art float" src={art(image)} alt="" style={{ width: 300, height: 300, objectFit: 'cover', filter: win ? undefined : 'saturate(.5) brightness(.75)' }} />
      </div>
      <div className="center fade-in" style={{ marginTop: 26, animationDelay: '.15s' }}>
        <div className="t-display-m">{title}</div>
        {lines.map((line) => (
          <p key={line} className="t-body-m muted" style={{ margin: '8px 0 0' }}>{line}</p>
        ))}
      </div>
      <div className="bottom">
        <button className="cta" onClick={onNext}>{cta}</button>
        <FreeLine text={footer} />
      </div>
    </div>
  )
}
