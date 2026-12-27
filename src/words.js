import { formatEther } from 'ethers';
import { people } from './chain.js';

export const eth = (v) => `${Number(Number(formatEther(v)).toFixed(3))} ETH`;
export const date = (s) => new Date(s * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const percent = (c) => Math.min(100, Number((c.pledged * 1000n) / c.goal) / 10);
export const name = (i) => people[i]?.name ?? 'Unknown';

/** The stage of a campaign, in a few words. */
export const STAGE = { Open: 'Running', Funded: 'Goal met', Failed: 'Goal missed', Claimed: 'Paid out', Cancelled: 'Cancelled' };
export const TONE = { Open: 'bg-leaf', Funded: 'bg-[#f3bb45]', Failed: 'bg-[#ff7a6b]', Claimed: 'bg-[#7ea6ff]', Cancelled: 'bg-muted' };
export const EXPLAIN = {
  Open: 'The contract holds every payment until the end date.',
  Funded: 'The goal was met. The money is waiting for the creator.',
  Failed: 'The goal was missed, so every backer can take their money back.',
  Claimed: 'The goal was met, and the creator has taken the money.',
  Cancelled: 'The creator cancelled it, so every backer can take their money back.',
};
export const ERRORS = {
  NothingPledged: 'There is nothing to send. Enter an amount above zero.',
  BadDeadline: 'Pick an end date in the next 180 days.',
  BadGoal: 'The goal has to be above zero.',
  EmptyTitle: 'Give the campaign a title.',
  WrongState: 'The contract does not allow that at this stage of the campaign.',
  NotCreator: 'Only the person who started the campaign can do that.',
};
export const VERB = {
  create: (r) => `started “${r.args[0]}”`,
  pledge: (r) => `paid in ${r.value} ETH`,
  claim: (r) => `withdrew ${eth(r.events[0].args.amount)}`,
  refund: (r) => `took back ${eth(r.events[0].args.amount)}`,
  cancel: () => 'cancelled a campaign',
};
