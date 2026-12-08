const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { E, D } = require('./helpers.cjs');

// Exercise the browser save/resume and restart handlers with lightweight DOM nodes.
function load(storage, { unavailable = false } = {}) {
  const nodes = new Map();
  function node() {
    return {
      children: [], dataset: {}, style: {}, hidden: false, textContent: '', className: '',
      classList: { toggle() {}, add() {}, remove() {} }, handlers: {},
      addEventListener(type, handler) { this.handlers[type] = handler; },
      replaceChildren(...children) { this.children = children; },
      append(...children) { this.children.push(...children); },
      setAttribute() {}, querySelector() { return null; }, focus() {}, pause() {},
      get childElementCount() { return this.children.length; }
    };
  }
  const get = id => { if (!nodes.has(id)) nodes.set(id, node()); return nodes.get(id); };
  vm.runInNewContext(fs.readFileSync('dist/game.js', 'utf8'), {
    document: { getElementById: get, createElement: node, querySelector: get, addEventListener() {} },
    localStorage: {
      getItem(key) { return storage.get(key) ?? null; },
      setItem(key, value) { if (unavailable) throw Error('Unavailable'); storage.set(key, value); },
      removeItem(key) { storage.delete(key); }
    },
    GameEngine: E, SURVIVAL: D, CHARACTERS: {}, STORY: [{ text: 'Opening' }],
    Image: function () {}, setTimeout, clearTimeout
  });
  return get;
}
const key = 'three-knocks-endings-v1';
const saveKey = 'three-knocks-stakes-v4';
function savedEnding(id, pending = []) {
  const state = E.create(D);
  Object.assign(state, { phase: 'ending', scene: 'ending', chapter: 6 });
  state.decisions = { evacuated: id === 'higher', gotHelp: id === 'help', stranded: id === 'stranded', familyLoss: id === 'loss' };
  return JSON.stringify({ state, pending, readLog: [] });
}
const storage = new Map();
for (const [index, id] of ['higher', 'above', 'help', 'stranded', 'loss'].entries()) {
  storage.set(saveKey, savedEnding(id));
  let get = load(storage);
  assert.equal(get('ending-count').textContent, `Endings discovered · ${index} / 5`);
  get('resume').handlers.click();
  assert.equal(get('ending-count').textContent, `Endings discovered · ${index + 1} / 5`);
  assert.equal(JSON.parse(storage.get(key)).length, index + 1);
  get = load(storage);
  get('resume').handlers.click();
  assert.equal(JSON.parse(storage.get(key)).length, index + 1, 'Replay does not count twice');
  get('restart').handlers.click();
  assert.equal(storage.has(saveKey), false);
  assert.equal(JSON.parse(storage.get(key)).length, index + 1, 'Restart preserves discoveries');
}
const pendingStorage = new Map([[saveKey, savedEnding('higher', [{ text: 'Last line' }])]]);
const pendingGet = load(pendingStorage);
pendingGet('resume').handlers.click();
assert.equal(pendingStorage.has(key), false, 'Pending ending dialogue is not counted yet');
pendingGet('next').handlers.click();
assert.deepEqual(JSON.parse(pendingStorage.get(key)), ['higher']);
for (const invalid of ['{', '{}', '["unknown", "above", "above"]']) {
  const get = load(new Map([[key, invalid]]));
  assert.equal(get('ending-list').children.length, 5);
  assert.equal(get('ending-count').textContent, `Endings discovered · ${invalid.includes('above') ? 1 : 0} / 5`);
}
const unavailable = load(new Map([[saveKey, savedEnding('above')]]), { unavailable: true });
unavailable('resume').handlers.click();
assert.match(unavailable('ending-announcement').textContent, /Saving is unavailable/);
assert.equal(unavailable('ending-count').textContent, 'Endings discovered · 1 / 5');
console.log('Ending checklist passed: all five endings, duplicates, reload, restart, completion timing, invalid saves, and unavailable storage.');
