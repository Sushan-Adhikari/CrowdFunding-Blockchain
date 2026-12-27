import { CustomButton } from '../components';
import { useStateContext } from '../context';
import { eth } from '../words.js';

export default function Withdraw() {
  const { me, view, send, busy } = useStateContext();
  if (!view) return <p role="status" className="text-muted">Starting a blockchain in your browser</p>;
  const ready = view.campaigns.flatMap((c) => [
    ...(c.state === 'Funded' && c.creator === me ? [{ c, fn: 'claim', amount: c.pledged, why: 'Your campaign met its goal' }] : []),
    ...((c.state === 'Failed' || c.state === 'Cancelled') && c.mine > 0n ? [{ c, fn: 'refund', amount: c.mine, why: c.state === 'Failed' ? 'It missed its goal, so you get this back' : 'It was cancelled, so you get this back' }] : []),
  ]);
  return (
    <div>
      <h1 className="font-semibold text-[18px]">Withdraw</h1>
      {!ready.length && <p className="mt-4 text-muted leading-[25px] max-w-[70ch]">{me === null ? 'Connect a wallet to see what it can withdraw.' : 'Nothing is waiting for you. Money shows up here when your campaign meets its goal, or when one you backed misses it.'}</p>}
      <ul className="mt-4 flex flex-col gap-3">{ready.map(({ c, fn, amount, why }) => (
        <li key={c.id} className="flex flex-wrap items-center justify-between gap-4 bg-card rounded-[10px] p-4">
          <p className="font-semibold">{c.title}<span className="block mt-1 font-normal text-[15px] text-muted">{why}</span></p>
          <CustomButton title={`Withdraw ${eth(amount)}`} colour="green" disabled={busy} onClick={() => send(fn, [c.id], undefined, `${eth(amount)} is now in your wallet.`)} />
        </li>))}</ul>
    </div>
  );
}
