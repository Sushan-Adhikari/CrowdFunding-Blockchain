import { useEffect, useRef } from 'react';
import { people } from '../chain.js';
import { useStateContext } from '../context';
import { eth } from '../words.js';
import Avatar from './Avatar.jsx';

/** Stands in for MetaMask: five made-up people, each with a wallet full of play money. */
export default function ConnectWallet() {
  const { choosing, setChoosing, connect, me, view } = useStateContext(), box = useRef(null);
  useEffect(() => { if (choosing && !box.current.open) box.current.showModal(); if (!choosing && box.current.open) box.current.close(); }, [choosing]);
  return (
    <dialog ref={box} aria-labelledby="wallets" onClose={() => setChoosing(false)} onClick={(e) => { if (e.target === box.current) setChoosing(false); }} className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-[15px] bg-card text-ink p-0">
      <div className="p-6">
        <h2 id="wallets" className="font-semibold text-[20px]">Choose a wallet</h2>
        <p className="mt-2 text-[15px] leading-[23px] text-muted">These people are made up and the ETH is play money, so you can try everything. Switch between them to see both sides.</p>
        <ul className="mt-5 flex flex-col gap-2">
          {people.map((p, i) => (
            <li key={p.name}><button type="button" aria-pressed={me === i} onClick={() => connect(i)} className={`w-full flex items-center gap-4 p-3 rounded-[10px] text-left hover:bg-line ${me === i ? 'bg-line' : 'bg-box'}`}>
              <Avatar who={i} size={38} /><b className="font-semibold">{p.name}</b><span className="ml-auto text-soft">{view && eth(view.balances[i])}</span>
            </button></li>))}
        </ul>
        <button type="button" onClick={() => setChoosing(false)} className="mt-4 py-2 text-[15px] text-soft underline">Close</button>
      </div>
    </dialog>
  );
}
