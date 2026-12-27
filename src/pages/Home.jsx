import { useState } from 'react';
import { Link } from 'react-router';
import { DisplayCampaigns } from '../components';
import { useStateContext } from '../context';

const KEY = 'crowdchain-hint';

export default function Home() {
  const { view } = useStateContext();
  const [hint, setHint] = useState(() => { try { return !localStorage.getItem(KEY); } catch { return true; } });
  const close = () => { setHint(false); try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ } };
  return (
    <>
      {hint && (
        <section aria-label="How it works" className="mb-8 p-5 bg-card rounded-[15px] flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
          <p className="max-w-[68ch] text-[16px] leading-[26px] text-soft"><b className="font-semibold text-ink">Pay for a project together.</b> A contract holds the money until the end date. If the goal is met the creator gets it, and if not, everyone gets theirs back. Connect a play wallet to try it, or read <Link to="/how-it-works" className="underline text-ink">how it works</Link>.</p>
          <button type="button" onClick={close} className="underline text-soft text-[15px] leading-[26px]">Got it</button>
        </section>)}
      <DisplayCampaigns title="All campaigns" campaigns={view?.campaigns} none="There are no campaigns yet." />
    </>
  );
}
