// Opening dialogue, followed by the room-by-room scenes in survival.js.
// Keep the first knocks and blackout here; later warnings and the legend belong to their scenes.
// A beat is one click/keypress in the story.
// Available scene values: "light" and "dark".
// A missing speaker is narration. Sprites live in assets/.
const CHARACTERS = {
  Lily: { sprite: 'lily.png' },
  Mom: { sprite: 'mom.png' },
  Grandma: { sprite: 'grandma.png' },
  Dad: { sprite: 'dad.png' },
  'Older Lily': { sprite: 'lily.png' } // Reuse Lily’s art until an older portrait is supplied.
};
const STORY = [
  { text:'For a little while, the living room is all lamplight and music. James Taylor’s “Carolina in My Mind” plays from a small speaker.', scene:'light', music:'carolina' },
  { speaker:'Lily', text:'Grandma, is this your song again?', scene:'light', music:'carolina' },
  { speaker:'Grandma', text:'Our song. You used to fall asleep before it finished.', scene:'light', music:'carolina' },
  { speaker:'Dad', text:'Now she stays awake long enough to complain.', scene:'light', music:'carolina' },
  { speaker:'Lily', text:'I’m not complaining!', scene:'light', music:'carolina' },
  { speaker:'Mom', text:'Then come here. Show your dad how it’s done.', scene:'light', music:'carolina' },
  { text:'Lily stands on Dad’s slippers. Mom takes Grandma’s hands. They sway in the little space between the sofa and the coffee table.', scene:'light', music:'carolina' },
  { speaker:'Dad', text:'You’re doing all the dancing. I’m just the floor.', scene:'light', music:'carolina' },
  { speaker:'Lily', text:'A very wobbly floor.', scene:'light', music:'carolina' },
  { speaker:'Grandma', text:'That’s your father, all right.', scene:'light', music:'carolina' },
  { text:'Mom laughs. Lily leans against Dad, letting his feet carry hers. Nobody is in a hurry to sit down.', scene:'light', music:'carolina' },
  { text:'The song ends. A loose shutter knocks against the covered back porch. Beyond the glass, the rain is getting louder.', scene:'light' },
  { speaker:'Dad', text:'I’ll fasten that. Stay warm, you three.', scene:'light' },
  { text:'Dad takes a towel and steps onto the covered porch. Lily stays beside Mom and Grandma, listening for him to come back.', scene:'light' },
  { speaker:'Lily', text:'Momma, I’m scared.', scene:'light' },
  { speaker:'Mom', text:'Come over and sit with Grandma and me.', scene:'light' },
  { speaker:'Lily', text:'Momma, I’ve never heard the rain this loud.', scene:'light' },
  { speaker:'Grandma', text:'These mountains are as old as time. They’ll stand tall!', scene:'light' },
  { speaker:'Lily', text:'Is Dad back yet? I’m worried…', scene:'light' },
  { text:'Dad enters through the side door, dripping wet.', scene:'light' },
  { speaker:'Dad', text:'The shutter’s fastened. The rain’s getting worse.', scene:'light' },
  { text:'Knock. Knock. Knock.', scene:'light', effect:'knocks' },
  { text:'The lights flicker. Then, nothing.', scene:'dark', effect:'blackout' },
  { speaker:'Lily', text:'Is that someone trapped in the rain?', scene:'dark' },
  { speaker:'Dad', text:'Stay here, Lily. We don’t know what’s out there.', scene:'dark' }
];

// This is the handoff from the introduction to the interactive scene graph.
const STORY_HANDOFF = 'blackout';
