/* Grandma's mobility, the attic roof exit, and the different ways of getting help.
 * Kept together so these consequences can be reviewed without the preparation scenes.
 * These are fictional circumstances and game turns, not a flood-safety simulation.
 */
function configureRescueBranches(data) {
  const scenes = data.scenes;
  Object.assign(data.timing, { helpTripCost: 3,
    hillTripCost: 2, rescueSignalCost: 2, rescueCloses: 12 });
  const set = (path, value) => ({ set: path, value });
  const yes = path => ({ [path]: { eq: true } });
  const no = path => ({ [path]: { ne: true } });
  const helpChoice = {
    id: 'getHelp', label: 'Leave with Dad to get help', icon: 'evacuate',
    require: { 'routes.help': { eq: 'dry' } }, costKey: 'helpTripCost', next: 'helpFound',
    risk: 'Mom stays with Grandma. Use the remaining dry route to reach the nearby rescue post.'
  };

  // Choosing to try an evacuation is not the same as completing one.
  for (const scene of Object.values(scenes)) {
    for (const choice of scene.choices || []) {
      if (choice.next === 'escape') {
        choice.effects = (choice.effects || []).filter(e => e.set !== 'decisions.evacuated');
        choice.costKey = 'hillTripCost';
        choice.risk = 'The climb takes time and needs ankle support for Grandma. If the dry route closes before you reach it, you must turn back.';
      }
      if (choice.next === 'rescue') {
        choice.costKey = 'rescueSignalCost';
        choice.risk = 'Calling or signaling takes time. You need a charged phone or working flashlight, and a crew still close enough to reach the house.';
      }
    }
  }
  scenes.escape.effects = [set('decisions.attemptedEscape', true)];
  scenes.escape.location = 'living';
  scenes.escape.beats[0].text = 'The family gathers at the dry back steps, where the path starts. Nobody enters floodwater.';
  scenes.escape.beats.at(-1).text = 'Before Grandma can leave the back steps, her ankle gives way. Dad catches her. She cannot put her weight on it, and her palm is scraped.';
  // The attempt is charged on the choice, including when it fails.
  delete scenes.injury.advanceStorm;
  scenes.injury.beats = [
    { speaker: 'Grandma', text: 'I can’t stand on it. I’m sorry.' },
    { speaker: 'Dad', text: 'Don’t apologize. We can’t carry you up that path fast enough. We’re still beside the house. We’ll help you back inside.' },
    { text: 'The failed attempt has cost time. Mom points to the attic’s broad stairs and the roof exit above them.' }
  ];
  scenes.injury.effects = [set('decisions.injury', true), set('decisions.ankleFailed', true)];
  scenes.injury.choices.find(a => a.id === 'help').label = 'Help Grandma back inside';
  scenes.injury.choices.find(a => a.id === 'help').next = 'failedEscape';
  scenes.injury.choices.find(a => a.id === 'help').risk = 'Return inside together. The failed attempt has already cost time.';
  scenes.treated.next = 'failedEscape';
  scenes.failedEscape = {
    location: 'living',
    effects: [set('decisions.evacuated', false)],
    beats: [{ text: 'Mom and Dad support Grandma up the broad stairs, stopping at each landing. Lily carries the supplies. They reach the attic together.' }],
    next: 'shelter'
  };
  // Record higher ground only after the route check succeeds.
  delete scenes.hillArrival.location;
  scenes.hillArrival.gate = { threshold: 'routeCloses', next: 'hillCutOff' };
  scenes.hillArrival.effects = [set('location', 'hill'), { add: 'visited', value: 'hill' }, set('decisions.evacuated', true)];
  scenes.hillArrival.beats[0].text = 'Dad supports Grandma along the dry path to the nearby refuge on higher ground.';
  scenes.hillCutOff = {
    location: 'living',
    beats: [{ text: 'By the time everyone is ready for the climb, water has cut across the path. Dad stops at the back steps. They cannot reach higher ground on foot anymore.' }],
    next: 'blocked'
  };

  // Establish the unusual house layout before either attic branch relies on it.
  scenes.attic.beats.push({ text: 'Broad stairs lead into this attic. Beside a large gable window, an accessible hatch opens onto a small roof platform. It is a way out, not a sealed storage space.' });
  scenes.atticUnsafe.beats = [
    { speaker: 'Lily', text: 'The attic has the roof hatch. Can we help Grandma up there?' },
    { speaker: 'Dad', text: 'Yes. The broad stairs and the roof exit give us a way out. We’ll keep that exit clear and signal for help.' }
  ];
  scenes.blocked.choices.find(a => a.id === 'attic').label = 'Use the attic’s roof exit';
  scenes.decision.choices.find(a => a.id === 'upstairs').label = 'Help Grandma to the attic';
  scenes.stayDiscussion.beats = [
    { speaker: 'Lily', text: 'Could we help Grandma to the attic instead of making her climb the hill?' },
    { speaker: 'Mom', text: 'The stairs are broad enough for us to support her. The roof hatch gives us an exit. But the attic isn’t a promise that we’ll be safe.' },
    { speaker: 'Dad', text: 'If we go there now, there may still be time to reach the rescue post. If the path floods, we’ll have to get their attention from the house.' }
  ];
  scenes.stayDiscussion.choices.find(a => a.id === 'shelter').label = 'Move to the attic together';
  scenes.lastChance.choices.find(a => a.id === 'stay').label = 'Move to the attic together';

  scenes.shelter.location = 'attic';
  scenes.shelter.beats = [
    { text: 'Mom and Dad settle Grandma in the attic, beside the gable window and the accessible roof hatch. The small platform outside gives rescuers another way to reach them.' },
    { when: { 'routes.help': { eq: 'dry' } }, speaker: 'Dad', text: 'The path to the rescue post is still dry. Lily can come with me. Mom will stay here with Grandma. We have to go now if we’re going.' },
    { when: { 'routes.help': { ne: 'dry' } }, speaker: 'Dad', text: 'We’ve used too much time to make the trip for help and get back along the dry path. We stay together and try to reach rescuers from here.' },
    { when: { 'routes.uphill': { eq: 'flooded' } }, text: 'Below them, water moves through the house. The way out on foot is gone.' },
    { when: yes('pets.dog.following'), text: 'The dog whines beside Lily.', effect: 'whimper', petCue: 'dog' },
    { when: { 'equipment.phoneReserve': { eq: false } }, text: 'Mom tries the phone. Its screen stays black.' },
    { speaker: 'Mom', text: 'Keep the roof exit clear. Calling and signaling take time, too. The crews will have to pull back when the current gets stronger. A phone or a light won’t save us if we leave it too late.' },
    { when: { turn: { min: 9 } }, speaker: 'Dad', text: 'The rescue lights are already moving farther away. Signal now. If we stop to prepare anything else, we may miss them.' }
  ];
  scenes.shelter.choices = [
    { id: 'signal', label: 'Stay with Grandma and signal', icon: 'flashlight', next: 'rescue', costKey: 'rescueSignalCost', risk: 'Calling or signaling takes time. You need a charged phone or working flashlight before the crews pull back.' },
    { ...scenes.shelter.choices.find(a => a.id === 'wait'), label: 'Prepare the roof exit for Grandma first', risk: 'Make her transfer easier, but lose time before signaling. If you arrived late, the last reachable crew may leave.' },
    helpChoice
  ];

  scenes.helpFound = {
    location: 'hill', chapter: 4,
    effects: [set('decisions.seekingHelp', true)],
    beats: [
      { text: 'Lily and Dad reach the nearby rescue post by the still-dry path. Mom stays with Grandma in the attic.' },
      { when: yes('pets.cat.secured'), text: 'The cat’s carrier stays with Mom and Grandma.' },
      { speaker: 'Dad', text: 'My mother can’t walk. She’s in our attic with my wife. There’s a roof hatch and a platform. We need help moving her.' },
      { text: 'A rescue team gathers equipment. They need Dad to show them exactly where the house is.' }
    ],
    choices: [{ id: 'guide', label: 'Show the crew where Grandma is', next: 'helpReturn', icon: 'evacuate' }]
  };
  scenes.helpReturn = {
    location: 'attic', chapter: 4,
    effects: [set('decisions.seekingHelp', false), set('decisions.gotHelp', true)],
    beats: [
      { text: 'Lily and Dad guide the team back along the remaining dry route. Mom is still beside Grandma. The crew takes over and uses their equipment to move her safely from the house.' },
      { speaker: 'Grandma', text: 'You came back.' },
      { speaker: 'Lily', text: 'We brought help.' }
    ],
    choices: [{ id: 'together', label: 'Leave with Grandma and the crew', next: 'outcome' }]
  };

  // A dead phone cannot call; an absent or failed flashlight cannot flash a crew.
  scenes.rescue.redirect.push({ when: { turn: { min: data.timing.rescueCloses } }, next: 'missedRescue' });
  scenes.missedRescue = {
    location: 'attic',
    effects: [set('decisions.missedRescue', true)],
    beats: [
      { when: yes('equipment.phoneReserve'), text: 'Mom gets through, but the dispatcher says the nearby crews have pulled back from the stronger current. No team can reach the house now.' },
      { when: yes('equipment.flashlightWorking'), text: 'Lily flashes the working light again and again. The last rescue light keeps moving away. There is no answering beam.' },
      { text: 'The supplies still work. The time they needed is gone.' }
    ],
    next: 'strandedOutcome'
  };
  scenes.rescue.beats = [
    { when: yes('equipment.phoneReserve'), text: 'Mom reaches emergency services. She gives the address, the attic roof hatch, and Grandma’s mobility needs. The family waits for a crew.' },
    { when: yes('equipment.flashlightWorking'), text: 'Lily keeps flashing the working light through the gable window. Eventually, a rescue light turns toward the house.' },
    { text: 'The crew directs the family through the roof exit onto the platform and helps Grandma across with their equipment.' },
    { when: yes('decisions.preparedWindow'), text: 'The space they cleared makes Grandma’s transfer easier, without jolting her ankle.' },
    { when: no('decisions.preparedWindow'), text: 'The crew clears space around the roof hatch. It takes longer to help Grandma through.' }
  ];
  scenes.rescueDelay.beats = [
    { text: 'Dad clears the space around the roof hatch while Mom steadies Grandma. Getting her through will be easier now.' },
    { text: 'A rescue light passes without turning toward the house while they work.' },
    { speaker: 'Dad', text: 'The landing is shifting. If it gives way, someone could be killed. We need to signal now.' }
  ];
  scenes.unlitRescue.beats = [
    { text: 'There is no working flashlight, and Mom’s phone is dead. Lily cannot flash a signal or make a call.' },
    { text: 'A rescue light sweeps past the gable window without stopping. The roof exit is there, but Grandma cannot get down to safety without help.' },
    { speaker: 'Mom', text: 'We can try the bright blanket and call out. But in this darkness and rain, they may not see or hear us.' }
  ];
  scenes.unlitRescue.choices.find(a => a.id === 'cloth').risk = 'Try to attract attention without a light. Being seen is uncertain.';
  scenes.clothRescue = {
    location: 'attic',
    effects: [set('decisions.triedBlanket', true)],
    beats: [{ text: 'They hold the bright blanket at the gable window and call out. No answering light turns. In the dark and rain, the blanket is not enough to make the passing crew see them.' }],
    next: 'strandedOutcome'
  };
  scenes.strandedOutcome = {
    location: 'attic', chapter: 5,
    effects: [set('decisions.stranded', true)],
    beats: [
      { text: 'They are together in the attic, but still trapped. The roof exit remains clear. Grandma cannot leave without assistance, and no rescue crew can reach them.' },
      { speaker: 'Lily', text: 'Do they know we’re here?' },
      { text: 'Mom holds her hand. Outside, the rain continues. What happens after this moment remains unknown.' }
    ],
    choices: [{ id: 'holdOn', label: 'Stay beside Grandma', next: 'ending' }]
  };

  // Retell what happened on this route, not an escape that was only attempted.
  for (const beat of scenes.legend.beats) {
    if (beat.when?.['decisions.evacuated']?.ne === true) {
      beat.when['decisions.gotHelp'] = { ne: true };
      beat.text = 'We stayed with Grandma in the attic. The roof exit gave us a way for rescuers to reach us, but we still had to make them see us.';
    }
    if (beat.when?.['decisions.treated']) beat.text = 'Grandma scraped her hand when her ankle gave way. Mom used the kit before we helped her into the attic.';
    if (beat.when?.['decisions.preparedWindow']) beat.text = 'We cleared space around the roof exit for Grandma. A rescue light passed while we worked. I still remember how far away it looked.';
    if (beat.when?.['decisions.bracedGrandma'] && beat.when?.['decisions.evacuated']?.ne === true) {
      beat.text = 'We supported Grandma’s ankle, but we never took the hill path. We helped her into the attic instead.';
    }
  }
  scenes.legend.beats.splice(-5, 0,
    { when: yes('decisions.ankleFailed'), speaker: 'Older Lily', text: 'We tried to leave, but Grandma’s ankle gave way before we got off the back steps. We couldn’t carry her up the hill. That was when the plan changed.' },
    { when: yes('decisions.gotHelp'), speaker: 'Older Lily', text: 'Dad and I went for help while Mom stayed with Grandma. We reached the rescue post before the path flooded, then showed the crew the way back.' }
  );
}

if (typeof module !== 'undefined') module.exports = configureRescueBranches;
else configureRescueBranches(SURVIVAL);
