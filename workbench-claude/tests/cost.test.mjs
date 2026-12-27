// Session cost: the host's own figure, or a dash. Tokens are never priced.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { applyRecordedCost, costText, nextCost } from '../bin/cost.mjs';
import { TaskIndex } from '../bin/sources.mjs';
import { clean } from '../bin/term.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const usage = { input_tokens: 1_000, cache_read_input_tokens: 65_000, cache_creation_input_tokens: 0, output_tokens: 20 };

test('a later host total is the turn, a repeat is not, and a lower total is a new ledger', () => {
  const first = nextCost(undefined, 0.1, 5);
  assert.deepEqual(first, { usd: 0.1, at: 5 });
  assert.equal(nextCost(first, 0.1, 9), first);
  const next = nextCost(first, 0.14, 9);
  assert.equal(next.usd, 0.14);
  assert.ok(Math.abs(next.turnUsd - 0.04) < 1e-12);
  const reset = nextCost(next, 0.01, 12);
  assert.deepEqual(reset, { usd: 0.01, at: 12 });
  assert.equal(nextCost(first, Number.NaN, 1), first);
  assert.equal(nextCost(undefined, -1, 1), undefined);
});

test('the row is the host total, the turn when it rose, or a dash', () => {
  assert.equal(costText(null), '—');
  assert.equal(costText({}), '—');
  assert.equal(costText({ costUsd: -1 }), '—');
  assert.equal(costText({ contextTokens: 66_000 }), '—');
  assert.equal(costText({ costUsd: 0 }), '$0.00');
  assert.equal(costText({ costUsd: 0.55, turnUsd: 0.04 }), '$0.55 · turn $0.04');
  assert.equal(costText({ costUsd: 0.0042 }), '$0.0042');
  assert.equal(costText({ costUsd: 0.08, turnUsd: 0, apiMs: 1_000 }), '$0.08');
  assert.equal(costText({ costUsd: 0.08, apiMs: 90_000 }), '$0.08 · API 2m');
});

test('a recorded ledger replaces a transcript total and does not keep the transcript turn', () => {
  const logged = { model: 'Opus 4.6', costUsd: 9, turnUsd: 9 };
  const booked = applyRecordedCost(logged, { usd: 0.55, at: 1, turnUsd: 0.04 });
  assert.equal(booked.costUsd, 0.55);
  assert.equal(booked.turnUsd, 0.04);
  assert.equal(booked.model, 'Opus 4.6');
  const totalOnly = applyRecordedCost(logged, { usd: 0.55, at: 1 });
  assert.equal(totalOnly.costUsd, 0.55);
  assert.equal(totalOnly.turnUsd, undefined);
  assert.equal(applyRecordedCost(logged, undefined), logged);
  assert.equal(applyRecordedCost(null, { usd: 1, at: 1 }), null);
});

test('a transcript contributes a host total only, never a price of its tokens', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rail-cost-'));
  const write = (name, rows) => writeFile(join(dir, name), rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const read = async (name) => {
    const idx = new TaskIndex();
    await idx.update(join(dir, name));
    return idx.context();
  };
  await write('gap.jsonl', [
    { type: 'assistant', message: { model: 'claude-opus-4-6', usage } },
    { type: 'assistant', message: { model: 'claude-opus-4-6', usage }, costUSD: 0.02 },
  ]);
  const gap = await read('gap.jsonl');
  assert.equal(gap.contextTokens, 66_000);
  assert.equal(gap.costUsd, undefined);

  await write('sum.jsonl', [
    { type: 'assistant', message: { model: 'claude-opus-4-6', usage }, costUSD: 0.2 },
    { type: 'assistant', message: { model: 'claude-opus-4-6', usage }, costUSD: 0.05 },
    { type: 'assistant', isSidechain: true, message: { model: 'claude-haiku-4-5', usage }, costUSD: 9 },
  ]);
  const sum = await read('sum.jsonl');
  assert.equal(sum.costUsd, 0.25);
  assert.equal(sum.turnUsd, 0.05);

  await write('total.jsonl', [
    { type: 'assistant', message: { model: 'claude-opus-4-6', usage }, costUSD: 0.2 },
    { type: 'result', total_cost_usd: 1.25 },
  ]);
  const total = await read('total.jsonl');
  assert.equal(total.costUsd, 1.25);
  assert.equal(total.turnUsd, undefined);
  await rm(dir, { recursive: true, force: true });
});

const frame = (home, args) => new Promise((resolve, reject) => {
  const env = { ...process.env, HOME: home, TERM: 'dumb' };
  delete env.CLAUDE_CONFIG_DIR;
  const child = spawn(process.execPath, [join(root, 'bin/rail.mjs'), '--frame', '72', '48', '--cwd', root, ...args], { env, cwd: root });
  let out = '', err = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stderr.on('data', (d) => { err += d; });
  child.on('close', (code) => (code === 0 ? resolve(clean(out)) : reject(new Error(`frame ${code}\n${err}\n${out}`))));
});

const row = (text, label) => text.split('\n').find((l) => l.includes(label));

async function claudeHome(id, { cost } = {}) {
  const home = await mkdtemp(join(tmpdir(), 'rail-home-'));
  const cwd = root;
  const slug = cwd.replace(/[^a-zA-Z0-9]/g, '-');
  await mkdir(join(home, '.claude', 'sessions'), { recursive: true });
  await mkdir(join(home, '.claude', 'projects', slug), { recursive: true });
  await mkdir(join(home, '.claude', 'session-rail', 'activity'), { recursive: true });
  const now = Date.now();
  await writeFile(join(home, '.claude', 'sessions', `${process.pid}.json`), JSON.stringify({
    pid: process.pid, sessionId: id, cwd, entrypoint: 'cli', status: 'idle', name: 'Cost',
    startedAt: now, updatedAt: now, statusUpdatedAt: now,
  }));
  await writeFile(join(home, '.claude', 'projects', slug, `${id}.jsonl`), `${JSON.stringify({ type: 'assistant', message: { model: 'claude-opus-4-6', usage } })}\n`);
  await writeFile(join(home, '.claude', 'session-rail', 'activity', `${id}.json`), JSON.stringify({
    claude: { state: 'waiting', since: now }, running: [], recent: [],
    cache: { at: now, ttl: '1h', plan: true, tokens: 90_000 },
    ...(cost ? { cost } : {}),
  }));
  return home;
}

test('--frame shows a host cost beside tokens and cache, and a dash when the host gave none', async () => {
  const priced = await claudeHome('priced', { cost: { usd: 0.55, at: 1, turnUsd: 0.04 } });
  const bare = await claudeHome('bare');
  try {
    const shown = await frame(priced, ['--session', 'priced']);
    assert.match(row(shown, 'Tokens'), /66k \/ 200k/);
    assert.match(row(shown, 'Cost'), /\$0\.55 · turn \$0\.04/);
    assert.doesNotMatch(row(shown, 'Cost'), /session/);
    assert.match(row(shown, 'Cache'), /plan · 1h · warm/);

    const missing = await frame(bare, ['--session', 'bare']);
    assert.match(row(missing, 'Tokens'), /66k \/ 200k/);
    assert.match(row(missing, 'Cost'), /—/);
    assert.doesNotMatch(row(missing, 'Cost'), /\$/);
    assert.match(row(missing, 'Cache'), /plan · 1h · warm/);

  } finally {
    await Promise.all([priced, bare].map((d) => rm(d, { recursive: true, force: true })));
  }
});
