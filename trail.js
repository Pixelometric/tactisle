function gearIconNode(key){
 const span=document.createElement('span');span.innerHTML=gearIcon(key);return span.firstChild;
}
function popIn(g,el){
 if(!g.settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   el.animate?.([{translate:'0 8px',opacity:0},{translate:'0 0',opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.3,1)'});
}
function portrait(outfit){
 const c=costumes[outfit]||{};
 return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#f5c661"/><path fill="'+(c.coat||'#226275')+'" d="M9 52Q11 39 32 39T55 52Q33 73 9 52"/><path fill="'+(c.scarf||'#ee5128')+'" d="M13 38L50 37L47 47L36 50L43 60L32 62L29 51L16 47Z"/><path fill="#ffce91" d="M14 18H50V31Q49 44 32 44T14 30Z"/><path fill="#863f26" d="M12 36L7 20L14 21L12 11L24 13L34 3L38 9L50 8L55 22L49 35L44 22L36 25L35 18L19 28L17 23Z"/><path fill="#bc5725" d="M9 20L18 11L29 13L34 6L38 14L22 20L25 15Z"/><g fill="#173744"><ellipse cx="25" cy="31" rx="2.5" ry="4"/><ellipse cx="41" cy="31" rx="2.5" ry="4"/></g><g fill="#fff7da"><circle cx="24.5" cy="29.5" r="1.2"/><circle cx="40.5" cy="29.5" r="1.2"/></g><path d="M20 36h4m18 0h4" stroke="#e88b5d" stroke-width="2" stroke-linecap="round"/><path d="M30 38Q33 41 36 38" stroke="#95402b" fill="none" stroke-width="2"/></svg>';
}
function practiceChapter(g,index){if(g.practice)openSection(g,index);else startPractice(g,index)}
function installTrail(g){
 const $=rankEl,q=s=>document.querySelector(s);
 $('chapters-close').onclick=()=>{$('chapters').close();if(g.practice)leavePractice(g)};
 $('chapters').onclick=e=>{
   const card=e.target.closest('[data-chapter]');if(!card)return;
   $('chapters').close();practiceChapter(g,+card.dataset.chapter);
 };
 function openTopic(topic){
   g.overlayGuide.classList.remove('compact');
   $('guide-heading').textContent='Field guide';
   g.showGuideTopic(topic);
 }
 $('guide-expand').onclick=()=>openTopic('Travel');
 $('menu-legends').onclick=()=>openTopic('Map Legends');
 const title=q('.hud-title-col'),health=q('.hud-health-row');
 const level=document.createElement('section');level.id='island-title';
 const timing=document.createElement('div');timing.id='island-timing';
 timing.append(q('.timer-badge'),$('journey'));
 level.append($('hud-biome-name'),$('hud-floor-num'),timing);
 title.after(level);
 const stats=document.createElement('div');stats.id='mini-stats';
 q('#points-open .score-star').innerHTML=enamel('scoreStar');
 stats.append($('points-open'));
 title.insertAdjacentHTML('afterbegin','<div id="player-id"><span></span><b></b></div>');
 title.append($('effects'));
 level.insertAdjacentHTML('beforeend','<small id="plan"></small><small id="pace" hidden></small>');
 title.append(health,stats);
 q('.hud-actions-group').append($('btn-inventory-header'),$('travel'),$('btn-audio'),$('view-toggle'),$('btn-menu-action'));
 $('island-hints').insertAdjacentHTML('beforebegin',
   '<aside id="field-notes" hidden aria-label="PiP’s field notes"><div>'+pipFace('notes')+'<span>PiP’s tips</span><button aria-label="Close tips">×</button></div><section tabindex="0"></section><nav hidden><button aria-label="Previous tip">‹</button><small aria-live="polite"></small><button aria-label="Next tip">›</button></nav></aside>');
 $('field-notes').querySelector('button').onclick=()=>{$('field-notes').hidden=true};
 title.insertAdjacentHTML('beforeend','<div id="run-stats"><span data-hint="Island jewels collected this run" tabindex="0">'+enamel('jewel')+'<b></b></span><span data-hint="Supplies carried / pack capacity" tabindex="0">'+enamel('bag')+'<b></b></span></div>');
 stats.append($('run-stats'));
 updatePlayerCard(g);
 $('hud-hp-text').tabIndex=0;
 $('journey').tabIndex=0;
 new ResizeObserver(()=>document.documentElement.style.setProperty('--title-bottom',Math.ceil(level.getBoundingClientRect().bottom)+'px')).observe(level);
 renderConditions(g);
 const views=$('camera-controls'),camera=$('view-toggle'),pad=$('pad-toggle');
 camera.innerHTML=enamel('camera');pad.innerHTML=enamel('controller');
 $('btn-audio').innerHTML=enamel('speaker');
 $('camera-top').textContent='Overhead';
 camera.onclick=()=>{
   views.hidden=!views.hidden;
   camera.setAttribute('aria-expanded',String(!views.hidden));
   if(views.hidden)g.orbitDirection=0;
 };
 pad.onclick=()=>{
   const off=$('pad-wrap').classList.toggle('folded');
   pad.setAttribute('aria-expanded',String(!off));
 };
 updatePlayerCard(g);
 $('wardrobe-close').onclick=()=>$('wardrobe').close();
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&g.targeting){cancelLanding(g);e.stopImmediatePropagation()}
 },true);
}
function placeKitButtons(g,project){
 const buttons=g.kitButtons;if(!buttons)return;
 for(const [b,t] of buttons){
   const [x,y]=project(t.x,.42,t.y);
   b.style.transform='translate('+Math.round(x-20)+'px,'+Math.round(y-32)+'px)';
 }
}
function kitControls(g){
 const primary=rankEl('disarm');
 for(const [button] of g.kitButtons||[])if(button!==primary)button.remove();
 g.kitButtons=[];primary.hidden=true;if(g.practice&&!roaming(g)&&lessons[g.practice.index][0]!=='disarm')return;
 for(const t of g.dungeon.traps){
   if(t.triggered||distance(heroPoint(g),t)!==1)continue;
   const b=g.kitButtons.length?document.createElement('button'):primary;
   if(b!==primary)b.onclick=()=>g.disarm(t);
   b.className='kit-flag';b.hidden=false;b.disabled=!g.inventory.kit;
   b.title=(b.disabled?'Find a Trap Kit to disarm ':'Disarm ')+t.data.name;
   b.setAttribute('aria-label',b.title);b.innerHTML=gearIcon('kit');rankEl('app-container').append(b);
   g.kitButtons.push([b,t]);
 }
}

function toggleTrailMenu(g){
 const panel=g.overlayGuide;
 if(panel.classList.toggle('hidden'))return;
 closeStory(g);cancelLanding(g);
 panel.classList.add('compact');
 const tips=rankEl('review-tips');
 tips.hidden=!!g.practice||!g.dungeon.tipCards?.size;
 tips.onclick=()=>{
   panel.classList.add('hidden');
   g.dungeon.tipCount=0;
   showLearning(g);
 };
 rankEl('guide-heading').textContent='Island '+g.level+' · '+g.biome.name;
 if(!g.practice){
   const clock=document.createElement('time');clock.id='menu-clock';clock.textContent=g.formatTime(g.elapsedTime);
   rankEl('guide-heading').append(' · ',clock);
 }
 rankEl('btn-close-guide').textContent='Resume';
}

function showPlayerStats(g,sheet){
 refreshPodiums();
 const f=g.feats;
 let score=0;
 try{for(const row of JSON.parse(localStorage.getItem('rg-highs')||'[]'))score=Math.max(score,Number(row.score)||0)}catch{}
 let walked=0;try{walked=Number(localStorage.getItem('ti.walked'))||0}catch{}
 const stats=[
   ['Best island',Math.max(1,g.bestDepth)],['Best Endless score',score],
   ['Steps taken',walked],['Jewels collected',g.stamps.size],['Islands crossed',f.crossings],['Sprints completed',f.finish],
   ['Guardians defeated',f.wins],['Bosses defeated',f.bosses],
   ['Chests opened',f.chests],['Traps disarmed',f.disarmed]
 ];
 sheet.innerHTML='<section id="player-stats"><header>'+portrait(g.settings.outfit)+'<div><small>Explorer passport</small><h3></h3></div><button type="button" id="edit-name"></button></header><aside></aside><dl>'+
   stats.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+Number(value||0).toLocaleString()+'</dd></div>').join('')+
   '</dl></section>';
 const wear=document.createElement('button');
 wear.id='outfits';wear.type='button';wear.textContent='Outfit · '+g.settings.outfit;
 wear.onclick=()=>openFitting(g,wear);
 sheet.querySelector('header').insertBefore(wear,sheet.querySelector('#edit-name'));
 const name=sheet.querySelector('h3'),edit=sheet.querySelector('#edit-name');
 name.textContent=localAlias()||'Explorer';
 const avatar=sheet.querySelector('header>svg');
 if(avatar){const frame=document.createElement('span');avatar.replaceWith(frame);frame.append(avatar);applyFrame(frame)}
 const seals=achievementList(g).filter(a=>a.done).slice(-3);
 const badges=document.createElement('div');badges.className='passport-seals';
 for(const a of seals){
   const mark=document.createElement('span');mark.title=a.name;mark.setAttribute('aria-label',a.name);
   mark.innerHTML=gearArt[a.icon]?gearIcon(a.icon):glyphs[a.icon]?enamel(a.icon):enamel('cup');badges.append(mark);
 }
 if(seals.length)name.after(badges);
 const collection=document.createElement('section');
 collection.className='collection';
 collection.innerHTML='<button id="book-count"></button><button id="open-sketches"></button>';
 wear.before(collection);
 const achievements=achievementList(g);
 collection.firstChild.textContent=achievements.filter(a=>a.done).length+' / '+achievements.length+' achievements';
 collection.firstChild.onclick=()=>rankEl('seals-tab').click();
 collection.lastChild.textContent=Math.min(f.sketches||0,8)+' / 8 sketches';
 collection.lastChild.onclick=()=>rankEl('journal').showModal();
 edit.textContent='Edit profile';
 edit.onclick=()=>askNickname(g,false,()=>showPlayerStats(g,sheet));
 const best=[...g.leaderboard].filter(r=>r.ms>0).sort((a,b)=>a.ms-b.ms)[0];
 const points=Object.entries(sprintPoints(g)).sort((a,b)=>b[1]-a[1])[0];
 sheet.querySelector('aside').textContent=(profile().credential?'Protected nickname':'Local profile')+' · '+(profile().share?'New scores post publicly':'Public score sharing is off');
 if(profile().credential)passportIdentity(sheet.querySelector('aside'),profile());
 for(const [title,record] of [['Fastest Sprint',best?raceTime(best.ms)+' · '+(lands[best.biome]||'Sprint'):'—'],['Top Sprint score',points?points[1].toLocaleString()+' · '+lands[points[0]]:'—']]){
  const tile=document.createElement('div');tile.innerHTML='<dt></dt><dd></dd>';tile.firstChild.textContent=title;tile.lastChild.textContent=record;
  tile.className='sprint-record';sheet.querySelector('dl').children[2].before(tile);
 }
 splitCards(sheet.querySelector('dl'),Math.max(2,2*Math.floor((innerHeight*.92-(innerWidth<600?327:255)-(profile().credential?80:0))/84)));
}

const blessingIcons={
 'Second chance':'health',Lightfoot:'repair',Windstep:'warp',Thorns:'bomb',
 'Lucky pocket':'kit',Pathfinder:'scanner','Wild herbs':'health','Safe harbor':'shield',
 'Keen eye':'scanner',Alchemist:'antidote','Ghost step':'warp'
};
function renderConditions(g){
 const group=rankEl('effects'),rows=[];
 function add(icon,label,turns,desc,duration){
   const hint=label+(duration?' · '+duration:turns?' · '+turns+' turn'+(turns===1?'':'s')+' left':'')+'. '+desc;
   const art=icon.startsWith('<')?'<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg>':gearIcon(icon);
   rows.push('<button type="button" data-label="'+label+'" aria-label="'+hint+'" data-hint="'+hint+'">'+art+'<span>'+label+' · '+(duration||turns||({Braced:'next',Ward:'island',Compass:'island'})[label])+'</span>'+'</button>');
 }
 if(g.dungeon?.field?.burn)add('<path fill="#ff832c" d="M12 1Q23 12 19 19Q13 26 5 19Q1 14 7 7L9 13Z"/>','Burning',0,'Lose half a heart every 3 seconds. Move away or use a Purify Vial.','½ ♥ / 3s');
 if(g.poisonTurns)add('<path fill="#ce95ff" d="M12 1Q4 10 4 15a8 8 0 0 0 16 0Q20 10 12 1"/><path stroke="#37174b" stroke-width="2" d="m8 12 3 3m5-3-3 3m-4 3h6"/>','Poison',g.poisonTurns,'Lose half a heart when the count ends. Use a Purify Vial now.');
 if(g.blindTurns)add('<path fill="none" stroke="#ff9abd" stroke-width="2.5" d="M2 12Q12-2 22 12Q12 26 2 12ZM3 3L21 21"/><circle cx="12" cy="12" r="4" fill="#ff9abd"/>','Curse',g.blindTurns,'Only neighboring tiles are visible. A Purify Vial restores visibility.');
 if(g.immune)add('antidote','Ward',g.immune>100?0:g.immune,'Blocks poison and curses'+(g.immune>100?' for this island.':'.'));
 if(g.brace)add('shield','Braced',0,'Block half a heart of incoming damage and strengthen your next strike.');
 if(g.multiplierTurns)add('multiplier','Double points',g.multiplierTurns,'Doubles eligible movement, loot, combat and crossing points.');
 if(g.routeOn)add('scanner','Compass',0,g.route.length?'Follow the dots to the portal.':'Route blocked. Try a different approach.');
 if(g.shieldHits)add('shield','Armor',0,'Absorbs damage before your red hearts.',g.shieldHits+' ♥');
 for(const name of g.perks||[]){
   if(!Object.hasOwn(blessings,name))continue;
   const spent=name==='Lightfoot'&&g.retraced||name==='Ghost step'&&g.dungeon?.field?.ghostUsed;
   add(blessingIcons[name]||'multiplier',name,0,blessings[name],spent?'used':name==='Second chance'?'once':'run');
 }
 const html=rows.join('');
 if(group._html!==html){group.innerHTML=html;group._html=html}
}
function notifyGlow(el,tone){
 el.dataset.tone=tone;
}

function updatePlayerCard(g){
 const id=rankEl('player-id');
 if(!id)return;
 if(id.dataset.outfit!==g.settings.outfit){
   id.dataset.outfit=g.settings.outfit;
   id.firstChild.innerHTML=portrait(g.settings.outfit);
   id.firstChild.dataset.hint='Explorer · '+g.settings.outfit+' outfit';
 }
 id.querySelector('b').textContent=localAlias()||'Explorer';
 const row=rankEl('run-stats');
 row.firstChild.lastChild.textContent=g.runStamps||0;
 row.lastChild.lastChild.textContent=weight(g)+'/'+capacity(g);
}

// A fixed award replaces the former all-or-nothing turn bonus.
function explorerRating(turns,target,island){
 const stars=Math.max(0,3-Math.ceil(Math.max(0,turns-target)/2));
 return {island,turns,target,stars,points:stars*50};
}
function badgeStrip(stars){
 return '<span class="explorer-stars" aria-hidden="true">'+'★'.repeat(stars)+'<span>'+'☆'.repeat(3-stars)+'</span></span>';
}
function showAward(id,rating){
 const el=rankEl(id);
 el.hidden=!rating;
 if(!rating)return;
 el.innerHTML='Island '+rating.island+' · '+rating.turns+' turns '+badgeStrip(rating.stars)+' '+(rating.points?'+'+rating.points+' bonus':'No bonus');
 el.setAttribute('aria-label','Island '+rating.island+', '+rating.stars+' Explorer stars, '+rating.points+' bonus points');
}

function finishAnimation(g,won){
 const reveal=()=>g.overlayGameOver.classList.remove('hidden');
 rankEl('crossing').classList.remove('arrive');
 g.toast.classList.remove('show');
 if(g.settings.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches)return reveal();
 const curtain=document.createElement('div');
 curtain.id='finish-scene';curtain.setAttribute('aria-hidden','true');
 curtain.innerHTML=won?enamel('cup'):'<svg viewBox="0 0 100 100" stroke="#ffe1b9" stroke-width="3" fill="#fa565e"><path d="M50 27C28-5 0 26 15 50L48 84L42 57L53 49L44 38Z"/><path d="M54 27C74-5 100 26 85 50L53 84L48 59L60 50L50 38Z"/></svg>';
 const board=g.dungeon;
 if(!won){
   g.defeatAt=performance.now();
   curtain.className='defeat';
   const title=document.createElement('strong');
   title.textContent='Game Over';
   curtain.append(title);
 }
 rankEl('app-container').append(curtain);
 setTimeout(()=>{
   curtain.remove();
   if(g.state==='GAME_OVER'&&g.dungeon===board)reveal();
 },won?1050:2450);
}

// Shared rotating card selector. Only an explicit press on the centre card commits.
function scrollCards(deck,label,index,onChange=()=>{}){
 const cards=[...deck.children],count=cards.length;
 deck.classList.add('isle-deck');
 const nav=document.createElement('div');
 nav.className='deck-nav';
 nav.innerHTML='<button aria-label="Previous '+label+'">‹</button><strong aria-live="polite"></strong><button aria-label="Next '+label+'">›</button>';
 deck.after(nav);
 const [prev,status,next]=nav.children;
 function show(i){
   index=(i+count)%count;
   cards.forEach((card,j)=>{
     let delta=(j-index+count)%count;
     if(delta>count/2)delta-=count;
     card.dataset.slot=delta;
     card.tabIndex=delta?-1:0;
     card.setAttribute('aria-hidden',String(!!delta));
     if(card.dataset.look)card.setAttribute('aria-disabled',String(!delta&&card.dataset.locked==='true'));
   });
   status.textContent=cards[index].querySelector('b').textContent+'  ·  '+(index+1)+' / '+count;
   onChange(index);
 }
 const focus=()=>cards[index].focus({preventScroll:true});
 prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
 deck.parentElement.onkeydown=e=>{
   if(e.target.tagName==='SELECT'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();show(index+(e.key==='ArrowRight'?1:-1));focus();
 };
 let start,until=0,wheel=0;
 deck.onwheel=e=>{
   const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
   if(!delta||e.ctrlKey)return;
   e.preventDefault();
   if(Date.now()>wheel){show(index+Math.sign(delta));wheel=Date.now()+340}
 };
 deck.onpointerdown=e=>{start=[e.clientX,e.clientY];until=0};
 deck.onpointercancel=()=>start=null;
 deck.onpointerup=e=>{
   if(!start)return;
   const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
   if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){
     until=Date.now()+400;show(index-Math.sign(dx));
   }
 };
 deck.addEventListener('click',e=>{
   const card=e.target.closest('button');
   if(!card)return;
   if((e.detail&&Date.now()<until)||card!==cards[index]){
     e.preventDefault();e.stopPropagation();
     if(Date.now()>=until){show(cards.indexOf(card));focus()}
   }
 },true);
 show(index);
 return {focus};
}

let fittingRenderer;
function openFitting(g,wear){
 const dialog=rankEl('wardrobe'),old=dialog.querySelector('section'),deck=document.createElement('section');
 dialog.querySelector('.deck-nav')?.remove();old.replaceWith(deck);
 const count=achievementList(g).filter(a=>a.done).length;
 const previews=[];
 let selected=0,frame,last=0;
 const quiet=g.settings.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{
   fittingRenderer??=new THREE.WebGLRenderer({antialias:true,alpha:true});
   fittingRenderer.setSize(440,440,false);
 }catch{fittingRenderer=null}
 outfits.forEach((name,i)=>{
   const card=document.createElement('button'),locked=count<i*4;
   card.dataset.look=name;
   card.dataset.locked=String(locked);
   card.innerHTML='<b>'+name+'</b><small>'+(locked?count+' / '+i*4+' seals':name===g.settings.outfit?'Equipped':'Wear outfit')+'</small>';
   if(fittingRenderer){
     const canvas=document.createElement('canvas');canvas.width=canvas.height=440;card.prepend(canvas);
     const world=new THREE.Scene(),camera=new THREE.OrthographicCamera(-.88,.88,.88,-.88,.01,10);
     const {group}=makeFigure({world,outfit:name},null);
     const box=new THREE.Box3().setFromObject(group),height=box.max.y-box.min.y;
     camera.zoom=1.5/height;camera.updateProjectionMatrix();
     const y=(box.min.y+box.max.y)/2;
     camera.position.set(0,y+.53,4);camera.lookAt(0,y,0);
     const sun=new THREE.DirectionalLight(0xffeed2,2.1);sun.position.set(3,5,5);
     world.add(sun,new THREE.HemisphereLight(0xfff9ef,0x9db9b9,2));
     previews.push({world,group,camera,ctx:canvas.getContext('2d')});
   }else card.insertAdjacentHTML('afterbegin',portrait(name));
   card.onclick=()=>{
     if(locked)return;
     g.settings.outfit=name;savePreferences(g.settings);updatePlayerCard(g);
     wear.textContent='Outfit · '+name;
     wear.parentElement.querySelector('svg').outerHTML=portrait(name);
     dialog.close();
   };
   deck.append(card);
 });
 function paint(i,angle){
   if(!previews[i])return;
   const {group,world,camera,ctx}=previews[i];
   group.rotation.y=angle;
   fittingRenderer.render(world,camera);
   ctx.clearRect(0,0,440,440);ctx.drawImage(fittingRenderer.domElement,0,0);
 }
 function animate(now){
   if(!dialog.open)return;
   if(now-last>50){paint(selected,-.32+.43*Math.sin(now*.001));last=now}
   frame=requestAnimationFrame(animate);
 }
 previews.forEach((v,i)=>paint(i,-.32));
 const picker=scrollCards(deck,'outfit',outfits.indexOf(g.settings.outfit),i=>selected=i);
 dialog.showModal();picker.focus();
 if(!quiet&&previews.length)frame=requestAnimationFrame(animate);
 dialog.addEventListener('close',()=>{
   cancelAnimationFrame(frame);
   for(const {world} of previews)world.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
   fittingRenderer?.renderLists.dispose();
   dialog.onkeydown=null;
   deck.remove();dialog.querySelector('.deck-nav').replaceWith(document.createElement('section'));
 },{once:true});
}
