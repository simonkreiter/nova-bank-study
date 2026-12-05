import { useState } from 'react'
import { JackpotScreen } from '../full/Points'
import { Coach, S } from '../ui'

// The jackpot add-on, as in the full app: a weekly draw (Sunday 20:00) for a 10,000 point pot. Today's game gave
// the person one ticket; they flip it to see its number, then go back. Free, no points are spent.
export function Jackpot({ balance, onDone }: { balance: number; onDone: () => void }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <>
      <JackpotScreen balance={balance} pot={10000} tickets={[{ id: '31-4087', revealed }]} onReveal={() => setRevealed(true)} />
      <div className="bottom">
        {revealed ? <button className="cta pulse pop" onClick={onDone}>{S.backToPoints}</button> : <div><Coach>{S.tapTicket}</Coach></div>}
      </div>
    </>
  )
}
