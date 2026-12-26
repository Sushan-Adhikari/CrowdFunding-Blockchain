// Draws a picture the way banknotes do: lines that get thicker where the picture is darker.
import { memo, useEffect, useRef } from 'react';

const N = 100, LINES = 50;

export default memo(function Engraving({ src, colour }) {
  const canvas = useRef(null);
  useEffect(() => {
    let live = true;
    const image = new Image();
    image.onload = () => {
      if (!live) return;
      const small = document.createElement('canvas');
      small.width = small.height = N;
      const g = small.getContext('2d', { willReadFrequently: true });
      g.fillStyle = '#fff';
      g.fillRect(0, 0, N, N);
      g.drawImage(image, 0, 0, N, N);
      const { data } = g.getImageData(0, 0, N, N), light = new Float32Array(N * N);
      for (let i = 0; i < light.length; i++) light[i] = data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11;
      const sorted = [...light].sort((a, b) => a - b), low = sorted[N * N * 0.03 | 0], high = Math.max(low + 1, sorted[N * N * 0.97 | 0]);
      const c = canvas.current, size = c.width, gap = size / LINES, out = c.getContext('2d');
      out.clearRect(0, 0, size, size);
      out.fillStyle = colour;
      for (let row = 0; row < LINES + 4; row++) {
        const top = [], bottom = [];
        for (let x = 0; x <= size; x += 2) {
          const y = (row - 1.5) * gap + Math.sin(x / size * Math.PI * 2) * gap * 1.2;
          const at = light[Math.min(N - 1, Math.max(0, y / size * N | 0)) * N + Math.min(N - 1, x / size * N | 0)];
          const half = gap * (0.06 + 0.42 * (1 - Math.min(1, Math.max(0, (at - low) / (high - low)))));
          top.push([x, y - half]);
          bottom.unshift([x, y + half]);
        }
        out.beginPath();
        for (const [x, y] of [...top, ...bottom]) out.lineTo(x, y);
        out.fill();
      }
    };
    image.src = src;
    return () => { live = false; };
  }, [src, colour]);
  return <canvas ref={canvas} className="engraving" width="400" height="400" aria-hidden="true" />;
});
