import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import sun from '../assets/sun.svg';
import { leave, navlinks } from '../constants.js';
import { useStateContext } from '../context';

const TILE = 'w-[48px] h-[48px] rounded-[10px] flex justify-center items-center';

export function ThemeButton() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light');
  const change = () => {
    const theme = light ? 'dark' : 'light'; document.documentElement.dataset.theme = theme; setLight(!light);
    try { localStorage.setItem('crowdchain-theme', theme); } catch { /* private mode */ }
  };
  const label = light ? 'Use dark colours' : 'Use light colours';
  return <button type="button" onClick={change} aria-label={label} title={label} className={`${TILE} bg-card shadow-secondary`}><img src={sun} alt="" className="w-1/2 h-1/2" /></button>;
}

export default function Sidebar() {
  const { me, disconnect } = useStateContext();
  return (
    <div className="flex justify-between items-center flex-col sticky top-5 h-[93vh] min-h-[540px]">
      <Link to="/" aria-label="CrowdChain, all campaigns" className="w-[52px] h-[52px] rounded-[10px] bg-raised flex justify-center items-center"><img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="w-[34px] h-[34px]" /></Link>
      <div className="flex-1 flex flex-col justify-between items-center bg-card rounded-[20px] w-[76px] py-4 mt-12">
        <nav aria-label="Pages" className="flex flex-col items-center gap-3">
          {navlinks.map((l) => (
            <NavLink key={l.name} to={l.link} end aria-label={l.name} title={l.name} className={({ isActive }) => `${TILE} ${isActive ? 'bg-raised' : 'grayscale hover:grayscale-0'}`}><img src={l.icon} alt="" className="w-1/2 h-1/2" /></NavLink>))}
          {me !== null && <button type="button" onClick={disconnect} aria-label={leave.name} title={leave.name} className={`${TILE} grayscale hover:grayscale-0`}><img src={leave.icon} alt="" className="w-1/2 h-1/2" /></button>}
        </nav>
        <ThemeButton />
      </div>
    </div>
  );
}
