// Banknote-style engraving, drawn from the campaign id, so each campaign has its own mark.
import { memo } from 'react';

function path(petals, wobble, r, depth) {
  let d = '';
  for (let i = 0; i <= 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const q = r + depth * Math.sin(petals * a) + depth * 0.45 * Math.sin(wobble * a);
    d += `${i ? 'L' : 'M'}${(100 + q * Math.cos(a)).toFixed(2)} ${(100 + q * Math.sin(a)).toFixed(2)}`;
  }
  return d + 'Z';
}

export default memo(function Rosette({ id, filled, open }) {
  const h = (id * 2654435761 + 977) >>> 0;
  const petals = 7 + (h % 8), wobble = petals * 2 + 1 + ((h >> 5) % 5);
  const rings = 9;
  return (
    <svg className="rosette" viewBox="0 0 200 200" aria-hidden="true">
      {Array.from({ length: rings }, (_, i) => (
        <path key={i} d={path(petals, wobble, (open ? 59 : 24) + i * (open ? 3.6 : 7), 5 + i * (open ? 0.4 : 1.1))} className={(i + 1) / rings <= filled + 1e-9 ? 'on' : ''}
          transform={`rotate(${(i * 180) / petals / 3} 100 100)`} />
      ))}
    </svg>
  );
});
