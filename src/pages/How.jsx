import { id as fingerprint, formatEther } from 'ethers';
import { useState } from 'react';
import { Link } from 'react-router';
import { useStateContext } from '../context';
import { eth, name, VERB } from '../words.js';

const GAS_PRICE = 1_000_000_000n;
const Part = ({ title, children }) => <section className="bg-card rounded-[15px] sm:p-7 p-5"><h2 className="font-semibold text-[20px] leading-[28px]">{title}</h2><div className="mt-3 flex flex-col gap-4 text-soft leading-[27px] [&>p]:max-w-[72ch]">{children}</div></section>;
const Code = ({ children }) => <code className="font-mono text-[14px] text-ink bg-box rounded-[6px] px-1.5 py-0.5 break-all">{children}</code>;
const Pair = ({ children }) => <div className="grid lg:grid-cols-2 gap-x-10 gap-y-6 items-center">{children}</div>;
const text = 'fill-ink text-[14px] [text-anchor:middle]', line = { fill: 'none', stroke: 'var(--color-muted)', strokeWidth: 1.6 };

function UseCases() {
  const cases = ['Start a campaign', 'Cancel it', 'Collect the money', 'Pay in', 'Take money back', 'Check every payment'];
  return (
    <svg viewBox="0 0 360 352" className="w-full max-w-[430px]" role="img" aria-label="Use cases. The creator starts a campaign, cancels it or collects the money. A backer pays in and takes the money back. Anyone can check every payment.">
      <rect x="88" y="6" width="184" height="340" rx="15" fill="var(--color-box)" /><text x="180" y="30" className={`${text} font-semibold`}>CrowdChain</text>
      <g {...line}><path d="M50 92L98 62M50 97L98 114M50 102L98 166M310 188L262 218M310 194L262 270M52 292L98 322" /></g>
      {cases.map((c, i) => <g key={c}><rect x="98" y={43 + i * 52} width="164" height="38" rx="19" fill="var(--color-card)" stroke="var(--color-leaf)" strokeWidth="1.6" /><text x="180" y={67 + i * 52} className={text}>{c}</text></g>)}
      {[[30, 78, 'Creator'], [330, 172, 'Backer'], [30, 262, 'Anyone']].map(([x, y, who]) => <g key={who}><g {...line} stroke="var(--color-ink)"><circle cx={x} cy={y} r="8" /><path d={`M${x} ${y + 8}v24M${x - 14} ${y + 16}h28M${x} ${y + 32}l-11 18M${x} ${y + 32}l11 18`} /></g><text x={x + (x < 100 ? 4 : -4)} y={y + 68} className={text}>{who}</text></g>)}
    </svg>);
}

function Stages({ now }) {
  const box = (x, y, label, key, colour) => <g><rect x={x} y={y} width="104" height="44" rx="10" fill="var(--color-box)" stroke={colour} strokeWidth="2" /><text x={x + 52} y={y + 20} className={`${text} font-semibold`}>{label}</text><text x={x + 52} y={y + 36} className="fill-muted text-[12px] [text-anchor:middle]">{now[key] ?? 0} here now</text></g>;
  return (
    <svg viewBox="0 0 360 330" className="w-full max-w-[430px]" role="img" aria-label="Stages of a campaign. Running leads to goal met, goal missed or cancelled. Goal met leads to paid out. Goal missed and cancelled lead to refunds.">
      <g {...line}><path d="M180 50V92M60 128V92H300V128M180 92V128M60 172V226M180 172V214H300M300 172V226" /><path d="M55 121l5 7l5-7M175 121l5 7l5-7M295 121l5 7l5-7M55 219l5 7l5-7M295 219l5 7l5-7" /></g>
      {box(128, 6, 'Running', 'Open', '#4acd8d')}{box(8, 128, 'Goal met', 'Funded', '#f3bb45')}{box(128, 128, 'Goal missed', 'Failed', '#ff7a6b')}{box(248, 128, 'Cancelled', 'Cancelled', 'var(--color-muted)')}{box(8, 226, 'Paid out', 'Claimed', '#7ea6ff')}
      <rect x="230" y="226" width="122" height="44" rx="10" fill="none" stroke="var(--color-muted)" strokeWidth="1.6" strokeDasharray="5 4" /><text x="291" y="245" className={text}>Everyone takes</text><text x="291" y="261" className={text}>theirs back</text>
      <text x="100" y="84" className="fill-muted text-[13px] [text-anchor:middle]">end date passes</text><text x="270" y="84" className="fill-muted text-[13px] [text-anchor:middle]">creator stops</text><text x="68" y="204" className="fill-muted text-[13px]">collected once</text>
      <text x="180" y="312" className="fill-muted text-[13px] [text-anchor:middle]">No arrow leads back. A result cannot change.</text>
    </svg>);
}

const STEPS = [
  ['The page writes a letter', <>It names the function and its inputs. The function is called by the first four bytes of its fingerprint: <Code>pledge(uint256)</Code> becomes <Code>{fingerprint('pledge(uint256)').slice(0, 10)}</Code>.</>],
  ['Your wallet signs it', 'The signature is made with a private key that never leaves the wallet. Anybody can check it, and nobody can make it without the key.'],
  ['The letter goes into a block', 'A block has a number, a time and a list of transactions. On a public chain thousands of computers agree on it. Here there is only one, in this tab.'],
  ['The machine runs the contract', 'Every computer runs the same code with the same inputs and gets the same result. If a rule is broken, everything is undone as if nothing had happened.'],
  ['The page reads the result', 'The contract leaves a note, called an event, and the page asks for the new state.'],
];

function Fingerprint() {
  const [words, setWords] = useState('Trail signs for the Namobuddha walk'), now = fingerprint(words), before = fingerprint('Trail signs for the Namobuddha walk');
  const other = [...now].filter((c, i) => c !== before[i]).length;
  return (
    <div>
      <label className="block text-ink font-medium" htmlFor="words">Change one letter</label>
      <input id="words" value={words} onChange={(e) => setWords(e.target.value)} maxLength={200} autoComplete="off" className="mt-2 w-full max-w-[560px] bg-box text-ink rounded-[10px] px-4 h-[48px]" />
      <p className="mt-3 font-mono text-[14px] leading-[22px] break-all text-muted" aria-hidden="true">{[...now].map((c, i) => <span key={i} className={c === before[i] ? '' : 'text-ink'}>{c}</span>)}</p>
      <p className="mt-2" role="status">{other ? `${other} of 64 signs are different.` : 'This is the fingerprint of the title.'}</p>
    </div>);
}

export default function How() {
  const { view } = useStateContext();
  if (!view) return <p role="status" className="text-muted">Starting a blockchain in your browser</p>;
  const now = {}, last = view.receipts[0];
  for (const c of view.campaigns) now[c.state] = (now[c.state] ?? 0) + 1;
  const owed = view.campaigns.filter((c) => c.state !== 'Claimed').map((c) => ({ ...c, sum: c.backers.reduce((s, b) => s + b.amount, 0n) })), total = owed.reduce((s, c) => s + c.sum, 0n);
  return (
    <div className="flex flex-col gap-5">
      <Part title="How it works">
        <Pair>
          <div className="flex flex-col gap-4">
            <p>Many people want to pay for something together. But who keeps the money until it is clear whether there is enough? The creator could run away with it, and a company in the middle takes a share and has to be trusted.</p>
            <p>CrowdChain gives the money to a small program, a smart contract. Its rules are public, nobody can change them, and it has no owner. If the goal is met by the end date, the creator can collect. If not, everybody can take back exactly what they paid.</p>
          </div>
          <UseCases />
        </Pair>
      </Part>

      <Part title="The life of a campaign">
        <Pair>
          <Stages now={now} />
          <div className="flex flex-col gap-4">
            <p>The contract does not store the stage. It works it out each time from the date, the goal and what was paid in. Nobody has to press a button when time is up, and nobody can forget to.</p>
            <p>Each action is allowed in one stage only. Paying in needs a running campaign, collecting needs one that met its goal, and taking money back needs one that missed it or was cancelled.</p>
          </div>
        </Pair>
      </Part>

      <Part title="What happens when you press Fund campaign">
        <ol className="flex flex-col">{STEPS.map(([title, words], i) => (
          <li key={title} className="flex gap-4"><span className="flex flex-col items-center"><b className="w-[32px] h-[32px] shrink-0 rounded-full bg-leaf text-[#13131a] flex items-center justify-center text-[15px]">{i + 1}</b>{i < STEPS.length - 1 && <i className="w-[2px] flex-1 bg-line" />}</span><span className="pb-5 max-w-[68ch]"><b className="block font-semibold text-ink leading-[32px]">{title}</b>{words}</span></li>))}</ol>
        <p>Computers do this work for a fee, so that nobody can keep them busy for free. The fee is the work, counted in gas, times the price of gas. For the latest transaction here, in which {name(last.who)} {VERB[last.fn](last)}:</p>
        <p className="font-mono text-[15px] text-ink break-words">{last.gas.toLocaleString('en-GB')} gas × 0.000000001 ETH = {formatEther(last.gas * GAS_PRICE)} ETH</p>
      </Part>

      <Part title="Fingerprints">
        <p>A chain is hard to change afterwards because of a function called keccak-256. It turns any text, picture or block into 64 signs. The same input always gives the same signs, and the smallest change gives completely different ones. Every block contains the fingerprint of the block before it, so changing an old payment would change all fingerprints after it.</p>
        <Fingerprint />
        <p>CrowdChain also uses this for pictures. Storing a picture on a chain would be very expensive, so the contract keeps only its fingerprint, and the page shows a picture only if it still fits.</p>
      </Part>

      <Part title="The contract never holds too little">
        <p>One rule must always be true, whatever people do: the money in the contract is the sum of everything it still owes.</p>
        <math display="block" className="sm:text-[20px] text-[15px] text-ink w-fit"><mtext>held</mtext><mo>=</mo><munder><mo>∑</mo><mtext>campaigns not paid out</mtext></munder><munder><mo>∑</mo><mtext>backers</mtext></munder><mtext>still pledged</mtext></math>
        <p>This is the check for the chain in this tab, right now:</p>
        <ul className="flex flex-col max-w-[560px]">
          {owed.map((c) => <li key={c.id} className="flex justify-between gap-4 py-2 border-t border-line"><Link to={`/campaign-details/${c.id}`} className="underline underline-offset-4">{c.title}</Link><span className="whitespace-nowrap">{eth(c.sum)}</span></li>)}
          <li className="flex justify-between gap-4 py-2 border-t-2 border-soft text-ink font-semibold"><span>Owed</span><span>{eth(total)}</span></li>
          <li className="flex justify-between gap-4 py-2 text-ink font-semibold"><span>Held by the contract</span><span>{eth(view.held)}{total === view.held ? ', the same' : ''}</span></li>
        </ul>
        <p>A test does 400 random actions and checks this after each one.</p>
      </Part>

      <Part title="A famous way to steal, and why it fails here">
        <p>When a contract pays another contract, that one may run code of its own. It can call back and ask for its refund again, before the first refund is finished. In 2016 somebody took about a third of the money in a fund called The DAO this way. The defence is the order of two lines:</p>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-box rounded-[10px] p-4"><h3 className="font-semibold text-bad">Unsafe: pay first</h3><pre className="mt-2 overflow-x-auto font-mono text-[14px] leading-[24px]">{'send(backer, amount);\npledgeOf[backer] = 0;'}</pre><p className="mt-2">A second call arrives between the lines and still finds the full amount.</p></div>
          <div className="bg-box rounded-[10px] p-4"><h3 className="font-semibold text-leaf">Here: write it down first</h3><pre className="mt-2 overflow-x-auto font-mono text-[14px] leading-[24px]">{'pledgeOf[backer] = 0;\nsend(backer, amount);'}</pre><p className="mt-2">A second call finds nothing left to take. A test attacks the contract in this way.</p></div>
        </div>
      </Part>

      <Part title="What is inside this page">
        <ol className="grid md:grid-cols-4 gap-3">{[['React', 'draws the pages'], ['ethers', 'writes and signs the transactions'], ['EthereumJS', 'is the blockchain and runs the contract'], ['CrowdChain.sol', 'holds the rules and the money']].map(([t, d], i) => (
          <li key={t} className="relative bg-box rounded-[10px] p-4"><b className="block font-semibold text-ink">{t}</b>{d}{i < 3 && <i aria-hidden="true" className="absolute bg-leaf w-[12px] h-[12px] rotate-45 md:-right-[12px] md:top-[calc(50%-6px)] md:bottom-auto md:left-auto left-[calc(50%-6px)] -bottom-[12px]" />}</li>))}</ol>
        <p>Your browser saves the list of transactions. When you come back, the page plays them again from the beginning and arrives at the same chain. That is also how a new computer joins a public chain.</p>
        <p>The first version in 2023 ran on a test network called Goerli, which has been shut down. Its contract passed every payment straight to the creator, so nobody could get a refund. The safe keeping, the refunds and the tests are new.</p>
      </Part>

      <Part title="What it cannot do, and what comes next">
        <ul className="list-disc pl-5 flex flex-col gap-2 max-w-[72ch]">
          <li><b className="text-ink font-semibold">It cannot make anyone keep a promise.</b> The contract knows whether the goal was met, not whether the lamps were bought. Paying in steps, after backers agree, would help.</li>
          <li><b className="text-ink font-semibold">It is not audited.</b> Eight tests are a good start, but nobody should put real money in.</li>
          <li><b className="text-ink font-semibold">One tab is not a network.</b> The next step is a public test network with real wallets.</li>
          <li><b className="text-ink font-semibold">Prices move.</b> A goal in ETH can be worth less at the end. A stable token would solve that.</li>
          <li><b className="text-ink font-semibold">Law comes first.</b> Cryptocurrency is not allowed in Nepal, so a real service here would need another way to pay.</li>
        </ul>
        <p><a className="underline text-ink" href="https://github.com/Sushan-Adhikari/CrowdFunding-Blockchain">Code, contract and tests</a></p>
      </Part>
    </div>
  );
}
