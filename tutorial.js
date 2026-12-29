// Practice uses the campaign turn resolver. Only the board and lesson order are fixed.
function practiceBoard(b){
  const plan=['########','#####..#','#.#....#','#......#','##..##.#','#......#','#..##..#','########'];
  const map=plan.map(row=>Array.from(row,c=>Number(c==='#')));
  const data=guardianFor(b,0);
  const enemy={id:'fox',type:data.id,data,x:6,y:5,renderX:6,renderY:5,fromX:6,fromY:5,
    targetX:6,targetY:5,moveProgress:1,hp:data.maxHp,maxHp:data.maxHp,alerted:false,dead:false,bobOffset:0};
  return {map,width:8,height:8,playerPos:{x:2,y:5},portalPos:{x:5,y:2},par:10,biome:b,
    layout:'Practice garden',water:new Set([0,7,56,63,9,10]),bridges:new Set(),
    gardens:new Map([[11,0],[18,3],[36,2],[51,4],[12,1],[33,5]]),
    heights:map.map((row,z)=>row.map(()=>z<=2?.21:0)),centerY:.19,decorTiles:[],
    enemies:[enemy],stamp:{x:3,y:3},traps:[{x:3,y:4,type:'spike',data:TRAPS.spike,triggered:false}],
    items:[{x:3,y:5,type:'chest',data:{...ITEMS.chest,extra:'health',kit:true,name:'Training chest',desc:'Contains a health elixir and a Trap Kit.'}},{x:4,y:3,type:'chest',data:ITEMS.chest}]};
}

// Target coordinates are in board space so the same lesson works after an orbit.
const lessons=[
  ['step','Three visits break a tile','Your starting tile already counts as visit 1. Visit 2 is safe. On visit 3 the tile collapses, even with full hearts.','Step onto the lit tile with ← or A.',[1,5]],
  ['step','Look back at the crack',"You've already stood here once. You can come back one more time.",'Return to the starting tile with → or D.',[2,5]],
  ['freeze','One visit left','The crack is deeper. You are safe here now. Your next landing here breaks the tile. Waiting adds no visit.','Try it safely in practice.'],
  ['step','Step away','Look at the deep crack on your starting tile. Plan a route around tiles like this.','Step left again.',[1,5]],
  ['step','See the collapse','A red edge and glowing cracks mean your next step there breaks the tile. Let’s try it safely.','Step right for visit 3.',[2,5]],
  ['reset','Third visit · collapse','That tile gave way. Next time, go around it. Now let’s start again with the guardian awake.','Continue to camera practice.'],
  ['focus','Meet Explorer','I’m PiP, your penguin guide. You control Explorer, the one in the orange scarf. Guide Explorer to the glowing portal. Scroll to zoom, drag to tilt or turn, and use V for a view from above.','Press Z or tap Follow to track Explorer.','camera-focus'],
  ['step','First steps','Move Explorer by tapping a nearby tile or using the pad, arrow keys or WASD. Each step gives one guardian a turn. The fox hunts straight paths. Turn a corner to escape.','Open the chest for an elixir and a Trap Kit.',[3,5]],
  ['wait','Draw it closer','See the fox moving in? Wait one turn and it will come within sword reach. Waiting can also help you slip past patrols.','Press Wait or Space.','dpad-wait'],
  ['strike','Stand your ground','Step toward an adjacent guardian to strike. You stay where you are. Watch its hearts after your first hit.','Strike the fox on the lit tile.',[4,5]],
  ['strike','One more hit','It took half a heart. Stronger foes take a whole one. You have five hearts per run. Wait to brace, then strike for a harder shove.','Strike the fox again.',[4,5]],
  ['heal','Patch up','Use supplies without spending a turn. An elixir restores up to one heart. Your pack [I] explains every item.','Use the red elixir in your belt [1].','health'],
  ['disarm','Mind the spikes','Traps appear when you step beside them. This one costs a heart. Go around, or spend one Trap Kit and one turn to make it safe.','Use Disarm [T] beside the spikes.','disarm'],
  ['step','Cross safely','The grate is safe now. A second visit widens the cracks. A third kills you. Waiting never counts. More enemies arrive every 12 turns.','Step onto the disarmed grate.',[3,4]],
  ['step','A keepsake','See that jewel in the gold rings? In a run it gives you a Trail Compass and 200 points. Check achievements with P. Every fifth island cleared restores one heart.','Pick up the practice jewel.',[3,3]],
  ['step','A little gold','The lid is open. Those jewels mean 350 points, straight into your score. In a run, choose Keep before you leave the island.','Collect the relic chest.',[4,3]],
  ['path','Plan the crossing','Your compass finds a route around armed traps and current enemy positions. Guardians can still cut you off on their turn.','Use your Trail Compass [3].','scanner'],
  ['step','Follow the dots','You can drag to rotate the island or use Q and F. The pad turns with your view. Press Z to get closer.','Follow the path one step.',[5,3]],
  ['step','Into the portal','Each Explorer badge adds 50 points. Meet the target for three. Lose one for every two extra turns, starting with the first. Three badges and the jewel earn a shield.','Enter the glowing portal.',[5,2]],
  ['finish','Ready to explore','You did it in ten turns with a jewel. Out there, you can race to the portal or risk a detour for treasure. I’ll keep the map handy.','Practice complete.']
];

function startPractice(g,quick=false){
  // Save run-specific references before creating fresh practice state, including any paused turn.
  const keys='encounters newFoes finds collapse seed daily ranked splits ghost bestGhost rng perks kills perfect harmed trapKills immune brace freeStep retraced usedSupply pending revived bracedAt mode climate portal startClock result pausedRun level dungeon biome steps floorStart par runStamps hp shieldHits score scoreMultiplier multiplierTurns poisonTurns blindTurns itemsCollected inventory packSelection elapsedTime visitedTiles turn enemyCursor openPackOnRest nextStep route routeOn magnification pitch focusHero particles floatingTexts playerX playerY renderPlayerX renderPlayerY fromPlayerX fromPlayerY targetPlayerX targetPlayerY moveProgress isSliding'.split(' ');
  const saved=Object.fromEntries(keys.map(k=>[k,g[k]]));
  const view=g.world3d,angle=view?.angle??Math.PI/6;
  const padWasClosed=g.liveUI&&rankEl('pad-wrap').classList.contains('folded');
  if(padWasClosed)rankEl('pad-toggle').click();
  g.finds=null;g.collapse=null;g.practice={saved,angle,index:0,quick,padWasClosed,viewsWereClosed:g.liveUI&&rankEl('camera-controls').hidden};
  g.floatingTexts=[];g.particles=[];g.routeOn=false;g.pausedRun=false;g.focusHero=false;g.pitch=.745;g.magnification=0;
  if(view)view.angle=view.targetAngle=Math.PI/6;
  g.mode="endless";g.startNewGame(1);
  for(const key in g.inventory)g.inventory[key]=0;
  g.updateInventoryUI();
  syncPracticeControls(g);
  document.getElementById('pause-home').textContent='Leave tutorial';
  document.getElementById('lesson').hidden=false;
  g.toast.classList.remove('show');
  showLesson(g);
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
  g.practice=null;g.turn=null;g.nextStep=null;
  Object.assign(g,saved);
  g.orbitDirection=0;g.openPackOnRest=false;g.nextStep=null;
  if(g.world3d)g.world3d.angle=g.world3d.targetAngle=angle;
  document.getElementById('lesson').hidden=true;
  document.getElementById('pause-home').textContent='Pause & return home';
  document.querySelector('.coach-focus')?.classList.remove('coach-focus');
  g.overlayGuide.classList.add('hidden');
  g.state='TITLE_SCREEN';
  g.overlayTitle.classList.remove('hidden');
  g.homeStats();
  syncPracticeControls(g);
  g.updateHUD();
  g.updateInventoryUI();
  if(play){if(g.pausedRun)transition(g,'Resuming your island',()=>g.startNewGame());else g.chooseMode('endless')}
}

function showLesson(g){
  const lesson=g.practice,i=lesson.index;
  if(g.liveUI && lesson.displayed!==i){
    if(lesson.displayed!=null)popIn(g,document.getElementById('coach-line'));
    lesson.displayed=i;
  }
  if(lesson.quick)return quickLesson(g);
  const [action,title,line,task,target]=lessons[i];
  const el=id=>document.getElementById(id);
  el('coach-task').hidden=false;
  document.querySelector('.coach-focus')?.classList.remove('coach-focus');
  const done=action==='finish';
  if(done)remember('completed');
  el('coach-name').textContent='PiP   /   '+(done?'Complete':(i+1)+' of '+(lessons.length-1));
  el('coach-title').textContent=title;
  el('coach-line').textContent=line;
  el('coach-task').textContent=task;
  el('coach-exit').textContent=done?'Home':'Skip';
  const pause=action==='freeze'||action==='reset';
  el('coach-play').hidden=!done&&!pause;
  if(action==='reset'&&lesson.chapterEnd===6)el('coach-task').textContent='Practice complete. Choose another lesson from Tutorial.';
  if(pause)el('coach-play').textContent=action==='freeze'?'Try it':lesson.chapterEnd===6?'Home':'Continue';
  if(!pause)el('coach-play').textContent=lesson.saved.pausedRun?'Resume adventure':'Start endless';
  lesson.tile=Array.isArray(target)?target:null;
  if(typeof target==='string'){
    const control=['health','scanner'].includes(target)?document.querySelector('#inventory-quickbar [data-item="'+target+'"]'):el(target);
    if(target==='camera-focus'&&g.liveUI&&el('camera-controls').hidden)el('view-toggle').click();
    if(target==='dpad-wait'&&g.liveUI&&el('pad-wrap').classList.contains('folded'))el('pad-toggle').click();
    control?.classList.add('coach-focus');
  }
}

function practiceAction(g,action,x,y){
  if(!g.practice)return true;
  if(g.practice.quick&&g.practice.index>=2){
    if(g.practice.index===4){leavePractice(g,true);return false}
    if(action==='step'&&x===g.practice.tile[0]&&y===g.practice.tile[1])return true;
    rankEl('coach-task').textContent='Follow the lit tile · '+(g.practice.index===2?'Move up.':'Move up again.');return false;
  }
  const [expected,,,task,target]=lessons[g.practice.index];
  if(expected===action&&(!Array.isArray(target)||target[0]===x&&target[1]===y))return true;
  document.getElementById('coach-task').textContent=expected==='focus'?'Press Z or tap Follow to track Explorer.':'Try this first. '+task;
  return false;
}

function lessonDone(g,action){
  if(g.practice?.quick&&action==='step'&&g.practice.index>=2){g.practice.index++;showLesson(g);return}
  if(!g.practice||lessons[g.practice.index][0]!==action)return;
  g.practice.index++;
  showLesson(g);
}

function installGuide(g){
  const el=id=>document.getElementById(id);
  el('practice').onclick=()=>el('chapters').showModal();
  el('coach-exit').onclick=()=>g.practice?leavePractice(g):closeStory(g);
  el('coach-play').onclick=()=>{
    if(!g.practice)return g.story?.();
    if(g.practice.quick){
      if(g.practice.index===4)return leavePractice(g,true);
      g.practice.index++;showLesson(g);return;
    }
    const action=lessons[g.practice.index][0];
    if(action==='freeze')return lessonDone(g,action);
    if(action==='reset'){
      if(g.practice.chapterEnd===6){leavePractice(g);return}
      g.collapse=null;g.startNewGame(1);lessonDone(g,action);
      return;
    }
    leavePractice(g,true);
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
  const d=g.dungeon,at=t=>t&&t.x===cell.x&&t.y===cell.y;
  const enemy=d.enemies.find(t=>!t.dead&&at(t));
  if(enemy?.boss)return enemy.data.name+' · '+enemy.hp/20+' hearts. '+habitats[g.biome.climate][5]+' Two hits per heart, or push onto cracks or spikes.';
  if(enemy)return enemy.data.name+' · '+(styles[school(enemy)]||'Pursuit')+' · '+enemy.hp/20+' hearts. Hits for '+(enemy.data.damage===20?'1':'½')+' heart. Move into it to strike.';
  if(at(d.portalPos)&&bossAlive(d))return 'Locked portal · Defeat the boss first.';
  if(at(d.portalPos))return 'Portal · Finish within '+g.par+' turns for three Explorer badges (+150). Each badge is worth 50.';
  if(!d.stamp?.taken&&at(d.stamp))return 'Jewel · Trail Compass and 200 points. Every fifth island cleared restores one heart.';
  const trap=d.traps.find(at);
  if(d.visits?.[cell.y*d.width+cell.x]>=2)return 'Unstable ground · Enter again and you die.';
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
  if(f?.weather.includes(index))return ({forest:'Cover · Breaks pursuit',cave:'Crystal · Clears mist and grants a ward',tundra:'Ice · Slides one tile',magma:'Vent · Flares every third turn',desert:'Dust · Reduces sight'})[g.biome.climate];
  const plot=d.gardens.get(d.occupied?.get(index)??index);
  if(plot!==undefined)return (d.sights?.get(plot)||'Garden')+(g.practice?' · Walk around it.':' · Tap to ask PiP about this spot.');
}

function closeStory(g){
  if(!g.story)return;
  g.story=null;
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
    extra?'Look for gold sparks over the '+extra.data.name+'. There’s a '+ITEMS[extra.data.extra].name+' inside along with the gold.':'A chest opens as you approach. Step on its tile to take the contents.',
    foe?'The '+foe.data.name+' can spot you within '+foe.data.detectionRadius+' steps. One hit costs '+(foe.data.damage===20?'a heart.':'half a heart.'):'The coast is clear until the next reinforcements.',
    steps>0?'You have '+steps+' turns to earn all three badges. '+(d.stamp.taken?'You already have the jewel. A quick finish earns a shield too.':'The jewel is worth 200 points even if you take the long way.'):'You can still finish. Reinforcements arrive sooner on deep islands.'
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
  const pages=[intro,tips[slot%tips.length],tips[(slot+1)%tips.length]];
  let i=0;
  g.story=()=>{
    if(i===pages.length)return closeStory(g);
    el('lesson').hidden=false;
    el('coach-name').textContent='PiP / '+b.name;
    el('coach-title').textContent=place;
    el('coach-line').textContent=pages[i++];
    el('coach-task').hidden=true;
    el('coach-exit').textContent='Close';
    el('coach-play').hidden=false;
    el('coach-play').textContent=i===pages.length?'Back to exploration':i===1?'Any advice?':'Tell me more';
  };
  g.story();
  return true;
}


