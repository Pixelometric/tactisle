// Field rules only reserve optional cells. No effect removes the guaranteed passage.
const events=[
 ['Calm shores','Collect the jewel and reach the glowing portal.'],
 ['Flooded ruins','Blue banks flood in order every four turns.'],
 ['Crumbling fort','Orange lightning tiles crack twice on first contact.'],
 ['Sleeping grove','Green leaves hide you from pursuit.'],
 ['Mirror garden','Violet lights link two distant tiles.'],
 ['Wind temple','A gust carries you one safe tile east.'],
 ['Lava vents','Hot tiles flare every third turn.'],
 ['Ice crossing','Ice carries you straight until blocked.'],
 ['Lost village','Rescue the traveler in the gold light for armor.'],
 ['Clockwork','Visit a switch to disable nearby traps.'],
 ['Moon marsh','Mist reduces sight on alternating turns.'],
 ['Treasure watch','Guarded lights award 400 points.'],
 ['Split banks','Cross the bridge or use a ferry ring.'],
 ['Shifting maze','The damaging tiles swap sides every move.'],
 ['Guardian arena','Two sword hits or one shove onto a crack or trap takes a heart.'],
 ['Sanctuary','No pursuit. Visit a gold light for a free supply.']
];
function makeField(g){
  const d=g.dungeon,n=d.width,l=g.level;
  const order=Array.from({length:13},(_,i)=>i+1);
  const deck={seed:g.seed};shuffle(order,()=>draw(deck,'events'));
  const kind=g.practice||l===1?0:g.biome.arena?14:g.mode==='endless'&&l<8?0:l%10===0?14:l%5===0?15:order[(l-2)%13];
  const f=d.field={kind,pads:[],cover:[],trails:{},used:[],weather:[],intensity:Math.min(4,Math.floor(l/20))};
  g.usedSupply=g.retraced=g.freeStep=g.brace=false;g.harmed=false;g.immune=0;
  if(!kind)return;
  if(kind===15)d.enemies=[];
  if(kind===14&&!g.biome.arena){
    const e=d.enemies[0];
    if(e){
      e.data={...e.data,...{family:l%20?'dragon':'giant',name:l%20?'Crown Drake':'Granite King',damage:20,detectionRadius:6}};
      e.hp=e.maxHp=100+20*f.intensity;e.elite=true;
    }
  }
  const occupied=new Set([...d.items,...d.traps,...d.enemies,d.stamp].map(t=>indexOfTile(d,t)));
  const cells=[];
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
    const i=y*n+x;
    if(!d.map[y][x]&&!d.passage.has(i)&&!occupied.has(i))cells.push(i);
  }
  shuffle(cells,()=>draw(g.rng,'field'));
  f.pads=cells.splice(0,[4,12].includes(kind)?2:[8,9,11,15].includes(kind)?1:kind===14?0:Math.min(Math.ceil(cells.length/2),4+f.intensity));
  if(kind===3)f.cover=f.pads;
  const climate=g.biome.climate;
  f.weather=cells.slice(0,2+f.intensity);
  if(climate==='forest')f.cover=f.cover.concat(f.weather);
  if(kind===11&&f.pads.length&&d.enemies[0]){
    const e=d.enemies[0],i=f.pads[0];
    e.x=e.fromX=e.renderX=e.targetX=i%n;e.y=e.fromY=e.renderY=e.targetY=Math.floor(i/n);
  }
}
function hotTile(g,i,step=g.steps){
  const f=g.dungeon.field,t=step-g.floorStart;
  if(!f)return false;
  if(f.burn&&i===indexOfTile(g.dungeon,heroPoint(g)))return true;
  if(f.trails[i]>=step)return true;
  if(f.weather.includes(i)&&g.biome.climate==='magma')return t%3===0;
  const j=f.pads.indexOf(i);
  return j>=0&&(f.kind===1&&t>=4*(j+1)||f.kind===6&&t%3===0||f.kind===13&&(j+t)%2===0);
}
function moveTo(g,x,y){
  g.dungeon.field.burn=0;
  g.playerX=g.fromPlayerX=g.targetPlayerX=g.renderPlayerX=x;
  g.playerY=g.fromPlayerY=g.targetPlayerY=g.renderPlayerY=y;
  g.recordLanding();g.spawnBurst(x,y,'#83ecd2',12);
}
function fieldStep(g){
  const d=g.dungeon,f=d.field,n=d.width,i=indexOfTile(d,heroPoint(g));
  const special=f.special?.find(t=>t.i===i);
  if(hotTile(g,i,g.steps-1)){
    f.burn=3;
    g.hp-=g.absorb(10);g.addFloatingText(g.playerX,g.playerY,'Burning','#ff945e');
    return;
  }
  if(special?.c==='tundra'||f.weather.includes(i)&&g.biome.climate==='tundra'||f.kind===7&&f.pads.includes(i))return glide(g);
  if(special)return terrainStep(g,i);
  if(!f||!f.kind)return;
  const on=f.pads.includes(i),k=on?f.kind:0;
  const weather=f.weather.includes(i)?g.biome.climate:'';

  if(weather==='cave'){g.blindTurns=0;g.immune=4}
  if(weather==='desert'&&!g.immune)g.blindTurns=4;
  if(k===2)d.visits[i]=2;
  if(k===5||k===4||k===12){
    const target=f.pads.find(j=>j!==i);
    let x=g.playerX+(k===5?1:Math.sign(g.playerX-g.stepX)),y=g.playerY+(k===5?0:Math.sign(g.playerY-g.stepY));
    if(k===4||k===12){if(target===undefined)return;x=target%n;y=Math.floor(target/n)}
    if(!f.special?.some(t=>t.i===y*n+x)&&g.safeLanding(x,y)&&!hotTile(g,y*n+x)&&!d.visits[y*n+x]&&![d.stamp,...d.items].some(t=>t.x===x&&t.y===y))moveTo(g,x,y);
  }
  if(!on||f.used.includes(i))return;
  if(k===8)g.shieldHits=Math.min(2,g.shieldHits+1);
  if(k===9)for(const t of d.traps)if(distance(t,heroPoint(g))<=4)t.triggered=t.revealed=true;
  if(k===11){g.score+=400;g.addFloatingText(g.playerX,g.playerY,'+400','#ffd35a')}
  if(k===15)offerSupply(g,'health');
  if([8,9,11,15].includes(k)){f.used.push(i);g.sound.play('item');g.showToast(events[k][0]+' · '+({8:'+1 armor',9:'Nearby traps disabled',11:'+400 points',15:'Healing supply'})[k])}
}
function buildSignals(){}
function signals(){}

function glide(g){
 const d=g.dungeon,turn=g.turn;
 const dx=Math.sign(g.playerX-g.stepX),dy=Math.sign(g.playerY-g.stepY);
 const x=g.playerX+dx,y=g.playerY+dy,i=y*d.width+x;
 if(!turn||(!dx&&!dy)||d.map[y]?.[x]!==0||sealed(d,i)||d.enemies.some(e=>!e.dead&&e.x===x&&e.y===y)||
    (portalLocked(d)&&i===indexOfTile(d,d.portalPos)))return false;
 turn.gliding=true;
 g.fromPlayerX=g.playerX;g.fromPlayerY=g.playerY;
 g.playerX=g.targetPlayerX=x;g.playerY=g.targetPlayerY=y;
 g.isSliding=true;g.moveProgress=0;
 return true;
}
function tickBurn(g,dt){
 const f=g.dungeon.field;
 if(!f.burn||g.turn||g.loading||g.collapse||g.practice?.failed||document.hidden||document.querySelector('dialog[open]:not(#fieldbook):not(#points)'))return;
 if((f.burn-=dt)>0)return;
 f.burn=3;
 g.hp-=g.absorb(10);
 g.addFloatingText(g.playerX,g.playerY,'Burn −½ ♥','#ff8123');
 g.updateHUD();
 if(g.hp<=0){
   f.burn=0;
   if(g.practice)return trialFailure(g,false);
   return g.triggerGameOver('Stayed on burning ground');
 }
 checkpoint(g);
}
