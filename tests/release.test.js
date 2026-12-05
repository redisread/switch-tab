import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

test('release validation binds the exact version and tag to main history', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'switch-tab-tag-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd });
  const version = '1.2.3';
  mkdirSync(join(cwd, 'extension'));
  for (const [file, data] of Object.entries({
    'extension/manifest.json': { version }, 'package.json': { version },
    'package-lock.json': { version, packages: { '': { version } } },
  })) writeFileSync(join(cwd, file), JSON.stringify(data));
  git('init', '-q');
  git('add', '.');
  const commit = () => git('-c', 'user.name=CI', '-c', 'user.email=ci@example.org', 'commit', '--allow-empty', '-qm', 'fixture');
  commit();
  git('tag', 'v1.2.3');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  const validate = ref => spawnSync(process.execPath, [resolve('scripts/check-version.js'), '--release'], {
    cwd, env: { ...process.env, GITHUB_REF: ref }, encoding: 'utf8',
  });
  assert.equal(validate('refs/tags/v1.2.3').status, 0);
  for (const ref of ['refs/tags/v1.2.4', 'refs/tags/v01.2.3', 'refs/heads/main']) {
    assert.notEqual(validate(ref).status, 0);
  }
  commit();
  git('tag', '-f', 'v1.2.3');
  assert.notEqual(validate('refs/tags/v1.2.3').status, 0);
});

test('failed Edge upload can retry the same recursive ZIP independently', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'switch-tab-upload-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'extension/icons'), {recursive:true});
  writeFileSync(join(cwd, 'extension/manifest.json'), '{"version":"1.2.3"}');
  writeFileSync(join(cwd, 'extension/icons/example.txt'), 'nested asset');
  execFileSync(process.execPath, [resolve('scripts/package.js')], {cwd});
  execFileSync('bash', [resolve('scripts/verify-package.sh'), 'dist'], {cwd});
  const zip = join(cwd, 'dist/switch-tab-1.2.3-chromium.zip');
  const expected = readFileSync(zip).toString('base64');
  const mock = `
    import assert from 'node:assert/strict';
    let calls = 0;
    global.fetch = async (url, options) => {
      assert.equal(new URL(url).hostname, 'api.addons.microsoftedge.microsoft.com');
      calls++;
      if (calls === 1) {
        assert.equal(options.body.toString('base64'), process.env.ZIP);
        if (process.env.FAIL === 'yes') return new Response(null, {status:503});
      }
      return options.method === 'POST' ? new Response(null,{status:202,headers:{location:'test-id'}}) :
        Response.json({status:'Succeeded'});
    };
    process.on('exit', () => assert.equal(calls, process.env.FAIL === 'yes' ? 1 : 4));
  `;
  for (const fail of ['yes','no']) {
    const result = spawnSync(process.execPath, ['--import', 'data:text/javascript,'+encodeURIComponent(mock),
      resolve('scripts/edge-addons.js'), zip], {cwd,encoding:'utf8',env:{...process.env,
        EDGE_CLIENT_ID:'test', EDGE_PRODUCT_ID:'test', EDGE_API_KEY:'test', ZIP:expected, FAIL:fail}});
    if (fail === 'yes') assert.match(result.stderr,/HTTP 503/);
    else assert.equal(result.status,0,result.stderr);
  }
});
