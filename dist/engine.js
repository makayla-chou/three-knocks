/* State and conditional scene rules, independent of the browser. */
const GameEngine = (() => {
  const BAG_CAPACITY = 2;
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
      if (e.give && !s.inventory.includes(e.give) && s.inventory.length < BAG_CAPACITY) s.inventory.push(e.give);
    }
  }
  function sync(s) {
    // Spending the last phone charge is permanent, including after a saved game resumes.
    if (s.decisions.momHelpLight) s.equipment.phoneReserve = false;
    s.routes = { uphill: s.turn < s.timing.routeCloses ? 'dry' : 'flooded', road: 'flooded',
      help: s.turn + (s.timing.helpTripCost ?? 3) < s.timing.routeCloses ? 'dry' : 'closed' };
    if (s.chapter >= 4) s.outcome = ending(s).id;
    s.flood = Math.min(4, Math.max(s.decisions.danger ? 2 : 0, Math.floor(s.turn / 2)));
    if (!s.inventory.includes('flashlight')) s.equipment.flashlightWorking = false;
    for (const [name, member] of Object.entries(s.family)) {
      if (member.status === 'deceased') continue;
      if (s.decisions.seekingHelp && name !== 'Dad') {
        member.location = 'attic'; member.status = 'waiting'; continue;
      }
      if (s.chapter >= 4) member.location = s.location;
      member.status = s.decisions.stranded ? 'waiting' : s.chapter >= 5 ? 'safe' : 'together';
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
    if (node.advanceStorm) s.turn += s.timing[node.advanceStorm] ?? data.timing[node.advanceStorm];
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
      .map(a => ({ ...a, full: !!a.give && !s.inventory.includes(a.give) && s.inventory.length >= BAG_CAPACITY }));
  }
  function act(s, id, data, replaceItem = null) {
    const a = available(s, data).find(a => a.id === id);
    if (!a) return null;
    if (replaceItem !== null) {
      if (!a.full || !s.inventory.includes(replaceItem) || s.inventory.length !== BAG_CAPACITY) return null;
      drop(s, replaceItem);
    } else if (a.full) return null;
    const result = beats(s, a.beats);
    s.history.push({ scene: s.scene, action: a.id, turn: s.turn }); s.done.push(s.scene + ':' + a.id);
    effects(s, a.effects); if (a.give) effects(s, [{ give: a.give }]);
    s.turn += a.costKey ? (s.timing[a.costKey] ?? data.timing[a.costKey]) : a.cost || 0; sync(s);
    return result.concat(enter(s, a.next, data));
  }
  function advance(s, data) {
    const next = data.scenes[s.scene].next;
    return next ? enter(s, next, data) : null;
  }
  function drop(s, item) { s.inventory = s.inventory.filter(i => i !== item); sync(s); }
  function ending(s) {
    if (s.decisions.familyLoss) return { id: 'loss', title: 'One Voice Missing' };
    if (s.decisions.stranded) return { id: 'stranded', title: 'Still Waiting' };
    if (s.decisions.gotHelp) return { id: 'help', title: 'Help Brought Home' };
    return s.decisions.evacuated ? { id: 'higher', title: 'Higher Ground' } : { id: 'above', title: 'Above the Water' };
  }
  function stormStatus(s) {
    if (s.chapter >= 5 || s.decisions.evacuated) return null;
    if (s.decisions.rescueDelays) return { level: 'critical', label: 'The house is shifting' };
    if (s.routes.uphill === 'flooded') return { level: 'critical', label: 'Water surrounds the house' };
    if (s.flood >= 3) return { level: 'high', label: 'Flood closing in' };
    if (s.flood >= 1) return { level: 'rising', label: 'Water rising' };
    return { level: 'building', label: 'Rain building' };
  }
  return { BAG_CAPACITY, create, matches, available, act, advance, enter, drop, ending, sync, stormStatus };
})();
if (typeof module !== 'undefined') module.exports = GameEngine;
