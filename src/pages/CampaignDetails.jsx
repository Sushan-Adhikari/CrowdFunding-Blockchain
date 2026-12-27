import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Avatar, CountBox, CustomButton, FormField, Picture } from '../components';
import { useStateContext } from '../context';
import { date, eth, EXPLAIN, name, percent, STAGE } from '../words.js';

const Part = ({ title, children }) => <section><h2 className="font-semibold text-[18px]">{title}</h2><div className="mt-[16px]">{children}</div></section>;

function Fund({ c }) {
  const { me, send, busy, finish, setChoosing } = useStateContext(), [amount, setAmount] = useState('');
  const over = c.state === 'Failed' || c.state === 'Cancelled', mine = c.creator === me;
  return (
    <div className="flex flex-col gap-4 p-4 bg-card rounded-[10px]">
      {c.state === 'Open' && (
        <form className="flex flex-col gap-4" onSubmit={async (e) => { e.preventDefault(); if (await send('pledge', [c.id], amount, `You paid in ${amount} ETH. The contract holds it until ${date(c.deadline)}.`)) setAmount(''); }}>
          <FormField label="Amount in ETH" type="number" min="0.001" step="any" placeholder="0.1" required value={amount} onChange={(e) => setAmount(e.target.value)} />
          <div className="flex gap-2">{['0.5', '1', '2'].map((x) => <button key={x} type="button" aria-pressed={amount === x} onClick={() => setAmount(x)} className={`flex-1 py-2 rounded-[8px] text-[15px] ${amount === x ? 'bg-ink text-page' : 'bg-box text-soft hover:bg-line'}`}>{x} ETH</button>)}</div>
          <CustomButton type="submit" title="Fund campaign" styles="w-full" disabled={busy} />
        </form>)}
      <div className="p-4 bg-page rounded-[10px]">
        <p className="font-semibold text-[15px] leading-[22px]">{c.state === 'Open' ? 'Your money is safe if this fails.' : STAGE[c.state]}</p>
        <p className="mt-2 leading-[23px] text-[15px] text-muted">{c.state === 'Open' ? `The contract holds it until ${date(c.deadline)}. If the goal is missed, you can take all of it back.` : EXPLAIN[c.state]}</p>
      </div>
      {c.state === 'Funded' && mine && <CustomButton title={`Withdraw ${eth(c.pledged)}`} colour="green" disabled={busy} onClick={() => send('claim', [c.id], undefined, `${eth(c.pledged)} is now in your wallet.`)} />}
      {over && c.mine > 0n && <CustomButton title={`Take back ${eth(c.mine)}`} colour="green" disabled={busy} onClick={() => send('refund', [c.id], undefined, `${eth(c.mine)} is back in your wallet.`)} />}
      {((c.state === 'Funded' && !mine) || (over && !c.mine && c.pledged > 0n)) && <CustomButton title={`Switch to ${c.state === 'Funded' ? name(c.creator) : 'a backer'}`} colour="plain" onClick={() => setChoosing(true)} />}
      {c.state === 'Open' && <CustomButton title="Skip to the end date" colour="plain" disabled={busy} onClick={() => finish(c)} />}
      {c.state === 'Open' && mine && <CustomButton title="Cancel this campaign" colour="plain" disabled={busy} onClick={() => send('cancel', [c.id], undefined, 'The campaign is cancelled. The backers can take their money back.')} />}
    </div>
  );
}

export default function CampaignDetails() {
  const { view } = useStateContext(), { id } = useParams(), c = view?.campaigns.find((x) => String(x.id) === id);
  if (!view) return <p role="status" className="text-muted">Starting a blockchain in your browser</p>;
  if (!c) return <p className="text-muted">There is no campaign with this number. <Link to="/" className="underline text-soft">See all campaigns</Link></p>;
  const others = view.campaigns.filter((x) => x.creator === c.creator).length, over = c.state === 'Failed' || c.state === 'Cancelled';
  return (
    <div>
      <h1 className="font-semibold text-[24px] leading-[32px]">{c.title}</h1>
      <div className="w-full flex md:flex-row flex-col mt-5 gap-[30px]">
        <div className="flex-1 min-w-0">
          <Picture src={c.picture} title={c.title} styles="w-full h-[210px] sm:h-[410px] rounded-xl" />
          <div role="progressbar" aria-label="Raised so far" aria-valuenow={Math.round(percent(c))} aria-valuemin="0" aria-valuemax="100" className="w-full h-[6px] rounded bg-line mt-3 overflow-hidden"><div className="h-full bg-leaf" style={{ width: `${percent(c)}%` }} /></div>
        </div>
        <div className="flex md:flex-col md:w-[150px] w-full flex-wrap justify-between gap-[14px] md:gap-[24px]">
          <CountBox title={c.state === 'Open' ? (c.left === 1 ? 'Day left' : 'Days left') : 'Stage'} value={c.state === 'Open' ? c.left : <span className="text-[18px]">{STAGE[c.state]}</span>} />
          <CountBox title={`${c.state === 'Open' || c.state === 'Claimed' ? 'Raised' : 'Held'}, of ${eth(c.goal)}`} value={eth(c.pledged).replace(' ETH', '')} />
          <CountBox title={over ? 'Still to refund' : c.backers.length === 1 ? 'Backer' : 'Backers'} value={c.backers.length} />
        </div>
      </div>
      <div className="mt-[44px] flex lg:flex-row flex-col gap-10">
        <div className="flex-[2] flex flex-col gap-[36px] min-w-0 order-2 lg:order-1">
          <Part title="Creator"><div className="flex items-center gap-[14px]"><Avatar who={c.creator} /><p className="font-semibold text-[16px]">{name(c.creator)}<span className="block mt-[2px] font-normal text-[14px] text-muted">{others} {others === 1 ? 'campaign' : 'campaigns'}</span></p></div></Part>
          <Part title="Story"><p className="text-[16px] text-muted leading-[27px] max-w-[70ch] whitespace-pre-line">{c.story || 'No story yet.'}</p></Part>
          <Part title={over ? 'Backers still to refund' : 'Backers'}>
            {c.backers.length ? <ol className="flex flex-col gap-3">{c.backers.map((b, i) => <li key={b.name} className="flex justify-between gap-4 text-[16px] leading-[26px] text-soft"><span>{i + 1}. {b.name}</span><span className="text-muted">{eth(b.amount)}</span></li>)}</ol>
              : <p className="text-muted">{c.state === 'Open' ? 'No backers yet. Be the first one!' : 'Nobody has money in this campaign.'}</p>}
          </Part>
        </div>
        <div className="flex-1 order-1 lg:order-2"><Part title="Fund"><Fund key={c.id} c={c} /></Part></div>
      </div>
    </div>
  );
}
