import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { people } from '../chain.js';
import { DAY, Session } from '../session.js';
import { date, ERRORS, name } from '../words.js';

const StateContext = createContext();
export const useStateContext = () => useContext(StateContext);

const KEY = 'crowdchain-wallet';
const remembered = () => { try { const i = Number(localStorage.getItem(KEY) ?? NaN); return people[i] ? i : null; } catch { return null; } };
const remember = (i) => { try { if (i === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, i); } catch { /* private mode */ } };

/** What the thirdweb hooks did in 2023: the connected wallet, the campaigns, and sending transactions. */
export function StateContextProvider({ children }) {
  const session = useRef(null);
  const [me, setMe] = useState(remembered), [view, setView] = useState(null), [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null), [choosing, setChoosing] = useState(false), [words, setWords] = useState('');

  const refresh = useCallback(async (who) => setView(await session.current.view(who)), []);
  useEffect(() => {
    let live = true;
    Session.open().then((s) => { if (live) { session.current = s; refresh(remembered()); } });
    return () => { live = false; };
  }, [refresh]);

  const value = useMemo(() => ({
    me, view, busy, note, choosing, words, setWords, setNote, setChoosing,
    connect: async (i) => { remember(i); setMe(i); setChoosing(false); setNote(null); await refresh(i); },
    disconnect: async () => { remember(null); setMe(null); setNote({ ok: true, text: 'The wallet is disconnected.' }); await refresh(null); },

    /** Sends a transaction. Returns whether the contract accepted it. */
    send: async (fn, args, amount, message) => {
      if (me === null) { setChoosing(true); return false; }
      setBusy(true); setNote(null);
      try {
        await session.current.send(me, fn, args, amount);
        setNote({ ok: true, text: message }); return true;
      } catch (e) {
        setNote({ ok: false, text: ERRORS[e.reason] ?? (/funds|balance/i.test(e.message) ? 'You do not have that much ETH.' : `The transaction failed: ${e.message}`) }); return false;
      } finally { await refresh(me); setBusy(false); }
    },

    /** Moves the chain past a campaign's end date, so that nobody has to wait for weeks. */
    finish: async (c) => {
      session.current.skip(Math.floor((c.deadline - session.current.now) / DAY) + 1);
      setNote({ ok: true, text: `It is now after ${date(c.deadline)}. ${c.pledged >= c.goal ? `The goal was met, so ${name(c.creator)} can withdraw the money.` : 'The goal was missed, so the backers can take their money back.'}` });
      await refresh(me);
    },
    reset: async () => { await session.current.reset(); setNote({ ok: true, text: 'Everything is back to how it started.' }); await refresh(me); },
  }), [me, view, busy, note, choosing, words, refresh]);
  return <StateContext.Provider value={value}>{children}</StateContext.Provider>;
}
