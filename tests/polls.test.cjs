const { test } = require('node:test');
const assert = require('node:assert/strict');
const { POLLS, getPoll, percentages } = require('../lib/polls');
const { vote, voterId, createVoterCookie, configured } = require('../lib/vote-store');

test('question IDs are unique; invalid IDs are rejected', () => {
  assert.equal(new Set(POLLS.map(p => p.id)).size, POLLS.length);
  assert.equal(getPoll('missing'), undefined);
  assert.equal(getPoll(POLLS[0].id).options.length, 2);
});
test('vote percentages reflect counts and sum to 100', () => {
  assert.deepEqual(percentages(0, 0), [0, 0]);
  assert.deepEqual(percentages(2, 1), [67, 33]);
  assert.deepEqual(percentages(0, 1), [0, 100]);
  assert.deepEqual(percentages(3, 3), [50, 50]);
});
test('cookie is random, validated and HttpOnly', () => {
  const a = createVoterCookie(true), b = createVoterCookie(false);
  assert.notEqual(a.id, b.id);
  assert.equal(voterId(a.id), a.id);
  assert.equal(voterId('not valid'), null);
  assert.match(a.header, /HttpOnly; SameSite=Strict; Secure$/);
});
const env = { UPSTASH_REDIS_REST_URL: 'https://example.test/', UPSTASH_REDIS_REST_TOKEN: 'test', POLL_REDIS_PREFIX: 'preview' };
test('database must be configured; no invented data', async () => {
  assert.equal(configured({}), false);
  await assert.rejects(() => vote('x', 'y', null, { env: {} }), /not configured/);
});
test('read does not cast a vote; unseen voter does not receive counts', async () => {
  const fetcher = async (url, request) => {
    assert.equal(url, 'https://example.test');
    const command = JSON.parse(request.body);
    assert.equal(command[0], 'EVAL');
    assert.equal(command[3], 'preview:question');
    assert.equal(command[5], '');
    return { ok: true, json: async () => ({ result: ['', 0, 0] }) };
  };
  assert.deepEqual(await vote('question', 'id', null, { env, fetcher }), { selected: null, counts: null });
});
test('POST sends chosen option to atomic script and respects stored selection', async () => {
  const fetcher = async (_, request) => {
    assert.equal(JSON.parse(request.body)[5], '1');
    return { ok: true, json: async () => ({ result: ['0', 9, 3] }) };
  };
  assert.deepEqual(await vote('question', 'id', 1, { env, fetcher }), { selected: 0, counts: [9, 3] });
});
test('storage failure does not return a fabricated result', async () => {
  await assert.rejects(() => vote('x', 'y', 0, { env, fetcher: async () => ({ ok: false }) }), /failed/);
});
