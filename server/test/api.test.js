import assert from 'node:assert/strict';
import test from 'node:test';
import { app } from '../src/app.js';

test('API validates input and returns evidence-linked analysis', async (context) => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  context.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const missingInput = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(missingInput.status, 400);

  const invalidJson = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"request":',
  });
  assert.equal(invalidJson.status, 400);

  const tooLong = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request: 'a'.repeat(10001) }),
  });
  assert.equal(tooLong.status, 413);

  const analysis = await fetch(`${baseUrl}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request: 'Build a modern website quickly.' }),
  });
  assert.equal(analysis.status, 200);

  const result = await analysis.json();
  const evidencePhrases = result.findings.flatMap(({ evidence }) =>
    Array.isArray(evidence) ? evidence : evidence ? [evidence] : [],
  );
  assert.ok(evidencePhrases.every((phrase) => 'Build a modern website quickly.'.includes(phrase)));

  const originalClientOrigin = process.env.CLIENT_ORIGIN;
  process.env.CLIENT_ORIGIN = 'https://briefready.example';
  const allowedPreflight = await fetch(`${baseUrl}/api/analyze`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://briefready.example',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    },
  });
  assert.equal(allowedPreflight.headers.get('access-control-allow-origin'), 'https://briefready.example');

  const disallowedPreflight = await fetch(`${baseUrl}/api/analyze`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://untrusted.example',
      'Access-Control-Request-Method': 'POST',
    },
  });
  assert.equal(disallowedPreflight.headers.get('access-control-allow-origin'), null);
  if (originalClientOrigin === undefined) {
    delete process.env.CLIENT_ORIGIN;
  } else {
    process.env.CLIENT_ORIGIN = originalClientOrigin;
  }
});
