function quickLesson(g){
 const p=g.practice,i=p.index;
 const rows=[
 ['Find Explorer','I’m PiP. Your starting tile counts as visit one. Reach the turquoise portal.','Step left with A, ← or a tap.',[1,5]],
 ['One safe return','See the crack? You can return just once. Waiting adds no visit.','Step right with D, → or a tap.',[2,5]],
 ['Third visit breaks it','You’re safe on visit two. Leave and come back again and the ground collapses, even at full health.','Move up ↑ onto the clear tile.',[2,4]],
 ['Protect your hearts','You start with five hearts. At zero, the run ends. One guardian can respond each turn.','Move up ↑ again. Avoid red attack tiles.',[2,3]],
 ['Reach the portal','Follow the turquoise light. On boss islands, defeat the beast first.','Move to start Endless, or choose Home for more practice.']
 ];
 const [title,line,task,target]=rows[i],el=rankEl;
 p.tile=target||null;el('coach-name').textContent='PiP / '+(i+1)+' of 5';
 el('coach-title').textContent=title;el('coach-line').textContent=line;el('coach-task').textContent=task;
 el('coach-task').hidden=false;el('coach-play').hidden=i!==4;el('coach-play').textContent=i===4?'Play Endless':'Next';
 el('coach-exit').textContent=i===4?'Home':'Skip';if(i===4)remember('completed');
}
function transition(g,label,fn){
 if(!globalThis.location||!g.liveUI)return fn();
 if(g.loading)return;
 g.loading=true;g.orbitDirection=0;g.nextStep=null;
 const el=rankEl('loading-island');el.textContent=label+'…';el.hidden=false;
 const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 (async()=>{
   try{
     await paint();await paint();fn();
     const v=g.world3d;
     if(g.dungeon&&v?.buildSlices&&v.scene!==g.dungeon){
       const start=performance.now();
       await paint();
       v.detail=g.settings.quality;v.outfit=g.settings.outfit||'Sunrise';
       v.scene=g.dungeon;
       let slice=performance.now();
       for(const _ of v.buildSlices(g)){
         if(performance.now()-slice>6){await paint();slice=performance.now()}
       }
       v.stepTurn=-1;v.zoom=g.magnification||0;v.panX=g.playerX+.5;v.panZ=g.playerY+.5;
       await paint();
       if(g.state==='IN_GAME'&&g.mode==='sprint')g.startClock+=performance.now()-start;
     }
     g.render();
     if(g.arrivalPending){
       g.arrivalPending=false;
       rankEl('crossing').classList.add('arrive');
     }
   }catch(error){
     console.error(error);g.state='TITLE_SCREEN';g.overlayTitle.classList.remove('hidden');
     if(g.world3d)g.world3d.scene=null;
     g.showToast('Island could not load. Choose a mode to retry.');
   }finally{g.loading=false;el.hidden=true;g.lastTime=performance.now()}
 })();
}
function notice(g,name,effect,icon,dest='bag',detail=effect,tone=dest==='bag'?'loot':'info'){
 if(!g.liveUI||g.practice)return;
 const r={name,effect,icon,dest,detail,tone};
 g.recent=[r,...(g.recent||[]).filter(x=>x.name!==name)].slice(0,18);
 g.notes.push(r);drainNotes(g);
}
function drainNotes(g){
 if(g.noteTimer||!g.notes.length||!rankEl('loot').hidden||g.targeting)return;
 const el=rankEl('notice'),r=g.notes.shift();
 if(g.state!=='IN_GAME'||g.practice){g.notes=[];return}
 el.innerHTML='<span></span><div><b></b><div></div><small></small></div>';
 if(typeof r.icon==='string')el.firstChild.innerHTML=r.icon;else if(r.icon)el.firstChild.append(r.icon);
 const col=el.lastChild;col.children[0].textContent=r.name;col.children[1].textContent=r.effect;
 col.children[2].textContent=r.dest==='bag'?'Tap bag for details':'Tap for Map Legends';
 notifyGlow(el,r.tone);el.hidden=false;popIn(g,el);audioCue(g,740,.13);
 const done=()=>{clearTimeout(g.noteTimer);g.noteTimer=null;el.hidden=true;drainNotes(g)};
 el.onclick=()=>{done();if(r.dest==='bag')g.btnInventoryHeader.click();else tileKey(g)};
 g.noteTimer=setTimeout(done,3200);
}
function clearNotes(g){
 if(!g.liveUI)return;
 cancelLanding(g);rankEl('loot').hidden=true;g.lootTask=null;clearTimeout(g.noteTimer);g.noteTimer=null;g.notes=[];rankEl('notice').hidden=true;
}
function packDetails(g){
 if(!g.liveUI)return;
 rankEl('offers').hidden=true;
 let recent=rankEl('recent-items');
 if(!recent){recent=document.createElement('details');recent.id='recent-items';rankEl('pack-use').after(recent)}
 recent.innerHTML='<summary>Recent finds</summary>';recent.hidden=true;
 for(const r of g.recent||[])if(r.dest==='bag'){
   const p=document.createElement('p');p.textContent=r.name+' · '+r.detail;recent.append(p);recent.hidden=false;
 }
}
function installPreviewUI(g){
 g.liveUI=true;installTrail(g);g.notes=[];document.body.classList.toggle('touch-pad',navigator.maxTouchPoints>0);
 rankEl('points-open').onclick=()=>{
   const box=rankEl('points');
   scoreGuide(g,box.querySelector('section'));
   box.show();
 };
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch-pad')},true);
 document.addEventListener('keydown',e=>{
   if(e.target.tagName==='INPUT')return;
   if(!g.loading&&['Escape','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','w','a','s','d'].includes(e.key)){
     for(const id of ['fieldbook','overlay-inventory','points','reward'])if(rankEl(id).open){rankEl(id).close()}
     if(e.key!=='Escape')document.body.classList.remove('touch-pad');
   }
 },true);
}

function scoreGuide(g,panel){
 const mult=g.scoreMultiplier,turns=g.steps-g.floorStart,target=g.par;
 const current=explorerRating(turns,target,g.level);
 const row=(icon,label,value)=>'<div class="point-line">'+(gearArt[icon]?gearIcon(icon):enamel(icon))+'<span>'+label+'</span><b>'+value+'</b></div>';
 const plus=n=>'+'+Math.round(n*mult).toLocaleString();
 const ranges=['≤ '+target,(target+1)+'–'+(target+2),(target+3)+'–'+(target+4),(target+5)+'+'];
 const stars=ranges.map((range,i)=>{
   const count=3-i;
   return '<div class="bonus-line" data-current="'+(current.stars===count)+'">'+badgeStrip(count)+'<span>'+range+' turns</span><b>+'+count*50+'</b></div>';
 }).join('');
 const foes=new Map(g.dungeon.enemies.filter(e=>!e.dead).map(e=>[e.data.name,e.boss?'+1,000':plus(e.data.scoreValue)]));
 panel.innerHTML='<div class="score-meta">Island '+g.level+' · '+turns+' / '+target+' turns'+(mult>1?' · Gem ×'+mult:'')+'</div>'+
   row('portal','Reach the portal',plus(300+150*g.level))+
   '<h3>Finish bonus</h3>'+stars+
   '<h3>Along the way</h3>'+
   row('step','New tile',plus(5))+
   row('sprint','Closer on a new step',plus(2))+
   row('shield','Dodge on a new step',plus(5))+
   row('crack','Revisit a tile','−1')+
   row('bag','Pick up a supply',plus(60))+
   row('chest','Open a chest',plus(350))+
   row('jewel','Collect the jewel','+200')+
   '<details><summary>More details</summary>'+
   Array.from(foes,([name,value])=>row('blade',name,value)).join('')+
   row('controller','Wait','0')+row('bag','Full stack','+40')+row('medal','Treasure watch','+400')+
   '<small>Values include your active multiplier. Stars, jewels, bosses, full stacks, treasure watch and trap kills stay at base value. Your score never drops below zero.</small></details>';
 panel.scrollTop=0;
}

