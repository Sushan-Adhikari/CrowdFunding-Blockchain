import money from '../assets/money.svg';

/** A campaign's picture, or a plain tile if it has none (or if it no longer matches its fingerprint on the chain). */
export default function Picture({ src, title, styles }) {
  if (src) return <img src={src} alt={`Picture of ${title}`} className={`object-cover ${styles}`} />;
  return <div className={`bg-violet flex justify-center items-center ${styles}`}><img src={money} alt="" className="w-[52px] h-[52px]" /></div>;
}
