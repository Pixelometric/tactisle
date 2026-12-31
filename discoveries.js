// Discovery flags are independent of checkpoints, including tutorial rollback.
const seenThisSession=new Set();
function seen(key){
  if(seenThisSession.has(key))return true;
  try{return !!localStorage.getItem('ti.seen.'+key)}catch{return false}
}
function remember(key){
  seenThisSession.add(key);
  try{localStorage.setItem('ti.seen.'+key,'1')}catch{}
}
function welcome(g){
  if(seen('welcome'))return;
  let returning=g.pausedRun;
  try{returning ||= Object.keys(localStorage).some(k=>/^rg-(depth|feats|passport|highs|sprints|settings|endless)/.test(k))}catch{}
  if(!returning)startPractice(g);
  remember('welcome');
}
function discovery(title,label,proceed,teach){
  const box=document.getElementById('discovery');
  box.querySelector('h2').textContent=title;
  if(!box.querySelector('svg'))box.insertAdjacentHTML('afterbegin',pipFace('discovery'));
  const body=box.querySelector('section');
  body.replaceChildren();
  const brief=box.querySelector('#brief'),go=box.querySelector('#continue');
  brief.textContent='Tutorial';brief.hidden=!teach;
  brief.onclick=()=>{teach(body);brief.hidden=true;go.focus()};
  go.textContent=label;
  box.oncancel=teach?null:event=>{event.preventDefault();go.click()};
  go.onclick=()=>{box.close();proceed()};
  box.showModal();
  go.focus();
  return body;
}

// Preserve the generated route and seed. Only change the early Endless encounters.
function learningFloor(g){
 const d=g.dungeon,n=d.width,l=g.level,f=d.field;
 if(l<5)d.enemies=[];
 else d.enemies=d.enemies.slice(0,l-5);
 if(l<6)d.traps=[];
 if(l===1){d.items=[];d.stamp=null;g.par=d.par+=6;return}
 const occupied=new Set([d.playerPos,d.portalPos,d.stamp,...d.enemies].map(p=>indexOfTile(d,p)));
 const cells=[];
 for(let i=n;i<n*(n-1);i++)if(!occupied.has(i)&&!d.map[Math.floor(i/n)][i%n])cells.push(i);
 const take=()=>{
   const i=cells.splice(Math.max(0,cells.findIndex(j=>!d.passage.has(j))),1)[0];
   return {x:i%n,y:Math.floor(i/n)};
 };
 d.items=[];
 const put=(type,data=ITEMS[type])=>{if(cells.length)d.items.push({...take(),type,data})};
 if(l===6){
   d.traps=[];
   if(cells.some(i=>!d.passage.has(i)))d.traps.push({...take(),type:'spike',data:TRAPS.spike,triggered:false,revealed:true});
 }
 if(l===7){
   d.traps=[];
   if(cells.some(i=>!d.passage.has(i)))d.traps.push({...take(),type:'poison',data:TRAPS.poison,triggered:false,revealed:true});
   put('chest',{...ITEMS.chest,choice:'curse',name:'Thorn coffer',desc:'Trade one heart for a bomb and shield, or leave for free.'});
   put('multiplier');put('antidote');
 }else{
   if(l===4||l===6){
     const ids=cells.filter(i=>!d.passage.has(i)).slice(0,l===4?2:3);
     f.special=ids.map((i,j)=>({i,c:l===4?['forest','tundra'][j]:j===2?'magma':'cave',to:l===6&&j<2?ids[1-j]:undefined}));
     for(const i of ids)cells.splice(cells.indexOf(i),1);
   }
   if(l>=3)put('repair');
   put('chest');
 }
}
function startIslandTimer(g){
 if(g.practice||g.dungeon.timing)return;
 g.dungeon.timing=true;
 g.startClock=performance.now()-1000*g.elapsedTime;
}
function islandSeconds(g){
 return g.dungeon.timing?(performance.now()-g.startClock)/1000:g.elapsedTime;
}

function updateLearning(g){
 const d=g.dungeon,plan=rankEl('plan');
 if(!d.tipCards){
   d.tipCards=new Map();
   const panel=rankEl('field-notes');
   panel.hidden=true;
   panel.querySelector('section').replaceChildren();
   for(const button of panel.querySelectorAll('nav button'))button.onclick=null;
 }
 if(g.practice||g.state!=='IN_GAME')rankEl('field-notes').hidden=true;
 plan.hidden=!!g.practice||!!d.timing;
 plan.textContent='Timer starts on your first step';
 document.querySelector('.timer-badge').hidden=!!g.practice;
 if(g.practice||g.restoring||g.state!=='IN_GAME')return;
 const fieldCards=d.tipCards;
 const known=key=>g.shownTips.has(key)||fieldCards.has(key);
 const add=(key,title,line,art)=>{
   if(!known(key))fieldCards.set(key,{title,line,art});
 };
 add('route','Find the glowing portal','Tap next door or use WASD / arrows. The start counts. Two pips? A third visit ends your run. Stars depend on turns. Pace is optional.','');
 if(d.stamp&&!d.stamp.taken)add('jewel','Island jewel','200 points and a compass offer. Finish within target with it for a shield.',enamel('medal'));
 const supply=k=>add('supply'+k,ITEMS[k].name,ITEMS[k].desc+' Uses one supply. Keep takes a slot. Leave declines. Swap when full ('+capacity(g)+' slots, three per type).',gearIcon(k));
 for(const t of d.items)if(!t.collected){
   if(t.type==='chest')add('box'+t.data.name,t.data.name,t.data.desc,enamel('chest'));
   else supply(t.type);
 }
 for(const k in g.inventory)if(g.inventory[k])supply(k);
 for(const task of g.pending)if(task.key)supply(task.key);
 for(const e of d.enemies)if(!e.dead){
   const [id,name,line]=enemyInfo(g,e);
   if(!known('foe'+name))add('foe'+name,name,line+' Move into it to strike.',enemyIcon(name,id).outerHTML);
   if(e.warning)add('stripe','Striped attack','Step off the red stripes before the guardian’s next action. Waiting leaves you in its path.',gearIcon('shield'));
 }
 for(const type of d.tileEffects.values()){
   const row=tileStyles[type];if(row&&!known('tile'+type))add('tile'+type,row[1],row[2],'<img alt="" src="'+legendIcon(type).toDataURL()+'">');
 }
 if(d.field.kind&&d.field.pads.length&&[8,9,11,15].includes(d.field.kind))add('event'+d.field.kind,...events[d.field.kind],'');
 if(d.field.pillars?.length)add('pillars','Stone pillars','Pillars block your route. Go around them to reach the boss.','');
 if(d.field.wall!=null)add('wall','Crystal wall','The golem blocks this tile until its next action.','');
 if(Object.keys(d.field.trails).length)add('trail','Burning trail','Avoid glowing tracks. A hot tile costs half a heart.','');
 if(d.field.edge)add('edge','Shrinking arena','Move away from the rim. Each turn on its outer edge costs half a heart.','');
 if(g.shieldHits)add('armor','Armor','Blue hearts absorb damage before health. Each protects one heart.',gearIcon('shield'));
 for(const t of d.traps)if(t.revealed&&!t.triggered)add('trap'+t.type,t.data.name,tileHint(g,t),gearIcon('kit'));
 for(const b of rankEl('effects').children)if(b.dataset.label!=='Armor'&&!Object.hasOwn(blessings,b.dataset.label))add('effect'+b.dataset.label,b.dataset.label,b.dataset.hint,b.firstElementChild.outerHTML);
 for(const k of g.perks)add('perk'+k,k,blessings[k],'');
}
function showLearning(g){
 const fieldCards=g.dungeon.tipCards;
 if(g.practice||g.loading||g.turn||g.state!=='IN_GAME'||!fieldCards?.size||g.dungeon.tipCount===fieldCards.size||document.querySelector('dialog[open]'))return;
 const panel=rankEl('field-notes'),body=panel.querySelector('section');
 const nav=panel.querySelector('nav'),[prev,next]=nav.querySelectorAll('button');
 const all=[...fieldCards.keys()],offset=g.dungeon.tipCount||0;
 const keys=all.slice(offset).concat(all.slice(0,offset));
 g.dungeon.tipCount=keys.length;
 function page(index){
   const key=keys[index];
   if(!g.shownTips.has(key)){
     g.shownTips.add(key);
     checkpoint(g);
   }
   const {title,line,art}=fieldCards.get(key);
   body.innerHTML='<article>'+(art||'')+'<strong></strong><span></span></article>';
   body.querySelector('strong').textContent=title;
   body.querySelector('span').textContent=line;
   body.scrollTop=0;
   nav.hidden=keys.length<2;
   nav.querySelector('small').textContent=(index+1)+' / '+keys.length;
   prev.onclick=()=>page((index+keys.length-1)%keys.length);
   next.onclick=()=>page((index+1)%keys.length);
 }
 panel.hidden=false;
 page(0);
}

// Optional time guide only. Scoring, stars and posted times use the original rules.
function updatePace(g){
 const el=rankEl('pace'),d=g.dungeon;
 el.hidden=g.mode!=='endless'||!!g.practice||!d.timing;
 if(el.hidden)return;
 const goal=Math.ceil(g.par*Math.max(2,6-0.25*(g.level-1)));
 const left=goal-Math.floor(g.elapsedTime-d.arrivedAt);
 el.classList.toggle('late',left<=0);
 el.textContent=left>0?'Optional pace · '+g.formatTime(left):'Pace passed · no penalty';
}
