/* Small, dependency-free dialogue engine. No build step required. */
(() => {
  const $ = id => document.getElementById(id);
  const scene = $('scene'), dialogue = $('dialogue'), portrait = $('portrait');
  let index = 0, started = false, soundOn = false;
  let audio, rainSource, rainVolume, activeKnocks = [];
  function render({ effects = true } = {}) {
    const beat = STORY[index], character = CHARACTERS[beat.speaker];
    stopKnocks();
    scene.classList.toggle('blackout', beat.scene === 'dark');
    $('dark-status').hidden = beat.scene !== 'dark';
    $('warning').classList.toggle('fade', !beat.alert);
    $('warning').setAttribute('aria-hidden', String(!beat.alert));
    dialogue.classList.toggle('narration', !character);
    $('speaker').textContent = beat.end ? 'TO BE CONTINUED / THE RETELLING' : (beat.speaker || 'THE STORM');
    if (character) { portrait.src = 'assets/' + character.sprite; portrait.alt = beat.speaker; }
    $('announcement').textContent = (beat.speaker ? `${beat.speaker}: ` : '') + beat.text;
    $('progress-label').textContent = `${String(index+1).padStart(2,'0')} / ${STORY.length}`;
    $('progress').setAttribute('aria-valuemax', STORY.length);
    $('progress').setAttribute('aria-valuenow', index+1);
    $('progress-fill').style.width = `${(index+1)/STORY.length*100}%`;
    $('back').disabled = index === 0;
    $('line').textContent = beat.text;
    const nextLabel = beat.end ? 'Play again' : 'Continue';
    $('next-label').textContent = nextLabel;
    $('next').setAttribute('aria-label', beat.end ? nextLabel : 'Continue dialogue');
    scene.classList.remove('flash');
    if (effects && beat.effect === 'blackout') { void scene.offsetWidth; scene.classList.add('flash'); }
    if (effects && beat.effect === 'knocks' && soundOn) playKnocks();
  }
  function startStory() {
    started = true;
    index = 0;
    $('title-screen').hidden = true;
    $('game').classList.remove('is-start');
    dialogue.hidden = false;
    render({ effects: false });
    $('next').focus({ preventScroll: true });
  }
  function advance() {
    if (!started) return startStory();
    index = index === STORY.length - 1 ? 0 : index + 1; render();
  }
  function goBack() {
    const backHadFocus = document.activeElement === $('back');
    if (started && index > 0) { index--; render({ effects: false }); }
    // The disabled Back button cannot retain keyboard focus on the first beat.
    if (started && $('back').disabled && backHadFocus) $('next').focus({ preventScroll: true });
  }
  $('begin').addEventListener('click', startStory);
  $('next').addEventListener('click', advance);
  $('back').addEventListener('click', goBack);
  $('restart').addEventListener('click', startStory);
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); advance(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goBack(); }
    // Let Space and Enter activate a focused button through the browser.
    else if ([' ', 'Enter'].includes(e.key) && !e.target.closest('button, a')) { e.preventDefault(); advance(); }
  });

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
  function playKnocks() {
    if(!audio || audio.state !== 'running') return;
    for(let i=0;i<3;i++) {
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
      $('sound').disabled = false;
    }catch{ $('sound-label').textContent='Unavailable'; $('sound').disabled=true; }
  });
  // Preload alternate background and the remaining portraits.
  for(const character of Object.values(CHARACTERS)){const img=new Image();img.src='assets/'+character.sprite;}
  $('progress').setAttribute('aria-valuemax', STORY.length);
  $('progress-label').textContent = `00 / ${STORY.length}`;
})();
