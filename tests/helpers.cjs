const assert = require('node:assert/strict');
const E = require('../dist/engine.js');
const D = require('../dist/survival.js');

function settle(s) {
  const beats = [];
  for (let i = 0; i < 40; i++) {
    const next = E.advance(s, D);
    if (next === null) return beats;
    beats.push(...next);
  }
  throw Error('Transition loop');
}
function start() { const s = E.create(D); E.enter(s, 'blackout', D); return s; }
function act(s, id) {
  const result = E.act(s, id, D);
  assert.ok(result, `Unavailable ${s.scene}/${id}`);
  return result.concat(settle(s));
}
function kitchen() { const s = start(); act(s, 'mom'); act(s, 'kitchen'); act(s, 'drawer'); return s; }
function take(s, item) { act(s, item); act(s, 'take'); }
function leaveKitchen(s, withDog = false) { act(s, 'done'); act(s, withDog ? 'comfort' : 'leaveDog'); act(s, 'return'); }
function finish(s) {
  const beats = [];
  for (let i = 0; s.phase !== 'ending' && i < 150; i++) {
    const options = E.available(s, D).filter(a => !a.full);
    assert.ok(options.length, s.scene);
    beats.push(...act(s, (options.find(a => ['signal', 'cloth'].includes(a.id)) || options.at(-1)).id));
  }
  assert.equal(s.phase, 'ending');
  return beats;
}
module.exports = { E, D, settle, start, act, kitchen, take, leaveKitchen, finish };
