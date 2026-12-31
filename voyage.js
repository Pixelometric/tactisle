// Separate random streams keep animations and input timing out of course generation.
function draw(state,key){
  if(!state)return Math.random();
  let x=state[key];
  if(x===undefined){
    x=2166136261;
    for(const c of state.seed+'|'+key)x=Math.imul(x^c.charCodeAt(0),16777619);
  }
  state[key]=(Math.imul(x,1664525)+1013904223)>>>0;
  return state[key]/4294967296;
}
function shuffle(a,r){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(r()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
}
let building;
function roll(key='terrain'){return draw(building,key)}
function today(){return new Date().toISOString().slice(0,10)}
function resetVoyage(g){
  g.encounters={};
  if(!g.practice)g.shownTips=new Set();
  g.daily=g.mode==='sprint'&&g.ranked?today():'';
  g.seed=g.daily?'day2-'+g.daily+'-'+g.climate:Math.random().toString(36).slice(2);
  g.pending=[];g.revived=false;g.immune=0;g.brace=false;
  g.splits=[];g.perks=[];g.kills=0;g.perfect=0;g.harmed=false;g.trapKills=0;
  g.ghost=[];g.bestGhost=g.leaderboard.find(r=>g.daily&&r.day===g.daily&&r.biome===g.climate)?.ghost;
  g.startClock=performance.now();
}
const runFields='level seed score steps itemsCollected elapsedTime runStamps hp shieldHits scoreMultiplier multiplierTurns poisonTurns blindTurns inventory playerX playerY enemyCursor floorStart routeOn perks kills perfect harmed trapKills immune brace freeStep retraced usedSupply pending revived bracedAt'.split(' ');
const saveKey='rg-endless-2';
function checkpoint(g){
  if(g.mode!=='endless'||g.practice||g.turn||g.state!=='IN_GAME'||g.hp<=0)return;
  const d=g.dungeon;
  const data={shownTips:[...g.shownTips],encounters:g.encounters,patch:2,arrivedAt:d.arrivedAt,hero:Object.fromEntries(runFields.map(k=>[k,g[k]])),pool:g.pool.map(r=>r.num),num:g.biome.num,
    enemies:d.enemies,items:d.items.map(({openedAt,lid,...item})=>item),traps:d.traps,stamp:d.stamp,visits:Array.from(d.visits),rng:g.rng,field:d.field};
  try{localStorage.setItem(saveKey,JSON.stringify(data))}
  catch{if(!g.saveWarning){g.saveWarning=true;g.showToast('Storage unavailable · Keep this game open')}}
}
function restoreVoyage(g){
  let raw;
  try{raw=localStorage.getItem(saveKey)}catch{return}
  if(raw==null)return;
  try{
    const s=JSON.parse(raw);
    const h=s.hero;
    if(!Number.isInteger(h.level)||h.level<1||!h.hp||!h.seed)throw Error('Invalid run');
    g.mode='endless';g.seed=h.seed;g.level=h.level;g.pool=[...s.pool,s.num].map(i=>REGIONS[i-1]);
    g.state='IN_GAME';g.legacyFloor=!s.patch||h.level%5===0&&!s.field?.pillars;
    g.restoring=true;
    try{g.loadFloor(h.level)}finally{g.legacyFloor=false;g.restoring=false}
    const d=g.dungeon;
    if(s.visits.length!==d.width*d.height||d.map[h.playerY][h.playerX])throw Error('Changed terrain');
    for(const k of runFields)g[k]=h[k];
    g.inventory.repair??=0;
    Object.assign(d,{enemies:s.enemies,items:s.items,traps:s.traps,stamp:s.stamp,field:s.field});
    g.encounters=s.encounters||{};
    g.shownTips=new Set(Array.isArray(s.shownTips)?s.shownTips:[]);
    d.arrivedAt=s.arrivedAt??h.elapsedTime;d.visits.set(s.visits);d.timing=d.leftStart=s.visits.filter(Boolean).length>1;
    g.visitedTiles=new Set(s.visits.flatMap((v,i)=>v?[i%d.width+','+Math.floor(i/d.width)]:[]));
    g.rng=s.rng;g.renderPlayerX=g.fromPlayerX=g.targetPlayerX=h.playerX;
    g.renderPlayerY=g.fromPlayerY=g.targetPlayerY=h.playerY;
    g.pausedRun=true;g.state='TITLE_SCREEN';g.updateHUD();g.updateInventoryUI();g.homeStats();
    g.toast.classList.remove('show');
  }catch(err){
    try{if(localStorage.getItem(saveKey)===raw)localStorage.removeItem(saveKey)}catch{}
    g.state='TITLE_SCREEN';g.pausedRun=false;g.pool=[];
    g.showToast('Could not resume this save. Start a fresh expedition.');
  }
}
function raceTime(ms){
  ms=Math.round(ms);
  const pad=n=>String(n).padStart(2,'0');
  return pad(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60)+'.'+String(ms%1000).padStart(3,'0');
}
function trimTimes(rows){
  const seen=new Map();
  const day=today();
  return rows.sort((a,b)=>a.ms-b.ms||a.turns-b.turns).filter(r=>{
    const key=(r.day||'random')+r.biome;
    seen.set(key,1+(seen.get(key)||0));
    // Only today's best route can be replayed. Keep historical results compact.
    if(r.day!==day||seen.get(key)>1)delete r.ghost;
    return seen.get(key)<=20;
  });
}
function finishVoyage(g){
  if(g.practice||g.mode!=='endless')return;
  try{
    localStorage.removeItem(saveKey);
    const list=JSON.parse(localStorage.getItem('rg-highs')||'[]');
    list.push({date:today(),score:g.score,level:g.level,steps:g.steps});
    localStorage.setItem('rg-highs',JSON.stringify(list.sort((a,b)=>b.score-a.score).slice(0,20)));
  }catch{}
}
