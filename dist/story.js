// Add new dialogue lines here. A beat is one click/keypress in the story.
// Available scene values: "light" and "dark".
// A missing speaker is narration. Sprites live in assets/.
const CHARACTERS = {
  Lily: { sprite: 'lily.png' },
  Mom: { sprite: 'mom.png' },
  Grandma: { sprite: 'grandma.png' },
  Dad: { sprite: 'dad.png' }
};
const STORY = [
  { speaker:'Lily', text:'Momma, I’m scared.', scene:'light', alert:true },
  { speaker:'Mom', text:'Come over and sit with Grandma and me.', scene:'light' },
  { speaker:'Lily', text:'Momma, the whole yard is covered in water.', scene:'light' },
  { speaker:'Grandma', text:'These mountains are as old as time. They’ll stand tall!', scene:'light' },
  { speaker:'Lily', text:'Is Dad back yet? I’m worried…', scene:'light' },
  { text:'Dad enters through the side door, dripping wet.', scene:'light' },
  { speaker:'Dad', text:'The water came so fast. I was almost trapped.', scene:'light' },
  { text:'Knock. Knock. Knock.', scene:'light', effect:'knocks' },
  { text:'The lights flicker. Then, nothing.', scene:'dark', effect:'blackout' },
  { speaker:'Lily', text:'Is that someone trapped in the rain?', scene:'dark' },
  { speaker:'Dad', text:'Stay here, Lily. We don’t know what’s out there.', scene:'dark' },
  { text:'It continues raining for hours. The river has swallowed the ground.', scene:'dark' },
  { text:'Years from now, someone will ask Lily to tell this story. What will she remember about the three knocks?', scene:'dark', end:true }
];
