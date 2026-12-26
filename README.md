<img src="public/logo.svg" width="56" alt="">

# CrowdChain

All-or-nothing crowdfunding on Ethereum. Pledges are held by a Solidity contract until a campaign ends. If the goal is met the creator is paid, and if not, every backer can take their money back.

**[Try it in the browser](https://sushan-adhikari.github.io/CrowdFunding-Blockchain/)** (no wallet or test ETH needed)

![CrowdChain showing how much ETH the contract holds, a campaign and the transaction history](screenshot.png)

## Why it runs in the browser

The first version, our fourth-semester project in 2023, was deployed on the Goerli test network. Goerli has since been shut down, so that site can no longer read or write anything. This version runs the same kind of contract on [EthereumJS](https://github.com/ethereumjs/ethereumjs-monorepo), an implementation of the Ethereum Virtual Machine in JavaScript. The page signs real transactions, mines them into blocks and executes the compiled bytecode locally. It is a private chain in one browser tab, not a public network.

## What was wrong with the first contract

| 2023 contract ([source](legacy/web3/contracts/Crowdfunding.sol)) | This contract ([source](contracts/CrowdChain.sol)) |
|---|---|
| The deadline check read an empty field, so any date was accepted | The deadline must be in the next 180 days |
| Donations went straight to the owner, whether or not the goal was met | Held in escrow, then claimed once or refunded |
| Donations were accepted after the deadline, and for campaigns that do not exist | Refused |
| Anyone could create a campaign in someone else's name | The creator is whoever sent the transaction |
| A failed transfer kept the money but did not count it | A failed transfer reverts everything |
| No tests | 8 tests on the EVM, described below |

## Tests

`npm test` compiles the contracts and runs them on the same EVM the page uses. The tests cover each rule and also check that

- a contract that calls `refund()` again while being refunded gets its money only once, and
- after each of 400 random actions, the contract holds exactly the pledges it still owes.

These tests are not a security audit. Do not use this contract with real money.

## Run it

```bash
npm ci
npm test
npm run dev
```

Needs Node 20.19 or newer. All versions, including the Solidity compiler (0.8.30), are pinned.

## Team

The 2023 project was built by Sushan Adhikari, Darshan Lamichhane, Santosh Yadav and Samman Pathak at Kathmandu University, and is kept in [`legacy/`](legacy/). Sushan rebuilt the contract, tests and interface in December 2026.
