/* Small, dependency-free dialogue engine. No build step required. */
(() => {
  const $ = id => document.getElementById(id);
  const scene = $('scene'), dialogue = $('dialogue'), portrait = $('portrait');
  let index = 0, timer = null, typing = false, currentText = '', soundOn = false;
  let audio, rainSource, rainVolume, activeKnocks = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function finishText() {
    clearInterval(timer); timer = null; typing = false;
    $('line').textContent = currentText;
    portrait.classList.remove('talking');
    $('next-label').textContent = STORY[index].end ? 'Play again' : 'Continue';
    $('next').setAttribute('aria-label', STORY[index].end ? 'Play again' : 'Continue dialogue');
  }
  function typeText(text) {
    clearInterval(timer); currentText = text; $('line').textContent = '';
    if (reduced) return finishText();
    let position = 0; typing = true; $('next-label').textContent = 'Skip';
    $('next').setAttribute('aria-label', 'Finish displaying dialogue');
    if (STORY[index].speaker) portrait.classList.add('talking');
    timer = setInterval(() => {
      position += 1; $('line').textContent = text.slice(0, position);
      if (position >= text.length) finishText();
    }, 27);
  }
  function render({ instant = false, effects = true } = {}) {
    const beat = STORY[index], character = CHARACTERS[beat.speaker];
    clearInterval(timer); portrait.classList.remove('talking');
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
    if (instant) { currentText = beat.text; finishText(); } else typeText(beat.text);
    scene.classList.remove('flash');
    if (effects && beat.effect === 'blackout') { void scene.offsetWidth; scene.classList.add('flash'); }
    if (effects && beat.effect === 'knocks' && soundOn) playKnocks();
  }
  function advance() {
    if (typing) return finishText();
    index = index === STORY.length - 1 ? 0 : index + 1; render();
  }
  $('next').addEventListener('click', e => { e.stopPropagation(); advance(); });
  $('back').addEventListener('click', () => { if(index>0){ index--; render({instant:true,effects:false}); } });
  $('restart').addEventListener('click', () => { index=0; render({effects:false}); });
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.tagName==='BUTTON') return;
    if ([' ','Enter','ArrowRight'].includes(e.key)) {e.preventDefault(); advance();}
    else if (e.key==='ArrowLeft' && index>0) { e.preventDefault(); index--; render({instant:true,effects:false}); }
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
  $('sound').addEventListener('click', async () => {
    try {
      if(!audio) createAudio();
      if(soundOn){for(const osc of activeKnocks){try{osc.stop();}catch{}} await audio.suspend();soundOn=false;}
      else {await audio.resume();soundOn=true;}
      $('sound').setAttribute('aria-pressed', String(soundOn));$('sound-label').textContent=soundOn?'Sound on':'Sound off';
    }catch{ $('sound-label').textContent='Unavailable'; $('sound').disabled=true; }
  });
  // Preload alternate background and the remaining portraits.
  for(const character of Object.values(CHARACTERS)){const img=new Image();img.src='assets/'+character.sprite;}
  render();
})();
