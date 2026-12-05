import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { version } = json('extension/manifest.json');
const lock = json('package-lock.json');
if (typeof version !== 'string' || !/^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/.test(version) ||
    version === '0.0.0' || version.split('.').some(n => Number(n) > 65535)) {
  throw Error('Expected a three-part Chromium version');
}
if ([json('package.json').version, lock.version, lock.packages[''].version].some(v => v !== version)) {
  throw Error('Package and manifest versions differ');
}
if (process.argv.includes('--release')) {
  if (process.env.GITHUB_REF !== 'refs/tags/v' + version) throw Error('Tag must match manifest.version');
  execFileSync('git', ['merge-base', '--is-ancestor', 'HEAD', 'origin/main']);
  const tagged = execFileSync('git', ['rev-parse', 'refs/tags/v' + version + '^{commit}'], {encoding:'utf8'});
  if (tagged !== execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'})) throw Error('Tag target changed');
}
