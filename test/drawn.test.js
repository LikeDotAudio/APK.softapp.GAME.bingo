// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// Run: node --test   (from this folder; Node 18+, no dependencies)
//
// The caller's side of the BingoDrawn contract. The page is run as the browser
// runs it: the vendored contract bundle, then the inline script, in one vm
// context with a stub DOM, an in-memory localStorage and a recording APKBus.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CONTRACT = fs.readFileSync(path.join(ROOT, 'vendor/apk-contracts/apk-contracts.global.js'), 'utf8');
const SCRIPT = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const KEY = 'apk.games.bingo.drawn';

function stub() {
    return new Proxy(function () {}, {
        get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : typeof k === 'symbol' ? undefined : k === 'length' ? 0 : stub()),
        set: () => true, apply: () => stub(), construct: () => stub(),
    });
}
async function page(stored) {
    const mem = new Map(stored === undefined ? [] : [[KEY, stored]]);
    const sent = [];
    const ctx = vm.createContext({
        document: stub(), Math, JSON, Date, Number, Array, Promise, setTimeout, clearInterval, setInterval: () => 0,
        localStorage: { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) },
        APKBus: { connect: async () => ({ publish: (topic, payload, o) => { sent.push({ topic, payload, retain: !!(o && o.retain) }); return true; } }) },
    });
    ctx.window = ctx;
    vm.runInContext(CONTRACT, ctx, { filename: 'apk-contracts.global.js' });
    vm.runInContext(SCRIPT, ctx, { filename: 'index.html <script>' });
    await new Promise(r => setImmediate(r));
    return { ctx, mem, sent, run: (src) => vm.runInContext(src, ctx) };
}
const C = (() => { const c = vm.createContext({}); vm.runInContext(CONTRACT, c); return vm.runInContext('APKContracts', c); })();

test('the page loads the vendored contract and the shared bus helper, and has no bus client of its own', () => {
    assert.match(html, /<script src="vendor\/apk-contracts\/apk-contracts\.global\.js"><\/script>/);
    assert.match(html, /<script src="\/FrontEnd\/shared\/apk-bus\.js"><\/script>/);
    assert.doesNotMatch(SCRIPT, /brokerUrl|withLib|mqtt\.connect|:9001|APK\.audio\/Games/);
});

test('persist(): a BingoDrawn v1 document, stored and published retained on the contract topic', async () => {
    const p = await page();
    p.run('drawn = [12, 7, 64]; persist();');
    const text = p.mem.get(KEY);
    const doc = JSON.parse(text);
    assert.deepEqual([...C.bingoDrawnProblems(doc)], []);
    assert.equal(doc.schemaVersion, C.BINGO_DRAWN_SCHEMA_VERSION);
    assert.deepEqual(doc.drawn, [12, 7, 64]);
    assert.ok(Math.abs(Date.now() - doc.at) < 5000);
    const last = p.sent[p.sent.length - 1];
    assert.equal(last.topic, C.Topics.games.bingoDrawn());
    assert.equal(last.topic, 'APK.audio/Games/Bingo/Drawn');
    assert.equal(last.payload, text);
    assert.equal(last.retain, true);
});

test('a publish before the bus is up is sent on connect', async () => {
    const mem = new Map(); const sent = [];
    let resolve;
    const ctx = vm.createContext({
        document: stub(), Math, JSON, Date, Number, Array, Promise, setInterval: () => 0, clearInterval() {},
        localStorage: { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k) },
        APKBus: { connect: () => new Promise(r => (resolve = r)) },
    });
    ctx.window = ctx;
    vm.runInContext(CONTRACT, ctx); vm.runInContext(SCRIPT, ctx);
    vm.runInContext('drawn = [5]; persist();', ctx);
    resolve({ publish: (t, p, o) => sent.push([t, p, o.retain]) });
    await new Promise(r => setImmediate(r));
    assert.equal(sent.length, 1);
    assert.equal(JSON.parse(sent[0][1]).drawn[0], 5);
});

test('restore(): a fresh stored draw comes back and is republished', async () => {
    const at = Date.now() - 60000;
    const p = await page(JSON.stringify({ drawn: [3, 70], at }));
    assert.deepEqual([...p.run('drawn')], [3, 70]);
    assert.equal(p.run('balls.length'), 73);
    assert.deepEqual(JSON.parse(p.sent[p.sent.length - 1].payload).drawn, [3, 70]);
});

for (const [why, text] of [
    ['the pre-timestamp bare array', '[1,2,3]'],
    ['older than the 12 h TTL', JSON.stringify({ drawn: [1], at: Date.now() - 13 * 3600e3 })],
    ['a future schemaVersion', JSON.stringify({ schemaVersion: 2, drawn: [1], at: Date.now() })],
    ['a repeated ball', JSON.stringify({ drawn: [4, 4], at: Date.now() })],
    ['not JSON', '{oops'],
]) {
    test(`restore(): ${why} is no game, and is cleared`, async () => {
        const p = await page(text);
        assert.equal(p.run('drawn.length'), 0);
        assert.equal(p.mem.has(KEY), false);
    });
}
