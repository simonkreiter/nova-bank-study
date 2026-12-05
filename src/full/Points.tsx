import { useEffect, useState, type ReactNode } from 'react'
import { gameTitle, type GameKey } from '../screens/Home'
import { Avatar, Coin, FreeLine, Icon, Logo, S, ScreenHeader, art, f, num, useCountUp } from '../ui'
import { Countdown, TicketCard, buzz, clock, nextDraw, nextMidnight, useNow, type Ticket } from './fx'
import { T } from './strings'

export type Mission = {
  id: string
  title: string
  art: string
  pts: number
  xp: number
  progress: number
  goal: number
  claimed: boolean
  daily: boolean
  note?: string
  action?: { label: string; run: (button: Element) => void }
}

export const GAMES: { key: GameKey; art: string; tag: string }[] = [
  { key: 'trivia', art: 'art-trivia.webp', tag: S.knowledge },
  { key: 'spin', art: 'art-wheel.webp', tag: S.chance },
  { key: 'words', art: 'art-words.webp', tag: S.knowledge },
  { key: 'drop', art: 'art-drop.webp', tag: S.chance },
  { key: 'blocks', art: 'art-blocks.webp', tag: S.skill },
]

function Pips({ done }: { done: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 5 }}>
      {[0, 1, 2].map((index) => <span key={index} className={`pip ${index < done ? 'on' : ''}`} />)}
    </div>
  )
}

function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span className="t-body-l">{title}</span>
        {right}
      </div>
      {children}
    </section>
  )
}

type HubProps = {
  points: number
  xp: number
  dailyDone: number
  chestReady: boolean
  chestOpened: boolean
  pot: number
  tickets: Ticket[]
  played: GameKey[]
  gameOfDay: GameKey
  onMissions: () => void
  onJackpot: () => void
  onGame: (game: GameKey) => void
  onChest: () => void
  onTile: (tile: 'streak' | 'levels' | 'shop') => void
}

// Nova Points as a living hub: daily missions with the chest, the weekly jackpot, today's game and all games.
export function PointsHub(props: HubProps) {
  const { points, xp, dailyDone, chestReady, chestOpened, pot, tickets, played, gameOfDay } = props
  const shown = useCountUp(points)
  const shownPot = useCountUp(pot, 1200)
  const now = useNow()
  const day = GAMES.find((game) => game.key === gameOfDay)!
  const dayPlayed = played.includes(gameOfDay)

  return (
    <div className="screen app-screen">
      <div className="hero-bg" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 8 }}>
        <Logo size={34} />
        <span className="t-title-m" style={{ flex: 1 }}>{S.novaPoints}</span>
        <Avatar />
      </div>

      <div className="center" style={{ marginTop: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Coin size={40} />
          <span data-balance className="t-display" style={{ fontVariantNumeric: 'tabular-nums', display: 'inline-block' }}>{num(shown)}</span>
        </div>
        <div className="glass-strong" style={{ margin: '14px auto 0', width: 'fit-content', display: 'flex', alignItems: 'center', gap: 10, padding: 5, paddingRight: 16, borderRadius: 999 }}>
          <span style={{ background: 'linear-gradient(180deg,#e9a979,#b86d3e)', color: '#2a1405', fontWeight: 600, fontSize: 13, padding: '5px 12px', borderRadius: 999 }}>{S.bronze}</span>
          <span className="bar gold" style={{ width: 96, height: 5 }}><i style={{ width: `${Math.min(1, xp / 1500) * 100}%` }} /></span>
          <span className="t-label" style={{ fontVariantNumeric: 'tabular-nums' }}>{num(xp)} / {num(1500)} XP</span>
        </div>
      </div>

      {/* Daily missions and the chest */}
      <button onClick={chestReady ? props.onChest : props.onMissions} className={`glass ${chestReady ? 'pulse-gold' : ''}`} style={{ marginTop: 22, borderRadius: 'var(--radius-card-l)', padding: 16, display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', borderColor: chestReady ? 'rgba(245,198,107,.6)' : undefined }}>
        <img className={`art ${chestReady ? 'shake-soft' : ''}`} src={art(chestOpened ? 'art-jackpot.webp' : 'ic-chest-closed.webp')} alt="" style={{ width: 78, height: 78, objectFit: 'contain', filter: chestOpened ? 'saturate(.6) brightness(.8)' : undefined }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="t-label muted">{T.dailyMissions}</div>
          <div className="t-body-l" style={{ marginTop: 2, color: chestReady ? 'var(--accent-gold)' : undefined }}>{chestOpened ? T.chestOpened : chestReady ? T.openChest : f(T.of, { a: dailyDone, b: 3 })}</div>
          <div style={{ margin: '8px 0 6px' }}><Pips done={dailyDone} /></div>
          <div className="t-label-s faint">{chestOpened ? f(T.resetsIn, { t: clock(nextMidnight(now) - now) }) : T.chestHint}</div>
        </div>
      </button>

      {/* Weekly jackpot */}
      <button onClick={props.onJackpot} className="glass" style={{ marginTop: 12, borderRadius: 'var(--radius-card-l)', padding: 16, textAlign: 'left', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, rgba(245,198,107,.16), rgba(255,255,255,.05) 55%)' }}>
        <img className="art float" src={art('ic-jackpot.webp')} alt="" style={{ position: 'absolute', right: -6, top: -4, width: 116, height: 116 }} />
        <div className="t-label" style={{ color: 'var(--accent-gold)' }}>{T.weeklyDraw}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <Coin size={26} tone="gold" />
          <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--accent-gold)', fontVariantNumeric: 'tabular-nums' }}>{num(shownPot)}</span>
        </div>
        <div style={{ marginTop: 12, maxWidth: 260 }}>
          <div className="t-label-s faint" style={{ marginBottom: 6 }}>{T.drawIn}</div>
          <Countdown to={nextDraw(now)} now={now} small />
        </div>
        <div className="t-label-s" style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
          <img className="art" src={art('ic-ticket.webp')} alt="" style={{ width: 22, height: 20 }} /> {tickets.length === 1 ? T.oneTicket : f(T.yourTickets, { n: tickets.length })}
          {tickets.some((ticket) => !ticket.revealed) && <span className="badge-pop" style={{ background: 'var(--accent-gold)', color: '#2a1a02', fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 999 }}>{T.newTicket}</span>}
        </div>
      </button>

      {/* Game of the day */}
      <section className="glass" style={{ marginTop: 12, borderRadius: 'var(--radius-card-l)', padding: 20, position: 'relative' }}>
        <img className={`art ${dayPlayed ? '' : 'float'}`} src={art(day.art)} alt="" style={{ position: 'absolute', right: -4, top: -16, width: 124, height: 124, objectFit: 'cover', filter: dayPlayed ? 'saturate(.55) brightness(.8)' : undefined }} />
        <span className="t-label muted">{S.gameOfTheDay}</span>
        <div className="t-title-l" style={{ marginTop: 8 }}>{gameTitle(gameOfDay)}</div>
        <p className="t-body-s muted" style={{ margin: '8px 0 16px', maxWidth: 220 }}>{dayPlayed ? S.playedToday : `${T.howOne}, 50 ${T.pointsShort}`}</p>
        {dayPlayed ? (
          <div className="cta secondary" style={{ display: 'grid', placeItems: 'center', height: 48, fontSize: 16, color: 'var(--text-secondary)', gap: 6, gridAutoFlow: 'column' }}><Icon name="check" size={18} color="var(--status-success)" /> {S.doneForToday}</div>
        ) : (
          <button className="cta pulse" style={{ height: 48, fontSize: 16 }} onClick={() => props.onGame(gameOfDay)}>{S.playNow}</button>
        )}
      </section>

      <Section title={T.allGames}>
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', margin: '0 -16px', padding: '0 16px 4px', scrollbarWidth: 'none' }}>
          {GAMES.filter((game) => game.key !== gameOfDay).map((game) => {
            const done = played.includes(game.key)
            return (
              <button key={game.key} onClick={done ? undefined : () => props.onGame(game.key)} disabled={done} className="glass" style={{ flex: 'none', width: 128, borderRadius: 'var(--radius-card)', padding: 10, textAlign: 'left' }}>
                <img className="art" src={art(game.art)} alt="" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 12, filter: done ? 'saturate(.5) brightness(.7)' : undefined }} />
                <div className="t-body-m" style={{ fontWeight: 600, marginTop: 8 }}>{gameTitle(game.key)}</div>
                <div className="t-label-s" style={{ color: done ? 'var(--status-success)' : 'var(--text-muted)', marginTop: 2 }}>{done ? T.played : game.tag}</div>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title={T.explore}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
          {[
            { key: 'missions', label: S.missions, art: 'ic-controller.webp' },
            { key: 'streak', label: S.streak, art: 'art-streak.webp' },
            { key: 'levels', label: S.levels, art: 'art-levels.webp' },
            { key: 'shop', label: S.shop, art: 'art-esim.webp' },
          ].map((tile) => (
            <button key={tile.key} onClick={() => (tile.key === 'missions' ? props.onMissions() : props.onTile(tile.key as 'streak' | 'levels' | 'shop'))} className="glass" style={{ borderRadius: 'var(--radius-card)', padding: '10px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <img className="art" src={art(tile.art)} alt="" style={{ width: 46, height: 46, objectFit: tile.key === 'missions' ? 'contain' : 'cover', borderRadius: 12 }} />
              <span className="t-label-s">{tile.label}</span>
            </button>
          ))}
        </div>
      </Section>
    </div>
  )
}

function MissionRow({ mission, onClaim }: { mission: Mission; onClaim: (mission: Mission, button: Element) => void }) {
  const [width, setWidth] = useState(0)
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setWidth(Math.min(1, mission.progress / mission.goal)), 80)
    return () => window.clearTimeout(timer)
  }, [mission.progress, mission.goal])
  const ready = !mission.claimed && mission.progress >= mission.goal
  return (
    <div className={`glass ${ready ? 'ready-glow' : ''} ${flash ? 'shine' : ''}`} style={{ borderRadius: 'var(--radius-card)', padding: 12, display: 'flex', alignItems: 'center', gap: 12, borderColor: ready ? 'var(--accent-cyan)' : undefined, opacity: mission.claimed && !flash ? 0.6 : 1, transition: 'opacity .6s .5s' }}>
      <img className={`art ${ready ? 'float' : ''}`} src={art(mission.art)} alt="" style={{ width: 52, height: 52, flex: 'none' }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="t-body-m" style={{ fontWeight: 500 }}>{mission.title}</div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent-cyan)', marginTop: 2 }}>
          +{num(mission.pts)} {S.pts}&nbsp;&nbsp;<span style={{ color: 'var(--accent-lime)' }}>+{num(mission.xp)} XP</span>
        </div>
        {(mission.goal > 1 || !mission.daily) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <span className="bar" style={{ flex: 1 }}><i style={{ width: `${width * 100}%` }} /></span>
            <span className="t-label-s faint" style={{ fontVariantNumeric: 'tabular-nums' }}>{mission.progress}/{mission.goal}</span>
          </div>
        )}
        {mission.note && <div className="t-label-s faint" style={{ marginTop: 4 }}>{mission.note}</div>}
      </div>
      {mission.claimed ? (
        <span className="pop" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600, color: 'var(--status-success)' }}><Icon name="check" size={16} /> {T.claimed}</span>
      ) : ready ? (
        <button className="row-btn pulse pop" style={{ background: 'var(--accent-cyan)', color: '#000' }} onClick={(event) => { buzz(18); setFlash(true); window.setTimeout(() => setFlash(false), 1000); onClaim(mission, event.currentTarget) }}>{T.claim}</button>
      ) : mission.action ? (
        <button className="row-btn glass-strong" onClick={(event) => mission.action!.run(event.currentTarget)}>{mission.action.label}</button>
      ) : null}
    </div>
  )
}

type MissionsProps = { balance: number; missions: Mission[]; dailyDone: number; chestReady: boolean; chestOpened: boolean; onBack?: () => void; onClaim: (mission: Mission, button: Element) => void; onChest: () => void }

export function MissionsScreen({ balance, missions, dailyDone, chestReady, chestOpened, onBack, onClaim, onChest }: MissionsProps) {
  const now = useNow()
  return (
    <div className="screen app-screen">
      <div className="hero-bg dim" style={{ height: 300 }} />
      <ScreenHeader label={S.novaPoints} title={T.missionsTitle} balance={balance} onBack={onBack} />

      <div className="glass" style={{ borderRadius: 'var(--radius-card-l)', padding: 16, display: 'flex', alignItems: 'center', gap: 14, background: 'linear-gradient(135deg, rgba(87,234,238,.12), rgba(255,255,255,.04))' }}>
        <button onClick={chestReady ? onChest : undefined} disabled={!chestReady} style={{ flex: 'none' }} aria-label={T.openChest}>
          <img className={`art ${chestReady ? 'shake-soft' : 'float'}`} src={art(chestOpened ? 'art-jackpot.webp' : 'ic-chest-closed.webp')} alt="" style={{ width: 96, height: 96, objectFit: 'contain' }} />
        </button>
        <div style={{ flex: 1 }}>
          <div className="t-body-l">{chestOpened ? T.chestOpened : f(T.of, { a: dailyDone, b: 3 })}</div>
          <div style={{ margin: '8px 0' }}><Pips done={dailyDone} /></div>
          <div className="t-label-s faint">{T.chestContents}</div>
          {chestReady && <button className="row-btn pulse pop" style={{ marginTop: 10, background: 'var(--accent-gold)', color: '#2a1a02' }} onClick={onChest}>{T.openChest}</button>}
        </div>
      </div>

      <Section title={T.daily} right={<span className="t-label-s faint" style={{ fontVariantNumeric: 'tabular-nums' }}>{f(T.resetsIn, { t: clock(nextMidnight(now) - now) })}</span>}>
        <div className="list-enter" style={{ display: 'grid', gap: 10 }}>{missions.filter((mission) => mission.daily).map((mission) => <MissionRow key={mission.id} mission={mission} onClaim={onClaim} />)}</div>
      </Section>
      <Section title={T.weekly}>
        <div className="list-enter" style={{ display: 'grid', gap: 10 }}>{missions.filter((mission) => !mission.daily).map((mission) => <MissionRow key={mission.id} mission={mission} onClaim={onClaim} />)}</div>
      </Section>
    </div>
  )
}

type JackpotProps = { balance: number; pot: number; tickets: Ticket[]; onBack?: () => void; onReveal: (id: string) => void; onMissions?: () => void }

export function JackpotScreen({ balance, pot, tickets, onBack, onReveal, onMissions }: JackpotProps) {
  const now = useNow()
  const shown = useCountUp(pot, 1200)
  const [bump, setBump] = useState<number | null>(null)
  const [last, setLast] = useState(pot)
  useEffect(() => {
    if (pot > last) {
      setBump(pot - last)
      setLast(pot)
      const timer = window.setTimeout(() => setBump(null), 900)
      return () => window.clearTimeout(timer)
    }
  }, [pot]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen app-screen">
      <div className="hero-bg dim" />
      <ScreenHeader label={S.novaPoints} title={T.jackpotTitle} balance={balance} onBack={onBack} />

      <div className="center" style={{ position: 'relative' }}>
        <div style={{ position: 'relative', width: 220, height: 220, margin: '0 auto', display: 'grid', placeItems: 'center' }}>
          <div className="rays" style={{ inset: -30, opacity: 0.8 }} />
          <img className="art float" src={art('ic-jackpot.webp')} alt="" style={{ position: 'relative', width: 210, height: 210 }} />
        </div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 2 }}>
          <Coin size={36} tone="gold" />
          <span className="t-display" style={{ fontSize: 54, color: 'var(--accent-gold)', textShadow: '0 0 30px rgba(245,198,107,.35)', fontVariantNumeric: 'tabular-nums' }}>{num(shown)}</span>
          {bump && <span key={last} className="rise" style={{ position: 'absolute', right: 6, top: -16, color: 'var(--accent-lime)', fontWeight: 700, fontSize: 15 }}>+{bump}</span>}
        </div>
        <p className="t-body-s muted" style={{ margin: '8px 0 0' }}>{T.growing}</p>
      </div>

      <div style={{ marginTop: 18 }}>
        <div className="t-label-s faint center" style={{ marginBottom: 8 }}>{T.drawIn}</div>
        <Countdown to={nextDraw(now)} now={now} />
        <p className="t-label-s faint center" style={{ margin: '8px 0 0' }}>{T.drawSunday}</p>
      </div>

      <Section title={T.ticketsTitle} right={<span className="t-label" style={{ color: 'var(--accent-gold)' }}>{tickets.length}</span>}>
        <div className="list-enter" style={{ display: 'grid', gap: 10 }}>
          {tickets.length === 0 && <p className="t-body-s muted" style={{ margin: 0 }}>{T.noTickets}</p>}
          {[...tickets].reverse().map((ticket) => <TicketCard key={ticket.id} ticket={ticket} onReveal={() => onReveal(ticket.id)} />)}
        </div>
      </Section>

      <Section title={T.howGet}>
        <div className="glass" style={{ borderRadius: 'var(--radius-card)', padding: '4px 14px' }}>
          {[
            { label: T.howGame, art: 'ic-controller.webp' },
            { label: T.howChest, art: 'ic-chest-closed.webp' },
          ].map((row, index) => (
            <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: index ? '1px solid var(--glass-stroke)' : undefined }}>
              <img className="art" src={art(row.art)} alt="" style={{ width: 38, height: 38 }} />
              <span className="t-body-m" style={{ flex: 1 }}>{row.label}</span>
              <span className="t-label" style={{ color: 'var(--accent-gold)' }}>{T.howOne}</span>
            </div>
          ))}
        </div>
        {onMissions && <button className="cta secondary" style={{ marginTop: 14 }} onClick={onMissions}>{T.getMore}</button>}
        <FreeLine text={T.jackpotFree} />
      </Section>
    </div>
  )
}
