# Three Knocks

A lightweight, guided narrative adventure about Lily’s family during Hurricane Helene on September 27, 2024. The original opening dialogue, artwork, and optional audio are preserved. The old time-jump and retelling teaser were removed so the blackout hands directly into play. Decisions about pets, keepsakes, investigations, and delay shape the family’s escape and Lily’s later retelling. The source of the knocks stays unknown.

## Run

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. No build step, npm packages, or framework is needed. Opening `dist/index.html` directly also works. GitHub Pages publishes `dist/` when changes are pushed to `main`.

## Play

Begin story reads the original introduction. Continue advances one dialogue beat. After the blackout, speech bubbles above Mom, Dad, and Grandma invite conversation. Talking to Mom introduces the flashlight task and opens the kitchen transition. Each small scene offers at most three relevant choices, over the artwork: speech bubbles on character sprites, small icons for objects, and short text choices in the dialogue panel. Reading and required room transitions do not advance the storm. Optional investigations, collecting extra belongings, and asking for more time can advance it. Dialogue and the environment communicate worsening conditions; counters and detailed status panels stay hidden.

The dog can follow Lily. Pet sprites appear in the dialogue portraits for animal sound cues and beside Lily while she speaks after comforting the dog or coaxing/securing the cat. They do not float in the room or accompany other speakers. Leaving the cat after coaxing removes her companion portrait; sound cues remain visible with audio muted. The cat can be secured in a carrier that Mom carries independently of Lily’s three-item bag. Optional searches and keepsakes can be skipped. The photograph branch occurs before the emergency warning, and only when there is still time. Once danger is established, the family can leave immediately while the uphill route is dry. A final pet search is limited to one nearby animal and is refused if conditions have become unsafe. Missing pets’ fates remain unknown.

The survival outcomes are **Higher Ground**, **Above the Water**, and **One Voice Missing**. The last is a fatal family-loss branch: repeated deliberate delays in signaling, after an explicit warning that the landing could collapse, can result in Grandma’s death. Acting on the warning still allows survival without any particular item. Pets, the stuffed animal, the photograph, and Grandma’s creek story add conditional outcome/epilogue dialogue. The attic can be visited early to inspect the trunk; it is explicitly refused as a flood shelter. Evacuation and rescue never require crossing floodwater.

The compact **Your bag** button opens carried items. At a live decision, setting down an item makes space without advancing time. Dropped objects are left behind and cannot be recovered in this guided flow. At three items, further collection is disabled; skipping is always available. The kitchen reveals two supplies at a time: flashlight/batteries, then radio/first aid kit. Click an icon to inspect an object, then choose whether to take it. Finishing the supplies reveals the dog, followed by an optional window observation. The flashlight brightens dark rooms but fails in the bedroom. Spare batteries are consumed to restore it and free a slot; without them, Lily can search in darkness (two turns instead of a free battery replacement), or use Mom’s last phone charge. The latter removes the ability to call for help during rescue. Without a working flashlight and charged phone, a rescue boat misses the house and the family must actively signal with a bright blanket. That remains a safe fallback when acted on promptly. The radio delivers a warning earlier, before the attic branch, and opens immediate evacuation. Without a radio, the family discusses the flood and may investigate the attic before the later phone warning. A first aid kit can be used on Grandma’s scraped palm during evacuation; without it, Dad helps her reach assistance.

Progress saves automatically in browser storage, including unread dialogue. Resume saved game continues after reloading. Restart and Play again begin at the original introduction. This revised story uses a version 4 save under `three-knocks-stakes-v4`; earlier saves are not loaded because their scenes no longer exist. They are not deleted.

Right Arrow reads the next beat; Left Arrow and **Back** review previously displayed text throughout the game. Review is read-only: choices, character hotspots, and inventory actions are hidden, no sound or lightning effects replay, and no engine transition or effect runs. **Next text** moves through the log; **Return to current scene** restores the live decision or unread line. Reading to the newest logged line does not advance the live story. The dialogue log saves with the playthrough. Older saves without a log start recording from the point resumed; unseen or unrecorded dialogue is never reconstructed as history. Space/Enter activate the focused button. Escape closes the bag. Sound starts muted. Ambient rain, knocks, and short synthesized pet cues are optional; no timers advance the game.

## Edit the story

- `dist/story.js`: opening dialogue, character definitions (including Older Lily), and `STORY_HANDOFF`, the first interactive scene ID. The old hours-later beat and ending teaser have been removed from the introduction.
- `dist/survival.js`: guided scene graph, dialogue, conditional choices, items, locations, and icon mappings.
- `dist/engine.js`: persistent state, requirements, effects, capacity, time, route availability, and scene transitions. No DOM dependencies.
- `dist/game.js`: dialogue, sprites, choices, inventory, saves, keyboard input, and audio.
- `dist/styles.css`: original visual system plus compact guided choices, pets, lighting, and storm effects.
- `dist/assets/library.json`: asset catalog. Icons and supplied artwork are preserved unchanged.

A scene uses this format:

```js
example: {
  location: 'kitchen',
  beats: [
    { speaker: 'Lily', text: 'Something is under the table.' },
    { when: { 'pets.dog.following': { eq: true } }, text: 'The dog stays close.' }
  ],
  choices: [
    { id: 'comfort', label: 'Comfort him', pet: 'dog',
      effects: [{ set: 'pets.dog.following', value: true }], next: 'return' },
    { id: 'leave', label: 'Leave him alone', next: 'return' }
  ]
}
```

Scene `beats` display one at a time. A scene’s optional `next` transitions automatically after its dialogue; `choices` wait for the player. Keep choices to three or fewer, including disabled collection options. Scene `redirect` entries use `{ when, next }`; the first matching one redirects before scene effects/dialogue. Scene `location` and `chapter` update state; `fade: true` hides the environment behind a black transition. Speakers without an existing sprite use text only; Older Lily reuses Lily’s portrait.

Choice `risk` adds a short visible consequence description with an accessible description; it does not reveal hidden state. Choice `costKey` reads a named cost from `SURVIVAL.timing` (for example `darkSearchCost: 2`). Choice `cost` defaults to zero. Use it only for optional activities or deliberate delay. Choice `require` and beat `when`/`also` support dotted state paths with `eq`, `ne`, `includes`, `min`, `max`, and `invert`. Multiple requirements are ANDed. Choice `requireAny` is an OR list. `once: true` hides a choice after it has been used in that scene. `give` on a choice enforces bag capacity. Effects support `{ increment: 'decisions.rescueDelays', value: 1 }`, `{ remove: 'batteries' }` for consumables, `{ set: 'path', value }`, `{ add: 'knowledge', value: 'clue' }`, and `{ give: 'itemId' }`. Enter effects run once per scene entry, so keep additions idempotent.

Dialogue history is presentation data stored beside `state` and `pending`; it contains only text/portrait cues that were actually displayed. It is never applied back to game state. State retains time, severity, chapter, current scene/location, inventory, family status, pets, visited rooms, clues, decisions, completed actions, events, routes, and decision history. Required transitions do not add turns. Configure narrative thresholds in `SURVIVAL.timing`: `routeCloses` (9), `atticCloses` (6), and `phoneWarningDelay` (2). Reading, required transitions, and supply inspection/collection are free. The later phone warning advances the storm by the configured delay as a major story event; the radio warning does not. Optional window observation, dark searching, coaxing the cat, keepsakes, attic searches, and deliberate delay can add time. Considering the preparation options is free. Performing a concrete pet-retrieval or ankle-support task costs two turns. Preparing Grandma’s ankle prevents her fall on the climb, but the dry route can close while the family works. Leaving immediately preserves time but may leave a pet behind and takes Grandma onto the slope without that support. Staying upstairs avoids the climb and relies on rescue. Preparing the window makes Grandma’s transfer safer but can cost the first passing rescue opportunity; keeping her warm before signaling creates another delay. A scene `gate: { threshold: 'atticCloses', next: 'phoneWarning' }` skips the attic when time is short. `advanceStorm: 'phoneWarningDelay'` advances the storm only when entering that story event. These are narrative thresholds, not a real-world flood model.

Choice `character` anchors a speech bubble above the matching character sprite, and `physical: true` uses a compact item icon for inspection. Choice `icon` resolves through `SURVIVAL.ui.icons`; `pet` uses the supplied dog/cat sprite. `object` uses a matching `*-placeholder.svg` asset. Carrier, trunk, photograph, and stuffed-animal icons are clearly named replacement placeholders created as simple SVGs; replace them with your pixel artwork when available. All nine supplied pixel icons are in `assets/icons/`. Living room light/dark, kitchen, bedroom, and attic artwork remain in their original files. Upstairs and higher-ground scenes still reuse the shared stage pending dedicated artwork.

The attic letter is fictional family folklore written for this game. Discovering it, calling Grandma, and investigating the sound add independent conditional memories to the epilogue. Photo knowledge is recorded even when the photo stays in the trunk. Suggesting staying inside allows reconsideration while the path is still safe. Once it closes, adults refuse further searches, and the attic remains unsuitable as a shelter. Sheltering no longer guarantees an automatic rescue: signal promptly, or knowingly risk another delay. Preparation and care compete with signaling. The danger of further delay is warned in dialogue and on its choice label; a second delay can cause the fatal collapse. Deceased status persists through saves and the epilogue, and the outcome never claims everyone survived that branch.

## Verify

```sh
node tests/engine.test.cjs
```

Checks cover free required transitions, optional-time progression, pets, full bags, photograph knowledge without keeping the photo, late rescue refusal, route closures, attic refusal, both endings, serializable saves, the fatal ending, phone depletion, improvised signals, repeated rescue delays, a matched battery/no-battery escape comparison, and 750 deterministic generated playthroughs with no dead ends or more than three choices. Browser checks also cover complete dialogue chains, sprites and icons, save/resume, the bag, mobile widths, and runtime errors. Read-only history checks compare the complete saved payload before and after Back/Next/Return, attempt a stale choice click while reviewing, verify consumed batteries cannot be restored, and check resume and mobile layout.
