/* State and conditional scene rules, independent of the browser. */
const GameEngine = (() => {
  const get = (s, path) => path.split('.').reduce((v, k) => v?.[k], s);
  function matches(s, requirements = {}) {
    return Object.entries(requirements).every(([path, r]) => {
      const v = get(s, path);
      const ok = (!('eq' in r) || v === r.eq) && (!('ne' in r) || v !== r.ne)
        && (!('min' in r) || v >= r.min) && (!('max' in r) || v <= r.max)
        && (!('includes' in r) || (v || []).includes(r.includes));
      return r.invert ? !ok : ok;
    });
  }
  function effects(s, list = []) {
    for (const e of list) {
      if (e.set) { const keys = e.set.split('.'), key = keys.pop(); keys.reduce((v, k) => v[k], s)[key] = e.value; }
      if (e.increment) { const keys = e.increment.split('.'), key = keys.pop(); const parent = keys.reduce((v, k) => v[k], s); parent[key] = (parent[key] || 0) + e.value; }
      if (e.add && !s[e.add].includes(e.value)) s[e.add].push(e.value);
      if (e.remove) s.inventory = s.inventory.filter(item => item !== e.remove);
      if (e.give && !s.inventory.includes(e.give) && s.inventory.length < 3) s.inventory.push(e.give);
    }
  }
  function sync(s) {
    s.routes = { uphill: s.turn < s.timing.routeCloses ? 'dry' : 'flooded', road: 'flooded' };
    if (s.chapter >= 4) s.outcome = s.decisions.familyLoss ? 'loss' : s.decisions.evacuated ? 'higher' : 'above';
    s.flood = Math.min(4, Math.max(s.decisions.danger ? 2 : 0, Math.floor(s.turn / 2)));
    if (!s.inventory.includes('flashlight')) s.equipment.flashlightWorking = false;
    for (const member of Object.values(s.family)) {
      if (member.status === 'deceased') continue;
      if (s.chapter >= 4) member.location = s.location;
      member.status = s.chapter >= 5 ? 'safe' : 'together';
    }
  }
  function create(data) {
    return { version: 4, timing: { ...data.timing }, equipment: { flashlightWorking: false, phoneReserve: true }, phase: 'guided', scene: 'blackout', location: 'living', chapter: 2,
      turn: 0, flood: 0, inventory: [], knowledge: [], decisions: {}, visited: ['living'], done: [], events: [], history: [],
      groundItems: {}, routes: { uphill: 'dry', road: 'flooded' },
      pets: { dog: { seen: false, following: false }, cat: { seen: false, secured: false } },
      family: Object.fromEntries(['Mom','Dad','Grandma'].map(name => [name, { location: 'living', status: 'together' }])) };
  }
  const beats = (s, list = []) => list.filter(b => matches(s, b.when) && matches(s, b.also));
  function enter(s, id, data, depth = 0) {
    if (depth > 20) throw Error('Scene transition cycle at ' + id);
    const node = data.scenes[id];
    if (!node) throw Error('Unknown scene: ' + id);
    s.scene = id;
    if (node.location) { s.location = node.location; if (!s.visited.includes(s.location)) s.visited.push(s.location); }
    if (node.chapter) s.chapter = node.chapter;
    sync(s);
    if (node.gate && s.turn >= s.timing[node.gate.threshold]) return enter(s, node.gate.next, data, depth + 1);
    if (node.advanceStorm) s.turn += s.timing[node.advanceStorm];
    sync(s);
    const redirect = (node.redirect || []).find(r => matches(s, r.when));
    if (redirect) return enter(s, redirect.next, data, depth + 1);
    effects(s, node.effects); sync(s);
    if (id === 'ending') s.phase = 'ending';
    return beats(s, node.beats);
  }
  function available(s, data) {
    if (s.phase === 'ending') return [];
    return (data.scenes[s.scene].choices || []).filter(a => matches(s, a.require)
      && (!a.requireAny || a.requireAny.some(r => matches(s, r)))
      && (!a.once || !s.done.includes(s.scene + ':' + a.id)))
      .map(a => ({ ...a, full: !!a.give && !s.inventory.includes(a.give) && s.inventory.length >= 3 }));
  }
  function act(s, id, data) {
    const a = available(s, data).find(a => a.id === id);
    if (!a || a.full) return null;
    const result = beats(s, a.beats);
    s.history.push({ scene: s.scene, action: a.id, turn: s.turn }); s.done.push(s.scene + ':' + a.id);
    effects(s, a.effects); if (a.give) effects(s, [{ give: a.give }]);
    s.turn += a.costKey ? s.timing[a.costKey] : a.cost || 0; sync(s);
    return result.concat(enter(s, a.next, data));
  }
  function advance(s, data) {
    const next = data.scenes[s.scene].next;
    return next ? enter(s, next, data) : null;
  }
  function drop(s, item) { s.inventory = s.inventory.filter(i => i !== item); sync(s); }
  function ending(s) {
    if (s.decisions.familyLoss) return { id: 'loss', title: 'One Voice Missing' };
    return s.decisions.evacuated ? { id: 'higher', title: 'Higher Ground' } : { id: 'above', title: 'Above the Water' };
  }
  return { create, matches, available, act, advance, enter, drop, ending, sync };
})();
if (typeof module !== 'undefined') module.exports = GameEngine;
