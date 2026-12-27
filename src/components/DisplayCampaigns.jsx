import loader from '../assets/loader.svg';
import { useStateContext } from '../context';
import Fundcard from './Fundcard.jsx';

export default function DisplayCampaigns({ title, campaigns, none }) {
  const { view, words } = useStateContext(), look = words.trim().toLowerCase();
  const shown = (campaigns ?? []).filter((c) => `${c.title} ${c.story}`.toLowerCase().includes(look));
  return (
    <div>
      <h1 className="font-semibold text-[18px]">{title}{view && ` (${shown.length})`}</h1>
      <div className="flex flex-wrap mt-[20px] gap-[26px]">
        {!view && <p role="status" className="flex items-center gap-5 text-muted"><img src={loader} alt="" className="w-[80px] h-[80px]" />Starting a blockchain in your browser</p>}
        {view && !shown.length && <p className="font-semibold text-[15px] leading-[30px] text-muted">{look ? `No campaign mentions “${words.trim()}”.` : none}</p>}
        {shown.map((c) => <Fundcard key={c.id} campaign={c} />)}
      </div>
    </div>
  );
}
