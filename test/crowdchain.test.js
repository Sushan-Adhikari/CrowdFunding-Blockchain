import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseEther as eth, ZeroHash } from 'ethers';
import { Chain, people } from '../src/chain.js';

const artifact = n => JSON.parse(readFileSync(new URL(`../build/${n}.json`, import.meta.url)));
const [asha, bikram, chandra, diya] = people;
const DAY = 86400n;
const S = { Open: 0n, Funded: 1n, Failed: 2n, Claimed: 3n, Cancelled: 4n };

async function setup(goal = '5') {
  const chain = await Chain.create({ time: 1_800_000_000 });
  const cc = await chain.deploy(asha, artifact('CrowdChain'));
  await cc.write(asha, 'create', ['Library', 'Books', eth(goal), chain.time + 10n * DAY, ZeroHash]);
  return { chain, cc };
}
const reverts = (p, name) => assert.rejects(p, e => (assert.equal(e.reason, name), true));

test('create checks its inputs and records the sender as creator', async () => {
  const { chain, cc } = await setup();
  const [c, state] = await cc.read('campaign', 0);
  assert.equal(c.creator, asha.address);
  assert.equal(state, S.Open);
  const t = chain.time;
  await reverts(cc.write(asha, 'create', ['', 's', 1n, t + DAY, ZeroHash]), 'EmptyTitle');
  await reverts(cc.write(asha, 'create', ['t', 's', 0n, t + DAY, ZeroHash]), 'BadGoal');
  await reverts(cc.write(asha, 'create', ['t', 's', 1n, t, ZeroHash]), 'BadDeadline'); // the 2023 contract accepted this
  await reverts(cc.write(asha, 'create', ['t', 's', 1n, t + 181n * DAY, ZeroHash]), 'BadDeadline');
  assert.equal(await cc.read('campaignCount'), 1n);
});

test('a funded campaign pays its creator exactly once, after the deadline', async () => {
  const { chain, cc } = await setup();
  await cc.write(bikram, 'pledge', [0], eth('3'));
  await cc.write(chandra, 'pledge', [0], eth('2'));
  await reverts(cc.write(asha, 'claim', [0]), 'WrongState'); // still open
  chain.time += 10n * DAY;
  await reverts(cc.write(bikram, 'claim', [0]), 'NotCreator');
  await reverts(cc.write(bikram, 'refund', [0]), 'WrongState');
  await reverts(cc.write(bikram, 'pledge', [0], 1n), 'WrongState');
  const before = await chain.balance(asha.address);
  const r = await cc.write(asha, 'claim', [0]);
  assert.equal(await chain.balance(asha.address), before + eth('5') - r.gas * 1_000_000_000n);
  await reverts(cc.write(asha, 'claim', [0]), 'WrongState');
  assert.equal(await chain.balance(cc.address), 0n);
});

test('a failed campaign refunds each backer their own pledge once', async () => {
  const { chain, cc } = await setup();
  await cc.write(bikram, 'pledge', [0], eth('1'));
  await cc.write(bikram, 'pledge', [0], eth('0.5'));
  await cc.write(chandra, 'pledge', [0], eth('2'));
  await reverts(cc.write(bikram, 'refund', [0]), 'WrongState');
  chain.time += 11n * DAY;
  await reverts(cc.write(asha, 'claim', [0]), 'WrongState');
  const r = await cc.write(bikram, 'refund', [0]);
  assert.equal(r.events[0].args.amount, eth('1.5'));
  await reverts(cc.write(bikram, 'refund', [0]), 'NothingPledged');
  await reverts(cc.write(diya, 'refund', [0]), 'NothingPledged');
  assert.equal(await chain.balance(cc.address), eth('2')); // Chandra's money is untouched
});

test('refunds do not turn a failed campaign into a different outcome', async () => {
  const { chain, cc } = await setup();
  await cc.write(bikram, 'pledge', [0], eth('4'));
  chain.time += 10n * DAY;
  await cc.write(bikram, 'refund', [0]);
  assert.equal(await cc.read('stateOf', 0), S.Failed);
});

test('cancelling opens refunds and stops new pledges', async () => {
  const { cc } = await setup();
  await cc.write(bikram, 'pledge', [0], eth('9')); // over the goal, but still open
  await reverts(cc.write(bikram, 'cancel', [0]), 'NotCreator');
  await cc.write(asha, 'cancel', [0]);
  await reverts(cc.write(chandra, 'pledge', [0], 1n), 'WrongState');
  await cc.write(bikram, 'refund', [0]);
});

test('unknown campaigns and empty pledges are refused', async () => {
  const { cc } = await setup();
  await reverts(cc.write(bikram, 'pledge', [7], 1n), 'UnknownCampaign');
  await reverts(cc.write(bikram, 'pledge', [0], 0n), 'NothingPledged');
});

test('a re-entrant backer cannot take more than it pledged', async () => {
  const { chain, cc } = await setup();
  const evil = await chain.deploy(diya, artifact('ReentrantBacker'), [cc.address]);
  await evil.write(diya, 'pledge', [0], eth('1'));
  await cc.write(bikram, 'pledge', [0], eth('3'));
  chain.time += 10n * DAY;
  await evil.write(diya, 'attack');
  assert.equal(await evil.read('attempts'), 1n);
  assert.equal(await chain.balance(evil.address), eth('1'));
  assert.equal(await chain.balance(cc.address), eth('3'));
});

test('random use: the contract always holds exactly what it owes', async () => {
  let seed = 42;
  const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
  const chain = await Chain.create({ time: 1_800_000_000, balance: '1000' });
  const cc = await chain.deploy(asha, artifact('CrowdChain'));
  let owed = 0n, accepted = 0;
  for (let i = 0; i < 400; i++) {
    const who = people[rnd(people.length)], n = Number(await cc.read('campaignCount')), id = n ? rnd(n) : 0;
    const op = rnd(10);
    try {
      let r;
      if (op < 2) r = await cc.write(who, 'create', ['c', '', BigInt(1 + rnd(50)), chain.time + BigInt(1 + rnd(5)) * DAY, ZeroHash]);
      else if (op < 6) r = await cc.write(who, 'pledge', [id], BigInt(rnd(30)));
      else if (op < 7) r = await cc.write(who, 'claim', [id]);
      else if (op < 8) r = await cc.write(who, 'refund', [id]);
      else if (op < 9) { chain.time += DAY / 2n; continue; }
      else r = await cc.write(who, 'cancel', [id]);
      accepted++;
      for (const e of r.events) {
        if (e.name === 'Pledged') owed += e.args.amount;
        if (e.name === 'Claimed' || e.name === 'Refunded') owed -= e.args.amount;
      }
    } catch (e) {
      if (!e.reason) throw e;
    }
    assert.equal(await chain.balance(cc.address), owed);
  }
  assert.ok(accepted > 100);
});
