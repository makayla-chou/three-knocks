const assert=require('node:assert/strict');
const E=require('../dist/engine.js'),D=require('../dist/survival.js');
function settle(s){for(let i=0;i<40;i++){if(E.advance(s,D)===null)return;}throw Error('Transition loop');}
function start(){const s=E.create(D);E.enter(s,'blackout',D);return s;}
function act(s,id){const result=E.act(s,id,D);assert.ok(result,`Unavailable ${s.scene}/${id}`);settle(s);return result;}
function kitchen(){const s=start();act(s,'mom');act(s,'kitchen');act(s,'drawer');return s;}
function take(s,item){act(s,item);act(s,'take');}
function leaveKitchen(s){act(s,'done');act(s,'comfort');act(s,'return');}
function finish(s){for(let i=0;s.phase!=='ending'&&i<150;i++){const options=E.available(s,D).filter(a=>!a.full);assert.ok(options.length,s.scene);act(s,(options.find(a=>['signal','cloth'].includes(a.id))||options.at(-1)).id);}assert.equal(s.phase,'ending');}
{
 const s=kitchen();take(s,'flashlight');take(s,'batteries');act(s,'next');take(s,'firstaid');leaveKitchen(s);
 assert.equal(s.turn,0);assert.equal(s.inventory.length,3);act(s,'findCat');assert.equal(s.scene,'lightChoice');assert.equal(s.equipment.flashlightWorking,false);
 act(s,'replace');assert.ok(!s.inventory.includes('batteries'));assert.equal(s.inventory.length,2);assert.equal(s.equipment.flashlightWorking,true);
 act(s,'coax');act(s,'secure');act(s,'takeStuffed');assert.equal(s.pets.cat.secured,true);assert.equal(s.inventory.length,3);assert.equal(s.scene,'photoOffer');
 act(s,'stay');act(s,'leave');assert.equal(s.scene,'injury');act(s,'aid');assert.equal(s.decisions.treated,true);assert.equal(s.scene,'hillArrival');finish(s);assert.equal(E.ending(s).id,'higher');
}
{
 const s=kitchen();take(s,'flashlight');act(s,'next');leaveKitchen(s);act(s,'findCat');assert.equal(s.scene,'darkSearch');assert.equal(s.equipment.flashlightWorking,false);
 const t=s.turn;act(s,'search');assert.equal(s.turn,t+D.timing.darkSearchCost);act(s,'coax');act(s,'secure');act(s,'leaveStuffed');
 act(s,'photo');act(s,'trunk');act(s,'leavePhoto');assert.ok(s.knowledge.includes('photoStory'));assert.ok(s.knowledge.includes('oldLetter'));assert.ok(!s.inventory.includes('photograph'));
 act(s,'investigate');assert.ok(s.knowledge.includes('atticSound'));assert.equal(s.scene,'phoneWarning');act(s,'check');act(s,'time');act(s,'brace');
 assert.equal(s.scene,'blocked');act(s,'attic');assert.equal(s.scene,'shelter');finish(s);assert.equal(E.ending(s).id,'above');
}
{
 const s=kitchen();act(s,'next');take(s,'radio');leaveKitchen(s);act(s,'stay');assert.equal(s.scene,'radioWarning');assert.equal(s.turn,0);assert.equal(s.decisions.earlyWarning,true);
 assert.ok(!s.visited.includes('attic'));act(s,'leave');assert.equal(s.scene,'injury');assert.ok(!E.available(s,D).some(a=>a.id==='aid'));act(s,'help');finish(s);
 const normal=kitchen();act(normal,'next');leaveKitchen(normal);act(normal,'stay');act(normal,'stay');assert.equal(normal.scene,'phoneWarning');assert.equal(normal.turn,D.timing.phoneWarningDelay);
}
{
 const s=kitchen();take(s,'flashlight');take(s,'batteries');act(s,'next');take(s,'radio');act(s,'firstaid');
 const before=JSON.stringify(s);assert.equal(E.act(s,'take',D),null);assert.equal(JSON.stringify(s),before);
 E.drop(s,'radio');act(s,'take');assert.ok(s.inventory.includes('firstaid'));
}
{
 const s=kitchen();act(s,'next');leaveKitchen(s);act(s,'stay');act(s,'photo');act(s,'trunk');act(s,'takePhoto');act(s,'grandma');
 assert.ok(s.knowledge.includes('creekTale'));assert.ok(s.inventory.includes('photograph'));act(s,'leave');act(s,'help');act(s,'together');
 const story=E.act(s,'years',D);assert.ok(story);const legend=E.advance(s,D).map(b=>b.text).join(' ');assert.match(legend,/great-grandmother/);assert.match(legend,/kept the old flood photograph/);
}
{
 const s=kitchen();act(s,'next');leaveKitchen(s);act(s,'stay');act(s,'stay');act(s,'check');act(s,'upstairs');
 assert.equal(s.scene,'stayDiscussion');act(s,'leave');assert.equal(s.decisions.evacuated,true);
}
// Reading and auto transitions never add time, except the configurable later phone warning.
{
 const s=start();const t=s.turn;assert.equal(E.advance(s,D),null);assert.equal(s.turn,t);
 const d=structuredClone(D);d.timing.routeCloses=1;const short=E.create(d);short.turn=1;E.sync(short);assert.equal(short.routes.uphill,'flooded');
}
// Check all visible choices, every transition, serialization, capacity, and terminal states.
let seed=12345;const random=n=>{seed=(seed*1664525+1013904223)>>>0;return seed%n;};
for(let run=0;run<750;run++){
 const s=start();for(let i=0;s.phase!=='ending'&&i<200;i++){
  const options=E.available(s,D);assert.ok(options.length<=3,`${s.scene} has too many choices`);
  const choices=options.filter(a=>!a.full);assert.ok(choices.length,s.scene);act(s,choices[random(choices.length)].id);
  assert.ok(s.inventory.length<=3);assert.deepEqual(JSON.parse(JSON.stringify(s)),s);
  if(!s.inventory.includes('flashlight'))assert.equal(s.equipment.flashlightWorking,false);
 }
 assert.equal(s.phase,'ending');
}
console.log('Passed: supply tradeoffs, battery consumption, dark searching, radio timing, first aid, pets, attic clues, route loss, reconsidering evacuation, and 750 generated playthroughs.');

// Matched equipment decisions now produce different playable obstacles.
{
 const prepared=kitchen();take(prepared,'flashlight');take(prepared,'batteries');act(prepared,'next');leaveKitchen(prepared);act(prepared,'findCat');
 const before=prepared.turn;act(prepared,'replace');assert.equal(prepared.turn,before);assert.equal(prepared.equipment.phoneReserve,true);
 const unprepared=kitchen();take(unprepared,'flashlight');act(unprepared,'next');leaveKitchen(unprepared);act(unprepared,'findCat');act(unprepared,'mom');
 assert.equal(unprepared.equipment.phoneReserve,false);assert.equal(unprepared.equipment.flashlightWorking,false);
 E.enter(prepared,'shelter',D);act(prepared,'signal');assert.equal(prepared.scene,'rescue');
 E.enter(unprepared,'shelter',D);act(unprepared,'signal');assert.equal(unprepared.scene,'unlitRescue');
 act(unprepared,'cloth');assert.equal(unprepared.scene,'clothRescue');act(unprepared,'together');assert.equal(unprepared.family.Grandma.status,'safe');
}
// A warning can be acted on; one delay does not force death or require an item.
{
 const s=start();E.enter(s,'shelter',D);act(s,'wait');assert.equal(s.scene,'rescueDelay');assert.ok(!s.decisions.familyLoss);
 assert.match(D.scenes.rescueDelay.beats.map(b=>b.text).join(' '),/killed/);
 act(s,'signal');act(s,'together');assert.equal(s.family.Grandma.status,'safe');assert.equal(E.ending(s).id,'above');
}
// Repeated, explicitly warned delay changes the outcome and persists through saving.
{
 const s=start();E.enter(s,'shelter',D);act(s,'wait');act(s,'waitAgain');assert.equal(s.scene,'fatalRescue');
 assert.equal(s.family.Grandma.status,'deceased');assert.equal(s.decisions.familyLoss,true);
 act(s,'leave');assert.equal(E.ending(s).id,'loss');assert.equal(s.family.Grandma.status,'deceased');
 const restored=JSON.parse(JSON.stringify(s));E.sync(restored);assert.equal(restored.family.Grandma.status,'deceased');
 finish(restored);assert.equal(E.ending(restored).title,'One Voice Missing');
}
// Trying an unlit signal does not reset previous delays and erase their consequences.
{
 const s=start();s.equipment.phoneReserve=false;E.enter(s,'shelter',D);act(s,'wait');act(s,'signal');
 assert.equal(s.scene,'unlitRescue');act(s,'wait');assert.equal(s.scene,'fatalRescue');
}
console.log('Stakes checks passed: battery/phone tradeoff, slow searching, improvised rescue, recoverable delay, fatal repeated delay, and persistent family loss.');

// Same full story and same final delay: batteries preserve an escape opportunity.
{
 function path(withBatteries){
  const s=kitchen();take(s,'flashlight');if(withBatteries)take(s,'batteries');act(s,'next');leaveKitchen(s);act(s,'findCat');
  if(withBatteries)act(s,'replace');else act(s,'search');
  act(s,'coax');act(s,'secure');act(s,'leaveStuffed');act(s,'photo');act(s,'trunk');act(s,'leavePhoto');act(s,'investigate');act(s,'check');act(s,'time');act(s,'brace');return s;
 }
 const prepared=path(true),unprepared=path(false);
 assert.equal(prepared.scene,'lastChance');assert.equal(prepared.routes.uphill,'dry');
 assert.equal(unprepared.scene,'blocked');assert.equal(unprepared.routes.uphill,'flooded');
}
console.log('Verified matched playthrough: spare batteries preserve the uphill escape after the same later delay.');

// Leaving and preparing each have a real benefit and a cost.
{
 const immediate=start();E.enter(immediate,'decision',D);act(immediate,'leave');assert.equal(immediate.scene,'injury');assert.equal(immediate.decisions.injury,true);
 const prepared=start();E.enter(prepared,'decision',D);act(prepared,'time');assert.equal(prepared.turn,0);
 act(prepared,'brace');assert.equal(prepared.turn,2);assert.equal(prepared.decisions.bracedGrandma,true);
 act(prepared,'leave');assert.equal(prepared.scene,'hillArrival');assert.ok(!prepared.decisions.injury);
 const late=start();late.turn=D.timing.routeCloses-1;E.enter(late,'decision',D);act(late,'time');act(late,'brace');assert.equal(late.scene,'blocked');assert.equal(late.routes.uphill,'flooded');
 const pet=start();E.enter(pet,'decision',D);act(pet,'time');act(pet,'pet');assert.equal(pet.pets.dog.following,true);assert.equal(pet.turn,2);assert.equal(pet.scene,'lastChance');
}
{
 const s=start();E.enter(s,'shelter',D);act(s,'wait');assert.equal(s.decisions.preparedWindow,true);assert.equal(s.turn,2);
 const beats=act(s,'signal').map(b=>b.text).join(' ');assert.match(beats,/without jolting/);assert.doesNotMatch(beats,/bruised/);
}
console.log('Dilemma checks passed: immediate escape injury, preparation prevents a fall, concrete task costs, route loss, pet recovery, and safer window transfer.');
