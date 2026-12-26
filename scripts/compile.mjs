import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import solc from 'solc';

const files = readdirSync('contracts').filter(f => f.endsWith('.sol'));
const input = {
  language: 'Solidity',
  sources: Object.fromEntries(files.map(f => [f, { content: readFileSync(`contracts/${f}`, 'utf8') }])),
  settings: {
    optimizer: { enabled: true, runs: 200 },
    evmVersion: 'cancun',
    outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } },
  },
};
const out = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = (out.errors ?? []).filter(e => e.severity === 'error');
for (const e of out.errors ?? []) console.log(e.formattedMessage);
if (errors.length) process.exit(1);
mkdirSync('build', { recursive: true });
for (const f of files) {
  for (const [name, c] of Object.entries(out.contracts[f])) {
    writeFileSync(`build/${name}.json`, JSON.stringify({ abi: c.abi, bytecode: '0x' + c.evm.bytecode.object }));
    console.log(`${name}: ${c.evm.bytecode.object.length / 2} bytes`);
  }
}
