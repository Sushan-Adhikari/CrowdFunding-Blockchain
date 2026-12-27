import { parseEther } from 'ethers';
import { useNavigate } from 'react-router';
import money from '../assets/money.svg';
import { CustomButton, FormField } from '../components';
import { useStateContext } from '../context';
import { keep } from '../pictures.js';
import { DAY } from '../session.js';

const iso = (s) => new Date(s * 1000).toISOString().slice(0, 10);

export default function CreateCampaign() {
  const { me, view, send, busy, setNote, setChoosing } = useStateContext(), go = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    if (me === null) return setChoosing(true); // what was typed stays on the page
    const f = new FormData(e.currentTarget); let goal = 0n, picture;
    try { goal = parseEther(f.get('goal').trim()); } catch { /* the contract refuses a goal of zero */ }
    try { picture = await keep(f.get('picture')); } catch { return setNote({ ok: false, text: 'That picture could not be read or kept. Try a JPEG or PNG.' }); }
    if (await send('create', [f.get('title').trim(), f.get('story').trim(), String(goal), Math.floor(Date.parse(`${f.get('end')}T12:00:00Z`) / 1000), picture], undefined, 'Your campaign has started.')) go('/');
  };
  if (!view) return <p role="status" className="text-muted">Starting a blockchain in your browser</p>;
  return (
    <div className="bg-card flex items-center flex-col rounded-[10px] sm:p-10 p-4">
      <h1 className="p-[16px] sm:min-w-[380px] text-center bg-line rounded-[10px] font-bold sm:text-[25px] text-[20px] leading-[38px]">Start a campaign</h1>
      <form onSubmit={submit} className="w-full mt-[45px] flex flex-col gap-[30px]">
        <FormField label="Campaign title" name="title" placeholder="Write a title" required maxLength={80} />
        <FormField label="Story" name="story" placeholder="What is the money for?" area required maxLength={600} />
        <p className="flex items-center p-5 bg-violet text-white rounded-[10px] font-bold sm:text-[22px] text-[17px] leading-[1.4]"><img src={money} alt="" className="w-[40px] h-[40px] mr-[20px]" />If you reach the goal, all of the money is yours. If not, everyone gets theirs back.</p>
        <div className="flex flex-wrap gap-[30px]">
          <FormField half label="Goal in ETH" name="goal" type="number" min="0.001" step="any" placeholder="0.50" required />
          <FormField half label="End date" name="end" type="date" min={iso(view.now + DAY)} max={iso(view.now + 179 * DAY)} defaultValue={iso(view.now + 14 * DAY)} required />
        </div>
        <FormField label="Campaign picture (optional)" name="picture" type="file" accept="image/*" hint="It stays in this browser. Only its fingerprint goes on the chain." />
        <CustomButton type="submit" title={me === null ? 'Connect a wallet to submit' : 'Submit new campaign'} colour="green" styles="self-center px-8" disabled={busy} />
      </form>
    </div>
  );
}
