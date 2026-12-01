# Three Knocks

A small HTML/CSS/JavaScript interactive fiction prototype inspired by Makayla's climate fiction pitch. The first chapter depicts a fictional family during Hurricane Helene.

## Run locally

Play online: https://makayla-chou.github.io/three-knocks/

GitHub Pages automatically publishes `dist/` whenever changes are pushed to `main`.

Open `dist/index.html` in any modern browser, or serve `dist/` with a static web server. No npm packages or framework required.

## Edit the story

- `dist/story.js` — characters and dialogue beats. Add a beat with `speaker`, `text`, and `scene`. Omit `speaker` for narration. Use `scene: 'dark'` for the blackout. The optional `effect: 'knocks'` plays the sound when audio is enabled.
- `dist/assets/` — room backgrounds and transparent character portraits extracted from the pitch slides.
- `dist/styles.css` — the game layout, dialogue styling, and responsive presentation.
- `dist/game.js` — the start screen, dialogue advancement, replay, keyboard controls, and optional synthesized sound.

Choose **Begin story**, then **Continue** to read one complete beat at a time. **Back** revisits the previous beat, **Restart** returns to the first beat, and **Play again** replays the chapter. The right and left arrow keys also move forward and back. Space or Enter activates the focused button. The story never advances automatically. Sound is optional and starts muted.

The next development step is a second chapter containing choices, using the three possible explanations of the knocks from the pitch. This prototype intentionally stops before the retelling.
