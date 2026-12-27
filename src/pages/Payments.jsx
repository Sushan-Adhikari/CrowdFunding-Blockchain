import { Link } from 'react-router';
import { useStateContext } from '../context';
import { date, eth, name, STAGE, VERB } from '../words.js';

export default function Payments() {
  const { me, view, reset } = useStateContext();
  if (!view) return <p role="status" className="text-muted">Starting a blockchain in your browser</p>;
  const mine = view.campaigns.filter((c) => c.mine > 0n);
  return (
    <div className="flex flex-col gap-[44px]">
      <section>
        <h1 className="font-semibold text-[18px]">My payments</h1>
        {!mine.length && <p className="mt-4 text-muted">{me === null ? 'Connect a wallet to see where your money is.' : 'You have no money in a campaign.'}</p>}
        <ul className="mt-4 flex flex-col gap-3">{mine.map((c) => (
          <li key={c.id}><Link to={`/campaign-details/${c.id}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-card rounded-[10px] p-4 hover:bg-box"><span className="font-semibold">{c.title}</span><span className="text-muted">{STAGE[c.state]}</span><span className="text-soft sm:w-[90px] text-right">{eth(c.mine)}</span></Link></li>))}</ul>
      </section>
      <section>
        <h2 className="font-semibold text-[18px]">What the chain recorded</h2>
        <p className="mt-2 text-muted leading-[25px] max-w-[75ch]">Each line is a signed transaction in its own block. Right now the contract holds {eth(view.held)}.</p>
        <div className="mt-4 overflow-x-auto bg-card rounded-[10px]" tabIndex={0} role="region" aria-label="Transactions">
          <table className="w-full text-[15px] text-left">
            <thead className="text-muted"><tr>{['Block', 'Date', 'What happened', 'Gas', 'Transaction'].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>{view.receipts.map((r) => (
              <tr key={r.hash} className="border-t border-line text-soft"><td className="p-3">{r.block}</td><td className="p-3 whitespace-nowrap">{date(r.t)}</td><td className="p-3 min-w-[220px]"><b className="font-semibold text-ink">{name(r.who)}</b> {VERB[r.fn](r)}</td><td className="p-3 tabular-nums">{r.gas.toLocaleString('en-GB')}</td><td className="p-3 whitespace-nowrap" title={r.hash}>{r.hash.slice(0, 12)}…</td></tr>))}</tbody>
          </table>
        </div>
        <p className="mt-4 text-muted"><button type="button" onClick={reset} className="underline text-soft">Start over</button> with the three example campaigns.</p>
      </section>
    </div>
  );
}
