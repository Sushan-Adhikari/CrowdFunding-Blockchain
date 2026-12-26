<img src="public/logo.svg" width="56" alt="">

# CrowdChain

All-or-nothing crowdfunding on Ethereum. Pledges are held by a Solidity contract until a campaign ends. If the goal is met the creator is paid, and if not, every backer can take their money back.

**[Try it in the browser](https://sushan-adhikari.github.io/CrowdFunding-Blockchain/)** (no wallet or test ETH needed)

![Campaigns drawn like banknotes with engraved pictures, under a row of wallets](screenshot.png)

## How to use it

1. Choose whose wallet you are using. All five people are made up, and the dashed box shows what the contract holds.
2. Type an amount on a campaign and press **Pledge ETH**. The money moves from the wallet to the contract.
3. Press **See how it ends** to move the chain past that campaign's end date.
4. If the goal was missed, switch to a backer and press **Take back**. If it was met, switch to the person who started it and press **Claim**.
5. **Start a campaign of your own**, with a picture if you like. **Started** and **Backed** show what belongs to the chosen wallet.
6. Every step is a transaction, listed with its block and gas under **What the chain recorded**.

## Why it runs in the browser

The first version, our fourth-semester project in 2023, was deployed on the Goerli test network. Goerli has since been shut down, so that site can no longer read or write anything. This version runs the same kind of contract on [EthereumJS](https://github.com/ethereumjs/ethereumjs-monorepo), an implementation of the Ethereum Virtual Machine in JavaScript. The page signs real transactions, mines them into blocks and executes the compiled bytecode locally. It is a private chain in one browser tab, not a public network.

## Pictures

The 2023 version stored a link to each picture, and a link can die or show something else later. This contract stores a fingerprint (keccak-256) of the picture instead. The picture itself stays in the browser and is shown only if it matches the fingerprint. The page draws it with lines that get thicker where the picture is darker, like the portrait on a banknote. The green rings around it fill up with the pledges.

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

The 2023 project was built by Sushan Adhikari, Darshan Lamichhane, Santosh Yadav and Samman Pathak at Kathmandu University, and is kept in [`legacy/`](legacy/). Its lock files were removed because of known vulnerabilities in old packages. The complete original is under the tag [`original-2023`](https://github.com/Sushan-Adhikari/CrowdFunding-Blockchain/tree/original-2023). Sushan rebuilt the contract, tests and interface in December 2026.
