import { Link } from 'react-router';
import { eth, name, percent, STAGE, TONE } from '../words.js';
import Avatar from './Avatar.jsx';
import Picture from './Picture.jsx';

export default function Fundcard({ campaign: c }) {
  return (
    <Link to={`/campaign-details/${c.id}`} className="sm:w-[288px] w-full rounded-[15px] bg-card block hover:outline-2 outline-line">
      <Picture src={c.picture} title={c.title} styles="w-full h-[158px] rounded-[15px]" />
      <div className="flex flex-col p-4">
        <p className="flex items-center mb-[14px] font-medium text-[13px] text-muted">
          <span aria-hidden="true" className={`w-[9px] h-[9px] rounded-full mr-[9px] -mt-[2px] ${TONE[c.state]}`} />{STAGE[c.state]}<span className="ml-auto">{Math.round(percent(c))}%</span>
        </p>
        <h2 className="font-semibold text-[16px] leading-[23px] line-clamp-2 min-h-[46px]">{c.title}</h2>
        <p className="mt-[3px] text-[15px] text-muted leading-[20px] truncate">{c.story || 'No story yet.'}</p>
        <div className="h-[5px] rounded bg-line mt-[14px] overflow-hidden"><div className="h-full bg-leaf" style={{ width: `${percent(c)}%` }} /></div>
        <div className="flex justify-between mt-[13px] gap-2">
          <p className="text-[13px] text-muted"><b className="block font-semibold text-[16px] text-soft leading-[22px]">{eth(c.pledged)}</b>{c.state === 'Open' || c.state === 'Claimed' ? 'Raised of' : 'Held, of'} {eth(c.goal)}</p>
          {c.state === 'Open' && <p className="text-[13px] text-muted text-right"><b className="block font-semibold text-[16px] text-soft leading-[22px]">{c.left}</b>{c.left === 1 ? 'Day left' : 'Days left'}</p>}
        </div>
        <p className="flex items-center mt-[18px] gap-[12px] text-[13px] text-muted"><Avatar who={c.creator} size={30} /><span>by <span className="text-soft">{name(c.creator)}</span></span></p>
      </div>
    </Link>
  );
}
