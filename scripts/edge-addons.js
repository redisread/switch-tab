import { readFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';

const { EDGE_PRODUCT_ID, EDGE_CLIENT_ID, EDGE_API_KEY } = process.env;
if (!EDGE_PRODUCT_ID || !EDGE_CLIENT_ID || !EDGE_API_KEY) {
  throw Error('Configure EDGE_PRODUCT_ID, EDGE_CLIENT_ID and EDGE_API_KEY before submitting.');
}
const base = 'https://api.addons.microsoftedge.microsoft.com/v1/products/' +
  encodeURIComponent(EDGE_PRODUCT_ID) + '/submissions';

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    redirect: 'error',
    signal: AbortSignal.timeout(60_000),
    headers: {
      ...options.headers,
      Authorization: 'ApiKey ' + EDGE_API_KEY,
      'X-ClientID': EDGE_CLIENT_ID,
    },
  });
  if (!response.ok) throw Error('Edge API returned HTTP ' + response.status);
  return response;
}

async function submit(url, body, type) {
  const response = await request(url, { method: 'POST', body, headers: { 'Content-Type': type } });
  const location = response.headers.get('location');
  if (response.status !== 202 || !location) throw Error('Missing accepted Edge operation');
  const id = location.split('/').at(-1);
  if (!/^[a-zA-Z0-9-]+$/.test(id)) throw Error('Invalid Edge operation ID');
  for (let attempt = 0; attempt < 50; attempt++) {
    const result = await (await request(url + '/operations/' + id)).json();
    if (result.status === 'Succeeded') return;
    if (result.status !== 'InProgress') throw Error('Edge operation ' + id + ': ' + (result.errorCode || result.status));
    await wait(10_000);
  }
  throw Error('Check pending Edge operation in Partner Center: ' + id);
}

await submit(base + '/draft/package', await readFile(process.argv[2]), 'application/zip');
await submit(base, JSON.stringify({ notes: 'Switch Tab package update.' }), 'application/json');
console.log('Update submitted for Microsoft certification.');
