// Everything the page does is a list of transactions. Saving that list and replaying it
// rebuilds the same chain, so a refresh keeps your campaigns without a server.
import { parseEther } from 'ethers';
import artifact from '../build/CrowdChain.json';
import { Chain, people } from './chain.js';
import { find, forget, seeds } from './pictures.js';

const KEY = 'crowdchain-v4';
export const DAY = 86400;
export const STATES = ['Open', 'Funded', 'Failed', 'Claimed', 'Cancelled'];

const seed = now => {
  const t0 = now - 40 * DAY;
  return [
    { t: t0, who: 0, fn: 'create', args: ['Solar lamps for the hostel study room', 'Power cuts stop evening study. This buys twelve solar lamps and spare batteries for the shared study room.', String(parseEther('6')), t0 + 30 * DAY, seeds.lamp] },
    { t: t0 + DAY, who: 1, fn: 'create', args: ['A second-hand 3D printer', 'A shared printer for hardware projects, kept in the robotics club and free for any student to book.', String(parseEther('12')), t0 + 25 * DAY, seeds.printer] },
    { t: t0 + 3 * DAY, who: 2, fn: 'pledge', args: [0], value: '2.5' },
    { t: t0 + 5 * DAY, who: 3, fn: 'pledge', args: [1], value: '3' },
    { t: t0 + 9 * DAY, who: 4, fn: 'pledge', args: [0], value: '4' },
    { t: t0 + 12 * DAY, who: 2, fn: 'pledge', args: [1], value: '1.5' },
    { t: now - 6 * DAY, who: 3, fn: 'create', args: ['Trail signs for the Namobuddha walk', 'Weatherproof signs in Nepali and English along the footpath, carved by a local workshop.', String(parseEther('8')), now + 20 * DAY, seeds.trail] },
    { t: now - 2 * DAY, who: 4, fn: 'pledge', args: [2], value: '3.2' },
  ];
};

export class Session {
  static async open() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable save */ }
    const s = new Session();
    try {
      await s.#replay(saved ?? Session.#fresh());
    } catch {
      await s.#replay(Session.#fresh());
    }
    return s;
  }

  static #fresh() {
    const now = Math.floor(Date.now() / 1000);
    return { start: now - 41 * DAY, now, log: seed(now) };
  }

  async #replay({ start, now, log }) {
    this.start = start;
    this.log = [];
    this.receipts = [];
    this.chain = await Chain.create({ time: start });
    this.contract = await this.chain.deploy(people[0], artifact);
    for (const entry of log) await this.#apply(entry);
    this.chain.time = BigInt(now);
  }

  async #apply(entry) {
    this.chain.time = BigInt(entry.t);
    const r = await this.contract.write(people[entry.who], entry.fn, entry.args, entry.value ? parseEther(entry.value) : 0n);
    this.log.push(entry);
    this.receipts.unshift({ ...r, ...entry });
    return r;
  }

  async send(who, fn, args, value) {
    this.chain.time += 12n; // one block later
    const r = await this.#apply({ t: Number(this.chain.time), who, fn, args, value });
    this.save();
    return r;
  }

  get now() { return Number(this.chain.time); }

  skip(days) {
    this.chain.time += BigInt(days * DAY);
    this.save();
  }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify({ start: this.start, now: Number(this.chain.time), log: this.log })); } catch { /* private mode */ }
  }

  async reset() {
    localStorage.removeItem(KEY);
    forget();
    await this.#replay(Session.#fresh());
  }

  /** Everything the pages show, seen by person `who` (null when no wallet is connected). */
  async view(who) {
    const now = Number(this.chain.time), campaigns = [];
    for (let id = Number(await this.contract.read('campaignCount')) - 1; id >= 0; id--) {
      const [c, state] = await this.contract.read('campaign', id);
      const backers = [];
      for (const p of people) {
        const amount = await this.contract.read('pledgeOf', id, p.address);
        if (amount) backers.push({ name: p.name, amount });
      }
      const mine = backers.find(b => b.name === people[who]?.name)?.amount ?? 0n;
      const creator = people.findIndex(p => p.address === c.creator);
      campaigns.push({ id, title: c.title, story: c.story, picture: find(c.picture), goal: c.goal, pledged: c.pledged, creator, state: STATES[Number(state)], left: Math.ceil((Number(c.deadline) - now) / DAY), deadline: Number(c.deadline), backers, mine });
    }
    const balances = await Promise.all(people.map(p => this.chain.balance(p.address)));
    return { now, campaigns, balances, held: await this.chain.balance(this.contract.address), address: this.contract.address, receipts: this.receipts };
  }
}
