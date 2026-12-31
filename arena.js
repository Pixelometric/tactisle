// Stable climate IDs retain the original course pools and save keys.
const habitats={
 forest:['Rootback Boar-beast','horn','Briar Stag','Spring leaf','Bounce one safe tile forward.','Breaks through stone pillars.','#a4d555'],
 desert:['Storm Roc','wing','Gale Falcon','Wind ramp','Leap over a tile to a safe landing.','Dives along a marked flight path.','#ffc354'],
 cave:['Crystal Golem-beast','scale','Shard Newt','Twin gate','Jump to the matching violet gate if clear.','Raises a temporary crystal wall after charging.','#65efe8'],
 magma:['Moon Serpent','paw','Dusk Fox','Brittle bridge','One landing makes two cracks. Never return.','Calls foxes into the arena.','#cc97ff'],
 tundra:['Reef Crab','scale','Reef Viper','Ice slick','Slide straight until blocked.','Sidesteps on a charge. Its shell resists knockback.','#ff7957']
};
function arenaPlan(b){
 const n=b.boardSize,m=n>>1,water=new Set(),gardens=new Map(),passage=new Set();
 const map=Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>{
   const i=y*n+x;
   if(!x||!y||x===n-1||y===n-1){water.add(i);return 1}
   if(x===m)passage.add(i);
   if(Math.abs(x-m)===3&&Math.abs(y-m)===3){gardens.set(i,gardens.size);return 1}
   return 0;
 }));
 // Dress only the blocked shoreline. Keep the entry and portal framed by water.
 // The original plots cycle through cottages, garden benches, stalls and trees.
 const last=n-1;
 for(let j=1;j<last;j++){
   const along=j-m;
   for(const [side,x,y] of [[0,j,0],[1,last,j],[2,last-j,last],[3,0,last-j]]){
     if((side%2===0&&Math.abs(along)<=1)||(side%2&&along===0))continue;
     if((j===1||j===last-1)&&(side+b.num)%2===0)continue;
     const i=y*n+x;
     water.delete(i);
     if(j===3||j===last-3)gardens.set(i,side===2?8:side===0?4:3);
     else if(j===5||j===last-5)gardens.set(i,5+side);
     else if(side%2&&j===m+1)gardens.set(i,2);
   }
 }
 return {width:n,height:n,map,water,gardens,passage,playerPos:{x:m,y:n-2},portalPos:{x:m,y:1},
   bridges:new Set(),lots:new Map(),occupied:new Map(),layout:'Guardian arena'};
}
function place(e,x,y){
 e.x=e.renderX=e.fromX=e.targetX=x;e.y=e.renderY=e.fromY=e.targetY=y;e.moveProgress=1;
}
function prepareArena(g){
 const d=g.dungeon,m=d.width>>1,b=g.biome,[name,family,,,,move,color]=habitats[b.climate];
 const e=spawnGuardian(b,0,{x:m,y:m}),hp=g.mode==='sprint'?40:g.level===5?20:60;
 Object.assign(e,{bobOffset:0,boss:true,hp,maxHp:hp,data:{...e.data,family,color,name,damage:20,maxHp:hp,detectionRadius:50}});
 d.enemies=[e];d.items=[];d.traps=[];d.decorTiles=[];d.stamp={x:m-2,y:m-2};
 for(const [x,y] of [[m,m-1],[m+1,m],[m-2,m-1],[m+2,m+1]]){
   d.traps.push({x,y,type:'spike',data:TRAPS.spike,revealed:true,triggered:false});
 }
 if(g.mode==='endless'&&g.level===5){d.traps=[];e.warning=[(m+1)*d.width+m,(m+2)*d.width+m,(m+3)*d.width+m]}
 d.field.edge=0;d.field.cover=[];d.field.weather=[];b.guardian=name;
 d.field.pillars=[(m+1)*d.width+m-2,(m-1)*d.width+m+2];
 // The two pillars leave clear approaches from the south and west.
 d.par+=12;g.par=d.par;

}
function portalLocked(d){return !!(d.waitingBoss||bossAlive(d))}
function bossAlive(d){return d.enemies.find(e=>e.boss&&!e.dead)}
function sealed(d,i){
 const f=d.field;
 return f?.wall===i||f?.pillars?.includes(i);
}
function outer(d,i){
 const n=d.width,x=i%n,y=Math.floor(i/n);
 return d.field?.edge>0&&Math.min(x,y,n-1-x,n-1-y)<=d.field.edge&&i!==indexOfTile(d,d.portalPos);
}
function summon(g,e){
 const d=g.dungeon,n=d.width;
 for(const x of [2,n-3,3,n-4]){
   const y=n>>1;
   if(!g.safeLanding(x,y)||sealed(d,y*n+x))continue;
   const add=spawnGuardian(g.biome,1,{x,y});
   add.bobOffset=draw(g.rng,'enemy')*6.28;
   if(g.biome.climate==='magma'){add.data={...add.data,name:'Moon Fox',family:'paw',maxHp:40};add.type='paw'}
   add.hp=add.maxHp=add.data.maxHp;
   d.enemies.push(add);g.spawnBurst(x,y,e.data.color,10);break;
 }
}
function strikeBoss(g,e,dx,dy){
 const d=g.dungeon,n=d.width,x=e.x+dx,y=e.y+dy,i=y*n+x;
 const spike=d.traps.find(t=>!t.triggered&&t.x===x&&t.y===y);
 const can=g.isTileWalkableForEnemy(x,y,e)&&!sealed(d,i)&&i!==indexOfTile(d,d.portalPos);
 g.world3d?.strike?.(null,dx,dy);g.world3d?.impact?.(e,dx,dy,32);g.sound.play('slash');
 g.steps++;g.brace=false;
 const hazard=can&&(spike||d.visits[i]);
 if(hazard||e.swordMark){
   e.swordMark=false;
   if(hazard&&spike)spike.triggered=true;
   e.hp-=20;e.warning=null;e.pushed=g.steps;
   g.spawnBurst(x,y,e.data.color,16);g.addFloatingText(x,y,'−1 ♥','#ffd35a');
   if(!e.hp){
     e.dead=true;g.progress('bosses','wins');g.score+=1000;g.addFloatingText(e.x,e.y,'+1000','#ffd35a');g.hp=Math.min(g.maxHp,g.hp+20);
     d.field.edge=0;delete d.field.wall;
     g.showToast('Portal open · +1,000 gold · Heal up to 1 ♥');
     g.sound.play('enemy_death');
   }else{
     d.field.edge++;
     const m=n>>1;
     const spot=[[m,m],[m-2,m],[m+2,m],[m,m-2],[m,m+2]].find(([a,b])=>g.safeLanding(a,b)&&!sealed(d,b*n+a));
     if(spot)place(e,...spot);else if(can)place(e,x,y);
     e.cooldown=false;
     if(e.hp===20||g.biome.climate==='magma')summon(g,e);
     g.showToast('Arena shrinks · Avoid the red rim · '+e.hp/20+' ♥ left');
   }
 }else{
   if(can&&g.biome.climate!=='tundra'){place(e,x,y);e.warning=null}
   e.swordMark=true;g.showToast('Armor cracked · Strike again to take a heart!');
 }
 g.beginResponse(.09);
}
function actBoss(g,e){
 const d=g.dungeon,n=d.width,f=d.field,p=heroPoint(g),i=indexOfTile(d,p),c=g.biome.climate;
 if(e.pushed===g.steps)return;
 delete f.wall;
 if(e.warning){
   const cells=e.warning;e.warning=null;
   if(cells.includes(i))wound(g,e,20);
   let dest;
   for(const j of cells){
     g.spawnBurst(j%n,Math.floor(j/n),e.data.color,4);
     if(c==='forest')f.pillars=f.pillars.filter(k=>k!==j);
     if(!g.safeLanding(j%n,Math.floor(j/n))||sealed(d,j)){
       if(c==='desert')continue;
       break;
     }
     dest=j;
   }
   if(c==='cave')f.wall=indexOfTile(d,e);
   if(dest!==undefined){
     e.fromX=e.x;e.fromY=e.y;e.x=e.targetX=dest%n;e.y=e.targetY=Math.floor(dest/n);e.moveProgress=0;
   }else delete f.wall;
   e.cooldown=true;return;
 }
 const dx=p.x-e.x,dy=p.y-e.y;
 if(!e.cooldown&&(!dx||!dy||e.hp<e.maxHp||e.hp<=40)){
   const side=c==='tundra'?!!dx:Math.abs(dx)>=Math.abs(dy);
   const a=side?Math.sign(dx):0,b=side?0:Math.sign(dy);
   const lane=[];
   for(let x=e.x+a,y=e.y+b;x>0&&y>0&&x<n-1&&y<n-1&&!d.map[y][x];x+=a,y+=b){
     if(sealed(d,y*n+x)&&c!=='forest')break;
     lane.push(y*n+x);
     if(e.hp===e.maxHp&&c!=='desert'&&lane.length===3)break;
   }
   if(lane.length){e.warning=lane;g.sound.play('alert');return}
 }
 e.cooldown=false;
 if(distance(e,p)===1)return wound(g,e,10);
 const next=g.findEnemyNextStep(e,p.x,p.y);
 if(next&&indexOfTile(d,next)!==indexOfTile(d,d.portalPos)){
   e.fromX=e.x;e.fromY=e.y;e.x=e.targetX=next.x;e.y=e.targetY=next.y;e.moveProgress=0;
 }
}
function habitatTiles(g){
 const d=g.dungeon,b=g.biome,f=d.field,n=d.width;
 if(g.practice||b.arena||f.kind===15)return;
 const busy=new Set([...d.items,...d.traps,...d.enemies,d.stamp].map(t=>indexOfTile(d,t)));
 const free=[];
 for(let i=n;i<n*(n-1);i++)if(!d.map[Math.floor(i/n)][i%n]&&!d.passage.has(i)&&!busy.has(i)&&!f.pads.includes(i)&&!f.weather.includes(i))free.push(i);
 f.special=[];
 for(const c of new Set([b.climate,b.guest.climate])){
   const pair=c==='cave',count=pair?2:1;
   if(free.length<count)continue;
   const group=free.splice(0,count);
   for(const i of group)f.special.push({i,c,to:group.find(j=>j!==i)});
 }
}
function terrainStep(g,i){
 const d=g.dungeon,t=d.field.special?.find(t=>t.i===i);
 if(!t)return;
 if(t.c==='magma'){d.visits[i]=2;g.showToast('Brittle bridge · Next visit collapses');return}
 const n=d.width,stride=t.c==='desert'?2:1;
 const x=t.to!=null?t.to%n:g.playerX+stride*Math.sign(g.playerX-g.stepX);
 const y=t.to!=null?Math.floor(t.to/n):g.playerY+stride*Math.sign(g.playerY-g.stepY);
 if(x<=0||x>=n-1||y<=0||y>=n-1)return;
 const j=y*n+x;
 if(g.safeLanding(x,y)&&!d.visits[j]&&!hotTile(g,j)&&![d.stamp,...d.items,...d.traps].some(p=>indexOfTile(d,p)===j))moveTo(g,x,y);
}

// Each silhouette is baked once into a single mesh with the original figure palette.
function beastFigure(view,e,group,o,s,joint){
 const c=e.data.color,dark='#263b50',gold='#ffcf58',ivory='#fff6cf';
 const roc=c===habitats.desert[6],snake=c===habitats.magma[6],crab=c===habitats.tundra[6],stone=c===habitats.cave[6];
 const height=snake?.98:roc?.88:crab?.55:.62;
 if(snake){
   const coil=Array.from({length:25},(_,i)=>[.34*Math.cos(i*.51),.11+i*.017,.32*Math.sin(i*.51)]);
   s([...coil,[0,.78,-.21],[0,.98,.2]],[...coil.map((_,i)=>.045+i*.005),.125,.14],c);
 }else o(0,.46,0,crab?1.04:.72,roc?.78:.63,crab?.67:.97,stone?dark:c);
 o(0,height,.34,crab?.61:.54,.43,.54,roc?ivory:c);
 for(const k of [-1,1]){
   o(.145*k,height+.03,.558,.102,.122,.082,dark);
   o(.143*k,height+.05,.59,.054,.061,.035,gold);
   if(roc){
     for(let j=0;j<6;j++)s([[.16*k,.6,0],[.6*k,.75,-.12],[k*(1.08-j*.1),1.19-j*.108,-.13-j*.09]],[.15,.112,.004],j%2?gold:ivory,.52);
   }else if(crab){
     for(let j=0;j<3;j++)s([[k*.24,.36,0],[k*.62,.3,.12-j*.21],[k*.68,.02,.15-j*.24]],[.08,.062,.016],dark);
     o(k*.57,.52,.46,.37,.38,.45,c);
     for(const a of [-1,1])s([[k*.57,.5,.5],[k*.57+a*.13,.6,.72],[k*.57+a*.05,.69,.84]],[.123,.07,.003],c);
   }else if(snake){
     o(k*.2,.88,.16,.43,.62,.18,dark,0,-.38*k);
     o(k*.2,.88,.25,.14,.29,.05,gold);
   }else{
     for(const z of [-.28,.25])o(.27*k,.25,z,.28,.54,.32,stone?'#546980':'#633b31');
     s([[k*.18,.49,.48],[k*.31,.58,.63],[k*.31,.78,.58]],[.091,.048,.003],ivory);
     for(let j=0;j<3;j++)s([[k*.18,.6,-j*.17],[k*.34,.97-j*.055,-.15-j*.18]],[.169,.003],stone?c:'#438243');
   }
 }
 if(stone)for(let j=-1;j<=1;j++)s([[.2*j,.6,0],[.3*j,1.28-.16*Math.abs(j),-.17]],[.19,.003],j?c:ivory);
 if(roc)s([[0,.83,.53],[0,.81,.76],[0,.68,.77]],[.136,.06,.004],gold);
 if(!roc&&!crab&&!snake&&!stone)o(0,.53,.625,.32,.19,.19,'#a26847');
 joint(group,0,0,0);view.world.add(group);
 return {e,group,phase:0};
}
