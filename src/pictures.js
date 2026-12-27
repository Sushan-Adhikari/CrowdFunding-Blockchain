// The contract stores only the fingerprint (keccak-256) of a campaign's picture, because storing the
// picture itself would cost millions of gas. The picture stays here, and is shown only if it still matches.
import { id as fingerprint, ZeroHash } from 'ethers';
import lamp from './pictures/lamp.svg?raw';
import printer from './pictures/printer.svg?raw';
import trail from './pictures/trail.svg?raw';

const KEY = 'crowdchain-pictures';
const [LAMP, PRINTER, TRAIL] = [lamp, printer, trail].map(svg => `data:image/svg+xml,${encodeURIComponent(svg.trim())}`);
export const seeds = { lamp: fingerprint(LAMP), printer: fingerprint(PRINTER), trail: fingerprint(TRAIL) };
const known = { [seeds.lamp]: LAMP, [seeds.printer]: PRINTER, [seeds.trail]: TRAIL };

const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };

export function find(hash) {
  const picture = known[hash] ?? saved()[hash];
  return hash !== ZeroHash && picture && fingerprint(picture) === hash ? picture : null;
}

export const forget = () => localStorage.removeItem(KEY);

/** Cuts a photo to a wide card, keeps it in this browser and returns its fingerprint. */
export async function keep(file) {
  if (!file?.size) return ZeroHash;
  const image = await createImageBitmap(file), canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 360;
  const scale = Math.max(640 / image.width, 360 / image.height), width = 640 / scale, height = 360 / scale;
  canvas.getContext('2d').drawImage(image, (image.width - width) / 2, (image.height - height) / 2, width, height, 0, 0, 640, 360);
  const picture = canvas.toDataURL('image/jpeg', 0.8), hash = fingerprint(picture);
  localStorage.setItem(KEY, JSON.stringify({ ...saved(), [hash]: picture }));
  return hash;
}
