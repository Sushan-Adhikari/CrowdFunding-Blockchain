import { formatEther } from 'ethers';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { people } from './chain.js';
import Engraving from './Engraving.jsx';
import { keep } from './pictures.js';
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

const SHOW = {
  All: () => true,
  Running: c => c.state === 'Open',
  Started: (c, me) => c.creator === me,
  Backed: c => c.mine > 0n,
};
const NONE = {
  All: () => 'There are no campaigns yet.',
  Running: () => 'No campaign is running right now.',
  Started: name => `${name} has not started a campaign.`,
  Backed: name => `${name} has no money in a campaign.`,
};

const VERB = {
  create: r => `started “${r.args[0]}”`,
  pledge: r => `pledged ${r.value} ETH`,
  claim: r => `claimed ${eth(r.events[0].args.amount)}`,
  refund: r => `took back ${eth(r.events[0].args.amount)}`,
  cancel: () => 'cancelled a campaign',
};

function Note({ c, me, act, busy, finish }) {
  const [amount, setAmount] = useState('1');
  const part = Number(c.pledged) / Number(c.goal), mine = c.creator === me;
  const canRefund = (c.state === 'Failed' || c.state === 'Cancelled') && c.mine > 0n;
  return (
    <article className="banknote" data-state={c.state}>
      <div className="seal"><Rosette id={c.id} filled={Math.min(1, part)} open={!!c.picture} />{c.picture && <Engraving src={c.picture} colour={c.state === 'Failed' || c.state === 'Cancelled' ? '#8d2b4d' : '#124a3a'} />}</div>
      <p className="value"><b>{eth(c.pledged)}</b> of {eth(c.goal)}</p>
      <h2>{c.title}</h2>
      <p>{c.story}</p>
      <p className="by">{mine ? 'You' : people[c.creator]?.name} started this. {SAY[c.state](c)}.{c.backers.length > 0 && ` ${c.state === 'Failed' || c.state === 'Cancelled' ? 'Still to refund: ' : 'Backed by '}${c.backers.map(b => `${b.name} (${eth(b.amount)})`).join(', ')}.`}</p>
      <div className="acts">
        {c.state === 'Open' && (
          <form onSubmit={e => { e.preventDefault(); act('pledge', [c.id], amount, `You pledged ${amount} ETH. The contract is holding it.`); }}>
            <input aria-label={`Amount in ETH for ${c.title}`} value={amount} onChange={e => setAmount(e.target.value)} type="number" min="0.001" step="any" required />
            <button className="go" disabled={busy}>Pledge ETH</button>
          </form>
        )}
        {c.state === 'Funded' && mine && <button className="go" disabled={busy} onClick={() => act('claim', [c.id], undefined, `${eth(c.pledged)} is now in your wallet.`)}>Claim {eth(c.pledged)}</button>}
        {canRefund && <button className="go" disabled={busy} onClick={() => act('refund', [c.id], undefined, `${eth(c.mine)} is back in your wallet.`)}>Take back {eth(c.mine)}</button>}
        {c.state === 'Open' && <button className="link" disabled={busy} onClick={() => finish(c)}>See how it ends</button>}
        {c.state === 'Open' && mine && <button className="link" disabled={busy} onClick={() => act('cancel', [c.id], undefined, 'Campaign cancelled. Backers can take their money back.')}>Cancel it</button>}
      </div>
    </article>
  );
}

function NewCampaign({ now, act, done, busy, refuse }) {
  const iso = s => new Date(s * 1000).toISOString().slice(0, 10);
  return (
    <form className="new" onSubmit={async e => {
      e.preventDefault();
      const f = new FormData(e.target);
      let goal, picture;
      try { picture = await keep(f.get('picture')); } catch { return refuse('That picture could not be read or kept. Try a JPEG or PNG.'); }
      try { goal = String(BigInt(Math.round(Number(f.get('goal')) * 1e6)) * 10n ** 12n); } catch { goal = '0'; }
      const ok = await act('create', [f.get('title').trim(), f.get('story').trim(), goal, Math.floor(Date.parse(f.get('end') + 'T12:00:00Z') / 1000), picture], undefined, 'Campaign started.');
      if (ok) done();
    }}>
      <h2>Start a campaign</h2>
      <label>Title<input name="title" required maxLength={80} /></label>
      <label>What the money is for<textarea name="story" rows={3} maxLength={400} /></label>
      <label>A picture, if you have one<input name="picture" type="file" accept="image/*" /></label>
      <div className="two"><label>Goal in ETH<input name="goal" type="number" min="0.001" step="any" defaultValue="5" required /></label>
        <label>Ends on<input name="end" type="date" min={iso(now + DAY)} max={iso(now + 179 * DAY)} defaultValue={iso(now + 14 * DAY)} required /></label></div>
      <div className="acts"><button className="go" disabled={busy}>Start campaign</button><button type="button" className="quiet" onClick={done}>Close</button></div>
    </form>
  );
}

function App() {
  const session = useRef(null);
  const [v, setV] = useState(null), [me, setMe] = useState(2), [note, setNote] = useState(null), [busy, setBusy] = useState(false), [making, setMaking] = useState(false), [show, setShow] = useState('All'), [words, setWords] = useState('');
  const refresh = useCallback(async who => setV(await session.current.view(who)), []);

  useEffect(() => { let live = true; Session.open().then(s => { if (live) { session.current = s; refresh(2); } }); return () => { live = false; }; }, [refresh]);
  if (!v) return <p className="wait">Starting a blockchain in your browser…</p>;

  const shown = v.campaigns.filter(c => SHOW[show](c, me) && `${c.title} ${c.story}`.toLowerCase().includes(words.trim().toLowerCase()));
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
  const finish = async c => {
    session.current.skip(Math.floor((c.deadline - v.now) / DAY) + 1);
    const met = c.pledged >= c.goal;
    setNote({ ok: true, text: `It is now after ${date(c.deadline)}. “${c.title}” ${met ? `met its goal, so ${people[c.creator].name} can claim the money.` : 'missed its goal, so its backers can take their money back.'}` });
    await refresh(me);
  };

  return (
    <>
      <div className="intro">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="72" height="72" />
        <h1>CrowdChain</h1>
        <p>Fund a project together. The money waits in a contract, and if the goal is missed everyone gets it back.</p>
      </div>
      <fieldset className="wallets">
        <legend>Whose wallet are you using?</legend>
        {people.map((p, i) => (
          <label key={p.name}><input type="radio" name="me" checked={me === i} onChange={() => { setMe(i); setNote(null); refresh(i); }} /><b>{p.name}</b>{eth(v.balances[i])}</label>))}
        <p><b>The contract</b>{eth(v.held)}</p>
      </fieldset>
      <p className={`note ${note?.ok ? 'ok' : 'bad'}`} role="status">{note?.text}</p>
      <div className="find">
        <fieldset><legend className="hidden">Which campaigns</legend>{Object.keys(SHOW).map(s => <label key={s}><input type="radio" name="show" checked={show === s} onChange={() => setShow(s)} />{s}</label>)}</fieldset>
        <input type="search" aria-label="Search campaigns" placeholder="Search campaigns" value={words} onChange={e => setWords(e.target.value)} />
      </div>
      <main>
        {!shown.length && <p className="none">{words.trim() ? `No campaign here mentions “${words.trim()}”.` : NONE[show](people[me].name)}</p>}
        {shown.map(c => <Note key={c.id} c={c} me={me} act={act} busy={busy} finish={finish} />)}
        {making ? <NewCampaign now={v.now} act={act} busy={busy} done={() => setMaking(false)} refuse={text => setNote({ ok: false, text })} /> : <button className="blank" onClick={() => setMaking(true)}>Start a campaign of your own</button>}
      </main>
      <section className="ledger">
        <h2>What the chain recorded</h2>
        <div><table>
          <thead><tr><th>Block</th><th>Date</th><th>What happened</th><th>Gas</th><th>Transaction</th></tr></thead>
          <tbody>{v.receipts.map(r => <tr key={r.hash}><td>{r.block}</td><td>{date(r.t)}</td><td><b>{people[r.who].name}</b> {VERB[r.fn](r)}</td><td>{r.gas.toLocaleString()}</td><td title={r.hash}>{r.hash.slice(0, 14)}…</td></tr>)}</tbody>
        </table></div>
        <p>This page runs the compiled Solidity contract on a real Ethereum virtual machine in your browser. There is no wallet to connect and no real money, and the people are made up. <button className="link" onClick={async () => { await session.current.reset(); setNote({ ok: true, text: 'Started over.' }); refresh(me); }}>Start over</button></p>
        <p><a href="https://github.com/Sushan-Adhikari/CrowdFunding-Blockchain">Source and contract</a>, by <a href="https://www.sushanadhikari.com.np/">Sushan Adhikari</a></p>
      </section>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
