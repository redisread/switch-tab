import { readFile, writeFile } from 'node:fs/promises';

const path = 'extension/manifest.json';
const manifest = JSON.parse(await readFile(path, 'utf8'));
const runNumber = process.env.MAIN_RELEASE_RUN_NUMBER;

if (!/^\d+\.\d+\.\d+$/.test(manifest.version) ||
    !/^[1-9]\d*$/.test(runNumber ?? '')) {
  throw Error('Expected a three-part manifest version and a positive workflow run number');
}

const version = `${manifest.version}.${runNumber}`;
if (version.split('.').some(part => !/^(0|[1-9]\d*)$/.test(part) || Number(part) > 65535)) {
  throw Error('Chrome version components must be integers from 0 to 65535');
}

await writeFile(path, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`);
console.log(`Prepared extension version ${version}`);
