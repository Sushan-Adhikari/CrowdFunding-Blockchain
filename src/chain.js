// A one-node Ethereum chain in memory: the real EVM, signed transactions, one transaction per block.
import { createBlock } from '@ethereumjs/block';
import { Common, Hardfork, Mainnet } from '@ethereumjs/common';
import { createFeeMarket1559Tx } from '@ethereumjs/tx';
import { bytesToHex, createAccount, createAddressFromString, hexToBytes } from '@ethereumjs/util';
import { createVM, runTx } from '@ethereumjs/vm';
import { ContractFactory, HDNodeWallet, Interface, Mnemonic, parseEther } from 'ethers';

const NAMES = ['Asha', 'Bikram', 'Chandra', 'Diya', 'Eshan'];
const GAS_PRICE = 1_000_000_000n; // 1 gwei

// The public test phrase every Ethereum toolkit ships with. Never send real money to these.
const PHRASE = Mnemonic.fromPhrase('test test test test test test test test test test test junk');
export const people = NAMES.map((name, i) => {
  const w = HDNodeWallet.fromMnemonic(PHRASE, `m/44'/60'/0'/0/${i}`);
  return { name, address: w.address, key: hexToBytes(w.privateKey) };
});

export class Reverted extends Error {
  constructor(name, args = []) {
    super(name);
    this.reason = name;
    this.args = args;
  }
}

export class Chain {
  static async create({ time, balance = '20' } = {}) {
    const c = new Chain();
    c.common = new Common({ chain: Mainnet, hardfork: Hardfork.Cancun });
    c.vm = await createVM({ common: c.common });
    c.time = BigInt(time ?? Math.floor(Date.now() / 1000));
    c.number = 0n;
    for (const p of people) {
      await c.vm.stateManager.putAccount(createAddressFromString(p.address), createAccount({ balance: parseEther(balance) }));
    }
    return c;
  }

  #block() {
    return createBlock(
      { header: { number: this.number, timestamp: this.time, gasLimit: 30_000_000n, baseFeePerGas: GAS_PRICE } },
      { common: this.common, skipConsensusFormatValidation: true },
    );
  }

  async balance(address) {
    return (await this.vm.stateManager.getAccount(createAddressFromString(address)))?.balance ?? 0n;
  }

  // Signs and mines a transaction. Throws Reverted if the contract refuses it.
  async send(person, { to, data = '0x', value = 0n, abi }) {
    const from = createAddressFromString(person.address);
    const nonce = (await this.vm.stateManager.getAccount(from)).nonce;
    const tx = createFeeMarket1559Tx(
      { chainId: 1n, nonce, to, data, value, gasLimit: 5_000_000n, maxFeePerGas: GAS_PRICE, maxPriorityFeePerGas: 0n },
      { common: this.common },
    ).sign(person.key);
    this.number += 1n;
    const r = await runTx(this.vm, { tx, block: this.#block() });
    const { exceptionError, returnValue, logs = [] } = r.execResult;
    if (exceptionError) throw decodeRevert(returnValue, abi, exceptionError.error);
    return {
      hash: bytesToHex(tx.hash()),
      block: Number(this.number),
      gas: r.totalGasSpent,
      created: r.createdAddress?.toString(),
      logs: logs.map(([address, topics, d]) => ({ address: bytesToHex(address), topics: topics.map(bytesToHex), data: bytesToHex(d) })),
    };
  }

  // Runs a read-only call and rolls everything back.
  async call({ to, data, abi }) {
    await this.vm.stateManager.checkpoint();
    try {
      const { execResult } = await this.vm.evm.runCall({ to: createAddressFromString(to), data: hexToBytes(data), block: this.#block(), gasLimit: 30_000_000n });
      if (execResult.exceptionError) throw decodeRevert(execResult.returnValue, abi, execResult.exceptionError.error);
      return bytesToHex(execResult.returnValue);
    } finally {
      await this.vm.stateManager.revert();
    }
  }

  async deploy(person, artifact, args = []) {
    const { data } = await new ContractFactory(artifact.abi, artifact.bytecode).getDeployTransaction(...args);
    const receipt = await this.send(person, { data });
    return new Contract(this, receipt.created, artifact.abi);
  }
}

function decodeRevert(bytes, abi, fallback) {
  const hex = bytesToHex(bytes);
  const e = abi && hex.length >= 10 ? abi.parseError(hex) : null;
  return e ? new Reverted(e.name, [...e.args]) : new Reverted(String(fallback));
}

export class Contract {
  constructor(chain, address, abi) {
    this.chain = chain;
    this.address = address;
    this.abi = new Interface(abi);
  }

  async read(fn, ...args) {
    const out = await this.chain.call({ to: this.address, data: this.abi.encodeFunctionData(fn, args), abi: this.abi });
    const r = this.abi.decodeFunctionResult(fn, out);
    return r.length === 1 ? r[0] : r;
  }

  async write(person, fn, args = [], value = 0n) {
    const receipt = await this.chain.send(person, { to: this.address, data: this.abi.encodeFunctionData(fn, args), value, abi: this.abi });
    receipt.events = receipt.logs.filter(l => l.address === this.address.toLowerCase()).map(l => this.abi.parseLog(l)).filter(Boolean);
    return receipt;
  }
}
