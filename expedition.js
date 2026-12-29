// Shared enamel icons, with a dark edge for legibility over water and paper.
const glyphs={
 chest:'<path fill="#b75e31" d="M5 26Q5 11 17 11H47Q59 11 59 26V53H5Z"/><path fill="#ffd35a" d="M5 26H59V33H5ZM12 12H18V53H12ZM46 12H52V53H46Z"/><rect x="26" y="25" width="12" height="14" rx="3" fill="#fff4d0"/>',
 endless:'<path fill="#99d59b" d="M4 43 19 12 28 29 40 7 60 43Z"/><path fill="#fff4cf" d="m12 27 7-15 8 16-8-4zm18-2L40 7l10 18-10-5Z"/><path fill="#49b8b7" d="M3 43h58l-9 8H12z"/><path d="M18 57h28"/>',
 sprint:'<path fill="#e06c42" d="M15 9Q31 0 52 12l-9 9 8 10q-21-9-36-1Z"/><path fill="#fff0b8" d="M15 12q12-6 18-4l-4 19-14 3Z"/><path d="m16 6-5 47M4 55h55"/><circle fill="#ffc85d" cx="41" cy="39" r="16"/><path d="M41 29v11l6 3"/>',
 cup:'<path fill="#eb9642" d="M17 16H5q1 18 18 18m24-18h12q-1 18-18 18M29 35v11l-9 4v5h24v-5l-9-4V35"/><path fill="#ffce56" d="M16 9h32q0 32-16 32T16 9Z"/><path fill="#fff4bc" d="m32 14 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1Z" stroke-width="1"/>',
 medal:'<path fill="#da6044" d="M11 7h14l17 29-13 4Zm29 0h13L36 40l-11-7Z"/><circle fill="#ffbd42" cx="32" cy="39" r="18"/><path fill="#fff3b5" d="m32 26 4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1Z" stroke-width="1"/>',
 guide:'<path fill="#bc6739" d="M6 13h52v43H6Z"/><path fill="#fff0c2" d="M32 16Q21 8 8 10v38q14-2 24 5 10-7 24-5V10Q42 8 32 16Z"/><path d="M32 16v36M15 21l10 2m-10 7 10 2m14-9 10-2m-10 11 10-2"/>',
 pip:'<path fill="#37b3a5" d="M6 8 24 16Q45 12 58 8l-5 19Q65 58 32 59T11 27Z"/><circle fill="#fff2c7" cx="22" cy="31" r="12"/><circle fill="#fff2c7" cx="42" cy="31" r="12"/><path fill="#ffac26" d="m32 34 6 6-6 7-6-7Z"/><path d="M22 30v3m20-3v3" stroke-width="6"/>',
 bag:'<path d="M24 17V8h16v9"/><rect fill="#c66d38" x="9" y="14" width="46" height="44" rx="10"/><path fill="#f6b665" d="M8 22q24-18 48 0v9l-24 9-24-9Z"/><path fill="#ffda66" d="M27 33h10v11H27Z"/>',
 play:'<path fill="#ffe4a4" d="M16 8v48l39-24Z"/>',
 menu:'<path stroke="#ffedc6" stroke-width="5" d="M10 15h44M10 32h44M10 49h44"/>',
 forest:'<path fill="#65b85a" d="M5 47 31 40 60 47 52 55H12Z"/><path fill="#9b5a35" d="M26 49 29 20H36L37 49Z"/><path fill="#81c746" d="M30 34C1 48 0 20 15 19 10 4 40-1 45 15 64 11 63 44 34 34Z"/><path stroke="#d8f275" d="M20 15q4-6 13-5"/><g fill="#ed6338" stroke-width="2"><circle cx="16" cy="28" r="4"/><circle cx="34" cy="20" r="4"/><circle cx="45" cy="29" r="4"/></g>',
 desert:'<circle fill="#fff5ae" cx="44" cy="18" r="12"/><path fill="#e49a47" d="M4 48Q18 21 35 30L60 46 51 54H13Z"/><path fill="#ffdd8c" d="M5 49Q17 49 31 38T58 37L60 49 51 55H13Z"/><path fill="#6da764" d="M15 45V33Q5 34 6 23q3-5 6 0v4h3V14q4-7 8 0v15h3v-6q4-5 6 0 1 15-9 13v9Z"/>',
 cave:'<path fill="#71628c" d="M3 46 8 25 20 9 43 6 56 22 61 48 51 53H12Z"/><path fill="#221d42" d="M16 45V30L29 17 45 23 51 45Z"/><path fill="#67ecdb" d="M25 51 20 30 25 24 33 30 35 43 43 33 50 35 44 51Z"/><path d="m26 34 3 11m12-4-3 6" stroke="#fff9db"/>',
 magma:'<path fill="#fa7c35" d="m18 19-9-11 17 8 4-12 6 12 15-7-8 14Z"/><path fill="#654554" d="M4 50 17 35 22 20 41 20 49 36 60 49 51 55H12Z"/><path fill="#ff9645" d="M22 20 17 36 27 30 31 46 36 27 47 35 41 20Z"/><path stroke="#ffdc68" d="M24 22h14"/>',
 random:'<rect fill="#fff2c5" x="9" y="9" width="46" height="46" rx="10" transform="rotate(-12 32 32)"/><path stroke-width="7" d="M19 24v1m13 7v1m13 7v1"/>'
};
function enamel(key){
  return '<svg class="enamel" aria-hidden="true" viewBox="0 0 64 64" stroke="#422d24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">'+glyphs[key]+'</svg>';
}
function expeditionUI(game){
  const el=id=>document.getElementById(id);
  for(const [id,key] of Object.entries({'btn-start':'endless','map-open':'sprint',resume:'play','open-book':'medal','btn-leaderboard':'cup',practice:'pip','btn-how-to-play':'guide','btn-menu-action':'menu'}))
    el(id).insertAdjacentHTML('afterbegin',enamel(key));
  el('travel').innerHTML=enamel('medal');
  el('btn-inventory-header').querySelector('svg').outerHTML=enamel('bag');
  setupGuide(el);
  const map=el('route-map');
  game.homeStats=()=>{
    const list=achievementList(game);
    el('home-stars').textContent=list.filter(a=>a.done).length+' / '+list.length+' achievements';
    el('home-level').textContent='Best island '+Math.max(1,game.bestDepth);
    el('resume').hidden=!game.pausedRun;
    el('paused-info').textContent=(game.mode==='sprint'?'Sprint · clock running':'Endless')+' · Island '+game.level;
  };
  game.homeStats();
  const climates=['forest','cave','desert','tundra','magma'];
  const filter=el('rank-zone');
  filter.innerHTML='<option value="">All biomes</option>'+climates.map(k=>'<option value="'+k+'">'+lands[k]+'</option>').join('');
  el("rank-mode").onchange=filter.onchange=()=>game.renderLeaderboardTable();
  el('biomes').innerHTML=[...climates,'random'].map(k=>
    '<button data-zone="'+k+'">'+enamel(k==='tundra'?'endless':k)+'<b>'+(lands[k]||'Random')+'</b></button>').join('');
  const race=el('race-mode');
  race.onchange=()=>el('course-details').textContent=race.value==='daily'?'Same islands per biome today · local ranking · '+today():'Fresh islands every attempt';
  el('map-open').onclick=()=>{race.onchange();map.showModal()};
  el('map-close').onclick=()=>map.close();
  el('biomes').onclick=e=>{
    const zone=e.target.closest('button')?.dataset.zone;
    if(!zone)return;
    map.close();
    game.chooseMode('sprint',zone==='random'?climates[Math.floor(Math.random()*climates.length)]:zone,race.value==='daily');
  };
  el('pause-home').onclick=()=>{
    if(game.practice)return leavePractice(game);
    closeStory(game);
    game.overlayGuide.classList.add('hidden');
    game.orbitDirection=0;
    game.state='TITLE_SCREEN';
    game.overlayTitle.classList.remove('hidden');
    game.pausedRun=true;
    game.homeStats();
  };
  el('return-home').onclick=()=>{
    game.recordScore(el('player-name-input').value);
    game.overlayGameOver.classList.add('hidden');
    game.overlayTitle.classList.remove('hidden');
    game.state='TITLE_SCREEN';
    game.homeStats();
  };
}


function achievementList(g){
  const stats=g.feats;
  return [
    ['First light','Reach a portal','crossings',1,'✦'],
    ['Fleet feet','Beat the turn target or tie it','fast',1,'➤'],
    ['Double prize','Finish on time with the jewel','combo',1,'♦'],
    ['Unscathed','Finish with five full hearts','full',1,'♥'],
    ['First duel','Defeat a guardian','wins',1,'⚔'],
    ['Monster hunter','Defeat 25 guardians','wins',25,'⚔'],
    ['Careful hands','Disarm 5 traps by hand','disarmed',5,'⚙'],
    ['Trailblazer','Use 3 Trail Compasses','paths',3,'✧'],
    ['Gem finder','Collect a region jewel','jewels',1,'♦'],
    ['Treasure hunter','Find jewels in 20 regions','jewels',20,'♦'],
    ['Centennial','Find all 100 region jewels','jewels',100,'♛'],
    ['Against the tide','Complete a Biome Sprint','finish',1,'⚑'],
    ['Lockpicker','Open 10 treasure chests','chests',10,'kit'],
    ['Stocked up','Use 25 pack items','supplies',25,'bag'],
    ['Field medic','Drink 5 healing elixirs','elixirs',5,'health'],
    ['Blue steel','Equip 5 shields','shields',5,'shield'],
    ['Island hopper','Clear 10 islands','crossings',10,'endless'],
    ['Swift current','Meet 10 turn targets','fast',10,'sprint'],
    ['Golden streak','Meet the target with a jewel 5 times','combo',5,'medal'],
    ['Steady hands','Finish 10 islands at full health','full',10,'forest'],
    ['Deep waters','Clear island 20 in Endless','deep',1,'cave'],
    ['Podium regular','Complete 3 Biome Sprints','finish',3,'cup'],
    ['Untouched','Cross five islands in a row without losing health','untouched',1,'shield'],
    ['Beastkeeper','Defeat an arena guardian','bosses',1,'cup'],
    ['Pacifist','Finish Sprint without defeating ordinary guardians','peace',1,'forest'],
    ['Close call','Cross with half a heart','close',1,'health'],
    ['No looking back','Cross ten islands without backtracking','straight',10,'scanner'],
    ['Master strategist','Defeat three guardians with hazards','trapWins',3,'bomb'],
    ['Empty pockets','Cross five islands without consuming supplies','frugal',5,'bag']
  ].map(([name,goal,key,total,icon])=>{
    const value=Math.min(total,key==='jewels'?g.stamps.size:stats[key]||0);
    return {name,goal,total,icon,value,done:value===total};
  });
}


// Guide panels use the same vector artwork as the pack and home screen.
function setupGuide(el){
  const drawings={
    step:'<path fill="#afd477" d="M4 28h23v23H4zM37 28h23v23H37z"/><path fill="#ffd373" d="M13 21h22V12l17 13-17 13v-9H13z"/>',
    crack:'<path fill="#e8ce90" d="M7 12h50v42H7z"/><path fill="none" d="M30 12l-8 16 15 4-9 22m7-19 13-10"/>',
    portal:'<ellipse cx="32" cy="47" rx="29" ry="11" fill="#3e998c"/><ellipse cx="32" cy="45" rx="21" ry="6" fill="#95ffff"/><path fill="#fff7ae" d="M32 3l5 15 13 5-13 5-5 14-5-14-13-5 13-5z"/>',
    spikes:'<path fill="#c44531" d="M4 41h56v12H4z"/><path fill="#fae6ab" d="M6 41l8-24 9 24 9-34 9 34 9-24 8 24z"/>',
    blade:'<path fill="#bcf9ee" d="M14 40L46 8l13-2-2 12-32 32z"/><path stroke="#f6b642" stroke-width="7" d="M10 33l21 21M19 45L7 57"/>',
    jewel:'<circle fill="#ffd471" cx="32" cy="32" r="28"/><path fill="#51dbcc" d="M32 9l17 21-17 24-17-24z"/><path fill="#c0fff1" d="M32 9v21H15z"/>',
    view:'<path fill="#b9e6cd" d="M2 32Q32-7 62 32Q32 71 2 32Z"/><circle fill="#308782" cx="32" cy="32" r="13"/><circle cx="28" cy="28" r="5" fill="white"/>'
  };
  const pages={
    Travel:[
      ['step','One tile per turn','Tap a neighbor or use WASD. Space waits.'],
      ['crack','Watch the cracks','The start counts. Glowing cracks warn of collapse on the next step.'],
      ['portal','Find the portal','Cross 5 islands to heal one heart.'],
      ['view','Look around','Drag to turn, scroll to zoom. Z follows, V looks down.']
    ],
    Survival:[
      ['blade','Strike next door','Move into a guardian to attack. One enemy responds.'],
      ['spikes','Hidden traps','Step beside a trap to reveal it. Avoid stripes.'],
      ['kit','Make it safe','Open chests for kits. T spends one kit and one turn.'],
      ['shield','Armor first','Blue hearts take damage before red hearts.']
    ],
    Tactics:[
      ['shield','Brace & shove','Wait to block half a heart. Strike next to push.'],
      ['blade','Flank','Strike from behind or above for double damage.'],
      ['spikes','Red sparks','Avoid flaring tiles. Push guardians onto traps.'],
      ['view','Orange ring','Likely next guardian. Moving can change priority.']
    ],
    Pack:Object.keys(gearArt).map(k=>[k,ITEMS[k].name,ITEMS[k].desc]),
    Rewards:[
      ['bag','Empty pack','Gather supplies. Press I to use them.'],
      ['jewel','Golden jewel','Take it for 200 points and a compass.'],
      ['scanner','Plan a route','Press 3 to trace a path. Enemies can still move.'],
      ['cup','Race the clock','Finish 10 Sprint islands. Menus count toward your time.']
    ]
  };
  const tabs=el('guide-tabs'),panel=el('guide-scenes');
  tabs.innerHTML=Object.keys(pages).map(name=>'<button>'+name+'</button>').join('');
  function show(name){
    for(const tab of Array.from(tabs.children))tab.setAttribute('aria-pressed',tab.textContent===name);
    if(name==='Pack'&&!pages.Pack.length)return;
    panel.innerHTML=pages[name].map(([icon,title,caption])=>{
      const art=drawings[icon]?'<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#493829" stroke-width="3" stroke-linejoin="round">'+drawings[icon]+'</svg>':gearArt[icon]?gearIcon(icon):enamel(icon);
      return '<figure>'+art+'<figcaption><b>'+title+'</b>'+caption+'</figcaption></figure>';
    }).join('');
  }
  tabs.onclick=e=>{if(e.target.tagName==='BUTTON')show(e.target.textContent)};
  show('Travel');
}

