import { formatEther } from 'ethers';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { people } from './chain.js';
import Rosette from './Rosette.jsx';
import { DAY, Session } from './session.js';
import './style.css';

const eth = v => `${Number(Number(formatEther(v)).toFixed(3))} ETH`;
const date = s => new Date(s * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const days = n => `${n} ${n === 1 ? 'day' : 'days'}`;

const ERRORS = {
  NothingPledged: 'There is nothing to send. Enter an amount above zero.',
  BadDeadline: 'Pick an end date in the next 180 days.',
  BadGoal: 'The goal has to be above zero.',
  EmptyTitle: 'Give the campaign a title.',
  WrongState: 'The contract does not allow that at this stage of the campaign.',
  NotCreator: 'Only the person who started the campaign can do that.',
};

const SAY = {
  Open: c => `${days(c.left)} left`,
  Funded: () => 'Goal met, waiting for the creator to claim',
  Failed: () => 'Goal missed, backers can take their money back',
  Claimed: () => 'Goal met and paid out',
  Cancelled: () => 'Cancelled, backers can take their money back',
};

const VERB = {
  create: r => `started “${r.args[0]}”`,
  pledge: r => `pledged ${r.value} ETH`,
  claim: r => `claimed ${eth(r.events[0].args.amount)}`,
  refund: r => `took back ${eth(r.events[0].args.amount)}`,
  cancel: () => 'cancelled a campaign',
};

function MoneyBar({ v }) {
  const inWallets = v.balances.reduce((a, b) => a + b, 0n), total = inWallets + v.held;
  return (
    <section className="money" aria-label="Where the money is">
      <div className="bar"><span style={{ flexGrow: Number(formatEther(v.held)) || 0.001 }} className="held" /><span style={{ flexGrow: Number(formatEther(inWallets)) }} /></div>
      <p><b>{eth(v.held)}</b> is held by the contract. The other {eth(total - v.held)} is in people’s wallets. Nobody, including the creator, can move the held money early.</p>
    </section>
  );
}

function Campaign({ c, me, act, busy }) {
  const [amount, setAmount] = useState('1');
  const part = Number(c.pledged) / Number(c.goal), mine = c.creator === me;
  const canRefund = (c.state === 'Failed' || c.state === 'Cancelled') && c.mine > 0n;
  return (
    <article className="campaign" data-state={c.state}>
      <Rosette id={c.id} filled={Math.min(1, part)} />
      <div className="body">
        <h3>{c.title}</h3>
        <p className="by">Started by {mine ? 'you' : people[c.creator]?.name}, {c.state === 'Open' ? 'ends' : 'ended'} {date(c.deadline)}</p>
        <p>{c.story}</p>
        <p className="sum"><b>{eth(c.pledged)}</b> of {eth(c.goal)} pledged. {SAY[c.state](c)}.</p>
        {c.backers.length > 0 && <p className="by">{c.state === 'Failed' || c.state === 'Cancelled' ? 'Still to refund: ' : 'Backers: '}{c.backers.map(b => `${b.name} ${eth(b.amount)}`).join(', ')}</p>}
        <div className="acts">
          {c.state === 'Open' && (
            <form onSubmit={e => { e.preventDefault(); act('pledge', [c.id], amount, `You pledged ${amount} ETH. The contract is holding it.`); }}>
              <input aria-label={`Amount in ETH for ${c.title}`} value={amount} onChange={e => setAmount(e.target.value)} type="number" min="0.001" step="any" required />
              <span>ETH</span><button className="go" disabled={busy}>Pledge</button>
            </form>
          )}
          {c.state === 'Open' && mine && <button className="quiet" disabled={busy} onClick={() => act('cancel', [c.id], undefined, 'Campaign cancelled. Backers can take their money back.')}>Cancel campaign</button>}
          {c.state === 'Funded' && mine && <button className="go" disabled={busy} onClick={() => act('claim', [c.id], undefined, `${eth(c.pledged)} is now in your wallet.`)}>Claim {eth(c.pledged)}</button>}
          {canRefund && <button className="go" disabled={busy} onClick={() => act('refund', [c.id], undefined, `${eth(c.mine)} is back in your wallet.`)}>Take back {eth(c.mine)}</button>}
        </div>
      </div>
    </article>
  );
}

function NewCampaign({ now, act, done, busy }) {
  const iso = s => new Date(s * 1000).toISOString().slice(0, 10);
  return (
    <form className="new" onSubmit={async e => {
      e.preventDefault();
      const f = new FormData(e.target);
      let goal;
      try { goal = String(BigInt(Math.round(Number(f.get('goal')) * 1e6)) * 10n ** 12n); } catch { goal = '0'; }
      const ok = await act('create', [f.get('title').trim(), f.get('story').trim(), goal, Math.floor(Date.parse(f.get('end') + 'T12:00:00Z') / 1000)], undefined, 'Campaign started.');
      if (ok) done();
    }}>
      <h2>Start a campaign</h2>
      <label>Title<input name="title" required maxLength={80} /></label>
      <label>What the money is for<textarea name="story" rows={3} maxLength={400} /></label>
      <div className="two"><label>Goal in ETH<input name="goal" type="number" min="0.001" step="any" defaultValue="5" required /></label>
        <label>Ends on<input name="end" type="date" min={iso(now + DAY)} max={iso(now + 179 * DAY)} defaultValue={iso(now + 14 * DAY)} required /></label></div>
      <div className="acts"><button className="go" disabled={busy}>Start campaign</button><button type="button" className="quiet" onClick={done}>Close</button></div>
    </form>
  );
}

function App() {
  const session = useRef(null);
  const [v, setV] = useState(null), [me, setMe] = useState(2), [note, setNote] = useState(null), [busy, setBusy] = useState(false), [making, setMaking] = useState(false);
  const refresh = useCallback(async who => setV(await session.current.view(who)), []);

  useEffect(() => { let live = true; Session.open().then(s => { if (live) { session.current = s; refresh(2); } }); return () => { live = false; }; }, [refresh]);
  if (!v) return <p className="wait">Starting a blockchain in your browser…</p>;

  const act = async (fn, args, value, message) => {
    setBusy(true);
    try {
      await session.current.send(me, fn, args, value);
      setNote({ ok: true, text: message });
      return true;
    } catch (e) {
      setNote({ ok: false, text: ERRORS[e.reason] ?? (/funds|balance/i.test(e.message) ? 'You do not have that much ETH.' : `The transaction failed: ${e.message}`) });
      return false;
    } finally {
      await refresh(me);
      setBusy(false);
    }
  };
  const skip = async n => { session.current.skip(n); setNote({ ok: true, text: `Moved ${n} days ahead.` }); await refresh(me); };

  return (
    <>
      <header>
        <h1><img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="34" height="34" /> CrowdChain</h1>
        <label>You are <select value={me} onChange={e => { setMe(+e.target.value); setNote(null); refresh(+e.target.value); }}>{people.map((p, i) => <option key={p.name} value={i}>{p.name}, {eth(v.balances[i])}</option>)}</select></label>
        <div className="clock">{date(v.now)}<button onClick={() => skip(7)}>Skip a week</button></div>
      </header>
      <div className="intro">
        <h2>Fund it together, or get your money back</h2>
        <p>Pledges sit in a contract until a campaign ends. If it reaches its goal, the creator is paid. If it does not, everyone can take their money back. Switch between people and skip ahead in time to see both endings.</p>
        <MoneyBar v={v} />
      </div>
      <p className={`note ${note?.ok ? 'ok' : 'bad'}`} role="status">{note?.text}</p>
      <main>
        <section>
          {making ? <NewCampaign now={v.now} act={act} busy={busy} done={() => setMaking(false)} /> : <button className="go start" onClick={() => setMaking(true)}>Start a campaign</button>}
          {v.campaigns.map(c => <Campaign key={c.id} c={c} me={me} act={act} busy={busy} />)}
        </section>
        <aside>
          <h2>What the chain recorded</h2>
          <ol>{v.receipts.map(r => (
            <li key={r.hash}><b>{people[r.who].name}</b> {VERB[r.fn](r)}<small>Block {r.block}, {date(r.t)}, {r.gas.toLocaleString()} gas<br /><code title={r.hash}>{r.hash.slice(0, 22)}…</code></small></li>))}</ol>
        </aside>
      </main>
      <footer>
        <p>This page runs the compiled Solidity contract on a real Ethereum virtual machine in your browser. Transactions are signed and mined here, so there is no wallet to connect and no real money. The people and campaigns are made up.</p>
        <p><a href="https://github.com/Sushan-Adhikari/CrowdFunding-Blockchain">Source and contract</a><a href="https://www.sushanadhikari.com.np/">Sushan Adhikari</a><button className="link" onClick={async () => { await session.current.reset(); setNote({ ok: true, text: 'Started over.' }); refresh(me); }}>Start over</button></p>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
