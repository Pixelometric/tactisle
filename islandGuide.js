// Shared descriptions drive both the board effects and the current island guide.
const tileStyles={
 hide:['#79f891','Hide','Green leaves hide you from distant guardians.'],
 link:['#cd94ff','Warp','Violet sparks carry you to the paired tile if clear.'],
 slide:['#74e6ff','Slide','Slide in a straight line until blocked.'],
 jump:['#ffbd61','Jump','A gust jumps over one tile to a safe landing.'],
 bounce:['#aaff63','Bounce','Leaves bounce you one safe step forward.'],
 fragile:['#ff936d','Fragile','Step here once only. Returning breaks the tile.'],
 fire:['#ff6142','Danger','Leave red sparks before the attack. Hot ground burns half a heart on entry and every three seconds. Move or use a vial.'],
 heat:['#ff936d','Heat','The ground burns every third turn.'],
 ward:['#74ffe0','Ward','Clear blindness and gain protection from curses and poison.'],
 dust:['#ffbc73','Dust','Dust limits how far you can see.'],
 prize:['#ffd35a','Reward','Collect the reward here.'],
 tide:['#78bbff','Flood','A new tile floods every four turns.'],
 wind:['#ffd68a','East','Wind pushes you one safe step east.'],
 shift:['#ff9164','Shift','Danger alternates between tiles each turn.'],
 stone:['#c5d5fb','Wall','Walk around this obstacle.'],
 mist:['#bfb4ff','Mist','Mist reduces sight on alternating turns.']
};
// One cached luminous sprite per tile type, shared by the board, legends and introductions.
const tileRunes={
 hide:'M-8 8Q-12 -6 10 -10Q11 9 -8 8L3 -3',
 link:'M-2 6L-4 8A5 5 0 0 1 -11 1L-6 -4M2 -6L4 -8A5 5 0 0 1 11 -1L6 4M-4 4L4 -4',
 slide:'M-10 -8L-3 0L-10 8M1 -8L8 0L1 8',
 jump:'M-10 6Q0 -18 10 5L4 3M10 5L10 -2',
 bounce:'M-8 0L0 -9L8 0M0 -8V5M-9 9H9',
 fragile:'M2 -10L-5 0L3 0L-2 10',
 fire:'M-8 -8L8 8M8 -8L-8 8',
 heat:'M-6 8C-12 1 -1 -1 -6 -8M1 8C-5 1 6 -1 1 -8M8 8C2 1 13 -1 8 -8',
 ward:'M-9 -7L0 -10L9 -7Q10 5 0 10Q-10 5 -9 -7Z',
 dust:'M-9 -6H3M-3 0H10M-8 6H1',
 prize:'M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z',
 tide:'M-10 -3Q-5 -9 0 -3T10 -3M-10 5Q-5 -1 0 5T10 5',
 wind:'M-10 0H9L1 -8M9 0L1 8',
 shift:'M-10 -4H9L4 -9M10 4H-9L-4 9',
 mist:'M-10 -6H6M-6 0H10M-10 6H6'
};
const spriteCache=new Map();
function luminousRune(c,path,color){
 const gradient=c.createLinearGradient(-6,-11,5,11);
 gradient.addColorStop(0,color);gradient.addColorStop(.48,'#ffffff');gradient.addColorStop(1,color);
 c.shadowColor=color;c.shadowBlur=6;c.strokeStyle=color+'ae';c.lineWidth=4.3;c.stroke(path);
 c.shadowBlur=0;c.strokeStyle=gradient;c.lineWidth=2.3;c.stroke(path);
}
function tileSprite(kind){
 if(spriteCache.has(kind))return spriteCache.get(kind);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=144;
 const c=canvas.getContext('2d'),color=kind==='portal'?'#42fff5':tileStyles[kind][0];
 c.scale(2,2);c.translate(36,43);
 const haze=c.createRadialGradient(0,0,1,0,0,32);
 haze.addColorStop(0,color+'fb');haze.addColorStop(.45,color+'b8');haze.addColorStop(1,color+'00');
 c.save();c.scale(1,.74);c.fillStyle=haze;c.fillRect(-32,-32,64,64);c.restore();
 c.lineCap='round';c.lineJoin='round';
 if(kind==='portal'){
   c.fillStyle='#32616a';c.beginPath();c.ellipse(0,3,25,14,0,0,7);c.fill();
   for(let j=0;j<10;j++){c.fillStyle=j%2?'#8aaba9':'#688e95';c.fillRect(22*Math.cos(.628*j)-4,12*Math.sin(.628*j)-4,8,8)}
 }
 c.shadowColor=color;c.shadowBlur=10;
 for(let i=0;i<3;i++){
   c.beginPath();c.ellipse(0,1,21,12,0,i*2.094,i*2.094+1.63);
   c.strokeStyle=color;c.lineWidth=3;c.stroke();
   c.strokeStyle='#ffffffc9';c.lineWidth=1;c.stroke();
 }
 c.beginPath();c.ellipse(0,-4,14,8,0,.2,5.5);c.strokeStyle=color;c.lineWidth=1.5;c.stroke();
 c.translate(0,-10);
 if(kind==='portal'){
   c.beginPath();c.arc(0,-4,11,0,7);c.fillStyle=color;c.fill();c.strokeStyle='#fff';c.stroke();
 }else{
   const rune=new Path2D(tileRunes[kind]);
   luminousRune(c,rune,color);
 }
 spriteCache.set(kind,canvas);return canvas;
}
function legendIcon(kind){
 const icon=document.createElement('canvas');icon.width=icon.height=96;
 icon.className='legend-art';icon.setAttribute('aria-hidden','true');
 const c=icon.getContext('2d');c.drawImage(tileSprite(kind),0,0,96,96);
 glint(c,72,28,7,kind==='portal'?'#42fff5':tileStyles[kind][0]);
 return icon;
}
const specialType={forest:'bounce',desert:'jump',tundra:'slide',magma:'fragile',cave:'link'};
const weatherType={forest:'hide',desert:'dust',tundra:'slide',magma:'heat',cave:'ward'};
const padTypes=['','tide','fragile','hide','link','wind','heat','slide','prize','prize','mist','prize','link','shift','','prize'];
const enemyTips={
 paw:'Hunts along straight paths. Turn a corner to break pursuit.',
 horn:'Lines up a charge. Step sideways off the striped path.',
 wing:'Can leap two tiles in a straight line. Keep a corner between you.',
 scale:'Leaves a damaging trail. Wait for it to cool before following.',
 flame:'Leaves burning ground. Avoid its trail.',
 dragon:'Breathes fire in a straight line. Move sideways before it fires.',
 giant:'Slams the tiles around it. Back away when they glow red.',
 witch:'Marks your tile for a curse. Move off it or lose sight.',
 element:'Marks your tile with a ranged attack. Move away to avoid poison.',
 thief:'Can steal a supply and flee. Brace to protect your pack.',
 skeleton:'Patrols sideways. Cross behind it or strike from beside it.',
 knight:'Blocks frontal hits. Wait to brace or attack from behind.',
 shade:'Follows your footprints. Avoid doubling back.'
};
function enemyIcon(name,type){
 const index=guardianPortraits[name]??familyPortraits[type]??familyPortraits.paw;
 const icon=document.createElement('i');icon.className='guardian-art';icon.setAttribute('aria-hidden','true');
 icon.style.backgroundPosition=(index%12*100/11)+'% '+(Math.floor(index/12)*10)+'%';
 return icon;
}
function enemyInfo(g,e){
 const type=e.boss?'boss-'+g.biome.climate:school(e);
 return [type,e.data.name,e.boss?habitats[g.biome.climate][5]+' Two sword hits take one heart. Push it onto a trap or crack to take a heart immediately. Dodge the striped path. Defeat it to unlock the portal.':enemyTips[type]||'Move next to it and strike.'];
}
function recordEnemies(g){
 if(g.practice||g.state!=='IN_GAME')return;
 g.encounters??={};
 for(const e of g.dungeon.enemies){
   const [id,name,desc]=enemyInfo(g,e);
   if(e.dead||g.encounters[id])continue;
   g.encounters[id]={name,desc};

 }
}
function confirmRun(g,title,action){
 discovery(title,'End current run',action).textContent='You’ll keep your achievements and records. If you end this run, you can’t resume it.';
 const box=document.getElementById('discovery'),back=box.querySelector('#brief');
 back.hidden=false;back.textContent='Keep playing';back.onclick=()=>{
   box.close();
   g.overlayGuide.classList.add('hidden');
   if(g.pausedRun)transition(g,'Resuming your island',()=>g.startNewGame());
 };box.oncancel=null;back.focus();
}
function islandTiles(g){
 const f=g.dungeon.field;
 const types=new Map();
 for(const t of f.special||[])types.set(t.i,specialType[t.c]);
 for(const i of f.weather)types.set(i,weatherType[g.biome.climate]);
 for(const i of f.pads)if(!f.used.includes(i))types.set(i,padTypes[f.kind]);
 return types;
}
function updateHints(g){
 const el=document.getElementById('island-hints');
 const d=g.dungeon;
 d.tileEffects=islandTiles(g);
 const types=new Set(d.tileEffects.values());

 const tips={hide:'Hide from pursuit',slide:'Slide to stop',jump:'Jump ahead',bounce:'Bounce ahead',fragile:'Cross only once',link:'Warp to its pair',heat:'Hot every third turn',dust:'Shorter sight',ward:'Clear blindness',wind:'Move east',tide:'Rising water',shift:'Alternating danger',mist:'Reduced sight',prize:({8:'Gain armor',9:'Disable traps',11:'Gain 400 points',15:'Get an elixir'})[d.field.kind],fire:'Burns every 3s · Move away'};
 if(d.field.edge||Object.values(d.field.trails).some(until=>until>=g.steps)||[...d.tileEffects.keys()].some(i=>hotTile(g,i)))types.add('fire');
 const attacks=new Set(d.enemies.filter(e=>!e.dead&&e.warning?.length).map(e=>attackKind(g,e)).filter(Boolean));
 const deep=d.visits?.includes(2),trap=d.traps.some(t=>t.revealed&&!t.triggered);
 const key=[deep,trap,!!d.stamp&&!d.stamp.taken,...attacks,'/',...types,d.field.kind,!!g.practice,g.settings.hints].join('|');
 if(el._legend===key)return;
 el._legend=key;el.replaceChildren();
 const title=document.createElement('strong');el.append(title);
 function fold(collapsed){
   el.setAttribute('aria-expanded',String(!collapsed));
   el.setAttribute('aria-label',collapsed?'Show map legend':'Collapse map legend');
   title.textContent='▾ Map Legends';
   if(collapsed)title.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" stroke="#342519" stroke-width="1.8" stroke-linejoin="round"><path fill="#ffdc89" d="M2 7l9-4 10 4 9-4v22l-9 4-10-4-9 4z"/><path fill="#efaa54" d="M11 3l10 4v22l-10-4z"/><path fill="none" stroke-dasharray="3 2" d="M5 23Q9 10 15 17T25 12"/><path stroke="#b53922" stroke-width="3" d="M22 9l6 6m0-6l-6 6"/></svg>';
 }
 fold(el.getAttribute('aria-expanded')==='false');
 el.onclick=()=>fold(el.getAttribute('aria-expanded')==='true');
 function iconRow(icon,text){
   const line=document.createElement('span');line.append(icon,text);el.append(line);
 }
 iconRow(boardIcon('trail',g),'1 · Cracked');
 iconRow(boardIcon('deep',g),'2 · Danger');
 iconRow(boardIcon('collapse',g),'3 · Collapse');
 if(trap)iconRow(boardIcon('spikes',g),'Trap');
 if(d.stamp&&!d.stamp.taken)iconRow(boardIcon('jewel',g),'Jewel');
 for(const kind of attacks){
   const line=document.createElement('span');line.append(attackIcon(kind),attackStyles[kind][0]+' · Dodge');el.append(line);
 }
 for(const type of [...types].reverse()){
   if(!tileStyles[type])continue;
   const line=document.createElement('span');
   line.append(legendIcon(type),tips[type]||tileStyles[type][1]);el.append(line);
 }
 el.hidden=!g.settings.hints&&!inTrial(g);
}
function boardIcon(kind,g){
 const icon=document.createElement('canvas');icon.width=icon.height=84;icon.className='legend-art';icon.setAttribute('aria-hidden','true');
 const c=icon.getContext('2d');c.translate(42,42);c.lineJoin='round';
 const red=kind==='deep'||kind==='spikes';
 if(kind==='collapse'){c.fillStyle='#091926';c.beginPath();c.ellipse(0,0,32,23,0,0,7);c.fill();c.strokeStyle='#ffb24b';c.lineWidth=4;c.stroke()}else if(kind==='jewel'){
   c.fillStyle='#97551d';c.fillRect(-23,19,46,10);
   c.strokeStyle='#ffda54';c.lineWidth=5;
   for(const w of [24,10]){c.beginPath();c.ellipse(0,-3,w,25,0,0,7);c.stroke()}
   c.fillStyle=g.biome.accent;c.fill(new Path2D('M0 -21L10 -4L0 14L-10 -4Z'));
 }else{
   c.fillStyle=kind==='spikes'?'#742d22':'#c6ad7c';c.fillRect(-32,-28,64,56);
   c.strokeStyle=kind==='deep'?'#ffae17':red?'#ff3525':kind==='step'?'#72ffdf':'#846544';
   c.lineWidth=4;c.strokeRect(-32,-28,64,56);
   if(kind==='spikes'){
     for(const x of [-20,0,20]){
       c.fillStyle='#e1eafa';c.beginPath();c.moveTo(x-10,15);c.lineTo(x,-19);c.lineTo(x+10,15);c.fill();
       c.fillStyle='#74859d';c.beginPath();c.moveTo(x,15);c.lineTo(x,-19);c.lineTo(x+10,15);c.fill();
     }
   }else if(kind!=='step'){
     for(const line of red?deepCracks:trailCracks){
       c.beginPath();for(const [x,y] of line)c.lineTo(x*64,y*56);
       c.strokeStyle=red?'#cc7200':'#473024';c.lineWidth=red?5:4;c.stroke();
       if(red){c.strokeStyle='#fff1aa';c.lineWidth=2;c.stroke()}
     }
   }
 }
 return icon;
}
function tileKey(g){
 const dlg=document.getElementById('fieldbook'),list=dlg.querySelector('section');
 renderLegend(g,list);
 dlg.querySelector('button').onclick=()=>dlg.close();
 if(!dlg.open)dlg.show();
}
function renderLegend(g,list){
 const d=g.dungeon,f=d.field;
 list.replaceChildren();
 function heading(text){const h=document.createElement('h3');h.textContent=text;list.append(h)}
 function row(title,desc,color='#126067',kind){
   const p=document.createElement('p'),b=document.createElement('b');
   b.style.setProperty('--ink',color);b.textContent=title;if(kind)p.append(typeof kind==='string'?legendIcon(kind):kind);
   const copy=document.createElement('span');copy.append(b,desc);p.append(copy);list.append(p);
 }
 heading('On this island');
 if(events[f.kind]&&(f.kind||d.stamp))row(...events[f.kind],undefined,padTypes[f.kind]||null);
 for(const type of new Set(islandTiles(g).values())){
   if(!tileStyles[type]||type===padTypes[f.kind])continue;
   const [color,label,desc]=tileStyles[type];row(label,desc,color,type);
 }
 row('Portal',portalLocked(d)?'Beat the boss to open the portal.':'Reach the turquoise light to finish.','#43d9da','portal');
 if(d.stamp&&!d.stamp.taken)row('Jewel','Collect it for a compass and 200 points.','#ffbd32',boardIcon('jewel',g));
 if(d.traps.length)row('Spikes','Go around or use a Trap Kit from beside them.','#fc7645',boardIcon('spikes',g));
 heading('Ailments');
 row('Poison','When the counter reaches zero you lose half a heart. Use a Purify Vial before the next turn.',undefined,gearIconNode('antidote'));
 row('Curse','Your sight shrinks for the turns shown by your hearts. A Purify Vial clears both effects and protects you for three turns.');
 heading('Your next move');
 row('Mint edge','You can step to a neighbouring tile.','#72e8d0',boardIcon('step',g));
 row('Light crack','One safe return. The starting tile counts.',undefined,boardIcon('trail',g));
 row('Amber glow and two pips','Go around this tile. Your next step here breaks it.','#ff3640',boardIcon('deep',g));
 row('Red sparks','Hot ground. Move clear.','#ff4425','fire');
 for(const kind of new Set(d.enemies.filter(e=>!e.dead).map(e=>attackKind(g,e)).filter(Boolean))){
   row(attackStyles[kind][0],'Leave the striped tiles before the guardian acts again.',undefined,attackIcon(kind));
 }
 if(g.routeOn)row('Dotted line','Your compass route. Watch for guardians.');
 if(g.daily)row('Ghost','Your best daily route.');
 if(g.biome.arena)row('Arena','Avoid the shrinking rim. It costs half a heart per turn.');
 const foes=new Map();
 for(const e of d.enemies)if(!e.dead){const [id,name,desc]=enemyInfo(g,e);foes.set(name,{id,desc,light:enemyLight(e)})}
 if(foes.size)heading('Guardians here');
 for(const [name,{id,desc,light}] of foes){
   const icon=enemyIcon(name,id);icon.style.boxShadow='inset 0 0 10px '+light[1]+',0 0 0 2px '+light[1];
   row(name+' · '+light[0],desc,light[1],icon);
 }
 const past=Object.entries(g.encounters||{}).filter(([,info])=>!foes.has(info.name));
 if(past.length&&!g.practice)heading('Earlier in this run');
 for(const [id,info] of g.practice?[]:past)row(info.name,info.desc,undefined,enemyIcon(info.name,id));
 if(g.recent?.some(r=>r.dest==='map')){
   heading('Recent discoveries');
   for(const r of g.recent.filter(r=>r.dest==='map'))row(r.name,r.detail);
 }
 list.scrollTop=0;remember('key');
}
// Only the combat resolver's warning cells receive these telegraphs.
const attackStyles={
 horn:['Charge','#ffad48','M-9 -10L0 -3L9 -10M-9 1L0 9L9 1'],
 dragon:['Fire breath','#ff942e','M-5 10Q-14 5 -8 -6L-5 0Q1 -4 -1 -13Q14 2 6 10L2 6L0 10Z'],
 giant:['Ground slam','#ffd487','M-11 -8L-4 -2L-9 1L-3 3L-7 11M11 -8L4 -2L9 1L3 3L7 11M0 -11V-3'],
 witch:['Hex','#ef83ff','M-12 0Q0 -14 12 0Q0 14 -12 0ZM0 -4V4M0 -12V-10M0 10V12'],
 element:['Toxic frost','#8effcd','M0 -12V12M-10 -6L10 6M-10 6L10 -6M-4 -8L0 -5L4 -8M-4 8L0 5L4 8'],
 desert:['Dive','#ffe17c','M-12 -8L-5 5L0 10L5 5L12 -8L4 -3L0 3L-4 -3Z'],
 cave:['Crystal charge','#d8a5ff','M0 -12L8 0L0 12L-8 0ZM0 -12V12'],
 magma:['Serpent strike','#ff70c6','M-10 -8L-6 10L-2 -3H2L6 10L10 -8L0 -5Z'],
 tundra:['Claw rush','#8deaff','M-10 -9L-7 6L-2 10M10 -9L7 6L2 10M-5 -5L0 0L5 -5'],
 forest:['Boar rush','#ffc968','M-11 -10L-10 1L0 10L10 1L11 -10M-5 -6L0 0L5 -6']
};
function attackKind(g,e){return e.boss?g.biome.climate:attackStyles[school(e)]?school(e):null}
const attackPaths=new Map();
function attackMark(c,kind,x,y,size,angle){
 const [,ink,path]=attackStyles[kind];
 if(!attackPaths.has(kind))attackPaths.set(kind,new Path2D(path));
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size/12,size/12);c.lineJoin=c.lineCap='round';
 luminousRune(c,attackPaths.get(kind),ink);c.restore();
}
function attackIcon(kind){
 const icon=document.createElement('canvas');icon.width=icon.height=80;icon.className='legend-art';icon.setAttribute('aria-hidden','true');
 const c=icon.getContext('2d');c.fillStyle='#6b1026';c.fillRect(0,0,80,80);c.strokeStyle='#ff402e';c.lineWidth=5;c.strokeRect(6,6,68,68);
 attackMark(c,kind,40,40,22,0);return icon;
}
function warnAttack(ctx,g,project,e,time){
 const d=g.dungeon,n=d.width,kind=attackKind(g,e)||'horn',ink=attackStyles[kind][1];
 const origin=project(e.x,.09,e.y),moving=e.boss||kind==='horn';
 for(const [j,i] of e.warning.entries()){
   const x=i%n,z=Math.floor(i/n),pt=(a,b)=>project(x+a,.09,z+b,d.heights[z][x]);
   const [cx,cy]=pt(0,0),[rx,ry]=pt(.5,0),r=Math.max(8,Math.hypot(rx-cx,ry-cy));
   const phase=time*10-(moving?j*1.35:0),pulse=.5+.5*Math.sin(phase);
   ctx.save();ctx.lineJoin='round';ctx.beginPath();
   for(const [a,b] of [[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]])ctx.lineTo(...pt(a,b));
   ctx.closePath();ctx.fillStyle='rgba(139,0,26,'+(.27+.15*pulse)+')';ctx.fill();
   ctx.strokeStyle='#a30b23';ctx.lineWidth=4;ctx.stroke();
   ctx.strokeStyle='#ff4937';ctx.lineWidth=2;ctx.stroke();
   ctx.clip();
   ctx.strokeStyle='#ff473b';ctx.lineWidth=r*.23;
   ctx.beginPath();
   for(let k=-2;k<=2;k++){ctx.moveTo(cx+(k*.58-1)*r,cy+r);ctx.lineTo(cx+(k*.58+1)*r,cy-r)}
   ctx.stroke();
   const angle=moving?Math.atan2(cy-origin[1],cx-origin[0])-Math.PI/2:0;
   // Keep all animated strokes clipped to the threatened tile.
   const u=(time*2.4+1-(j*.13)%1)%1;
   ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);
   ctx.lineWidth=Math.max(1.5,r*.055);ctx.strokeStyle=ink;ctx.globalAlpha=.86*Math.sin(Math.PI*u);
   ctx.beginPath();
   if(moving){
     for(const s of [-1,1]){
       const lead=(u*2-1)*r;
       ctx.moveTo(s*r*.52,lead-r*.8);ctx.lineTo(s*r*.52,lead);ctx.lineTo(s*r*.27,lead+r*.2);
     }
   }else if(kind==='dragon'){
     for(let h=-2;h<=2;h++){
       const x=h*r*.33,y=r*(.7-1.3*((u+(h+2)*.23)%1));
       ctx.moveTo(x,r);ctx.quadraticCurveTo(x+r*.29,y+r*.2,x,y);
     }
   }else if(kind==='giant'){
     ctx.ellipse(0,0,r*u*1.3,r*u,0,0,7);
   }else{
     ctx.rotate(phase*.45);
     for(let k=0;k<6;k++){ctx.rotate(Math.PI/3);ctx.moveTo(r*.78,0);ctx.lineTo(r*.52,r*.12);ctx.lineTo(r*.61,-r*.12)}
   }
   ctx.stroke();ctx.restore();
   attackMark(ctx,kind,cx,cy,Math.min(22,r*(.43+.09*pulse)),angle);
   for(let k=0;k<4;k++){
     const u=(time*1.7+k*.25)%1,a=k*1.57;
     const [px,py]=pt(.43*Math.cos(a)+(.72*u-.36)*Math.sin(a),.43*Math.sin(a)-(.72*u-.36)*Math.cos(a));
     ctx.globalAlpha=Math.sin(u*Math.PI);glint(ctx,px,py,Math.min(6,r*.22),ink);
   }
   ctx.restore();
 }
}
function tileFX(ctx,g,project){
 const d=g.dungeon,n=d.width,f=d.field,time=g.settings.reduce?0:performance.now()*.0005;
 function effect(i,kind){
   if(!tileStyles[kind])return;
   const [color]=tileStyles[kind],x=i%n,y=Math.floor(i/n);
   const pt=(a,b)=>project(x+a,.08,y+b,d.heights[y][x]);
   const pos=pt(0,0),right=pt(.5,0);
   const r=Math.max(8,Math.min(66,Math.hypot(right[0]-pos[0],right[1]-pos[1])));
   const size=r*1.93,phase=time*2.7+i*2.4;
   ctx.save();ctx.translate(...pos);
   ctx.beginPath();ctx.rect(-r,-r,2*r,2*r);ctx.clip();
   ctx.globalAlpha=kind==='fire'?1:.95+.05*Math.sin(phase);
   ctx.drawImage(tileSprite(kind),-size/2,-size*43/72,size,size);
   for(let j=0;j<(g.settings.quality==='Low'?2:4);j++){
     const a=phase+j*1.57,u=(time*1.2+i*.17+j*.25)%1;
     ctx.globalAlpha=.86*Math.sin(u*Math.PI);
     glint(ctx,r*.52*Math.cos(a),r*(.28*Math.sin(a)-u*.8),Math.min(5,r*.14),color);
   }
   ctx.restore();
   if(kind==='fire'){
     ctx.strokeStyle='#ff4824';ctx.lineWidth=2;ctx.beginPath();
     for(const k of [-1,1]){ctx.moveTo(...pt(-.27,.27*k));ctx.lineTo(...pt(.27,-.27*k))}ctx.stroke()
   }
 }
 for(const {x,y} of g.targeting?.options||[]){
   const color=g.targeting.key==='warp'?'#ad65ff':'#43eb74';
   const point=(u,v)=>project(x+u,.08,y+v,d.heights[y][x]);
   ctx.save();ctx.beginPath();
   for(const [a,b] of [[-.43,-.43],[.43,-.43],[.43,.43],[-.43,.43]])ctx.lineTo(...point(a,b));
   ctx.closePath();ctx.fillStyle=color+'99';ctx.fill();
   ctx.strokeStyle='#fff3dc';ctx.lineWidth=2;ctx.shadowBlur=8;ctx.shadowColor=color;ctx.stroke();
   glint(ctx,...point(0,0),9+3*Math.sin(time*9),'#fff9c2');ctx.restore();
 }
 const danger=new Set();
 for(const [i,type] of d.tileEffects||[]){
   if(hotTile(g,i))danger.add(i);else effect(i,type);
 }
 for(const i in f.trails)if(f.trails[i]>=g.steps)danger.add(+i);
 if(f.edge)for(let i=n;i<n*(n-1);i++)if(!d.map[Math.floor(i/n)][i%n]&&outer(d,i))danger.add(i);
 for(const i of danger)effect(i,'fire');
 for(const e of d.enemies)if(!e.dead&&e.warning)warnAttack(ctx,g,project,e,time);
}
