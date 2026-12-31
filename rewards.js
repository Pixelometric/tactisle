const blessings={
 'Second chance':'Survive a lethal wound once. Collapsing ground still kills.',
 Lightfoot:'Your first backtrack per island leaves no extra crack.',
 Windstep:'Every seventh turn, a walking step evades the response.',
 Thorns:'Return half a heart after taking melee damage.',
 'Lucky pocket':'Carry two extra supplies.',
 Pathfinder:'Receive a compass every three islands.',
 'Wild herbs':'Milestone healing restores another half heart.',
 'Safe harbor':'Gain one armor heart after an unharmed crossing.',
 'Keen eye':'See inside chests from twice as far away.',
 Alchemist:'Turn a spare Purify Vial into an elixir when below two hearts.',
 'Ghost step':'Use one free short warp per island.'
};
const capacity=g=>g.perks.includes('Lucky pocket')?8:6;
const weight=g=>Object.values(g.inventory).reduce((a,b)=>a+b,0);
function offerSupply(g,key){
  if((!g.practice||roaming(g))&&g.inventory[key]<3){g.pending.push({kind:'swap',key});return false}
  
  if(weight(g)<capacity(g)&&g.inventory[key]<3){
    g.inventory[key]++;
    return true;
  }
  if(g.inventory[key]>=3){
    g.score+=40;g.addFloatingText(g.playerX,g.playerY,'Stack full · +40','#ffdc73');
  }else g.pending.push({kind:'swap',key});
  return false;
}
function milestone(g){
  if(g.mode!=='endless')return;
  if(g.level%3===0&&g.perks.includes('Pathfinder'))offerSupply(g,'scanner');
  if(!g.harmed&&g.perks.includes('Safe harbor'))g.shieldHits=Math.min(2,g.shieldHits+1);
  if(g.level<7||g.level%5&&g.level!==7)return;
  const options=Object.keys(blessings).filter(k=>!g.perks.includes(k)&&!(k==='Second chance'&&g.revived));
  shuffle(options,()=>draw(g.rng,'perks'));
  if(options.length)g.pending.push({kind:'perk',options:options.slice(0,3)});
  else g.pending.push({kind:'gold'});
}


// Choices live only on this island. Turning, walking and using the belt remain available.
function rewards(g,redraw=false){
 if(!g.liveUI||(g.practice&&!roaming(g))||g.state!=='IN_GAME'||g.turn)return;
 const el=rankEl('loot'),task=g.pending[0];
 if(!task){el.hidden=true;g.lootTask=null;drainNotes(g);return}
 if(g.lootTask===task&&!redraw&&g.offerCount===g.pending.length&&g.offerWeight===weight(g))return;
 g.offerWeight=weight(g);
 g.offerCount=g.pending.length;
 const fresh=g.lootTask!==task;
 notifyGlow(el,task.kind==='curse'?'danger':['health','antidote','repair'].includes(task.key)?'heal':task.kind==='perk'||task.key==='warp'?'magic':'loot');
 g.lootTask=task;el.hidden=false;el.replaceChildren();
 if(fresh){
   clearTimeout(g.noteTimer);g.noteTimer=null;rankEl('notice').hidden=true;
   popIn(g,el);audioCue(g,850,.19);
 }
 const item=ITEMS[task.key],full=weight(g)>=capacity(g);
 const bar=document.createElement('small');
 bar.textContent='Island '+g.level+' only · '+g.pending.length+' waiting';
 const content=document.createElement('div');
 content.innerHTML=(item?gearIcon(task.key):enamel('medal'))+'<div><b></b><p></p></div>';
 const title=content.querySelector('b'),copy=content.querySelector('p');
 title.textContent=item?.name||({gold:'Golden coffer',perk:'Choose a blessing',curse:'Thorn coffer'})[task.kind];
 copy.textContent=item?.desc||'Choose before you cross the portal.';
 const buttons=document.createElement('footer');el.append(bar,content,buttons);
 function option(label,fn,icon,desc){
   const b=document.createElement('button');if(icon)b.innerHTML=gearIcon(icon);
   b.append(label);if(desc){const small=document.createElement('small');small.textContent=desc;b.append(small)}
   b.onclick=()=>{
     if(g.turn||g.loading||task!==g.pending[0]||g.state!=='IN_GAME')return;
     fn();
   };buttons.append(b);
 }
 function accept(fn){
   g.pending.shift();fn?.();g.updateInventoryUI();g.updateHUD();checkpoint(g);rewards(g);
 }
 function keep(drop){
   if(g.inventory[task.key]>=3)return accept(()=>g.score+=40);
   if(weight(g)>=capacity(g)){
     if(!drop||!g.inventory[drop]){
       copy.textContent='Pack full. Drop one item to keep '+item.name+'.';
       buttons.replaceChildren();
       for(const [key,n] of Object.entries(g.inventory))if(n&&key!==task.key)
         option('×'+n,()=>keep(key),key,ITEMS[key].name);
       option('Back',()=>rewards(g,true));return;
     }
     g.inventory[drop]--;
   }
   accept(()=>{
     g.inventory[task.key]++;if(!g.practice)remember('item.'+task.key);
     g.sound.play('item');g.showToast('Kept '+item.name);
   });
 }
 if(item)option(g.inventory[task.key]>=3?'+40 points':full?'Keep · swap':'Keep',()=>keep());
 if(task.kind==='gold')for(const k of ['health','bomb','scanner','repair'])
   option(ITEMS[k].name,()=>accept(()=>offerSupply(g,k)),k);
 if(task.kind==='perk')for(const k of task.options)
   option(k,()=>accept(()=>g.perks.push(k)),null,blessings[k]);
 if(task.kind==='curse'){
   copy.textContent='Give one heart for a bomb and shield. You need more than one heart.';
   if(g.hp>20)option('Trade',()=>{if(g.hp>20)accept(()=>{g.hp-=20;g.harmed=true;offerSupply(g,'bomb');offerSupply(g,'shield')});else rewards(g,true)});
 }
 option('Leave',()=>accept());
 if(g.pending.length>1)option('Next ›',()=>{g.pending.push(g.pending.shift());checkpoint(g);rewards(g)});
}
function warpChoices(g,free=false){
 const d=g.dungeon,options=[];
 for(let y=1;y<d.height-1;y++)for(let x=1;x<d.width-1;x++){
   const t={x,y},i=y*d.width+x;
   if(distance(heroPoint(g),t)>(g.blindTurns?1:free?2:4)||!g.safeLanding(x,y)||hotTile(g,i)||d.enemies.some(e=>!e.dead&&e.warning?.includes(i)))continue;
   if([d.stamp,...d.items].some(p=>p&&p.x===x&&p.y===y)||d.field.special?.some(t=>t.i===i)||d.field.pads.includes(i)||d.field.weather.includes(i))continue;
   options.push(t);
 }
 aimAt(g,'warp',options,free);
}
function repairChoices(g){
 const options=[],d=g.dungeon;
 for(const [dx,dy] of [[0,0],[0,1],[0,-1],[1,0],[-1,0]]){
   const x=g.playerX+dx,y=g.playerY+dy;
   if(d.visits[y*d.width+x]===2)options.push({x,y});
 }
 aimAt(g,'repair',options,false);
}
function aimAt(g,key,options,free){
 cancelLanding(g);
 if(!options.length)return g.showToast(key==='warp'?'No clear landing nearby':'Stand on or beside a deep crack first.');
 if(g.practice&&!roaming(g))options=options.filter(t=>key==='repair'||t.x===6&&t.y===3);
 g.targeting={key,options,free};g.nextStep=null;
 const b=rankEl('target-cancel');b.hidden=false;
 b.textContent=(key==='warp'?'Tap a violet tile to warp':'Tap a green crack to repair')+' · Cancel ×';
 b.onclick=()=>cancelLanding(g);
}
function cancelLanding(g){
 const active=g.targeting;g.targeting=null;if(g.liveUI){rankEl('target-cancel').hidden=true;if(active)drainNotes(g)}
}
function selectLanding(g,{x,y}){
 const {key,options,free}=g.targeting;
 if(g.turn||g.loading||g.collapse||(!free&&!g.inventory[key])||!g.overlayGuide.classList.contains('hidden'))return;
 if(!options.some(t=>t.x===x&&t.y===y))return g.showToast('Choose a glowing tile or cancel');
 cancelLanding(g);
 if(free)g.dungeon.field.ghostUsed=true;
 else {g.inventory[key]--;g.usedSupply=true;g.progress('supplies')}
 if(key==='repair'){
   g.dungeon.visits[y*g.dungeon.width+x]=1;g.dungeon.landings++;
   g.spawnBurst(x,y,'#95ff8a',10);g.showToast('Tile mended · One safe return');
 }else {startIslandTimer(g);moveTo(g,x,y)}
 g.sound.play('warp');g.updateInventoryUI();g.updateHUD();checkpoint(g);if(g.practice)lessonDone(g,key);
}
