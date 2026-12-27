import { name } from '../words.js';

const SHADES = ['#f4a259', '#5bc0be', '#e87ea1', '#8ab17d', '#9db4f5'];

/** The first letter of a made-up person, on their colour. */
export default function Avatar({ who, size = 52 }) {
  return (
    <span aria-hidden="true" className="shrink-0 rounded-full flex justify-center items-center font-bold text-[#13131a]" style={{ width: size, height: size, fontSize: size * 0.42, background: SHADES[who] ?? '#9c9dae' }}>
      <span className="translate-y-[6%]">{who === null ? '?' : name(who)[0]}</span>
    </span>
  );
}
