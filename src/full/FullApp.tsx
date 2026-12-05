import { useEffect, useMemo, useRef, useState } from 'react'
import { Blocks } from '../screens/Blocks'
import { Drop } from '../screens/Drop'
import { gameTitle, type GameKey } from '../screens/Home'
import { Result } from '../screens/Result'
import { Words } from '../screens/Blocks'
import { Spin } from '../screens/Spin'
import { Levels, Market, Streak } from '../screens/Tour'
import { Trivia } from '../screens/Trivia'
import { Icon, S, ScreenHeader, f } from '../ui'
import { BankHome, Cards, Payments, Profile, type Tx } from './Bank'
import { ChestModal, flyCoins, type Ticket } from './fx'
import { GAMES, JackpotScreen, MissionsScreen, PointsHub, type Mission } from './Points'
import { T } from './strings'

// The full Nova app (?flow=app): a working bank around Nova Points, so the reward ideas can be tried as a whole
// before they are mapped onto the questionnaire. Everything lives in memory and resets on reload.

type Tab = 'home' | 'cards' | 'payments' | 'points' | 'profile'
type Sub = null | 'missions' | 'jackpot' | 'streak' | 'levels' | 'shop' | { game: GameKey } | { result: GameKey; right: number | null; score: number | null }

const START_TXS: Tx[] = [
  { id: 1, title: 'Spar', group: 'today', time: '08:12', amount: -23.4, points: 11, kind: 'card' },
  { id: 2, title: 'Wiener Linien', group: 'today', time: '07:48', amount: -2.4, points: 1, kind: 'card' },
  { id: 3, title: T.fromAnna, group: 'yesterday', time: '19:30', amount: 20, points: 0, kind: 'in' },
  { id: 4, title: 'Netflix', group: 'yesterday', time: '06:00', amount: -13.99, points: 6, kind: 'card' },
  { id: 5, title: 'Billa', group: 'week', time: 'Mo', amount: -31.2, points: 15, kind: 'card' },
  { id: 6, title: T.salaryIn, group: 'week', time: 'Mo', amount: 2150, points: 0, kind: 'in' },
]

const TICKET_IDS = ['31-4087', '17-9352', '48-1206', '05-7731', '26-5519', '39-0864', '12-6648', '44-2190']
const hhmm = () => new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })

type Progress = Record<string, number>

export function FullApp() {
  const [tab, setTab] = useState<Tab>('points')
  const [sub, setSub] = useState<Sub>(null)
  const [points, setPoints] = useState(1240)
  const [xp, setXp] = useState(1240)
  const [account, setAccount] = useState(2486.2)
  const [savings, setSavings] = useState(340)
  const [txs, setTxs] = useState<Tx[]>(START_TXS)
  const [freshTx, setFreshTx] = useState<number | null>(null)
  const [frozen, setFrozen] = useState(false)
  const [notify, setNotify] = useState(false)
  const [inviteSent, setInviteSent] = useState(false)
  const [progress, setProgress] = useState<Progress>({ dPlay: 0, dPay: 0, dSave: 0, wPay: 3, wSalary: 0, wInvite: 0, wNotify: 0 })
  const [claimed, setClaimed] = useState<string[]>([])
  const [chestOpen, setChestOpen] = useState(false)
  const [chestOpened, setChestOpened] = useState(false)
  const [pot, setPot] = useState(12480)
  const [tickets, setTickets] = useState<Ticket[]>([{ id: TICKET_IDS[0], revealed: true }])
  const [played, setPlayed] = useState<GameKey[]>([])
  const [payCount, setPayCount] = useState(0)
  const nextId = useRef(100)

  // The pot grows a little every few seconds, as if other people were playing.
  useEffect(() => {
    const timer = window.setInterval(() => setPot((value) => value + 1 + Math.floor(Math.random() * 4)), 2600)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, sub])

  const bump = (key: string, by = 1) => setProgress((value) => ({ ...value, [key]: value[key] + by }))
  const addTicket = () => setTickets((list) => [...list, { id: TICKET_IDS[list.length % TICKET_IDS.length], revealed: false }])
  const addTx = (tx: Omit<Tx, 'id'>) => {
    const id = nextId.current++
    setTxs((list) => [{ ...tx, id }, ...list])
    setFreshTx(id)
  }
  const earn = (pts: number, from: Element | null, gainXp = 0) => {
    flyCoins(from)
    window.setTimeout(() => {
      setPoints((value) => value + pts)
      setXp((value) => value + gainXp)
    }, 650)
  }

  const missions: Mission[] = useMemo(() => {
    const go = (where: () => void) => ({ label: T.go, run: () => where() })
    const list: Omit<Mission, 'progress' | 'claimed'>[] = [
      { id: 'dPlay', title: T.dPlay, art: 'ic-controller.webp', pts: 10, xp: 20, goal: 1, daily: true, action: go(() => setSub(null)) },
      { id: 'dPay', title: T.dPay, art: 'ic-pay.webp', pts: 10, xp: 20, goal: 1, daily: true, action: go(() => { setSub(null); setTab('cards') }) },
      {
        id: 'dSave', title: T.dSave, art: 'ic-piggy.webp', pts: 10, xp: 20, goal: 1, daily: true,
        action: { label: T.saveNow, run: () => { setAccount((v) => v - 5); setSavings((v) => v + 5); addTx({ title: T.savedToPot, group: 'today', time: hhmm(), amount: -5, points: 0, kind: 'pot' }); bump('dSave') } },
      },
      { id: 'wPay', title: T.wPay, art: 'ic-pay.webp', pts: 30, xp: 50, goal: 5, daily: false, action: go(() => { setSub(null); setTab('cards') }) },
      { id: 'wSalary', title: T.wSalary, art: 'ic-salary.webp', pts: 50, xp: 150, goal: 1, daily: false, note: T.salaryNote },
      {
        id: 'wInvite', title: T.wInvite, art: 'ic-invite.webp', pts: 100, xp: 200, goal: 1, daily: false, note: inviteSent && !progress.wInvite ? T.inviteSent : undefined,
        action: inviteSent ? undefined : { label: T.inviteNow, run: () => { setInviteSent(true); window.setTimeout(() => bump('wInvite'), 3500) } },
      },
      { id: 'wNotify', title: T.wNotify, art: 'ic-bell.webp', pts: 5, xp: 10, goal: 1, daily: false, action: notify ? undefined : { label: T.turnOn, run: () => { setNotify(true); bump('wNotify') } } },
    ]
    return list.map((mission) => ({ ...mission, progress: Math.min(progress[mission.id], mission.goal), claimed: claimed.includes(mission.id) }))
  }, [progress, claimed, inviteSent, notify]) // eslint-disable-line react-hooks/exhaustive-deps

  const dailyDone = missions.filter((mission) => mission.daily && mission.claimed).length
  const chestReady = dailyDone === 3 && !chestOpened

  function claim(mission: Mission, button: Element) {
    setClaimed((list) => [...list, mission.id])
    earn(mission.pts, button, mission.xp)
  }

  function collectChest(button: Element) {
    setChestOpen(false)
    setChestOpened(true)
    addTicket()
    window.setTimeout(() => earn(50, button), 50)
  }

  function finishGame(game: GameKey, right: number | null, score: number | null) {
    setSub({ result: game, right, score })
  }

  function afterResult(game: GameKey, won: boolean) {
    setPlayed((list) => [...list, game])
    if (won) {
      setPoints((value) => value + 50)
      setXp((value) => value + 25)
    }
    bump('dPlay')
    addTicket()
    setPot((value) => value + 25)
    setSub(null)
    setTab('points')
  }

  // Inner screens and games cover the tab bar.
  if (sub && typeof sub === 'object' && 'game' in sub) {
    const done = (right: number | null = null, score: number | null = null) => finishGame(sub.game, right, score)
    switch (sub.game) {
      case 'trivia': return <Trivia balance={points} onDone={(right) => done(right)} />
      case 'spin': return <Spin balance={points} onCollect={() => done()} />
      case 'words': return <Words balance={points} onDone={(score) => done(null, score)} />
      case 'drop': return <Drop balance={points} onCollect={() => done()} />
      case 'blocks': return <Blocks balance={points} onDone={(score) => done(null, score)} />
    }
  }
  if (sub && typeof sub === 'object' && 'result' in sub) {
    const won = sub.result !== 'trivia' || sub.right === 3
    const art = GAMES.find((game) => game.key === sub.result)!.art
    const lines = [progress.dPlay === 0 ? T.missionDone : f(S.completed, { game: gameTitle(sub.result) }), T.plusTicket]
    return <Result image={art} win={won} title={won ? f(S.plusPoints, { n: 50 }) : f(S.rightOf3, { n: sub.right ?? 0 })} lines={sub.result === 'blocks' || sub.result === 'words' ? [f(S.gameScore, { n: sub.score ?? 0 }), ...lines] : lines} cta={T.backToPoints} onNext={() => afterResult(sub.result, won)} />
  }

  const back = () => setSub(null)
  let screen
  if (sub === 'missions') {
    screen = <MissionsScreen balance={points} missions={missions} dailyDone={dailyDone} chestReady={chestReady} chestOpened={chestOpened} onBack={back} onClaim={claim} onChest={() => setChestOpen(true)} />
  } else if (sub === 'jackpot') {
    screen = <JackpotScreen balance={points} pot={pot} tickets={tickets} onBack={back} onReveal={(id) => setTickets((list) => list.map((ticket) => (ticket.id === id ? { ...ticket, revealed: true } : ticket)))} onMissions={() => setSub('missions')} />
  } else if (sub === 'streak' || sub === 'levels' || sub === 'shop') {
    const title = { streak: S.streak, levels: S.levels, shop: S.marketplace }[sub]
    screen = (
      <div className="screen app-screen">
        <div className="hero-bg dim" style={{ height: 260 }} />
        <ScreenHeader label={S.novaPoints} title={title} balance={points} onBack={back} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sub === 'streak' && <Streak />}
          {sub === 'levels' && <Levels />}
          {sub === 'shop' && <Market onEsim={() => {}} live={false} />}
        </div>
      </div>
    )
  } else if (tab === 'home') {
    screen = <BankHome account={account} pot={savings} points={points} dailyDone={dailyDone} chestReady={chestReady} potJackpot={pot} txs={txs} onPoints={() => setTab('points')} onPayments={() => setTab('payments')} />
  } else if (tab === 'cards') {
    screen = (
      <Cards
        payCount={payCount}
        frozen={frozen}
        onFreeze={() => setFrozen((value) => !value)}
        onPay={(merchant) => {
          const pts = Math.max(1, Math.floor(merchant.amount / 2))
          setPayCount((value) => value + 1)
          setAccount((value) => value - merchant.amount)
          setPoints((value) => value + pts)
          addTx({ title: merchant.name, group: 'today', time: hhmm(), amount: -merchant.amount, points: pts, kind: 'card' })
          bump('dPay')
          bump('wPay')
        }}
      />
    )
  } else if (tab === 'payments') {
    screen = <Payments txs={txs} freshId={freshTx} />
  } else if (tab === 'profile') {
    screen = <Profile notify={notify} onNotify={() => { if (!notify) bump('wNotify'); setNotify((value) => !value) }} />
  } else {
    screen = (
      <PointsHub
        points={points} xp={xp} dailyDone={dailyDone} chestReady={chestReady} chestOpened={chestOpened} pot={pot} tickets={tickets} played={played} gameOfDay="spin"
        onMissions={() => setSub('missions')} onJackpot={() => setSub('jackpot')} onGame={(game) => setSub({ game })} onChest={() => setChestOpen(true)} onTile={(tile) => setSub(tile)}
      />
    )
  }

  const claimable = missions.some((mission) => !mission.claimed && mission.progress >= mission.goal) || chestReady
  return (
    <>
      {screen}
      {sub === null && <TabBar active={tab} badge={claimable} onTab={setTab} />}
      {chestOpen && <ChestModal onCollect={collectChest} />}
    </>
  )
}

function TabBar({ active, badge, onTab }: { active: Tab; badge: boolean; onTab: (tab: Tab) => void }) {
  const tabs: { key: Tab; icon: string; label: string }[] = [
    { key: 'home', icon: 'home', label: S.tabHome },
    { key: 'cards', icon: 'card', label: S.tabCards },
    { key: 'payments', icon: 'arrow', label: S.tabPayments },
    { key: 'points', icon: 'gift', label: S.tabPoints },
    { key: 'profile', icon: 'user', label: S.tabProfile },
  ]
  return (
    <nav className="bottom" style={{ paddingTop: 0 }} aria-label="Tabs">
      <div className="glass-strong tabbar" style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', borderRadius: 999, padding: 5, background: 'rgba(40,44,52,.72)' }}>
        <span className="tab-pill" style={{ left: `calc(5px + ${tabs.findIndex((tab) => tab.key === active)} * (100% - 10px) / 5)`, width: 'calc((100% - 10px) / 5)' }} />
        {tabs.map((tab) => (
          <button key={tab.key} className={active === tab.key ? 'on' : ''} onClick={() => onTab(tab.key)} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '7px 0', borderRadius: 999, color: active === tab.key ? '#fff' : 'var(--text-muted)', transition: 'color .3s' }}>
            <Icon name={tab.icon} size={19} />
            <span style={{ fontSize: 10, fontWeight: 500 }}>{tab.label}</span>
            {tab.key === 'points' && badge && <span style={{ position: 'absolute', top: 5, right: '30%', width: 8, height: 8, borderRadius: 999, background: 'var(--accent-gold)', boxShadow: '0 0 8px var(--accent-gold)' }} />}
          </button>
        ))}
      </div>
    </nav>
  )
}
