const preferences={
 quality:['Graphics','Auto','Low','Medium','High'],
 fps:['Frame limit','Auto','30','60'],
 speed:['Movement','Normal','Relaxed','Fast'],
 sensitivity:['Camera speed','Normal','Slow','Fast'],
 invert:['Rotation','Standard','Inverted'],
 hand:['Movement pad','Left','Right'],
 size:['Text','Standard','Large'],
 contrast:['Tile contrast','Standard','High','Blue / amber'],
 markings:['Map labels',false],hints:['Island hints',true],
 reduce:['Reduced motion',false],shake:['Impact flash',true],buzz:['Haptics',false],
 music:['Music',24],ambient:['Ambience',20],effects:['Effects',55]
};
const settingHelp={
 quality:'Lower detail for smoother play, or let Auto choose.',
 fps:'Cap frames per second to save battery. Higher limits look smoother.',
 speed:'Change how quickly each step animates.',
 sensitivity:'Adjust how quickly the camera turns.',
 invert:'Reverse the direction of camera rotation.',
 hand:'Place the movement pad on your preferred side.',
 size:'Enlarge guide and HUD text.',
 contrast:'Make tile edges and warnings easier to distinguish.',
 markings:'Label important tiles on the board.',
 hints:'Show or hide the folding Map Legends list.',
 reduce:'Reduce pulsing and motion effects.',
 shake:'Flash the screen when you take a hit.',
 buzz:'Vibrate on supported devices.',
 music:'Adjust the soundtrack volume.',
 ambient:'Adjust background sounds such as wind.',
 effects:'Adjust steps, pickups and combat sounds.'
};
const outfits=['Sunrise','Lagoon','Plum','Midnight'];
function availableOutfits(g){
  return g.feats.sketches>=8 ? [...outfits,'Alpine'] : outfits;
}
function savePreferences(settings){
  try{localStorage.setItem('rg-settings-v2',JSON.stringify(settings))}catch{}
}
function setupPreferences(g){
  let stored={};
  try{stored=JSON.parse(localStorage.getItem('rg-settings-v2')||'{}')}catch{}
  const by=id=>document.getElementById(id),panel=by('settings'),form=by('options');
  const s=g.settings={outfit:availableOutfits(g).includes(stored?.outfit)?stored.outfit:outfits[0]};
  for(const [key,[label,initial,...values]] of Object.entries(preferences)){
    const row=document.createElement('label'),field=document.createElement(values.length?'select':'input');
    row.textContent=label;
    if(values.length){
      for(const value of [initial,...values]){
        const opt=document.createElement('option');
        opt.textContent=opt.value=value;
        field.appendChild(opt);
      }
    }else if(typeof initial==='boolean')field.type='checkbox';
    else field.type='range';
    const saved=stored?.[key];
    if(values.length)s[key]=values.includes(saved)?saved:initial;
    else if(typeof initial==='boolean')s[key]=typeof saved==='boolean'?saved:initial;
    else s[key]=Number.isFinite(saved)?Math.max(0,Math.min(100,Math.round(saved))):initial;
    if(field.type==='checkbox')field.checked=s[key];else field.value=s[key];
    field.id='pref-'+key;
    field.oninput=()=>{
      s[key]=field.type==='checkbox'?field.checked:field.type==='range'?Number(field.value):field.value;
      if(key==='hints'&&g.dungeon)updateHints(g);
      savePreferences(s);
      applyPreferences(g);mixAudio(g);
    };
    const help=document.createElement('small');help.textContent=settingHelp[key];
    row.append(field,help);form.appendChild(row);
    const describe=()=>by('setting-description').textContent=label+' · '+settingHelp[key];
    field.onfocus=describe;
    row.onpointerdown=describe;
  }
  const description=document.createElement('div');
  description.id='setting-description';
  description.textContent='Select a setting to see what it does.';
  form.after(description);
  panel.addEventListener('close',()=>{if(g.practice)lessonDone(g,'settings')});
  const open=()=>panel.showModal();
  by('home-settings').onclick=by('game-settings').onclick=open;
  by('settings-close').onclick=()=>panel.close();
  by('camera-more').onclick=()=>{
    const expanded=by('camera-controls').classList.toggle('expanded');
    by('camera-more').setAttribute('aria-expanded',String(expanded));
  };
  applyPreferences(g);
  const unlock=()=>{
    if(!g.music){
      g.music=new Audio();g.music.loop=true;
      g.music.src='wayfinder.mp3';mixAudio(g);
      g.sound.init();
      startWind(g);
    }
    mixAudio(g);
  };
  document.addEventListener('pointerdown',unlock,{once:true});
  document.addEventListener('keydown',unlock,{once:true});
  document.addEventListener('visibilitychange',()=>{mixAudio(g);if(document.hidden)checkpoint(g)});
  window.addEventListener('pagehide',()=>checkpoint(g));
}
function applyPreferences(g){
  const s=g.settings;
  Object.assign(document.documentElement.dataset,{hand:s.hand,text:s.size,contrast:s.contrast,quiet:String(s.reduce)});
  g.sound.volume=s.effects/100;
  g.moveDuration=g.mode==='sprint'?.155:({Normal:.155,Relaxed:.235,Fast:.12})[s.speed];
  g.enemyDuration=g.moveDuration*.79;
  g.rotationSpeed=({Normal:1,Slow:.6,Fast:1.5})[s.sensitivity]*(s.invert==='Inverted'?-1:1);
}
function startWind(g){
  const c=g.sound.ctx;
  if(!c)return;
  const buffer=c.createBuffer(1,c.sampleRate*4,c.sampleRate),a=buffer.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const source=c.createBufferSource(),filter=c.createBiquadFilter(),level=c.createGain();
  source.buffer=buffer;source.loop=true;filter.type='bandpass';level.gain.value=0;
  source.connect(filter);filter.connect(level);level.connect(c.destination);source.start();
  g.wind={filter,level};
}
function mixAudio(g){
  if(!g.music)return;
  const s=g.settings,quiet=g.sound.muted||document.hidden;
  g.music.volume=s.music*.008;
  if(quiet||!s.music)g.music.pause();
  else if(g.music.src&&g.music.paused)g.music.play().catch(()=>{});
  if(g.wind){
    const t=g.sound.ctx.currentTime;
    g.wind.level.gain.setTargetAtTime(quiet?0:s.ambient*.001,t,.1);
    if(!g.wind.breeze){
      const ctx=g.sound.ctx,lfo=ctx.createOscillator(),depth=ctx.createGain();
      lfo.frequency.value=.094;depth.gain.value=60;
      lfo.connect(depth);depth.connect(g.wind.filter.frequency);lfo.start();g.wind.breeze=lfo;
    }
    g.wind.filter.frequency.setTargetAtTime(({forest:650,tundra:1050,magma:190,cave:340,desert:860})[g.biome?.climate]||520,t,.4);
  }
}
function audioCue(g,hz,seconds=.13){
  const c=g.sound.ctx;
  if(!c||g.sound.muted||!g.settings.effects)return;
  const o=c.createOscillator(),gain=c.createGain(),t=c.currentTime;
  o.onended=()=>{o.disconnect();gain.disconnect()};
  o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.42,t+seconds);
  gain.gain.setValueAtTime(.001*g.settings.effects,t);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  o.connect(gain);gain.connect(c.destination);o.start();o.stop(t+seconds);
}
const costumes={
 Sunrise:{},Lagoon:{coat:'#b9ffdf',trim:'#12649a',scarf:'#ffbc32',bird:'#48dfec',bag:'#2d6371',blade:'#6de3ff',portal:'#71cfff'},
 Plum:{coat:'#ffe0df',trim:'#872f7a',scarf:'#ffaabb',bird:'#f7a8cd',bag:'#77285b',blade:'#e78cff',portal:'#ff9ade'},
 Midnight:{coat:'#c1d6ff',trim:'#283455',scarf:'#63eff3',bird:'#c7ccff',bag:'#273156',blade:'#fff0a1',portal:'#ffd176'}
};


// Distant environmental calls and droplets, separate from the action effects bus.
function ambientDetail(g,now){
  const climate=g.biome.climate,ctx=g.sound.ctx;
  const [pitch,length,gap]=({forest:[2350,.17,4900],cave:[810,.28,3200],magma:[108,.17,1000],
    tundra:[470,1.45,5300],desert:[320,1.7,6200]})[climate]||[600,.2,4100];
  g.ambientAt=now+gap*(.7+Math.random()*.8);
  if(!ctx||g.sound.muted||document.hidden||!g.settings.ambient)return;
  const start=ctx.currentTime;
  const base=pitch*(.85+Math.random()*.3);
  for(let i=0;i<(climate==='forest'?3:climate==='cave'?2:1);i++){
    const t=start+i*.22,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.onended=()=>{osc.disconnect();gain.disconnect()};
    osc.frequency.setValueAtTime(base,t);
    osc.frequency.exponentialRampToValueAtTime(base*(length>1?1.1:1.37),t+length*.6);
    osc.frequency.linearRampToValueAtTime(base*(length>1?.92:.78),t+length);
    gain.gain.setValueAtTime(.00001,t);
    gain.gain.exponentialRampToValueAtTime(g.settings.ambient*.00033/(i+1),t+length*.3);
    gain.gain.exponentialRampToValueAtTime(.00001,t+length);
    osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+length);
  }
}
