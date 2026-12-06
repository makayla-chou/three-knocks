const assert = require('node:assert/strict');
const { E, D, start, act, kitchen, take, leaveKitchen, finish } = require('./helpers.cjs');
const text = beats => beats.map(b => b.text).join('\n');
const phoneUse = /Mom’s phone sounds an emergency alert|Mom lights the next few steps|Mom reaches emergency services|keep her here and call for a rescue|before the phone sounded/;

// Validate the entire authored graph, including rarely visited redirects.
for (const [id, scene] of Object.entries(D.scenes)) {
  const targets = [scene.next, scene.gate?.next, ...(scene.redirect || []).map(r => r.next), ...(scene.choices || []).map(a => a.next)].filter(Boolean);
  for (const target of targets) assert.ok(D.scenes[target], `${id} points to missing scene ${target}`);
  const ids = (scene.choices || []).map(a => a.id);
  assert.equal(new Set(ids).size, ids.length, `Duplicate choice in ${id}`);
  for (const a of scene.choices || []) {
    const cost = a.costKey ? D.timing[a.costKey] : a.cost || 0;
    assert.ok(Number.isFinite(cost) && cost >= 0, `Invalid cost in ${id}/${a.id}`);
  }
}

function assertPhone(s, beats) {
  if (!s.equipment.phoneReserve) assert.doesNotMatch(text(beats), phoneUse, s.scene);
  if (s.decisions.momHelpLight) assert.equal(s.equipment.phoneReserve, false, s.scene);
}
function choose(s, id) { const beats = act(s, id); assertPhone(s, beats); return beats; }
function upstairs(s) {
  const beats = choose(s, 'check');
  if (s.scene === 'decision') { beats.push(...choose(s, 'upstairs')); beats.push(...choose(s, 'shelter')); }
  else { assert.equal(s.scene, 'blocked'); beats.push(...choose(s, 'gather')); }
  assert.equal(s.scene, 'shelter');
  return beats;
}

let paths = 0;
// Play complete paths from supplies through warnings, escape/rescue, and the epilogue.
for (const light of ['phone', 'failedFlashlight', 'freshBatteries']) {
  for (const radio of [false, true]) for (const dog of [false, true]) for (const cat of ['help', 'coax']) {
    if (light === 'freshBatteries' && radio) continue; // Three supplies cannot fit into two slots.
    const s = kitchen();
    if (light !== 'phone') take(s, 'flashlight');
    if (light === 'freshBatteries') take(s, 'batteries');
    act(s, 'next'); if (radio) take(s, 'radio'); leaveKitchen(s, dog);
    act(s, 'findCat');
    if (light === 'freshBatteries') act(s, 'replace'); else act(s, 'mom');
    assert.equal(s.equipment.phoneReserve, light === 'freshBatteries');
    // Save/resume after using the phone, before any warning or evacuation.
    const resumed = JSON.parse(JSON.stringify(s)); E.sync(resumed); assert.deepEqual(resumed, s);
    choose(s, cat); if (cat === 'coax') choose(s, 'secure');
    const warning = choose(s, 'leaveStuffed');
    if (s.scene === 'photoOffer') warning.push(...choose(s, 'stay'));
    assert.equal(s.scene, radio ? 'radioWarning' : s.equipment.phoneReserve ? 'phoneWarning' : 'noPhoneWarning');
    assert.equal(s.decisions.warningSource, radio ? 'radio' : s.equipment.phoneReserve ? 'phone' : 'environment');
    assert.equal(s.decisions.warningReceived, radio || s.equipment.phoneReserve);
    if (!radio && !s.equipment.phoneReserve) assert.ok(!warning.some(b => b.alert));
    if (E.available(s, D).some(a => a.id === 'leave')) {
      const rescueInTime = s.turn + D.timing.hillTripCost + D.timing.rescueSignalCost < D.timing.rescueCloses;
      const escaped = structuredClone(s), beats = choose(escaped, 'leave');
      beats.push(...finish(escaped)); assertPhone(escaped, beats);
      assert.equal(E.ending(escaped).id, light === 'freshBatteries' && rescueInTime ? 'above' : 'stranded'); paths++;
    }
    for (const plan of ['signal', 'prepare', 'delayAgain']) {
      const sheltered = structuredClone(s), beats = upstairs(sheltered);
      if (plan !== 'signal') beats.push(...choose(sheltered, 'wait'));
      const rescueInTime = sheltered.turn + D.timing.rescueSignalCost < D.timing.rescueCloses;
      if (plan === 'delayAgain') {
        beats.push(...choose(sheltered, 'waitAgain')); assert.equal(sheltered.family.Grandma.status, 'deceased');
      } else {
        beats.push(...choose(sheltered, 'signal'));
        assert.equal(sheltered.scene, light !== 'freshBatteries' ? 'unlitRescue' : rescueInTime ? 'rescue' : 'strandedOutcome');
        if (sheltered.scene === 'unlitRescue') beats.push(...choose(sheltered, 'cloth'));
      }
      beats.push(...finish(sheltered)); assertPhone(sheltered, beats);
      assert.equal(E.ending(sheltered).id, plan === 'delayAgain' ? 'loss' : light === 'freshBatteries' && rescueInTime ? 'above' : 'stranded'); paths++;
    }
  }
}

// All four phone/flashlight combinations select an appropriate rescue method.
for (const phone of [false, true]) for (const flashlight of [false, true]) {
  const s = start(); s.equipment.phoneReserve = phone;
  if (flashlight) { s.inventory.push('flashlight'); s.equipment.flashlightWorking = true; }
  E.enter(s, 'shelter', D); const beats = choose(s, 'signal');
  assert.equal(s.scene, phone || flashlight ? 'rescue' : 'unlitRescue');
  assert.equal(/Mom reaches emergency services/.test(text(beats)), phone);
  assert.equal(/Lily keeps flashing/.test(text(beats)), flashlight);
}

// A stale charged flag cannot revive a phone whose final charge was already spent.
{
  const s = start(); s.decisions.momHelpLight = true; s.equipment.phoneReserve = true;
  const resumed = JSON.parse(JSON.stringify(s)); E.sync(resumed); assert.equal(resumed.equipment.phoneReserve, false);
  const before = resumed.turn, beats = E.enter(resumed, 'phoneWarning', D);
  assert.equal(resumed.turn, before + D.timing.phoneWarningDelay); // Redirect must not double-charge time.
  assert.equal(resumed.scene, 'noPhoneWarning'); assertPhone(resumed, beats);
}

// Supporting Grandma does not invent a climb in the upstairs-rescue epilogue.
{
  const s = start(); E.enter(s, 'decision', D);
  act(s, 'time'); act(s, 'brace'); act(s, 'stay');
  const beats = finish(s);
  assert.doesNotMatch(text(beats), /It helped her climb/);
  assert.match(text(beats), /We supported Grandma’s ankle, but we never took the hill path/);
}
// The unsupported hill attempt fails before anyone leaves the dry back steps.
{
  const s = start(); E.enter(s, 'decision', D);
  const beats = act(s, 'leave');
  assert.equal(s.scene, 'injury'); assert.equal(s.turn, D.timing.hillTripCost);
  assert.ok(s.decisions.attemptedEscape); assert.ok(!s.decisions.evacuated);
  assert.match(text(beats), /can’t carry you up that path fast enough/);
  act(s, 'help'); assert.equal(s.scene, 'shelter'); assert.equal(s.location, 'attic');
  assert.ok(E.available(s, D).some(a => a.id === 'getHelp'));
}
// An early attempt with ankle support can still reach higher ground.
{
  const s = start(); E.enter(s, 'decision', D); act(s, 'time'); act(s, 'brace'); act(s, 'leave');
  assert.equal(s.scene, 'hillArrival'); assert.ok(s.decisions.evacuated); assert.ok(!s.decisions.ankleFailed);
  finish(s); assert.equal(E.ending(s).id, 'higher');
}
// Getting help is a different path; Mom does not teleport out of the attic with Lily.
{
  const s = start(); s.equipment.phoneReserve = false; E.enter(s, 'shelter', D);
  act(s, 'getHelp'); assert.equal(s.scene, 'helpFound'); assert.equal(s.turn, D.timing.helpTripCost);
  assert.equal(s.family.Dad.location, 'hill');
  for (const name of ['Mom', 'Grandma']) { assert.equal(s.family[name].location, 'attic'); assert.equal(s.family[name].status, 'waiting'); }
  const resumed = JSON.parse(JSON.stringify(s)); E.sync(resumed); assert.deepEqual(resumed, s);
  const beats = act(resumed, 'guide'); assert.equal(resumed.scene, 'helpReturn');
  assert.ok(resumed.decisions.gotHelp); assert.equal(resumed.decisions.seekingHelp, false);
  assert.equal(resumed.family.Mom.location, 'attic'); assert.equal(resumed.equipment.phoneReserve, false);
  beats.push(...finish(resumed)); assert.equal(E.ending(resumed).id, 'help');
  assert.match(text(beats), /Mom stayed with Grandma/); assert.doesNotMatch(text(beats), /We stayed with Grandma in the attic/);
}
// The help trip needs enough time for both directions, not just a currently dry path.
{
  for (const turn of [D.timing.routeCloses - D.timing.helpTripCost, D.timing.routeCloses - 1, D.timing.routeCloses]) {
    const s = start(); s.turn = turn; E.enter(s, 'shelter', D);
    assert.ok(!E.available(s, D).some(a => a.id === 'getHelp'));
    assert.equal(E.act(s, 'getHelp', D), null);
  }
  const early = start(); early.turn = D.timing.routeCloses - D.timing.helpTripCost - 1;
  E.enter(early, 'shelter', D); act(early, 'getHelp'); act(early, 'guide'); finish(early);
  assert.equal(E.ending(early).id, 'help');
}
// Pet time can remove the outside-help option on otherwise identical full paths.
{
  function reachAttic(withPets) {
    const s = kitchen(); take(s, 'flashlight'); if (withPets) take(s, 'batteries'); act(s, 'next'); if (!withPets) take(s, 'radio'); leaveKitchen(s, withPets);
    if (withPets) { act(s, 'findCat'); act(s, 'replace'); act(s, 'help'); act(s, 'leaveStuffed'); }
    else act(s, 'stay');
    if (s.scene === 'photoOffer') act(s, 'stay');
    act(s, 'check'); if (s.scene === 'blocked') act(s, 'gather'); else { act(s, 'upstairs'); act(s, 'shelter'); } return s;
  }
  const early = reachAttic(false), late = reachAttic(true);
  assert.ok(E.available(early, D).some(a => a.id === 'getHelp'));
  assert.ok(!E.available(late, D).some(a => a.id === 'getHelp'));
  act(early, 'getHelp'); act(early, 'guide'); finish(early); assert.equal(E.ending(early).id, 'help');
  act(late, 'signal'); finish(late); assert.equal(E.ending(late).id, 'above');
}
// Working equipment cannot bypass the rescue deadline, including after save/resume.
for (const phone of [false, true]) {
  const early = start(); early.turn = D.timing.rescueCloses - D.timing.rescueSignalCost - 1;
  early.equipment.phoneReserve = phone;
  if (!phone) { early.inventory.push('flashlight'); early.equipment.flashlightWorking = true; }
  E.enter(early, 'shelter', D);
  const late = structuredClone(early); late.turn++;
  act(early, 'signal'); assert.equal(early.scene, 'rescue');
  const resumed = JSON.parse(JSON.stringify(late)); E.sync(resumed);
  const beats = act(resumed, 'signal');
  assert.equal(resumed.scene, 'strandedOutcome'); assert.ok(resumed.decisions.missedRescue);
  assert.doesNotMatch(text(beats), /helps Grandma across|crew directs the family/);
  finish(resumed); assert.equal(E.ending(resumed).id, 'stranded');
}
// At a late arrival, preparing the roof instead of signaling loses the rescue window.
{
  const s = start(); s.turn = 9; E.enter(s, 'shelter', D);
  const immediate = structuredClone(s); act(immediate, 'signal'); finish(immediate);
  assert.equal(E.ending(immediate).id, 'above');
  act(s, 'wait'); act(s, 'signal'); finish(s);
  assert.equal(E.ending(s).id, 'stranded'); assert.ok(s.decisions.missedRescue);
}
// Ankle support alone is insufficient: the dry path must last for the climb.
for (const departure of [6, 7]) {
  const s = start(); s.turn = departure; s.decisions.bracedGrandma = true;
  E.enter(s, 'lastChance', D); act(s, 'leave');
  assert.equal(s.turn, departure + D.timing.hillTripCost);
  assert.equal(!!s.decisions.evacuated, departure === 6);
  assert.equal(s.scene, departure === 6 ? 'hillArrival' : 'blocked');
  if (departure === 7) { assert.equal(s.location, 'living'); assert.ok(!s.visited.includes('hill')); }
}
// Existing saves without the new costs use the current defaults.
{
  const s = start(); delete s.timing.rescueSignalCost; delete s.timing.hillTripCost;
  E.enter(s, 'decision', D); act(s, 'time'); act(s, 'brace'); act(s, 'leave');
  assert.equal(s.turn, 4); assert.equal(s.scene, 'hillArrival');
}
// No flashlight and no phone leave the family waiting, with no invented future rescue.
{
  const s = start(); s.equipment.phoneReserve = false; E.enter(s, 'shelter', D);
  act(s, 'signal'); const beats = act(s, 'cloth'); assert.equal(s.scene, 'strandedOutcome');
  assert.ok(beats.some(b => /no rescue crew can reach them/.test(b.text)));
  assert.equal(s.family.Grandma.status, 'waiting'); assert.equal(s.location, 'attic');
  act(s, 'holdOn'); assert.equal(E.ending(s).id, 'stranded'); assert.equal(s.chapter, 5);
  assert.ok(!s.visited.includes('shelter')); assert.ok(!s.history.some(h => h.scene === 'legend'));
  assert.equal(s.family.Grandma.status, 'waiting');
}
console.log(`Branch consistency passed: graph references, ${paths} complete paths, five endings, phone/light combinations, attic exit, failed escape, help-trip timing, family separation, and saved state.`);
