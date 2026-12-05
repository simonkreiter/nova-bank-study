import { useEffect } from 'react'
import { Avatar, Coach, Coin, Icon, Logo, S, art, num, useCountUp } from '../ui'

export type GameKey = 'trivia' | 'spin' | 'words' | 'drop' | 'blocks'
export type HomeTarget = 'play' | 'missions' | 'jackpot' | 'continue'

const GAMES: Record<GameKey, { title: string; tag: 'knowledge' | 'chance' | 'skill'; art: string; desc: string }> = {
  trivia: { title: 'Nova Trivia', tag: 'knowledge', art: 'art-trivia.webp', desc: S.triviaDesc },
  spin: { title: 'Nova Spin', tag: 'chance', art: 'art-wheel.webp', desc: S.spinDesc },
  words: { title: 'Mystic Words', tag: 'knowledge', art: 'art-words.webp', desc: S.wordsDesc },
  drop: { title: 'Nova Drop', tag: 'chance', art: 'art-drop.webp', desc: S.dropDesc },
  blocks: { title: 'Jungle Block', tag: 'skill', art: 'art-blocks.webp', desc: S.blocksDesc },
}

export const gameTitle = (game: GameKey) => GAMES[game].title

type Props = {
  balance: number
  game: GameKey
  played: boolean
  target: HomeTarget
  toast?: string
  toastCoin?: boolean
  actionLabel?: string
  sent?: boolean
  onPlay?: () => void
  onMissions?: () => void
  onAction?: () => void
}

// Nova Points, the rewards home (Figma T0, T5, R0, J0). In the study only the control the coach mark points at
// is active; everything else is visible so the screen reads like the real app, but locked.
export function Home({ balance, game, played, target, toast, toastCoin = true, actionLabel, sent, onPlay, onMissions, onAction }: Props) {
  const shown = useCountUp(balance)

  // On a short screen the control the coach points at can sit under the tab bar: bring it into view.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const live = document.querySelector<HTMLElement>('[data-live="true"]')
      if (!live) return
      const box = live.getBoundingClientRect()
      if (box.bottom > window.innerHeight - 110) window.scrollBy({ top: box.bottom - window.innerHeight + 130, behavior: 'instant' })
    }, 450)
    return () => window.clearTimeout(timer)
  }, [target])
  const g = GAMES[game]
  const xp = 1240 / 1500

  return (
    <div className="screen fade-in">
      <div className="hero-bg" />

      {/* Top bar: logo, search, card, avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 8 }}>
        <Logo size={34} />
        <div className="glass" style={{ flex: 1, height: 40, borderRadius: 999, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', color: 'var(--text-muted)' }}>
          <Icon name="search" size={17} />
          <span className="t-body-m">{S.search}</span>
        </div>
        <div className="glass" style={{ width: 40, height: 40, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'var(--text-secondary)' }}>
          <Icon name="card" size={19} />
        </div>
        <Avatar />
      </div>

      {/* Balance */}
      <div className="center" style={{ marginTop: 28 }}>
        <div className="t-body-m" style={{ color: 'rgba(255,255,255,.85)' }}>{S.novaPoints}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 6 }}>
          <Coin size={40} />
          <span className="t-display" style={{ fontVariantNumeric: 'tabular-nums' }}>{num(shown)}</span>
        </div>
        <div className="t-body-s muted" style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {S.earnRate} <Icon name="info" size={15} />
        </div>
        <div className="glass-strong" style={{ margin: '14px auto 0', width: 'fit-content', display: 'flex', alignItems: 'center', gap: 10, padding: 5, paddingRight: 16, borderRadius: 999 }}>
          <span style={{ background: 'linear-gradient(180deg,#e9a979,#b86d3e)', color: '#2a1405', fontWeight: 600, fontSize: 13, padding: '5px 12px', borderRadius: 999 }}>{S.bronze}</span>
          <span style={{ width: 96, height: 5, borderRadius: 9, background: 'rgba(255,255,255,.18)', overflow: 'hidden' }}>
            <span style={{ display: 'block', width: `${xp * 100}%`, height: '100%', background: 'linear-gradient(90deg,#f5c66b,#ffe3a1)', borderRadius: 9 }} />
          </span>
          <span className="t-label" style={{ fontVariantNumeric: 'tabular-nums' }}>{num(1240)} / {num(1500)} XP</span>
        </div>
      </div>

      {/* Quick actions */}
      <div className="locked-soft" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', marginTop: 22, pointerEvents: 'none' }}>
        {[
          { icon: 'plus', label: S.earn },
          { icon: 'spark', label: S.play, active: true },
          { icon: 'bag', label: S.redeem },
          { icon: 'dots', label: S.more },
        ].map((action) => (
          <div key={action.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div className={action.active ? '' : 'glass'} style={{ width: 52, height: 52, borderRadius: 999, display: 'grid', placeItems: 'center', background: action.active ? 'var(--accent-cyan)' : undefined, color: action.active ? 'var(--cta-fg)' : 'var(--text-secondary)' }}>
              <Icon name={action.icon} size={22} />
            </div>
            <span className="t-label" style={{ color: action.active ? '#fff' : 'var(--text-muted)' }}>{action.label}</span>
          </div>
        ))}
      </div>

      {/* Game of the day */}
      <section className="glass" style={{ marginTop: 22, borderRadius: 'var(--radius-card-l)', padding: 20, position: 'relative', overflow: 'visible', opacity: target === 'missions' ? 0.5 : 1 }}>
        <img className={`art ${played ? '' : 'float'}`} src={art(g.art)} alt="" style={{ position: 'absolute', right: -4, top: -16, width: 124, height: 124, objectFit: 'cover', filter: played ? 'saturate(.55) brightness(.8)' : undefined }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="t-label muted">{S.gameOfTheDay}</span>
          <span style={{ background: g.tag === 'knowledge' ? 'var(--accent-lime)' : g.tag === 'skill' ? 'var(--accent-gold)' : 'var(--accent-cyan)', color: 'var(--cta-fg)', fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 999 }}>{g.tag === 'knowledge' ? S.knowledge : g.tag === 'skill' ? S.skill : S.chance}</span>
        </div>
        <div className="t-title-l" style={{ marginTop: 8 }}>{g.title}</div>
        <p className="t-body-s muted" style={{ margin: '8px 0 16px', maxWidth: 220 }}>{played ? S.playedToday : g.desc}</p>
        {played ? (
          <div className="cta secondary" style={{ display: 'grid', placeItems: 'center', height: 48, fontSize: 16, color: 'var(--text-secondary)', gap: 6, gridAutoFlow: 'column' }}>
            <Icon name="check" size={18} color="var(--status-success)" /> {S.doneForToday}
          </div>
        ) : (
          <button data-live={target === 'play'} className={`cta ${target === 'play' ? 'pulse' : ''}`} style={{ height: 48, fontSize: 16 }} onClick={onPlay} disabled={target !== 'play'}>
            {S.playNow}
          </button>
        )}
        {target === 'play' && (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: -18, display: 'flex', justifyContent: 'center' }}>
            <Coach>{S.tapPlayNow}</Coach>
          </div>
        )}
      </section>

      {/* Your rewards */}
      <section style={{ marginTop: 24, opacity: target === 'missions' ? 1 : 0.4 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, marginBottom: 12 }}>
          <span className="t-body-l">{S.yourRewards}</span>
          {target === 'missions' && <Coach>{S.tapMissions}</Coach>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
          {[
            { key: 'missions', label: S.missions, art: 'art-trivia.webp', icon: 'trophy' },
            { key: 'streak', label: S.streak, art: 'art-streak.webp' },
            { key: 'levels', label: S.levels, art: 'art-levels.webp' },
            { key: 'shop', label: S.shop, art: 'art-esim.webp' },
          ].map((tile) => {
            const live = target === 'missions' && tile.key === 'missions'
            return (
              <button key={tile.key} data-live={live} onClick={live ? onMissions : undefined} disabled={!live} className={`glass ${live ? 'pulse' : ''}`} style={{ borderRadius: 'var(--radius-card)', padding: '10px 4px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: target === 'missions' && !live ? 0.45 : 1, borderColor: live ? 'var(--accent-cyan)' : undefined }}>
                {tile.key === 'missions' ? (
                  <div style={{ width: 46, height: 46, display: 'grid', placeItems: 'center', borderRadius: 14, background: 'linear-gradient(160deg,rgba(87,234,238,.35),rgba(47,107,255,.25))' }}>
                    <Icon name="trophy" size={24} color="var(--accent-cyan)" />
                  </div>
                ) : (
                  <img className="art" src={art(tile.art)} alt="" style={{ width: 46, height: 46, objectFit: 'cover', borderRadius: 12 }} />
                )}
                <span className="t-label-s">{tile.label}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* The step out of the prototype, above the tab bar */}
      {/* Room below the content, so nothing has to sit under the panel */}
      {(target === 'continue' || target === 'jackpot') && <div aria-hidden style={{ height: toast ? 150 : 100, flex: 'none' }} />}
      {(target === 'continue' || target === 'jackpot') && (
        <div className="bottom pop" style={{ bottom: 86 }}>
          <div style={{ borderRadius: 'var(--radius-card-l)', padding: 14, background: '#1a1f27', border: '1px solid rgba(255,255,255,.12)', boxShadow: '0 -12px 40px rgba(0,0,0,.75), 0 20px 60px rgba(0,0,0,.6)' }}>
            {toast && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12, textAlign: 'center' }} className="t-body-m">
                {toastCoin && <Coin size={20} />} {toast}
              </div>
            )}
            {sent ? (
              <p className="t-body-s muted center" style={{ margin: '6px 0' }}>{S.thanks}</p>
            ) : (
              <button className="cta pulse" onClick={onAction}>{actionLabel ?? S.continueSurvey}</button>
            )}
          </div>
        </div>
      )}

      <TabBar />
    </div>
  )
}

function TabBar() {
  const tabs = [
    { icon: 'home', label: S.tabHome },
    { icon: 'card', label: S.tabCards },
    { icon: 'arrow', label: S.tabPayments },
    { icon: 'gift', label: S.tabPoints, active: true },
    { icon: 'user', label: S.tabProfile },
  ]
  return (
    <nav className="bottom" style={{ paddingTop: 0 }} aria-label="Tabs">
      <div className="glass-strong" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', borderRadius: 999, padding: 5, background: 'rgba(40,44,52,.72)' }}>
        {tabs.map((tab) => (
          <div key={tab.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '7px 0', borderRadius: 999, background: tab.active ? 'var(--tab-active)' : undefined, color: tab.active ? '#fff' : 'var(--text-muted)' }}>
            <Icon name={tab.icon} size={19} />
            <span style={{ fontSize: 10, fontWeight: 500 }}>{tab.label}</span>
          </div>
        ))}
      </div>
    </nav>
  )
}

