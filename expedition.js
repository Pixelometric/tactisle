// Shared enamel icons, with a dark edge for legibility over water and paper.
const glyphs={
 camera:'<path fill="#ffbc50" d="M6 18H17L22 9H40L46 18H58V53H6Z"/><path fill="#df763c" d="M6 26H58V46H6Z"/><circle cx="32" cy="35" r="17" fill="#fff3b5"/><circle cx="32" cy="35" r="12" fill="#158895"/><circle cx="28" cy="31" r="5" fill="#a7ffeb" stroke="none"/><path stroke="#fff4bb" d="M48 22h5"/>',
 controller:'<path fill="#48c6b2" d="M19 13H45Q54 13 57 28L61 46Q60 58 50 53L40 43H24L14 53Q4 57 3 46L7 27Q10 13 19 13Z"/><path fill="#fff1ad" d="M15 21H22V27H28V34H22V40H15V34H9V27H15Z"/><circle cx="40" cy="33" r="5" fill="#ffcc48"/><circle cx="49" cy="24" r="5" fill="#ff7052"/>',
 speaker:'<path fill="#ed8b36" d="M7 23H17L34 10V54L17 41H7Z"/><path fill="#ffda66" d="M7 23H17V41H7Z"/><path stroke="#80f9e5" stroke-width="5" d="M42 22Q51 32 42 42M50 14Q66 32 50 50"/>',
 chest:'<path fill="#b75e31" d="M5 26Q5 11 17 11H47Q59 11 59 26V53H5Z"/><path fill="#ffd35a" d="M5 26H59V33H5ZM12 12H18V53H12ZM46 12H52V53H46Z"/><rect x="26" y="25" width="12" height="14" rx="3" fill="#fff4d0"/>',
 endless:'<path fill="#99d59b" d="M4 43 19 12 28 29 40 7 60 43Z"/><path fill="#fff4cf" d="m12 27 7-15 8 16-8-4zm18-2L40 7l10 18-10-5Z"/><path fill="#49b8b7" d="M3 43h58l-9 8H12z"/><path d="M18 57h28"/>',
 sprint:'<path fill="#e06c42" d="M15 9Q31 0 52 12l-9 9 8 10q-21-9-36-1Z"/><path fill="#fff0b8" d="M15 12q12-6 18-4l-4 19-14 3Z"/><path d="m16 6-5 47M4 55h55"/><circle fill="#ffc85d" cx="41" cy="39" r="16"/><path d="M41 29v11l6 3"/>',
 cup:'<path fill="#eb9642" d="M17 16H5q1 18 18 18m24-18h12q-1 18-18 18M29 35v11l-9 4v5h24v-5l-9-4V35"/><path fill="#ffce56" d="M16 9h32q0 32-16 32T16 9Z"/><path fill="#fff4bc" d="m32 14 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1Z" stroke-width="1"/>',
 medal:'<path fill="#da6044" d="M11 7h14l17 29-13 4Zm29 0h13L36 40l-11-7Z"/><circle fill="#ffbd42" cx="32" cy="39" r="18"/><path fill="#fff3b5" d="m32 26 4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1Z" stroke-width="1"/>',
 guide:'<path fill="#bc6739" d="M6 13h52v43H6Z"/><path fill="#fff0c2" d="M32 16Q21 8 8 10v38q14-2 24 5 10-7 24-5V10Q42 8 32 16Z"/><path d="M32 16v36M15 21l10 2m-10 7 10 2m14-9 10-2m-10 11 10-2"/>',
 pip:'<path fill="#37b3a5" d="M6 8 24 16Q45 12 58 8l-5 19Q65 58 32 59T11 27Z"/><circle fill="#fff2c7" cx="22" cy="31" r="12"/><circle fill="#fff2c7" cx="42" cy="31" r="12"/><path fill="#ffac26" d="m32 34 6 6-6 7-6-7Z"/><path d="M22 30v3m20-3v3" stroke-width="6"/>',
 bag:'<path d="M24 17V8h16v9"/><rect fill="#c66d38" x="9" y="14" width="46" height="44" rx="10"/><path fill="#f6b665" d="M8 22q24-18 48 0v9l-24 9-24-9Z"/><path fill="#ffda66" d="M27 33h10v11H27Z"/>',
 play:'<path fill="#ffe4a4" d="M16 8v48l39-24Z"/>',
 menu:'<rect x="7" y="9" width="50" height="48" rx="13" fill="#12787c"/><path fill="#43c6b3" d="M8 31V21Q8 9 21 9H43Q56 9 56 21V31Z"/><g fill="#ffc457"><rect x="13" y="15" width="38" height="9" rx="4"/><rect x="13" y="28" width="38" height="9" rx="4"/><rect x="13" y="41" width="38" height="9" rx="4"/></g><path stroke="#fff2b2" stroke-width="2" d="M18 18H46M18 31H46M18 44H46"/>',
 scoreStar:'<path fill="#e68a23" d="M32 4L41 21L60 24L46 38L49 58L32 49L15 58L18 38L4 24L23 21Z"/><path fill="#ffd555" stroke="none" d="M32 8L40 23L56 25L44 35L46 51L32 44L18 51L20 35L8 25L24 23Z"/><path fill="#fff4bd" stroke="none" d="M32 9L32 31L10 26L24 23Z"/>',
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
  setupGuide(el,game);
  const map=el('route-map');
  game.homeStats=()=>{
    el('resume').hidden=!game.pausedRun;
    el('paused-info').textContent=(game.mode==='sprint'?(game.dungeon.timing?'Sprint · clock running':'Sprint · planning'):'Endless')+' · Island '+game.level;
  };
  game.homeStats();
  const climates=['forest','cave','desert','tundra','magma'];
  const filter=el('rank-zone');
  filter.innerHTML='<option value="">All biomes</option>'+climates.map(k=>'<option value="'+k+'">'+lands[k]+'</option>').join('');
  el("rank-mode").onchange=filter.onchange=()=>game.renderLeaderboardTable();
  el('biomes').innerHTML=[...climates,'random'].map(sprintCard).join('');
  const deck=el('biomes');
  [...deck.children].forEach((card,i)=>{
    card.style.setProperty('--scene',i===5?'50%':(6+i)*10+'%');
    card.insertAdjacentHTML('beforeend','<span class="sail">Start Sprint ›</span>');
  });
  let currentZone='forest';
  function showBest(){
    const records=sprintPoints(game);
    const best=currentZone==='random'
      ?climates.reduce((a,b)=>(records[b]??-1)>(records[a]??-1)?b:a)
      :currentZone;
    const score=records[best];
    const fast=game.leaderboard.filter(r=>r.ms>0&&(currentZone==='random'||r.biome===currentZone)).sort((a,b)=>a.ms-b.ms)[0];
    const suffix=k=>currentZone==='random'?' ('+lands[k]+')':'';
    el('course-details').textContent='★ Best score · '+(score==null?'—':score.toLocaleString()+suffix(best))+'\n◷ Fastest · '+(fast?raceTime(fast.ms)+suffix(fast.biome):'—');
  }
  const picker=scrollCards(deck,'biome',0,i=>{currentZone=deck.children[i].dataset.zone;showBest()});

  el('map-open').onclick=()=>{showBest();map.showModal();picker.focus()};
  el('map-close').onclick=()=>map.close();
  el('biomes').onclick=e=>{
    const zone=e.target.closest('button')?.dataset.zone;
    if(!zone)return;
    map.close();
    game.chooseMode('sprint',zone==='random'?climates[Math.floor(Math.random()*climates.length)]:zone,false);
  };
  el('pause-home').onclick=()=>{
    if(game.practice)return leavePractice(game);
    clearNotes(game);closeStory(game);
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
    ['First light','Reach a portal','crossings',1,'portal'],
    ['Fleet feet','Beat the turn target or tie it','fast',1,'sprint'],
    ['Double prize','Finish on time with the jewel','combo',1,'multiplier'],
    ['Unscathed','Finish with five full hearts','full',1,'health'],
    ['First duel','Defeat a guardian','wins',1,'blade'],
    ['Monster hunter','Defeat 25 guardians','wins',25,'pip'],
    ['Careful hands','Disarm 5 traps by hand','disarmed',5,'kit'],
    ['Trailblazer','Use 3 Trail Compasses','paths',3,'scanner'],
    ['Gem finder','Collect a region jewel','jewels',1,'jewel'],
    ['Treasure hunter','Find jewels in 20 regions','jewels',20,'cave'],
    ['Centennial','Find all 100 region jewels','jewels',100,'cup'],
    ['Against the tide','Complete a Biome Sprint','finish',1,'endless'],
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
function setupGuide(el,game){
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
      ['step','One tile per turn','Tap a nearby tile or use WASD or arrow keys. Press Space to wait.'],
      ['crack','Watch the cracks','Your start counts. Two dots mean danger. A third visit breaks the tile.'],
      ['portal','Find the portal','Cross 5 islands to heal one heart.'],
      ['view','Look around','Drag to turn, scroll to zoom. Z follows, V looks down.']
    ],
    Survival:[
      ['blade','Strike next door','Move into a guardian to attack. One enemy responds.'],
      ['spikes','Hidden traps','Tap the pliers above an adjacent trap to spend a kit.'],
      ['kit','Make it safe','Open chests for kits. T spends one kit and one turn.'],
      ['shield','Armor first','Blue hearts take damage before red hearts.']
    ],
    Tactics:[
      ['shield','Brace & shove','Wait to block half a heart. Strike next to push.'],
      ['blade','Flank','Strike from behind or above for double damage.'],
      ['spikes','Red sparks','Avoid flaring tiles. Push guardians onto traps.'],
      ['shield','Boss armor','Two sword hits take a heart. A shove onto a crack or trap takes one right away.']
    ],
    Pack:Object.keys(gearArt).map(k=>[k,ITEMS[k].name,ITEMS[k].desc]),
    Rewards:[
      ['bag','Pack supplies','Choose Keep before crossing. Press I to use supplies.'],
      ['jewel','Golden jewel','Earn 200 points and choose whether to keep a compass.'],
      ['scanner','Plan a route','Press 3 to trace a path. Enemies can still move.'],
      ['cup','Race the clock','Your first step starts each island’s timer. Opening a menu won’t pause it.']
    ]
  };
  Object.assign(glyphs,drawings);
  const tabs=el('guide-tabs'),panel=el('guide-scenes');
  const categories={
    'Getting started':pages.Travel,'Combat':[...pages.Survival,...pages.Tactics],
    'Supplies':pages.Pack,'Scoring & rewards':[...pages.Rewards,['cup','Stars','Finish at the target for three stars, up to two turns late for two, or up to four late for one. Each star adds 50 points.']],
    'Tiles & terrain':Object.entries(tileStyles).map(([key,[,title,text]])=>[()=>legendIcon(key),title,text]),
    'Traps':Object.values(TRAPS).map(t=>['spikes',t.name,(t.damage===20?'Lose one heart. ':'Lose half a heart. ')+({curse:'Sight shrinks for eight turns.',poison:'Poison threatens another half heart.',teleport:'The rift relocates you.'}[t.id]||'Use a Trap Kit from beside it.')]),
    'Chests & sketches':[...chestTypes.map(([,name,,desc])=>['chest',name,desc]),...bonusChests.map(([name,key])=>['chest',name,'350 points, a Trap Kit and '+ITEMS[key].name+'.'])],
    'Island events':events.map(([title,line])=>['portal',title,line]),
    'Blessings':Object.entries(blessings).map(([name,line])=>[blessingIcons[name]||'shield',name,line]),
    'Status effects':[['antidote','Poison','Lose half a heart when the counter reaches zero. Use a vial first.'],['antidote','Curse','Only nearby tiles stay visible. A vial restores your sight.'],['shield','Braced','Wait to block half a heart. Strike next to shove.'],['multiplier','Double points','Movement and attacks earn twice the points for the turns shown.'],['antidote','Burning','Move away or use a vial before the next three-second burn.'],['shield','Protected','A vial blocks new curses and poison for three turns.']],
    'Attack warnings':Object.entries(attackStyles).map(([key,[title]])=>[()=>attackIcon(key),title,enemyTips[key]||habitats[key]?.[5]||'Step clear of the stripes before the next attack.']),
    'Guardians':bestiary.map(([type,name])=>[()=>enemyIcon(name,type),name,enemyTips[type]]),
    'Biomes & bosses':Object.entries(habitats).flatMap(([key,[boss,type,foe,tile,line,move]])=>[[key==='tundra'?'endless':key,lands[key],tile+' · '+line],[()=>enemyIcon(foe,type),foe,enemyTips[type]],[()=>enemyIcon(boss,'boss-'+key),boss,move]]),
    'Region guardians':REGIONS.map((r,i)=>{const type=guardianFor(r,0).family;return [()=>enemyIcon(r.guardian,type),r.guardian,r.name+' · '+enemyTips[type]]}),
    'Landmarks':[...new Set([...Object.values(sights),'Juniper camp','Lotus spring','Blossom tree','Fruit market','Garden bench'])].map(name=>{
      const hosts=REGIONS.filter(r=>r.landmark===name).slice(0,3).map(r=>r.name);
      return ['pip',name,(hosts.length?'Look near '+hosts.join(', ')+'. ':'')+'Tap to hear PiP’s advice. Walk around the scenery.'];
    }),
    'Collectibles':[['jewel','Region jewels','Find a jewel in each of the 100 regions. Revisit a region to collect a missed jewel.'],['chest','Explorer sketches','Each Lost Sketchbook reveals one of eight illustrations in Profile.'],['medal','Outfits','Open Profile and choose Outfit. Every four achievements unlock another look until you have all four.'],['cup','Podium frames','A top-three rank gives your portrait a frame when you view the board. A dashed frame marks today’s result.']],
    'Map Legends':[]
  };
  const icons=['guide','blade','bag','scoreStar','crack','spikes','chest','sprint','shield','antidote','bomb','horn','forest','wing','cave','medal','portal'];
  const nav=document.createElement('nav');nav.id='guide-pages';panel.after(nav);
  const tooltip=document.createElement('span');tooltip.id='topic-tooltip';tooltip.hidden=true;el('guide-top').append(tooltip);
  for(const [i,key] of Object.keys(categories).entries()){
    const icon=icons[i],b=document.createElement('button');
    b.setAttribute('aria-label',key);b.dataset.topic=key;
    b.innerHTML=(drawings[icon]?'<svg viewBox="0 0 64 64" stroke="#493829" stroke-width="3">'+drawings[icon]+'</svg>':gearArt[icon]?gearIcon(icon):glyphs[icon]?enamel(icon):enemyIcon('',icon).outerHTML)+'<span>'+key+'</span>';
    b.onclick=()=>{tooltip.hidden=true;show(key)};
    b.onmouseenter=b.onfocus=()=>{
      tooltip.textContent=key;tooltip.hidden=false;
      const r=b.getBoundingClientRect();
      tooltip.style.left=Math.max(85,Math.min(innerWidth-85,r.x+r.width/2))+'px';
      tooltip.style.top=r.bottom+4+'px';
    };
    b.onmouseleave=b.onblur=()=>tooltip.hidden=true;
    tabs.append(b);
  }
  tabs.onscroll=()=>tooltip.hidden=true;
  tabs.onwheel=e=>{
    if(tabs.scrollWidth>tabs.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){
     e.preventDefault();tabs.scrollLeft+=e.deltaY;
    }
  };
  let cards=[],offset=0;
  function turn(delta){
    const count=innerHeight<500?(innerWidth>=720?2:1):innerWidth<600?(innerHeight<700?2:3):innerHeight>=870?6:innerHeight>=670?4:2;
    const total=Math.max(1,Math.ceil(cards.length/count));
    offset=(Math.min(total-1,Math.floor(offset/count))+delta+total)%total*count;
    panel.replaceChildren(...cards.slice(offset,offset+count));
    panel.style.setProperty('--guide-columns',count===1||innerWidth<600?1:2);
    nav.querySelector('output').textContent=(offset/count+1)+' / '+total;
    nav.firstChild.disabled=nav.lastChild.disabled=total===1;
    if(game.liveUI&&delta)popIn(game,panel);
  }
  function show(name){
    if(name==='Travel')name='Getting started';
    offset=0;
    for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.topic===name));
    const active=tabs.querySelector('[aria-pressed=true]');
    if(active)tabs.scrollLeft=active.offsetLeft-(tabs.clientWidth-active.offsetWidth)/2;

    panel.classList.toggle('inline-legends',name==='Map Legends');
    if(name==='Map Legends'){
      renderLegend(game,panel);cards=[...panel.querySelectorAll('p')];
    }else cards=categories[name].map(([icon,title,caption],i)=>{
      const card=document.createElement('figure');
      card.innerHTML='<span class="guide-art" style="--scene:'+((6+i%5)*10)+'%"></span><figcaption><b></b></figcaption>';
      if(typeof icon==='function')card.firstChild.append(icon());
      else card.firstChild.innerHTML=drawings[icon]?'<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#493829" stroke-width="3">'+drawings[icon]+'</svg>':gearArt[icon]?gearIcon(icon):enamel(icon);
      card.querySelector('b').textContent=title;card.lastChild.append(caption||'Move beside this guardian to strike.');
      return card;
    });
    turn(0);
  }
  pageControls(panel,nav,turn);

  window.addEventListener('resize',()=>turn(0));
  game.showGuideTopic=show;
  show('Travel');
}

// Sprint times are pruned to 20 per course. Keep the best points independently.
function sprintPoints(game,completed=false){
 const scores={};
 function add(zone,score){
   if(Object.prototype.hasOwnProperty.call(habitats,zone)&&Number.isFinite(score))scores[zone]=Math.max(scores[zone]??0,score);
 }
 try{
   for(const [zone,score] of Object.entries(JSON.parse(localStorage.getItem('ti.sprintPoints')||'{}')))add(zone,score);
 }catch{}
 for(const run of game.leaderboard||[])add(run.biome,run.score);
 if(completed){
   add(game.climate,game.score);
   try{localStorage.setItem('ti.sprintPoints',JSON.stringify(scores))}catch{}
 }
 return scores;
}
function sprintCard(k){
 const tags={forest:'Gentle',cave:'Tricky',desert:'Brisk',tundra:'Tricky',magma:'Hard'};
 if(k==='random')return '<button data-zone="random"><span class="art">'+enamel('random')+'<em>Surprise</em></span><span class="detail"><b>Random</b>Let PiP pick one of the five landscapes. Stay in that biome for all ten islands.</span></button>';
 const [boss,,foe,tile,line,move,color]=habitats[k];
 const art={
 forest:'<path d="M20 30 6 14l19 6m19 10 14-16-19 6" fill="#589d62"/><ellipse cx="32" cy="36" rx="22" ry="19"/><path fill="ivory" d="M19 49Q6 50 7 35l12 7m26 7q13 1 12-14l-12 7"/><ellipse fill="#edab88" cx="32" cy="44" rx="12" ry="8"/><path d="M28 42v4m8-4v4"/>',
 desert:'<path d="M30 47 9 39 2 13l19 10L31 6l13 17 18-10-7 26-21 8" /><path fill="ivory" d="M14 28 31 15l19 13-7 20-11 7-12-7Z"/><path fill="orange" d="m23 39 9-5 9 5-9 14Z"/>',
 cave:'<path d="M9 38 5 18l13 5L23 6l9 9 9-9 6 17 12-5-4 20Z"/><path fill="#456878" d="M9 28 32 17l23 11-6 19-17 12-17-12Z"/><path d="M32 17v40L20 43Zm0 40 12-14-12-26Z"/>',
 magma:'<path d="M28 58Q-2 41 14 19L30 6l20 10Q68 39 36 58Z"/><path fill="#efe5ff" d="m17 31 15-10 15 10-6 15H23Z"/><path fill="none" stroke="#ba284d" d="M32 44v10l-5 4m5-4 5 4"/>',
 tundra:'<path d="M16 45 3 38 1 21l8 7 3-12 8 12-3 9 15 3 15-3-3-9 8-12 3 12 8-7-2 17-13 7Z"/><ellipse cx="32" cy="40" rx="19" ry="14"/><path d="m18 46-9 6m37-6 9 6M18 50l-4 7m32-7 4 7"/>'
 }[k];
 const portrait='<svg viewBox="0 0 64 64" role="img" aria-label="'+boss+'" stroke="#183442" stroke-width="2.5" stroke-linejoin="round" fill="'+color+'">'+art+'<g fill="#ffe89b"><circle cx="23" cy="32" r="4"/><circle cx="41" cy="32" r="4"/></g><path d="m18 26 10 4m18-4-10 4"/></svg>';
 return '<button data-zone="'+k+'"><span class="art">'+enamel(k==='tundra'?'endless':k)+'<em>'+tags[k]+'</em>'+portrait+'</span><span class="detail"><b>'+lands[k]+'</b><strong>'+tile+'</strong> · '+line+'<small>'+foe+' & roaming guardians<br>Boss · '+boss+'<br>'+move+'</small></span></button>';
}
