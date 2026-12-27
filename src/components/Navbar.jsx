import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import menu from '../assets/menu.svg';
import search from '../assets/search.svg';
import { leave, navlinks } from '../constants.js';
import { useStateContext } from '../context';
import { eth, name } from '../words.js';
import Avatar from './Avatar.jsx';
import CustomButton from './CustomButton.jsx';
import { ThemeButton } from './Sidebar.jsx';

export default function Navbar() {
  const { me, view, words, setWords, setChoosing, disconnect } = useStateContext();
  const go = useNavigate(), { pathname } = useLocation(), [open, setOpen] = useState(false);
  const find = () => { if (pathname !== '/' && pathname !== '/profile') go('/'); };
  const main = me === null
    ? <CustomButton title="Connect" onClick={() => { setOpen(false); setChoosing(true); }} />
    : <CustomButton title="Create a campaign" colour="green" styles="whitespace-nowrap shrink-0" onClick={() => { setOpen(false); go('/create-campaign'); }} />;
  const wallet = me !== null && (
    <button type="button" onClick={() => { setOpen(false); setChoosing(true); }} title="Switch wallet" className="flex items-center gap-3 rounded-full bg-card pr-5 text-left">
      <Avatar who={me} /><span className="text-[13px] leading-[18px] text-muted"><b className="block font-semibold text-[15px] text-ink">{name(me)}</b>{view && eth(view.balances[me])}</span>
    </button>);
  return (
    <header className="flex md:flex-row flex-col-reverse justify-between mb-[35px] gap-6">
      <form role="search" onSubmit={(e) => { e.preventDefault(); find(); }} className="lg:flex-1 flex max-w-[458px] w-full py-2 pl-5 pr-2 h-[52px] bg-card rounded-[100px]">
        <input type="search" aria-label="Search for campaigns" placeholder="Search for campaigns" value={words} onChange={(e) => { setWords(e.target.value); find(); }} className="w-full min-w-0 text-[16px] placeholder:text-muted text-ink bg-transparent rounded-[20px]" />
        <button aria-label="Search" className="w-[72px] shrink-0 ml-2 rounded-[20px] bg-leaf flex justify-center items-center"><img src={search} alt="" className="w-[15px] h-[15px]" /></button>
      </form>
      <div className="sm:flex hidden justify-end gap-4">{main}{wallet}</div>

      <div className="sm:hidden flex justify-between items-center relative">
        <Link to="/" aria-label="CrowdChain, all campaigns" className="w-[44px] h-[44px] rounded-[10px] bg-raised flex justify-center items-center"><img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="w-[28px] h-[28px]" /></Link>
        <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="p-2"><img src={menu} alt="" className="w-[30px] h-[30px]" /></button>
        {open && (
          <div className="absolute top-[56px] right-0 left-0 bg-card z-10 shadow-secondary py-4 rounded-[15px]">
            <nav aria-label="Pages" className="mb-4 flex flex-col">
              {navlinks.map((l) => (
                <NavLink key={l.name} to={l.link} end onClick={() => setOpen(false)} className={({ isActive }) => `flex p-4 font-semibold text-[15px] ${isActive ? 'bg-line text-ink' : 'text-muted [&_img]:grayscale'}`}><img src={l.icon} alt="" className="w-[24px] h-[24px] mr-[20px]" />{l.name}</NavLink>))}
              {me !== null && <button type="button" onClick={() => { setOpen(false); disconnect(); }} className="flex p-4 font-semibold text-[15px] text-muted"><img src={leave.icon} alt="" className="w-[24px] h-[24px] mr-[20px] grayscale" />{leave.name}</button>}
            </nav>
            <div className="flex flex-wrap items-center gap-4 mx-4">{main}{wallet}<ThemeButton /></div>
          </div>)}
      </div>
    </header>
  );
}
