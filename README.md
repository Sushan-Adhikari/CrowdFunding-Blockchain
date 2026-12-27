<img src="public/logo.svg" width="56" alt="">

# CrowdChain

All-or-nothing crowdfunding on Ethereum. Pledges are held by a Solidity contract until a campaign ends. If the goal is met the creator is paid, and if not, every backer can take their money back.

**[Try it in the browser](https://sushan-adhikari.github.io/CrowdFunding-Blockchain/)** (no wallet or test ETH needed)

![The dashboard: a sidebar with icons, a search bar and three campaigns with pictures](screenshot.png)

## How to use it

1. Press **Connect** and choose a wallet. All five people are made up and their ETH is play money. Press the name at the top to switch.
2. Open a campaign, type an amount and press **Fund campaign**. The money moves from the wallet to the contract.
3. Press **Skip to the end date** to move the chain past the end of that campaign.
4. If the goal was missed, switch to a backer and open **Withdraw** in the sidebar to take the money back. If it was met, switch to the creator and withdraw it there.
5. **Start a campaign** makes your own, with a picture if you like. **My campaigns** lists them.
6. **Payments** shows where your money is, and every transaction with its block and gas.
7. **[How it works](https://sushan-adhikari.github.io/CrowdFunding-Blockchain/#/how-it-works)** explains the stages of a campaign, what happens in a transaction, fingerprints, the attack that the contract prevents, and what is missing. It uses the numbers of the chain in your tab.

```mermaid
stateDiagram-v2
  [*] --> Running
  Running --> GoalMet: end date, enough
  Running --> GoalMissed: end date, too little
  Running --> Cancelled: creator stops
  GoalMet --> PaidOut: creator collects once
  GoalMissed --> Refunds
  Cancelled --> Refunds
```

## Why it runs in the browser

The first version, our fourth-semester project in 2023, was deployed on the Goerli test network. Goerli has since been shut down, so that site can no longer read or write anything. This version runs the same kind of contract on [EthereumJS](https://github.com/ethereumjs/ethereumjs-monorepo), an implementation of the Ethereum Virtual Machine in JavaScript. The page signs real transactions, mines them into blocks and executes the compiled bytecode locally. It is a private chain in one browser tab, not a public network.

## Pictures

The 2023 version stored a link to each picture, and a link can die or show something else later. This contract stores a fingerprint (keccak-256) of the picture instead. The picture itself stays in the browser and is shown only if it matches the fingerprint.

## The interface

It keeps the look and layout of our 2023 app: the sidebar, the search bar, the cards and the campaign page. That design comes from the tutorial we followed in 2023, [Build and Deploy a Web3 Blockchain Crowdfunding Platform](https://www.youtube.com/watch?v=BDCT6TYLYdI) by JavaScript Mastery. The parts that did nothing then work now: search, payments, withdraw, log out and the light and dark switch. The text is easier to read, and everything works with a keyboard and on a phone.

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

You need Node 20.19 or newer.

```bash
git clone https://github.com/Sushan-Adhikari/CrowdFunding-Blockchain.git
cd CrowdFunding-Blockchain
npm ci
npm test         # compile the contracts and run the 8 tests
npm run dev      # the app, at the address it prints
```

GitHub Actions runs the tests and publishes the page on every push. All versions, including the Solidity compiler (0.8.30), are pinned.

## Team

The 2023 project was built by Sushan Adhikari, Darshan Lamichhane, Santosh Yadav and Samman Pathak at Kathmandu University, and is kept in [`legacy/`](legacy/). Its lock files were removed because of known vulnerabilities in old packages. The complete original is under the tag [`original-2023`](https://github.com/Sushan-Adhikari/CrowdFunding-Blockchain/tree/original-2023). It started from the [JavaScript Mastery tutorial](https://www.youtube.com/watch?v=BDCT6TYLYdI), which the 2023 contract and interface follow. In December 2026 Sushan wrote the present contract, its tests and the in-browser chain, and rebuilt the interface on them.
