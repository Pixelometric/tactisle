// Practice islands use real landing, equipment, terrain and combat resolution.
const chapters=['PiP’s Landing','Treasures & Tools','Danger Tiles','Guardians','Boss Trial','Explorer’s Crossing'];
const hudTour=[
 ['player-id','Your explorer','Your portrait and public alias appear here. Use an alias, never your real name.'],
 ['hud-hp-text','Hearts','Red is health. Blue armor takes damage first. Lose all your hearts and you fall. I’ll rescue you here.'],
 ['points-open','Score','Steps, treasure, battles and crossings earn points. Tap the star for a breakdown.'],
 ['run-stats','Jewels and supplies','The jewel count shows your finds. The bag shows slots used. Keep a supply, leave it or swap when full.'],
 ['island-title','Where you are','Check your island and its name here. Practice is untimed. In a run, the clock starts on your first step each island.'],
 ['journey','Turns and stars','The first number counts turns used. Finish within the second number for three stars worth 50 points each. Going over costs stars, not your life.'],
 ['movement-pad','Move or wait','Tap a nearby tile or use the arrows. Wait to brace, then strike to shove. Waiting never cracks a tile.'],
 ['pad-toggle','Movement controls','Use the controller button to hide or show the directional pad.'],
 ['inventory-quickbar','Quick supplies','Tap a tool to use it. Resin repairs a deep crack. A stone jumps to a safe tile. Kits disarm adjacent traps.'],
 ['btn-inventory-header','Backpack','Open your bag to inspect supplies and choose one to use. A vial clears poison and curses.'],
 ['travel','Achievements','Open your passport to check discoveries and stars. Practice leaves your records untouched.'],
 ['btn-audio','Sound','Tap the speaker to mute or restore game sounds.'],
 ['view-toggle','Camera','Open the camera controls to rotate, look down or follow your explorer. Drag the island to turn it.'],
 ['island-hints','Map Legends','This legend explains every tile type on your current island. Tap the list to fold it, then tap the map icon to reopen it.'],
 ['field-notes','PiP’s tips','In a run, new discoveries appear here. Use the arrows to browse. Tips stay until closed or you leave the island. Use Menu → PiP’s tips to reopen them here. Seen tips won’t pop up again this run.'],
 ['btn-menu-action','Game menu','Open the menu for settings, map symbols and help. You can leave practice here.']
].map(([id,title,line])=>['tour',title,line,'Follow the gold highlight.',id]);

const lessonSets=[
 [
 ['step','Find the glowing portal','I’m PiP. Tap or click a neighboring tile, or use arrows / WASD. Your start counts as visit one.','Move left to the ring.',[1,5]],
 ['step','First visit: it cracks.','A fine crack and one pip mean you can return safely once.','Move right to your starting tile.',[2,5]],
 ['step','Second visit: danger!','Two pips and amber light mean your next landing here will break the tile.','Move left again.',[1,5]],
 ['step','Try a third visit','Even full hearts won’t save you. I’ll catch you this time.','Go right onto the glowing crack.',[2,5]],
 ['reset','Third visit: collapse.','That’s how a journey ends. I’ve got you! Let’s try a fresh route.','Retry safely.'],
 ['step','A fresh start','Reach the turquoise portal without stepping on any tile three times.','Go up.',[2,4]],
 ['step','One more step','You can take as long as you need to plan before your first step on each island.','Enter the portal.',[2,3]],
 ],
 [
 ['step','Open the chest','Relic chests give 350 points. Other chests may contain supplies or offer a trade.','Step right.',[3,5]],
 ['step','Island jewel','Worth 200 points and usually a Trail Compass. Finish at or under target with it for a shield.','Collect the jewel above you.',[3,4]],
 ['step','Pick up a supply','Supplies give 60 base points. A card tells you what you can keep before leaving the island.','Move right to the resin.',[4,4]],
 ['keep','Mending Resin','Keep costs one pack slot. Leave declines it. Carry six supplies, up to three of each. Swap one when full.','Keep the resin to practise repairing.'],
 ['repair','Repair a deep crack','One resin restores one safe return here or beside you. It costs no turn.','Select resin, then tap the green tile above.', 'repair'],
 ['warp','Warp Stone','I’ve packed a stone. Spend it to jump up to four tiles without a turn. You need a safe landing.','Select the stone, then tap the violet ring.', 'warp'],
 ['disarm','Disarm the spikes','The spikes beside you cost a heart. Spend one kit and one turn to lower them.','Tap the pliers or press T.',[5,3]],
 ['step','Cross the grate','The spikes are down. You can walk across the grate safely.','Step onto the grate.',[5,3]],
 ['step','Try a curse','This trap costs half a heart and dims your view. I’ve packed a cure.','Step onto the pink trap.',[5,2]],
 ['antidote','Cure the curse','Curse hides everything beyond the four tiles beside you. The number under your hearts counts turns left. A vial clears it and gives three turns of protection.','Tap the green Purify Vial.','antidote'],
 ['step','Sight restored','Ward blocks new poison and curses until its counter runs out.','Open the first chest.',[4,2]],
 ['pack','Health Elixir','This potion restores one heart. Keep it in your bag or leave it here.','Choose Keep or Leave.','health'],
 ['step','One more chest','Unclaimed supplies disappear when you leave.','Open the second chest.',[3,2]],
 ['pack','Aegis Barrier','Use this shield to fill two blue armor hearts.','Choose Keep or Leave.','shield'],
 ['path','Trail Compass','The jewel gave you a compass. Use it to draw a route that avoids known traps and enemies.','Tap the compass or press 3.'],
 ['step','Follow the dots','The compass stays active until you cross. Watch for enemies moving into your path.','Follow the first dot.',[3,1]],
 ['step','Leave the island','Your supplies travel with you in a real run.','Enter the portal.',[2,1]]
 ],
 [
 ['step','Spring leaf','A green leaf bounces you forward one extra tile if the landing is safe.','Move right onto the leaf.',[2,5]],
 ['step','Ice slick','Unlike leaves, ice slides you straight until blocked. Pickups, traps and other special tiles interrupt the slide.','Move up onto ice.',[3,4]],
 ['step','Twin gate','Violet gates teleport you to their matching tile when it is clear.','Step left through the gate.',[2,1]],
 ['step','Brittle bridge','One landing makes two cracks. Never return to a crumbling tile.','Go down once.',[5,3]],
 ['disarm','Make the spikes safe','You are next to spikes. A kit lowers them without costing a heart.','Tap the pliers or press T.',[5,4]],
 ['step','Cross safely','The grate is flat. It can no longer hurt you.','Cross the grate.',[5,4]],
 ['step','Hot pool','Lose half a heart every 3 seconds on a hot pool. Move away or use a vial.','Step left into the pool.',[4,4]],
 ['antidote','Burning','You lose half a heart every three seconds while standing here. Moving away stops it. Try cooling the tile with a vial.','Use the green vial now.'],
 ['step','Cooled down','You are safe here until you leave. A hot tile can burn you again on re-entry.','Follow the ring.',[4,3]],
 ['step','Check your path','Hold or hover over a tile to inspect it.','Step toward the portal.',[4,2]],
 ['step','Clear ground','Avoid the cracked bridge on your right.','Enter the portal.',[4,1]]
 ],
 [
 ['step','Dodge the charge','Guardians act after you. Foxes pursue straight paths. Stags charge along red stripes on their next action.','Step up out of the stripes.',[2,4]],
 ['wait','Brace for contact','One guardian responds per turn. Hearts show health. Waiting blocks half a heart and prepares a shove.','Press Space or tap Wait.','dpad-wait'],
 ['next','Braced for the next hit','Waiting raised your shield. It blocks half a heart this turn. Attack straight away to shove the stag back.','Look for Braced under your hearts.','Braced'],
 ['strike','Strike and shove','Move into an adjacent foe to swing your sword. Bracing pushes survivors back. A trap deals two more hearts.','Strike down to push the stag onto spikes.',[2,5]],
 ['next','Poison · 3 turns','The purple drop under your hearts means poison. In three turns you’ll lose half a heart unless you use a Purify Vial.','Look at the purple counter.','Poison'],
 ['next','Double points · 5 turns','The purple gem is a helpful effect. For five more turns, a 5-point step earns 10 points.','Each turn lowers the number by one.','Double points'],
 ['step','The path is clear','The stag fell on the spikes. No guardian can chase you now.','Enter the portal.',[2,3]]
 ],
 [
 ['strike','Break the armor','This young beast has one heart. Two sword hits take a heart, or shove it onto a crack or trap in one hit.','Strike right once.',[3,5]],
 ['strike','Finish the fight','The broken shield means the boss is vulnerable. Your next hit takes its heart and opens the portal.','Strike right again.',[3,5]],
 ['step','The portal is open','You’ve used two turns. Enter the portal on turn three to earn all three stars and 150 extra points.','Enter the portal for your final challenge.',[2,4]],
 ],
 [
 ...hudTour,
 ['settings','Settings','Open Settings from the menu to tune controls, visuals and sound. Select an option to see what it does.','Open Settings, then choose Done.','btn-menu-action'],
 ['bomb','Burst Bomb','Three guardians from different biomes guard this island. A bomb hits all eight neighboring tiles for two hearts each. Bosses resist bombs.','Use the bomb on the nearby fox.'],

 ['explore','Your turn','Choose your own route. Defeat the remaining guardians to summon the Crystal Golem. I’ll explain what happens as you go.','Defeat the boss and reach the portal.'],
 ['finish','Want to go through any section again?','Endless and Biome Sprint shuffle layouts every run. Choose whether to share Endless scores and completed Sprint times in Profile. Use an alias only.','']
 ]
];
const lessons=lessonSets.flat();
function finalIsland(b){
 b.boardSize=11;b.climate='cave';
 const d=arenaPlan(b);
 return Object.assign(d,{biome:b,par:16,heights:d.map.map(row=>row.map(()=>0)),centerY:0,decorTiles:[],items:[],traps:[],enemies:[],stamp:{x:3,y:3}});
}
function stockTrial(g){
 const d=g.dungeon,f=d.field;
 prepareArena(g);
 const boss=d.enemies[0];
 boss.hp=boss.maxHp=boss.data.maxHp=40;
 d.waitingBoss=boss;
 d.enemies=[['magma',4,9],['forest',5,6],['desert',8,4]].map(([climate,x,y],j)=>
   spawnGuardian({...g.biome,native:true,climate,accent:habitats[climate][6]},0,{x,y}));
 d.enemies.forEach((e,j)=>e.id='scout'+j);
 d.par=g.par=24;
 f.kind=13;f.pads=[70,74];f.special=[
  {i:91,c:'forest'},{i:95,c:'tundra'},{i:67,c:'cave',to:31},{i:31,c:'cave',to:67},
  {i:47,c:'magma'},{i:29,c:'desert'}
 ];
 for(const [x,y,type] of [[4,8,'spike'],[7,7,'curse'],[2,5,'poison'],[8,5,'fire'],[1,3,'teleport']])
   d.traps.push({x,y,type,data:TRAPS[type],triggered:false,revealed:true});
 d.items=[[5,8,'chest'],[3,7,'health'],[6,8,'shield'],[8,3,'bomb'],[4,2,'scanner'],[2,4,'chest']].map(([x,y,type])=>({x,y,type,data:x===2?{...ITEMS.chest,name:'Thorn coffer',choice:'curse'}:ITEMS[type]}));
 Object.assign(g.inventory,{bomb:1,kit:1,antidote:1,repair:1,warp:1});
}
function spawnTrialBoss(g){
 const d=g.dungeon,e=d.waitingBoss;
 if(!e||d.enemies.some(a=>!a.dead))return;
 const spot=[[5,5],[5,3],[7,5],[3,5]].find(([x,y])=>g.safeLanding(x,y));
 if(!spot)return;
 place(e,...spot);d.waitingBoss=null;d.enemies.push(e);g.spawnBurst(e.x,e.y,e.data.color,32);
 g.practice.spawned=true;
}
function inTrial(g){return g.practice?.section===5}
function roaming(g){return inTrial(g)&&lessons[g.practice.index][0]==='explore'&&!g.practice.failed}
function pointOut(id){
 document.querySelectorAll('.coach-focus').forEach(el=>el.classList.remove('coach-focus'));
 const el=typeof id==='string'?rankEl(id):id;
 if(el)el.classList.add('coach-focus');
}
function trialNote(title,line,target,task='Defeat the boss and enter the portal.'){
 pointOut(target);
 rankEl('coach-title').textContent=title;
 rankEl('coach-line').textContent=line;
 rankEl('coach-task').textContent=task;
 rankEl('lesson').scrollTop=0;
}
function trialFailure(g,fall){
 const p=g.practice;
 p.failed=true;g.turn=null;g.nextStep=null;cancelLanding(g);
 rankEl('loot').hidden=true;
 trialNote(fall?'The third visit broke the tile':'Out of hearts',fall?'Two dots mean the next landing breaks the ground. Repair it or take another path.':'Try a shield, an elixir or a different route. Step off stripes before a charge.','hud-hp-text','Retry just this island.');
 rankEl('coach-play').hidden=false;rankEl('coach-play').textContent='Retry island';
}
function trialEffects(g){
 if(!roaming(g))return;
 const p=g.practice,active=[...rankEl('effects').children];
 const added=active.filter(b=>!p.active.has(b.dataset.label));
 p.active=new Set(active.map(b=>b.dataset.label));
 if(added.length){
   const b=added.at(-1),label=b.dataset.label;
   const harmful=['Curse','Poison'].includes(label);
   const intro=label==='Double points'?'I gave you a boost. ':label==='Poison'&&p.walked===2?'This is practice poison. ':'';
   trialNote(harmful?'Debuff · '+label:'Buff · '+label,intro+b.dataset.hint,b,harmful?'Use a Purify Vial or keep moving.':'Watch the counter by your portrait.');
   rankEl('effects').scrollTop=b.offsetTop-active[0].offsetTop;
   p.noticeTurn=g.steps;
 }
}
function trialTurn(g){
 const p=g.practice,d=g.dungeon,boss=bossAlive(d);
 if(p.failed)return;
 if(g.playerX===d.portalPos.x&&g.playerY===d.portalPos.y&&!portalLocked(d)){
   rankEl('loot').hidden=true;
   const result=explorerRating(g.steps,g.par,1);
   g.score+=450*g.scoreMultiplier+result.points;g.updateHUD();
   g.practice.summary=result.stars+' / 3 Explorer stars · '+g.score.toLocaleString()+' points · '+g.steps+' turns';
   g.sound.play('portal');
   p.index++;showLesson(g);return;
 }
 const lost=g.hp<p.lastHp;
 p.lastHp=g.hp;
 if(p.spawned){
   p.spawned=false;
   return trialNote('Crystal Golem · 2 hearts','Dodge the stripes. Its charge leaves a temporary wall. Strike twice per heart or shove it onto a trap.','hud-hp-text');
 }
 if(p.noticeTurn===g.steps)return;
 const enemy=d.enemies.find(e=>!e.dead&&e.warning?.includes(indexOfTile(d,heroPoint(g))));
 if(enemy)trialNote('Move off the stripes','A charge is aimed here. Step sideways to avoid the hit.','movement-pad');

 else if(boss?.swordMark)trialNote('Armor cracked','Strike the boss again to take one heart.','points-open');
 else if(lost)trialNote('You lost health','Check your hearts. Use an elixir to heal, or a shield to absorb the next hit.','hud-hp-text');
 else if(d.visits[indexOfTile(d,heroPoint(g))]===2)trialNote('Two dots · danger','Your next visit here will break the ground. Use resin or go around.','inventory-quickbar');
 else if(g.pending.length)trialNote('Choose your reward','Keep takes a slot. If your pack is full, swap a supply or choose Leave.','loot');
 else if(g.nearbyTrap())trialNote('Trap beside you','Use a kit to disarm it, go around it or push a foe onto it.','inventory-quickbar');
 else if(d.waitingBoss)trialNote('Guardians remaining · '+d.enemies.filter(e=>!e.dead).length,'Move into a guardian to strike. Wait first to push it onto spikes.','movement-pad');
 else if(!boss)trialNote('Portal unlocked','The boss is down. Follow the turquoise light.','journey','Enter the portal to finish.');
 else trialNote('Your route, your choice','Find the jewel for bonus points or head straight for the boss. Strike twice or push it onto a crack or spikes.',null);
 if(d.waitingBoss)rankEl('coach-task').textContent='Defeat the guardians to summon the boss.';
 else if(!boss)rankEl('coach-task').textContent='Enter the portal to finish.';
}
function practiceBoard(b,section){
 if(section===5)return finalIsland(b);
 const map=['########','##....##','#.....##','#......#','#......#','#......#','#.....##','########'].map(row=>Array.from(row,c=>Number(c==='#')));
 const d={map,width:8,height:8,playerPos:{x:section===2?1:2,y:5},portalPos:section===0||section===3?{x:2,y:3}:section===4?{x:2,y:4}:{x:4,y:1},par:section===4?3:8,biome:b,
 layout:chapters[section],water:new Set([0,7,56,63,9,14]),bridges:new Set(),passage:new Set(),
 gardens:new Map([[17,0],[54,2],[22,4]]),heights:map.map(row=>row.map(()=>0)),centerY:0,decorTiles:[],
 enemies:[],stamp:{x:3,y:4,taken:section!==1},traps:[],items:[]};
 if(section===1)d.traps=['spike','curse'].map((type,j)=>({x:5,y:3-j,type,data:TRAPS[type],revealed:true,triggered:false}));
 if(section===1)d.portalPos={x:2,y:1};
 if(section===1)d.items=[{x:4,y:2,type:'chest',data:ITEMS.chest},{x:3,y:2,type:'chest',data:ITEMS.chest},{x:3,y:5,type:'chest',data:ITEMS.chest},{x:4,y:4,type:'repair',data:ITEMS.repair}];
 if(section===2||section===3)d.traps.push({x:section===2?5:2,y:section===2?4:6,type:'spike',data:TRAPS.spike,revealed:true,triggered:false});
 if(section>=3){
   const boss=section===4,e=spawnGuardian(b,0,{x:3,y:5}),hp=boss?20:60;
   Object.assign(e,{boss,hp,maxHp:hp,bobOffset:0,warning:boss?null:[42],data:{...e.data,name:boss?habitats.forest[0]:'Briar Stag',family:'horn',color:habitats.forest[6],maxHp:hp}});
   d.enemies.push(e);
   if(boss)map[5][4]=1;
 }
 return d;
}
function setupLesson(g,n){
 const d=g.dungeon,f=d.field;
 if(n===5)return stockTrial(g);
 if(n===1)d.visits[28]=2;
 if(n===2)Object.assign(f,{kind:13,pads:[36,46],special:[{i:42,c:'forest'},{i:35,c:'tundra'},{i:10,c:'cave',to:21},{i:21,c:'cave',to:10},{i:29,c:'magma'}]});
 if(n===3){g.multiplierTurns=8;g.scoreMultiplier=2;g.poisonTurns=6}
}
function startPractice(g,section=0){
  // Save run-specific references before creating fresh practice state, including any paused turn.
  const keys='pool encounters collapse seed daily ranked splits ghost bestGhost rng perks kills perfect harmed trapKills immune brace freeStep retraced usedSupply pending revived bracedAt mode climate portal startClock result pausedRun level dungeon biome steps floorStart par runStamps hp shieldHits score scoreMultiplier multiplierTurns poisonTurns blindTurns itemsCollected inventory packSelection elapsedTime visitedTiles turn enemyCursor openPackOnRest nextStep route routeOn magnification pitch focusHero particles floatingTexts playerX playerY renderPlayerX renderPlayerY fromPlayerX fromPlayerY targetPlayerX targetPlayerY moveProgress isSliding'.split(' ');
  const saved=Object.fromEntries(keys.map(k=>[k,g[k]]));
  const view=g.world3d,angle=view?.angle??Math.PI/6;
  const padWasClosed=g.liveUI&&rankEl('pad-wrap').classList.contains('folded');
  if(padWasClosed)rankEl('pad-toggle').click();
  g.collapse=null;g.practice={saved,angle,index:0,padWasClosed,viewsWereClosed:g.liveUI&&rankEl('camera-controls').hidden};
  g.floatingTexts=[];g.particles=[];g.routeOn=false;g.pausedRun=false;g.focusHero=false;g.pitch=.745;g.magnification=0;
  if(view)view.angle=view.targetAngle=Math.PI/6;
  g.mode="endless";openSection(g,section);
}

function syncPracticeControls(g){
  const focus=document.getElementById('camera-focus');
  document.getElementById('camera-top').setAttribute('aria-pressed',String(g.pitch===Math.PI/2));
  focus.setAttribute('aria-pressed',String(!!g.focusHero));
  focus.textContent=g.focusHero?'Wide':'Follow';
}

function leavePractice(g,play=false){
  if(!g.practice)return;
  if(!play&&g.liveUI&&!g.loading)return transition(g,'Returning home',()=>leavePractice(g));
  const {saved,angle,padWasClosed,viewsWereClosed}=g.practice;
  if(padWasClosed&&!rankEl('pad-wrap').classList.contains('folded'))rankEl('pad-toggle').click();
  if(viewsWereClosed&&!rankEl('camera-controls').hidden)rankEl('view-toggle').click();
  rankEl('field-notes').hidden=true;rankEl("loot").hidden=true;delete document.body.dataset.trial;
 cancelLanding(g);rankEl("coach-art").replaceChildren();g.practice=null;g.turn=null;g.nextStep=null;
  Object.assign(g,saved);
  g.orbitDirection=0;g.openPackOnRest=false;g.nextStep=null;
  if(g.world3d)g.world3d.angle=g.world3d.targetAngle=angle;
  document.getElementById('lesson').hidden=true;
  document.getElementById('pause-home').textContent='Pause & return home';
  pointOut(null);
  g.overlayGuide.classList.add('hidden');
  g.state='TITLE_SCREEN';
  g.overlayTitle.classList.remove('hidden');
  g.homeStats();
  syncPracticeControls(g);
  g.updateHUD();
  g.updateInventoryUI();
  if(play)g.chooseMode('endless');
}

function openSection(g,n){
 cancelLanding(g);
 const p=g.practice;
 rankEl('loot').hidden=true;document.body.dataset.trial=String(n===5);
 Object.assign(p,{failed:false,active:new Set(),lastHp:g.maxHp,noticeTurn:-1,walked:0});
 p.declined=false;p.section=n;p.index=lessonSets.slice(0,n).reduce((sum,set)=>sum+set.length,0);
 g.startNewGame(1);
 syncPracticeControls(g);
 rankEl('lesson').hidden=false;rankEl('coach-home').hidden=false;
 rankEl('pause-home').textContent='Leave tutorial';
 g.toast.classList.remove('show');
 showLesson(g);
}
function showLesson(g){
 const p=g.practice,n=p.section,$=rankEl;
 const [action,title,line,task,target]=lessons[p.index];
 $('lesson').scrollTop=0;
 try{localStorage.setItem('ti.section',n)}catch{}
 if(action==='finish')remember('chapter'+n);
 if(action==='finish')remember('completed');
 document.querySelectorAll('.coach-focus').forEach(el=>el.classList.remove('coach-focus'));
 $('coach-name').textContent='PiP  ·  '+(n+1)+'/'+chapters.length+'  ·  '+chapters[n];
 $('coach-title').textContent=title;
 $('coach-line').textContent=line;
 $('coach-task').hidden=false;
 $('coach-task').textContent=task;
 $('coach-exit').textContent='Skip';
 $('coach-play').hidden=!['tour','next','reset','finish','keep'].includes(action);
 $('coach-play').textContent=({reset:'Rescue me',keep:'Keep',finish:'Start Endless'})[action]||'Next';
 $('coach-art').innerHTML=action==='keep'?gearIcon('repair')+'<button id="decline">Leave</button>':'';
 if(action==='keep'){
   g.inventory.repair=0;g.updateInventoryUI();
   $('decline').onclick=()=>{
     $('coach-task').textContent='Left behind. No slot used. Try another sample?';
     $('coach-art').replaceChildren();
     $('coach-play').textContent='Try again';
     p.declined=true;
   };
 }
 if(action==='pack'){
   $('coach-play').hidden=false;$('coach-play').textContent='Keep';
   $('coach-art').innerHTML=gearIcon(target)+'<button id="decline">Leave</button>';
   $('decline').onclick=()=>lessonDone(g,'pack');
 }
 if(action==='path'||action==='bomb')pointOut(document.querySelector('#inventory-quickbar [data-item="'+(action==='path'?'scanner':'bomb')+'"]'));
 if(action==='settings'){
   $('coach-play').hidden=false;$('coach-play').textContent='Open Settings';pointOut(target);
 }
 if(action==='tour'){
   if(target==='island-hints'&&$('island-hints').getAttribute('aria-expanded')==='false')$('island-hints').click();
   if(target==='field-notes'){
     $('field-notes').hidden=false;$('field-notes').querySelector('section').innerHTML='<article><strong>Example · Purify Vial</strong>Clears curses, poison and burning.</article>';
     $('field-notes').querySelector('nav').hidden=true;
   }else $('field-notes').hidden=true;
   if($('pad-wrap').classList.contains('folded'))$('pad-toggle').click();
   pointOut(target);

 }
 if(action==='next')pointOut(document.querySelector('#effects [data-label="'+target+'"]'));
 if(action==='disarm'||action==='antidote'){
   const key=action==='disarm'?'kit':'antidote';
   g.inventory[key]=1;g.updateInventoryUI();kitControls(g);
   pointOut(document.querySelector('#inventory-quickbar [data-item="'+key+'"]'));
   if(action==='antidote')$('effects').classList.add('coach-focus');
 }
 if(action==='warp'){g.inventory.warp=1;g.updateInventoryUI()}
 p.tile=Array.isArray(target)?target:null;
 if(action==='repair'||action==='warp')document.querySelector('#inventory-quickbar [data-item="'+action+'"]')?.classList.add('coach-focus');
 if(action==='wait'){
   if($('pad-wrap').classList.contains('folded'))$('pad-toggle').click();
   $('dpad-wait').classList.add('coach-focus');
 }
 if(g.liveUI)popIn(g,$('coach-line'));
 if(action==='finish'){if(needsPassport())return askNickname(g,true,()=>chapterMenu(g,true));chapterMenu(g,true)}
}
function chapterMenu(g,end=false){
 const box=rankEl('chapters');
 let resume=0;
 try{resume=Number(localStorage.getItem('ti.section'))||0}catch{}
 box.querySelector('h2').textContent=end?'Want to go through any section again?':'Learn the Island';

 const topics=['Learn the three visits','Repair, warp and disarm','Read the terrain','Dodge and shove','Break the armour','Try a full island'];
 rankEl('chapter-list').innerHTML=chapters.map((title,i)=>{
   const done=seen('chapter'+i);
   return '<button data-chapter="'+i+'" '+(!end&&!done&&i===resume?'aria-current="step"':'')+' style="--scene:'+i*10+'%"><span class="lesson-view"><i>'+(i+1)+'</i></span><b>'+title+(done?' ✓':'')+'</b><small>'+(end?'Replay · ':'')+topics[i]+'</small></button>';
 }).join('');
 rankEl('chapter-result').hidden=!end;
 rankEl('chapter-result').textContent=end?g.practice.summary+' — PiP · '+lessons.at(-1)[2]:'';
 rankEl('chapter-start').hidden=!end;
 rankEl('chapters-close').textContent=end?'Main Menu':'Back';
 if(end)rankEl('chapter-result').insertAdjacentHTML('afterbegin',pipFace('chapter'));
 box.showModal();
}
function practiceAction(g,action,x,y){
 if(!g.practice||roaming(g))return true;
 if(g.practice.failed)return false;
 const [expected,,,task,target]=lessons[g.practice.index];
 if(expected===action&&(action==='disarm'||!Array.isArray(target)||target[0]===x&&target[1]===y))return true;
 rankEl('coach-task').textContent='Try this first. '+task;return false;
}
function lessonDone(g,action){
 if(!g.practice||lessons[g.practice.index][0]!==action)return;
 if(action==='explore')return trialTurn(g);
 if(lessonSets[g.practice.section].at(-1)===lessons[g.practice.index]){
   remember('chapter'+g.practice.section);
   g.sound.play('portal');return openSection(g,g.practice.section+1);
 }
 g.practice.index++;showLesson(g);
}
function installGuide(g){
 const el=rankEl;
 el('practice').onclick=()=>chapterMenu(g);
 el('chapter-start').onclick=()=>{el('chapters').close();leavePractice(g,true)};
 el('coach-exit').onclick=()=>{
   if(!g.practice)return closeStory(g);
   if(g.practice.section===5)return leavePractice(g);
   openSection(g,g.practice.section+1);
 };
 el('coach-home').onclick=()=>leavePractice(g);
 el('coach-play').onclick=()=>{
   if(!g.practice)return g.story?.();
   const action=lessons[g.practice.index][0];
   if(g.practice.failed){const n=g.practice.section;openSection(g,n);if(n===5){g.practice.index=lessons.length-3;showLesson(g)}return}
   if(action==='pack'){g.inventory[lessons[g.practice.index][4]]++;g.updateInventoryUI();g.updateHUD();return lessonDone(g,'pack')}
   if(action==='settings')return el('settings').showModal();
   if(action==='finish')return leavePractice(g,true);
   if(action==='reset'){g.collapse=null;g.startNewGame(1)}
   if(action==='keep'&&g.practice.declined){g.practice.declined=false;return showLesson(g)}
   if(action==='keep'){g.inventory.repair=1;g.updateInventoryUI()}
   if(['tour','next','reset','keep'].includes(action))lessonDone(g,action);
 };
  const tip=el('hint');
  const tips={
    practice:'Learn on a practice island. Your run and achievements stay safe.',
    'camera-top':'Toggle a straight overhead view [V]. Drag vertically to tilt.',
    'btn-menu-action':'Pause and read the field guide [M].',
    'btn-inventory-header':'Open your pack [I] to inspect or use supplies.',
    travel:'Open your book of achievements [P].',
    'dpad-wait':'Wait [Space] and let one guardian act.',
    'camera-focus':'Look for gold sparkles around Explorer. Follow or zoom out [Z].',
    'camera-reset':'Restore the starting camera angle [0].',
    'camera-left':'Hold to orbit left [Q].','camera-right':'Hold to orbit right [F].',
    'btn-audio':'Switch sound effects on or off.',
    disarm:'Disarm [T] uses one Trap Kit and a turn to clear the highlighted trap.',
    journey:'Turns used and target. Finish on time with the jewel to earn a shield.',
    'hud-hp-text':'Red hearts show health. Blue hearts absorb damage first.'
  };
  for(const [id,copy] of Object.entries(tips)){
    const node=el(id);
    node.dataset.hint=copy;
    node.removeAttribute('title');
    node.setAttribute('aria-description',copy);
  }
  let timer,hold,last,origin,hover;
  function settled(){
    const remaining=hover.until-performance.now();
    if(remaining>0)timer=setTimeout(settled,Math.ceil(remaining));
    else {const {x,y}=hover;hover=null;peek(x,y)}
  }
  function hide(){
    clearTimeout(timer);hover=null;if(!tip.hidden)tip.hidden=true;last=null;
  }
  function show(copy,x,y,bottom=y){
    if(!copy)return hide();
    tip.classList.toggle('rating-tip',copy.startsWith('★★★'));
    tip.textContent=copy;tip.hidden=false;
    const w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(6,Math.min(innerWidth-w-6,x-w/2))+'px';
    tip.style.top=(y>h+16?y-h-10:Math.min(innerHeight-h-6,bottom+10))+'px';
  }
  function inspect(e){
    const node=e.target.closest?.('[data-hint],#inventory-quickbar [data-item]');
    if(!node||node===last)return;
    hide();last=node;
    const item=ITEMS[node.dataset.item];
    const rect=node.getBoundingClientRect();
    timer=setTimeout(()=>show(item?item.name+' ['+item.key+'] · '+item.desc:node.dataset.hint,rect.left+rect.width/2,rect.top,rect.bottom),330);
  }
  document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')inspect(e)});
  document.addEventListener('focusin',inspect);
  document.addEventListener('click',e=>{
    const node=e.target.closest?.('#effects button,#hud-hp-text,#journey,#run-stats span');
    if(!node)return;
    hide();last=node;
    const r=node.getBoundingClientRect();
    show(node.dataset.hint,r.left+r.width/2,r.top,r.bottom);
    timer=setTimeout(hide,4500);
  });
  for(const name of ['focusout','pointerdown','keydown'])document.addEventListener(name,hide,true);
  document.addEventListener('pointerout',e=>{if(last&&!last.contains(e.relatedTarget))hide()});
  const canvas=g.canvas;
  function peek(x,y){
    if(g.state!=='IN_GAME'||g.turn||g.book.open||g.overlayInventory.open||!g.overlayGuide.classList.contains('hidden'))return;
    const rect=canvas.getBoundingClientRect(),cell=g.screenToGrid(x-rect.left,y-rect.top);
    if(!cell)return;
    const copy=tileHint(g,cell);
    if(copy)show(copy,x,y);
    return !!copy;
  }
  canvas.addEventListener('pointermove',e=>{
    if(origin&&Math.hypot(origin.x-e.clientX,origin.y-e.clientY)>5)clearTimeout(hold);
    if(e.buttons||e.pointerType==='touch')return;
    if(!hover){hide();hover={};timer=setTimeout(settled,430)}
    hover.x=e.clientX;hover.y=e.clientY;hover.until=performance.now()+430;
  });
  canvas.addEventListener('pointerleave',hide);
  canvas.addEventListener('pointerdown',e=>{
    g.holdHint=false;origin={x:e.clientX,y:e.clientY};
    hold=setTimeout(()=>{g.holdHint=peek(e.clientX,e.clientY)},460);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{
    clearTimeout(hold);origin=null;
    if(g.holdHint)timer=setTimeout(hide,2300);
  });
  canvas.addEventListener('click',e=>{if(g.holdHint){e.stopImmediatePropagation();g.holdHint=false;timer=setTimeout(hide,2300)}},true);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
}

function tileHint(g,cell){
  if(g.blindTurns&&distance(heroPoint(g),cell)>1)return "Hidden by the curse";
  const d=g.dungeon,at=t=>t&&t.x===cell.x&&t.y===cell.y;
  const enemy=d.enemies.find(t=>!t.dead&&at(t));
  if(enemy?.boss)return enemy.data.name+' · '+enemy.hp/20+' hearts. '+habitats[g.biome.climate][5]+' Two hits per heart, or push onto cracks or spikes.';
  if(enemy)return enemy.data.name+' · '+(styles[school(enemy)]||'Pursuit')+' · '+enemy.hp/20+' hearts. Hits for '+(enemy.data.damage===20?'1':'½')+' heart. Move into it to strike.';
  if(at(d.portalPos)&&portalLocked(d))return 'Locked portal · Defeat the boss first.';
  if(at(d.portalPos))return 'Portal · Finish within '+g.par+' turns for three Explorer stars (+150). Each star is worth 50.';
  if(!d.stamp?.taken&&at(d.stamp))return 'Jewel · Trail Compass and 200 points. Every fifth island cleared restores one heart.';
  const trap=d.traps.find(at);
  if(d.visits?.[cell.y*d.width+cell.x]>=2)return 'Visits left: 1 · Next landing collapses.';
  if(trap?.revealed)return trap.triggered?'Safe crossing':trap.data.name+' · '+({spike:'Lose one heart.',fire:'Lose one heart.',poison:'Lose half a heart now and half next turn.',curse:'Lose half a heart and reduce sight.',teleport:'Lose half a heart and warp away.'})[trap.type]+' Disarm from an adjacent tile [T].';
  const item=d.items.find(t=>!t.collected&&at(t));
  if(item)return item.revealed||Math.hypot(item.x-g.playerX,item.y-g.playerY)<=(g.blindTurns?1.5:g.perks.includes('Keen eye')?4.4:2.2)?item.data.name+' · '+item.data.desc:'Sealed chest · Approach to see inside.';
  if(at({x:g.playerX,y:g.playerY}))return 'Explorer · Tap here to wait a turn.';
  const index=cell.y*d.width+cell.x;
  const f=d.field;
  const special=f?.special?.find(t=>t.i===index);
  if(special)return habitats[special.c].slice(3,5).join(' · ');
  if(sealed(d,index))return 'Blocked · Go around the stone or crystal.';
  if(outer(d,index))return 'Shrinking arena · Lose half a heart each turn here.';
  if(f?.pads.includes(index))return events[f.kind].join(' · ');
  if(f?.weather.includes(index))return ({forest:'Cover · Breaks pursuit',cave:'Crystal · Clears mist and grants a ward',tundra:'Ice · Slide until blocked',magma:'Vent · Flares every third turn',desert:'Dust · Reduces sight'})[g.biome.climate];
  const plot=d.gardens.get(d.occupied?.get(index)??index);
  if(plot!==undefined)return (d.sights?.get(plot)||'Garden')+(g.practice?' · Walk around it.':' · Tap to ask PiP about this spot.');
}

function closeStory(g){
  if(!g.story)return;
  g.story=null;rankEl('sight-tip')?.remove();
  document.getElementById('lesson').hidden=true;
}

function openStory(g,cell){
  const d=g.dungeon,b=g.biome,index=cell.y*d.width+cell.x,slot=d.gardens.get(d.occupied?.get(index)??index);
  if(slot===undefined)return false;
  const place=d.sights?.get(slot)||'Garden';
  const lines={
    forest:'When the trees drop their petals, the old stone paths look like rivers of pink.',
    cave:'The miners used to leave a crystal in each window to help travelers find their way home.',
    desert:'Caravans used to meet here at sundown. The sand still gives up the odd silver buckle.',
    tundra:'When the water freezes, families carry lanterns across the ice to visit their neighbors.',
    magma:'The ovens here stay hot all winter. You can smell fresh bread from the harbor.',
    dungeon:'You can still hear the old bells on windy nights. Nobody knows who rings them.'
  };
  const extra=d.items.find(t=>t.data.extra&&!t.collected);
  const foe=d.enemies.find(t=>!t.dead);
  const steps=g.par-(g.steps-g.floorStart);
  const tips=[
    !d.items.length?'Follow the turquoise light to the portal.':extra?'Look for gold sparks over the '+extra.data.name+'. There’s a '+ITEMS[extra.data.extra].name+' inside along with the gold.':'A chest opens as you approach. Step on its tile to take the contents.',
    foe?'The '+foe.data.name+' can spot you within '+foe.data.detectionRadius+' steps. One hit costs '+(foe.data.damage===20?'a heart.':'half a heart.'):'The coast is clear. Watch your cracks.',
    steps>0?'You have '+steps+' turns to earn all three stars. '+(!d.stamp?'Aim for the glowing portal.':d.stamp.taken?'You already have the jewel. A quick finish earns a shield too.':'The jewel is worth 200 points even if you take the long way.'):'You can still finish. Reinforcements arrive sooner on deep islands.'
  ];
  const local={
    'Juniper camp':'Two striped chairs, two little beds and enough room for a stowaway owl. I could get used to this.',
    'Lotus spring':'I used to toss coins in here for luck. The fish kept stealing them.',
    'Tile cottage':'Look at the little pots by the windows. Every traveler who stays here plants a seed.',
    'Fruit market':'The last time I stopped here I traded my compass for a peach. We were lost for a week.',
    'Garden bench':'A good spot to watch the patrols. Talking to me won’t cost you a turn.',
    'Blossom tree':'Those butterflies know where the sweetest blossoms grow. Follow them in spring.'
  };
  const el=id=>document.getElementById(id);
  const intro=slot===1?'The builders came from '+b.guest.name+'. '+lines[b.guest.climate]:local[place]||lines[b.climate];
  el('coach-home').hidden=true;
  const pages=[intro,tips[slot%tips.length],tips[(slot+1)%tips.length]];
  let i=0;
  closeStory(g);
  const tip=document.createElement('aside');tip.id='sight-tip';
  tip.innerHTML='<button aria-label="Close advice">×</button><strong></strong><p aria-live="polite"></p><button></button>';
  document.body.append(tip);
  tip.querySelector('strong').textContent='PiP · '+place;
  tip.firstChild.onclick=()=>closeStory(g);
  tip.firstChild.insertAdjacentHTML('afterend',pipFace('sight'));
  g.story=()=>{
    if(i===pages.length)return closeStory(g);
    tip.querySelector('p').textContent=pages[i++];
    tip.lastChild.textContent=i===pages.length?'Close':'More advice ›';
  };
  tip.lastChild.onclick=g.story;g.story();
  return true;
}


