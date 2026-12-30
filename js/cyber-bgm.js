/* CWO Cyber BGM — original procedural ambience, generated locally with Web Audio.
   Audio starts only after an explicit visitor click and continues across scene changes. */
(() => {
  'use strict';
  const host = document.createElement('aside');
  host.className = 'cyber-audio';
  host.setAttribute('aria-label', 'Cyber ambience audio controls');
  host.innerHTML = '<button class="cyber-audio__toggle" type="button" aria-pressed="false" aria-label="Play cyber ambience"><span class="cyber-audio__icon" aria-hidden="true">▶</span><span class="cyber-audio__label">CYBER AMBIENCE</span></button><label class="cyber-audio__volume-label" for="cyber-audio-volume">VOL</label><input id="cyber-audio-volume" class="cyber-audio__volume" type="range" min="0" max="100" value="28" step="1" aria-label="Background ambience volume"><span class="cyber-audio__status" aria-live="polite">OFF</span>';
  document.body.append(host);
  const toggle=host.querySelector('.cyber-audio__toggle'), icon=host.querySelector('.cyber-audio__icon');
  const volume=host.querySelector('.cyber-audio__volume'), status=host.querySelector('.cyber-audio__status');
  let context=null, master=null, timer=null, step=0, activeNodes=[];
  const notes=[146.83,174.61,220,261.63,196,164.81,220,293.66];
  function makeTone(frequency,type,duration,peak,delay=0){
    if(!context||!master)return;
    const start=context.currentTime+delay,osc=context.createOscillator(),filter=context.createBiquadFilter(),env=context.createGain();
    activeNodes.push(osc);osc.addEventListener('ended',()=>{activeNodes=activeNodes.filter(n=>n!==osc);try{osc.disconnect();filter.disconnect();env.disconnect();}catch(_){}},{once:true});
    osc.type=type;osc.frequency.setValueAtTime(frequency,start);filter.type='lowpass';filter.frequency.setValueAtTime(type==='sawtooth'?950:1800,start);filter.Q.value=.55;
    env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),start+.035);env.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(filter);filter.connect(env);env.connect(master);osc.start(start);osc.stop(start+duration+.04);
  }
  function tick(){if(!context||context.state!=='running')return;const f=notes[step%notes.length];makeTone(f,'sine',.62,.055);if(step%2===0)makeTone(f*.5,'triangle',.9,.035,.04);if(step%4===0)makeTone(f*2,'sine',.3,.012,.08);step++;}
  function updateVolume(){if(master&&context)master.gain.setTargetAtTime(Number(volume.value)/100*.22,context.currentTime,.08);}
  function setPlaying(on){toggle.setAttribute('aria-pressed',String(on));toggle.setAttribute('aria-label',on?'Pause cyber ambience':'Play cyber ambience');icon.textContent=on?'Ⅱ':'▶';status.textContent=on?'ON':'OFF';host.classList.toggle('is-playing',on);}
  async function start(){
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass){status.textContent='UNSUPPORTED';return;}
    if(!context){context=new AudioContextClass();master=context.createGain();master.gain.value=.0001;master.connect(context.destination);}
    await context.resume();updateVolume();makeTone(55,'sine',2.4,.025);makeTone(82.41,'triangle',2.2,.012,.1);tick();timer=window.setInterval(tick,520);setPlaying(true);
  }
  function stop(){if(timer!==null)window.clearInterval(timer);timer=null;if(master&&context)master.gain.setTargetAtTime(.0001,context.currentTime,.06);activeNodes.forEach(n=>{try{n.stop();}catch(_){}});activeNodes=[];setPlaying(false);}
  toggle.addEventListener('click',async()=>{if(toggle.getAttribute('aria-pressed')==='true'){stop();return;}try{await start();}catch(_){stop();status.textContent='UNAVAILABLE';}});
  volume.addEventListener('input',updateVolume);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&toggle.getAttribute('aria-pressed')==='true')stop();});
})();
