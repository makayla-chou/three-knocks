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
  { speaker:'Lily', text:'Momma, I’m scared.', scene:'light' },
  { speaker:'Mom', text:'Come over and sit with Grandma and me.', scene:'light' },
  { speaker:'Lily', text:'Momma, I’ve never heard the rain this loud.', scene:'light' },
  { speaker:'Grandma', text:'These mountains are as old as time. They’ll stand tall!', scene:'light' },
  { speaker:'Lily', text:'Is Dad back yet? I’m worried…', scene:'light' },
  { text:'Dad enters through the side door, dripping wet.', scene:'light' },
  { speaker:'Dad', text:'The rain’s getting worse. I could barely see the road.', scene:'light' },
  { text:'Knock. Knock. Knock.', scene:'light', effect:'knocks' },
  { text:'The lights flicker. Then, nothing.', scene:'dark', effect:'blackout' },
  { speaker:'Lily', text:'Is that someone trapped in the rain?', scene:'dark' },
  { speaker:'Dad', text:'Stay here, Lily. We don’t know what’s out there.', scene:'dark' }
];

// This is the handoff from the introduction to the interactive scene graph.
const STORY_HANDOFF = 'blackout';
