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
function practiceChapter(g,index){
 startPractice(g);
 if(index<6){if(index===1)g.practice.chapterEnd=6;return}
 // Restore the exact supplies and route needed at the start of this lesson.
 const d=g.dungeon,fox=d.enemies[0];
 if(index>=8){
   d.items[0].collected=true;g.inventory.kit=g.inventory.health=1;
   g.steps=1;moveTo(g,3,5);fox.x=fox.renderX=fox.targetX=fox.fromX=5;
 }
 if(index>=11){fox.dead=true;g.hp=90;g.steps=4}
 if(index>=14){
   g.inventory.kit=g.inventory.health=0;g.hp=100;d.traps[0].triggered=true;
   g.steps=6;moveTo(g,3,4);
 }
 g.practice.index=index;g.updateHUD();g.updateInventoryUI();showLesson(g);
}
function installTrail(g){
 const $=rankEl,q=s=>document.querySelector(s);
 $('chapters-close').onclick=()=>$('chapters').close();
 $('chapters').onclick=e=>{
   if(e.target.dataset.chapter===undefined)return;
   $('chapters').close();practiceChapter(g,+e.target.dataset.chapter);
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
 $('player-id').append($('effects'));
 title.append(health,stats);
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
 const update=()=>{
   updatePlayerCard(g);
   $('outfits').innerHTML=portrait(g.settings.outfit)+' Outfit';
 };
 update();
 $('wardrobe-close').onclick=()=>$('wardrobe').close();
 $('outfits').onclick=()=>{
   const list=q('#wardrobe section');list.replaceChildren();
   const count=achievementList(g).filter(a=>a.done).length;
   outfits.forEach((name,i)=>{
     const b=document.createElement('button');b.disabled=count<i*4;
     b.innerHTML=portrait(name)+name+'<small>'+(b.disabled?count+' / '+i*4+' seals':g.settings.outfit===name?'Equipped':'Wear')+'</small>';
     b.onclick=()=>{g.settings.outfit=name;savePreferences(g.settings);update();$('wardrobe').close()};
     list.append(b);
   });
   $('wardrobe').showModal();
 };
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
 g.kitButtons=[];primary.hidden=true;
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
 rankEl('guide-heading').textContent='Island '+g.level+' · '+g.biome.name;
 rankEl('btn-close-guide').textContent='Resume';
}

function showPlayerStats(g,sheet){
 const f=g.feats;
 let score=0;
 try{for(const row of JSON.parse(localStorage.getItem('rg-highs')||'[]'))score=Math.max(score,Number(row.score)||0)}catch{}
 const stats=[
   ['Best island',Math.max(1,g.bestDepth)],['Best Endless score',score],
   ['Islands crossed',f.crossings],['Sprints completed',f.finish],
   ['Guardians defeated',f.wins],['Bosses defeated',f.bosses],
   ['Chests opened',f.chests],['Traps disarmed',f.disarmed]
 ];
 sheet.innerHTML='<section id="player-stats"><header>'+portrait(g.settings.outfit)+'<div><small>Explorer passport</small><h3></h3></div><button type="button" id="edit-name"></button></header><form id="passport-name" hidden><label>Ranking nickname<input required maxlength="16" autocomplete="off" placeholder="2–16 characters"></label><button>Save</button><p role="status">Endless results and completed Sprints post publicly under this nickname.</p></form><dl>'+
   stats.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+Number(value||0).toLocaleString()+'</dd></div>').join('')+
   '</dl></section>';
 const name=sheet.querySelector('h3'),edit=sheet.querySelector('#edit-name');
 const form=sheet.querySelector('form'),input=form.querySelector('input'),status=form.querySelector('p');
 name.textContent=localAlias()||'Explorer';
 edit.textContent=localAlias()?'Edit name':'Set name';
 edit.onclick=()=>{
   form.hidden=!form.hidden;
   edit.textContent=form.hidden?(localAlias()?'Edit name':'Set name'):'Cancel';
   if(!form.hidden){input.value=localAlias();status.textContent='Endless results and completed Sprints post publicly under this nickname.';input.focus();input.select()}
 };
 form.onsubmit=e=>{
   e.preventDefault();
   const value=input.value.trim();
   if(value.length<2||value.length>16){status.textContent='Use 2–16 characters.';input.focus();return}
   try{localStorage.setItem('ti.nickname',value)}catch{status.textContent='Could not save on this device.';return}
   rankEl('player-name-input').value=value;
   updatePlayerCard(g);name.textContent=value;form.hidden=true;edit.textContent='Edit name';edit.focus();
 };
}

function renderConditions(g){
 const group=rankEl('effects'),rows=[];
 function add(icon,label,turns,desc){
   const hint=label+(turns?' · '+turns+' turn'+(turns===1?'':'s')+' left':'')+'. '+desc;
   const art=icon.startsWith('<')?'<svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg>':gearIcon(icon);
   rows.push('<button type="button" aria-label="'+hint+'" data-hint="'+hint+'">'+art+(turns?'<sup>'+turns+'</sup>':'')+'</button>');
 }
 if(g.poisonTurns)add('<path fill="#ce95ff" d="M12 1Q4 10 4 15a8 8 0 0 0 16 0Q20 10 12 1"/><path stroke="#37174b" stroke-width="2" d="m8 12 3 3m5-3-3 3m-4 3h6"/>','Poison',g.poisonTurns,'Lose half a heart when the count ends. Use a Purify Vial now.');
 if(g.blindTurns)add('<path fill="none" stroke="#ff9abd" stroke-width="2.5" d="M2 12Q12-2 22 12Q12 26 2 12ZM3 3L21 21"/><circle cx="12" cy="12" r="4" fill="#ff9abd"/>','Curse',g.blindTurns,'Reduced sight. A Purify Vial restores visibility.');
 if(g.immune)add('antidote','Ward',g.immune>100?0:g.immune,'Blocks poison and curses'+(g.immune>100?' for this island.':'.'));
 if(g.brace)add('shield','Braced',0,'Block half a heart of incoming damage and strengthen your next strike.');
 if(g.multiplierTurns)add('multiplier','Double points',g.multiplierTurns,'Doubles eligible movement, loot, combat and crossing points.');
 if(g.routeOn)add('scanner','Compass',0,g.route.length?'Follow the dots to the portal.':'Route blocked. Try a different approach.');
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
 el.setAttribute('aria-label','Island '+rating.island+', '+rating.stars+' Explorer badges, '+rating.points+' bonus points');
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
