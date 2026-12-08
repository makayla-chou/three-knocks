/* Browser presentation for the data-driven guided story. */
(() => {
  const $ = id => document.getElementById(id);
  const scene = $('scene'), dialogue = $('dialogue'), portrait = $('portrait');
  const SAVE_KEY = 'three-knocks-stakes-v4';
  const ENDINGS_KEY = 'three-knocks-endings-v1';
  const endings = [
    { id: 'higher', title: 'Higher Ground' },
    { id: 'above', title: 'Above the Water' },
    { id: 'help', title: 'Help Brought Home' },
    { id: 'stranded', title: 'Still Waiting' },
    { id: 'loss', title: 'One Voice Missing' }
  ];
  let discovered = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(ENDINGS_KEY));
    if (Array.isArray(saved)) discovered = new Set(saved.filter(id => endings.some(ending => ending.id === id)));
  } catch {}
  function renderEndings() {
    $('ending-count').textContent = `Endings discovered · ${discovered.size} / ${endings.length}`;
    $('ending-marks').replaceChildren();
    $('ending-list').replaceChildren();
    for (const [index, ending] of endings.entries()) {
      const found = discovered.has(ending.id);
      const mark = document.createElement('span');
      mark.textContent = found ? '✓' : '·';
      mark.className = found ? 'is-discovered' : '';
      $('ending-marks').append(mark);
      const row = document.createElement('li');
      row.className = found ? 'is-discovered' : '';
      row.textContent = found ? `✓ ${ending.title}` : `□ Ending ${index + 1} · Undiscovered`;
      $('ending-list').append(row);
    }
  }
  function recordEnding() {
    if (state?.phase !== 'ending' || pending.length) return;
    const ending = GameEngine.ending(state);
    if (discovered.has(ending.id)) return;
    discovered.add(ending.id);
    let saved = true;
    try { localStorage.setItem(ENDINGS_KEY, JSON.stringify([...discovered])); }
    catch { saved = false; }
    renderEndings();
    $('ending-announcement').textContent = `Ending discovered: ${ending.title}. ${discovered.size} of ${endings.length} endings discovered.`
      + (saved ? '' : ' Saving is unavailable; this checklist will last while the page is open.');
  }
  renderEndings();
  let index = 0, started = false, state = null, pending = [], soundOn = false;
  let readLog = [], reviewIndex = null, liveBeatId = 0, recordedBeatId = -1;
  let decisionNotice = null;
  let bagSwap = null;
  let audio, rainSource, rainVolume, activeKnocks = [];
  const openingMusic = $('opening-music');
  openingMusic.volume = .35;
  function syncOpeningMusic() {
    const familyMoment = started && !state && STORY[index]?.music === 'carolina';
    if (rainVolume) rainVolume.gain.value = familyMoment ? .025 : .19;
    if (familyMoment && soundOn && reviewIndex === null) {
      if (openingMusic.paused) openingMusic.play().catch(error => {
        if (error.name === 'NotAllowedError') feedback('Turn sound off and on to start the opening music.');
      });
    } else {
      openingMusic.pause();
      if (!familyMoment) openingMusic.currentTime = 0;
    }
  }
  openingMusic.addEventListener('error', () => feedback('The opening music could not load. You can keep reading.'));
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ state, pending, readLog, decisionNotice })); }
    catch { $('save-status').textContent = 'Saving is unavailable. Keep this page open to continue.'; }
  }
  function button(label, fn) {
    const el = document.createElement('button'); el.type = 'button'; el.textContent = label; el.addEventListener('click', fn); return el;
  }
  function showBeat(beat, effects = true) {
    stopKnocks();
    const room = state && SURVIVAL.locations[state.location];
    $('room-location').hidden = !room?.background;
    if (room?.background) { $('room-location').src = 'assets/' + room.background; $('room-location').alt = `Pixel-art ${room.name.toLowerCase()} during the storm.`; }
    scene.classList.toggle('blackout', !!state || beat.scene === 'dark');
    $('dark-status').hidden = !!state || beat.scene !== 'dark';
    $('warning').classList.toggle('fade', !beat.alert);
    $('warning').setAttribute('aria-hidden', String(!beat.alert));
    paintDialogue(beat);
    if (recordedBeatId !== liveBeatId) {
      readLog.push({ beat: { ...beat }, pets: Array.from($('pet-portraits').children).map(img => img.className.slice(4)) });
      recordedBeatId = liveBeatId;
      $('back').disabled = readLog.length < 2;
      if (state) persist();
    }
    scene.classList.remove('flash');
    if (effects && beat.effect === 'blackout') { void scene.offsetWidth; scene.classList.add('flash'); }
    if (effects && soundOn) {
      if (beat.text === 'KNOCK.') playKnocks(1);
      else if (beat.effect === 'knocks') playKnocks();
      else if (['whimper', 'bark', 'growl', 'scratch', 'meow'].includes(beat.effect)) petSound(beat.effect);
    }
  }
  function paintDialogue(beat, petSnapshot = null) {
    const character = CHARACTERS[beat.speaker];
    dialogue.classList.toggle('narration', !character);
    $('speaker').textContent = beat.speaker || (state?.chapter === 6 ? 'MANY YEARS LATER' : 'THE STORM');
    portrait.hidden = !character;
    if (character) { portrait.src = 'assets/' + character.sprite; portrait.alt = beat.speaker; }
    renderPets(beat, petSnapshot);
    $('line').textContent = beat.text;
    $('announcement').textContent = (beat.speaker ? beat.speaker + ': ' : '') + beat.text;
  }
  function renderPets(beat, petSnapshot = null) {
    const pets = $('pet-portraits');
    pets.replaceChildren();
    dialogue.classList.remove('has-pets');
    if (petSnapshot === null && (!state || state.chapter === 6)) return;
    const petCue = beat.petCue || (['whimper', 'bark', 'growl'].includes(beat.effect) ? 'dog' : ['scratch', 'meow'].includes(beat.effect) ? 'cat' : null);
    const cues = beat.pets || (petCue ? [petCue] : []);
    for (const pet of ['dog', 'cat']) {
      const accompanying = state && (pet === 'dog' ? state.pets.dog.following : !state.decisions.seekingHelp && (state.pets.cat.secured || state.pets.cat.comforted));
      const present = petSnapshot !== null ? petSnapshot.includes(pet) : cues.includes(pet) || beat.speaker === 'Lily' && accompanying;
      if (!present) continue;
      const img = document.createElement('img'); img.src = `assets/${pet}.png`;
      img.alt = cues.includes(pet) ? `The ${pet} makes a sound.` : `The ${pet} is with Lily.`;
      img.className = 'pet-' + pet; pets.append(img);
    }
    dialogue.classList.toggle('has-pets', pets.childElementCount > 0);
  }
  function iconFor(a) { return a.icon ? SURVIVAL.ui.icons[a.icon] : a.pet ? `${a.pet}.png` : a.object ? `icons/${a.object}-placeholder.svg` : null; }
  function choice(a) {
    const select = (replaceItem = null) => {
      if (reviewIndex !== null) return;
      if (a.full && replaceItem === null) {
        bagSwap = { action: a, select };
        renderBag(); $('bag-dialog').showModal();
        return;
      }
      const before = [...state.inventory];
      const item = SURVIVAL.scenes[state.scene].choices?.find(c => c.give)?.give;
      const result = GameEngine.act(state, a.id, SURVIVAL, replaceItem);
      if (!result) return;
      if (replaceItem !== null) $('bag-dialog').close();
      const collected = state.inventory.find(item => !before.includes(item));
      if (collected) feedback('Collected ' + SURVIVAL.items[collected].name);
      else if (before.includes('batteries') && !state.inventory.includes('batteries')) feedback('Batteries replaced.');
      decisionNotice = collected ? 'Take ' + SURVIVAL.items[collected].name
        : a.id === 'leave' && item ? 'Leave ' + SURVIVAL.items[item].name
        : a.physical ? 'Inspect ' + a.label : a.label;
      pending = result; liveBeatId++; persist(); render(); focusNext();
    };
    const el = button('', () => select());
    if (a.physical) el.classList.add('physical-item');
    const icon = iconFor(a);
    if (icon) { const img = document.createElement('img'); img.src = 'assets/' + icon; img.alt = ''; el.append(img); el.classList.add('object-choice'); }
    const label = document.createElement('span'); label.textContent = a.label + (a.full ? ' · Swap item' : ''); el.append(label);
    if (a.risk) {
      const risk = document.createElement('small'); risk.className = 'choice-risk'; risk.textContent = a.risk;
      risk.id = `risk-${state.scene}-${a.id}`; label.append(risk);
      el.setAttribute('aria-label', a.label); el.setAttribute('aria-describedby', risk.id);
    }
    if (a.full) { el.title = 'Choose an item in your bag to replace.'; el.setAttribute('aria-haspopup', 'dialog'); }
    return el;
  }
  function render({ effects = true } = {}) {
    if (reviewIndex !== null) return renderReview();
    recordEnding();
    syncOpeningMusic();
    $('history-label').hidden = true; $('return-live').hidden = true;
    $('decision-notice').hidden = !decisionNotice || !state || state.phase === 'ending';
    $('decision-label').textContent = decisionNotice || '';
    $('choices').replaceChildren();
    $('scene-interactions').replaceChildren();
    $('game').classList.toggle('guided', !!state);
    const storm = state ? GameEngine.stormStatus(state) : null;
    $('storm-status').hidden = !storm;
    if (storm) {
      $('storm-status').dataset.level = storm.level;
      $('storm-label').textContent = storm.label;
    }
    const chapter = state?.chapter || 1;
    $('scene-location').textContent = state ? SURVIVAL.locations[state.location].name.toUpperCase() : 'WESTERN NORTH CAROLINA';
    document.querySelector('.chapter-number').textContent = String(chapter).padStart(2, '0');
    document.querySelector('.chapter-label').textContent = SURVIVAL.chapters[chapter - 1].toUpperCase();
    $('back').hidden = false; $('back').disabled = readLog.length < 2;
    const value = state ? chapter : index + 1, max = state ? 6 : STORY.length;
    $('progress-label').textContent = state ? `CHAPTER ${chapter} / 6` : `${index + 1} / ${STORY.length}`;
    $('progress').setAttribute('aria-valuemax', max); $('progress').setAttribute('aria-valuenow', value);
    $('progress-fill').style.width = value / max * 100 + '%';
    if (!state) {
      $('bag-toggle').hidden = true;
      scene.classList.remove('storm-active', 'storm-ended', 'memory-scene', 'has-flashlight'); delete scene.dataset.flood;
      showBeat(STORY[index], effects); $('next').hidden = false;
      $('next-label').textContent = 'Continue';
      return;
    }
    scene.dataset.flood = state.flood;
    scene.classList.add('storm-active'); scene.classList.toggle('storm-ended', state.chapter >= 5);
    scene.classList.toggle('has-flashlight', state.inventory.includes('flashlight') && state.equipment.flashlightWorking && state.chapter < 5);
    scene.classList.toggle('memory-scene', !!SURVIVAL.scenes[state.scene].fade);
    $('bag-toggle').hidden = state.chapter === 6 || state.phase === 'ending';
    $('bag-toggle').textContent = 'Your bag · ' + state.inventory.length + ' / ' + GameEngine.BAG_CAPACITY;
    $('next').hidden = pending.length === 0;
    $('next-label').textContent = 'Continue';
    document.querySelector('.keyboard-hint').textContent = pending.length ? 'Continue to read' : 'Choose what Lily does';
    if (pending.length) showBeat(pending[0], effects);
    else if (state.phase === 'ending') {
      paintDialogue({ text: 'THREE KNOCKS' });
      $('speaker').textContent = GameEngine.ending(state).title.toUpperCase();
      $('choices').append(button('Play again', startStory));
    } else {
      // Restore the live text after reviewing history without re-entering a scene.
      const last = readLog.at(-1); if (last) paintDialogue(last.beat, last.pets);
      const actions = GameEngine.available(state, SURVIVAL);
      for (const a of actions) {
        if (a.character) {
          const el = choice(a); el.classList.add('character-hotspot'); el.setAttribute('aria-label', a.label);
          el.replaceChildren();
          const bubble = document.createElement('img'); bubble.src = 'assets/' + SURVIVAL.ui.icons.talk; bubble.alt = ''; bubble.className = 'speech-bubble';
          const sprite = document.createElement('img'); sprite.src = 'assets/' + CHARACTERS[a.character].sprite; sprite.alt = ''; sprite.className = 'hotspot-sprite';
          const name = document.createElement('span'); name.textContent = a.character; el.append(bubble, sprite, name);
          $('scene-interactions').append(el);
        } else $('choices').append(choice(a));
      }
    }
  }
  function focusNext() { (reviewIndex !== null || pending.length ? $('next') : $('choices').querySelector('button:not(:disabled)') || $('scene-interactions').querySelector('button'))?.focus({ preventScroll: true }); }
  function settle() {
    // Required scene transitions never advance time and never need a menu click.
    for (let i = 0; !pending.length && i < 25; i++) {
      const next = GameEngine.advance(state, SURVIVAL);
      if (next === null) break;
      pending = next;
    }
  }
  function startStory() {
    bagSwap = null;
    openingMusic.pause(); openingMusic.currentTime = 0;
    if ($('bag-dialog').open) $('bag-dialog').close();
    started = true; state = null; pending = []; index = 0;
    readLog = []; reviewIndex = null; liveBeatId = 0; recordedBeatId = -1;
    decisionNotice = null;
    try { localStorage.removeItem(SAVE_KEY); } catch {}
    $('title-screen').hidden = true; $('resume').hidden = true;
    $('game').classList.remove('is-start'); dialogue.hidden = false;
    render(); focusNext();
  }
  function advance() {
    if (reviewIndex !== null) {
      if (reviewIndex < readLog.length - 1) { reviewIndex++; renderReview(); }
      else returnToLive();
      return;
    }
    if (!started) return startStory();
    if (!state) {
      if (index < STORY.length - 1) index++;
      else { state = GameEngine.create(SURVIVAL); pending = GameEngine.enter(state, STORY_HANDOFF, SURVIVAL); persist(); }
    } else {
      if (!pending.length) return;
      decisionNotice = null;
      pending.shift(); settle(); persist();
    }
    liveBeatId++; render(); focusNext();
  }
  function renderReview() {
    stopKnocks();
    openingMusic.pause();
    $('choices').replaceChildren(); $('scene-interactions').replaceChildren();
    $('bag-toggle').hidden = true; $('history-label').hidden = false;
    $('storm-status').hidden = true;
    $('decision-notice').hidden = true;
    $('history-label').textContent = 'EARLIER DIALOGUE · READ ONLY';
    $('return-live').hidden = false; $('back').hidden = false; $('back').disabled = reviewIndex === 0;
    const entry = readLog[reviewIndex]; paintDialogue(entry.beat, entry.pets);
    $('next').hidden = false;
    $('next-label').textContent = reviewIndex < readLog.length - 1 ? 'Next text' : 'Return to game';
    document.querySelector('.keyboard-hint').textContent = 'Your decisions are unchanged';
  }
  function returnToLive() { reviewIndex = null; render({ effects: false }); focusNext(); }
  function back() {
    if (!started || readLog.length < 2) return;
    reviewIndex = reviewIndex === null ? readLog.length - 2 : Math.max(0, reviewIndex - 1);
    renderReview();
    if ($('back').disabled) $('next').focus({ preventScroll: true });
  }
  $('return-live').addEventListener('click', returnToLive);
  $('begin').addEventListener('click', startStory); $('restart').addEventListener('click', startStory);
  $('next').addEventListener('click', advance); $('back').addEventListener('click', back);
  function renderBag() {
    $('inventory').replaceChildren();
    const overCapacity = state.inventory.length > GameEngine.BAG_CAPACITY;
    $('bag-help').textContent = overCapacity ? 'Your saved bag has too many items. Set one down to continue. No time passes.'
      : bagSwap ? 'Make room for ' + SURVIVAL.items[bagSwap.action.give].name + '. Choose what to replace. The replaced item is left behind and cannot be recovered. Close to keep your bag unchanged.'
      : 'Carry two items. To switch one out, choose a new item in the scene, then pick what to replace. The pet carrier travels with Mom.';
    $('close-bag').disabled = overCapacity;
    if (!state.inventory.length) $('inventory').textContent = 'Your bag is empty.';
    for (const item of state.inventory) {
      const el = button((bagSwap ? 'Replace ' : 'Set down ') + SURVIVAL.items[item].name, () => {
        if (reviewIndex !== null) return;
        if (bagSwap) { bagSwap.select(item); return; }
        GameEngine.drop(state, item); persist(); renderBag(); render();
      });
      el.disabled = !bagSwap && !overCapacity && (pending.length > 0 || state.chapter >= 4);
      const path = SURVIVAL.ui.icons[item];
      if (path) { const img = document.createElement('img'); img.src = 'assets/' + path; img.alt = ''; el.prepend(img); }
      $('inventory').append(el);
    }
  }
  $('bag-toggle').addEventListener('click', () => { if (reviewIndex !== null) return; bagSwap = null; renderBag(); $('bag-dialog').showModal(); });
  $('bag-dialog').addEventListener('close', () => { bagSwap = null; });
  $('close-bag').addEventListener('click', () => $('bag-dialog').close());
  $('help-toggle').addEventListener('click', () => $('help-dialog').showModal());
  $('close-help').addEventListener('click', () => $('help-dialog').close());
  $('bag-dialog').addEventListener('cancel', e => { if (state?.inventory.length > GameEngine.BAG_CAPACITY) e.preventDefault(); });
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved?.state?.version === 4 && SURVIVAL.scenes[saved.state.scene] && Array.isArray(saved.pending)) {
      $('resume').hidden = false;
      $('resume').addEventListener('click', () => {
        state = saved.state; pending = saved.pending; started = true; GameEngine.sync(state);
        decisionNotice = typeof saved.decisionNotice === 'string' ? saved.decisionNotice : null;
        readLog = Array.isArray(saved.readLog) ? saved.readLog : []; reviewIndex = null;
        liveBeatId = 0; recordedBeatId = readLog.length ? 0 : -1;
        $('title-screen').hidden = true; $('game').classList.remove('is-start'); dialogue.hidden = false;
        if (!pending.length) settle();
        if (!pending.length) {
          const previous = SURVIVAL.scenes[state.scene].beats?.filter(b => GameEngine.matches(state, b.when) && GameEngine.matches(state, b.also)).at(-1);
          if (readLog.length) paintDialogue(readLog.at(-1).beat, readLog.at(-1).pets);
          else if (previous) showBeat(previous, false);
        }
        render(); focusNext();
        if (state.inventory.length > GameEngine.BAG_CAPACITY) { renderBag(); $('bag-dialog').showModal(); }
      });
    }
  } catch {}
  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.target.closest('input, textarea, select, [contenteditable], summary')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); advance(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    else if ([' ', 'Enter'].includes(e.key) && !e.target.closest('button, a')) { e.preventDefault(); advance(); }
  });
  let feedbackTimer;
  function feedback(text) {
    clearTimeout(feedbackTimer); $('collection-feedback').textContent = text;
    feedbackTimer = setTimeout(() => { $('collection-feedback').textContent = ''; }, 3000);
  }
  function petSound(kind) {
    if (!audio || audio.state !== 'running') return;
    const osc = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime;
    osc.type = kind === 'scratch' ? 'sawtooth' : 'sine'; osc.frequency.setValueAtTime(kind === 'whimper' ? 500 : kind === 'growl' ? 85 : 160, at);
    osc.frequency.exponentialRampToValueAtTime(kind === 'whimper' ? 280 : 75, at + .3);
    gain.gain.setValueAtTime(.001, at); gain.gain.linearRampToValueAtTime(.06, at + .05); gain.gain.exponentialRampToValueAtTime(.001, at + .35);
    osc.connect(gain).connect(audio.destination); osc.start(at); osc.stop(at + .4); activeKnocks.push(osc);
  }
  // Optional ambient rain: a soft filtered loop synthesized in-browser.
  function createAudio() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw Error('Audio unsupported');
    audio = new Ctx(); const length = audio.sampleRate * 3;
    const buffer = audio.createBuffer(1,length,audio.sampleRate), samples=buffer.getChannelData(0);
    let previous=0;
    for(let i=0;i<length;i++){previous=(previous+0.035*(Math.random()*2-1))/1.035;samples[i]=previous*3.2;}
    rainSource=audio.createBufferSource(); rainSource.buffer=buffer; rainSource.loop=true;
    const filter=audio.createBiquadFilter(); filter.type='bandpass';filter.frequency.value=650;filter.Q.value=.45;
    rainVolume=audio.createGain();rainVolume.gain.value=.19;
    rainSource.connect(filter).connect(rainVolume).connect(audio.destination);rainSource.start();
  }
  function playKnocks(count = 3) {
    if(!audio || audio.state !== 'running') return;
    for(let i=0;i<count;i++) {
      const osc=audio.createOscillator(), gain=audio.createGain(), at=audio.currentTime+.08+i*.42;
      osc.type='triangle'; osc.frequency.setValueAtTime(105,at);osc.frequency.exponentialRampToValueAtTime(46,at+.13);
      gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(.32,at+.012);gain.gain.exponentialRampToValueAtTime(.001,at+.16);
      osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+.19);
      activeKnocks.push(osc);osc.onended=()=>{activeKnocks=activeKnocks.filter(x=>x!==osc);};
    }
  }
  function stopKnocks() {
    for (const osc of activeKnocks) { try { osc.stop(); } catch {} }
    activeKnocks = [];
  }
  $('sound').addEventListener('click', async () => {
    $('sound').disabled = true;
    try {
      if(!audio) createAudio();
      if(soundOn){stopKnocks(); await audio.suspend();soundOn=false;}
      else {await audio.resume();soundOn=true;}
      $('sound').setAttribute('aria-pressed', String(soundOn));$('sound-label').textContent=soundOn?'Sound on':'Sound off';
      syncOpeningMusic();
      $('sound').disabled = false;
    }catch{ $('sound-label').textContent='Unavailable'; $('sound').disabled=true; }
  });
  for (const path of [...Object.values(CHARACTERS).map(c => c.sprite), ...Object.values(SURVIVAL.ui.icons), ...Object.values(SURVIVAL.locations).map(r => r.background).filter(Boolean), 'dog.png', 'cat.png']) { const img = new Image(); img.src = 'assets/' + path; }
  $('progress-label').textContent = `00 / ${STORY.length}`;
})();
