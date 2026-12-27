// Field rules only reserve optional cells. No effect removes the guaranteed passage.
const events=[
 ['Calm shores','Collect the jewel and reach the glowing pool.'],
 ['Flooded ruins','Blue banks flood in order every four turns.'],
 ['Crumbling fort','Blue tiles crack twice on first contact.'],
 ['Sleeping grove','Moss circles hide you from pursuit.'],
 ['Mirror garden','Violet pools link two distant tiles.'],
 ['Wind temple','A gust carries you one safe tile east.'],
 ['Lava vents','Hot tiles flare every third turn.'],
 ['Ice crossing','Ice slides you one extra tile if safe.'],
 ['Lost village','Rescue the traveler in the gold ring for armor.'],
 ['Clockwork','Visit a switch to disable nearby traps.'],
 ['Moon marsh','Mist reduces sight on alternating turns.'],
 ['Treasure watch','Guarded rings award 400 points.'],
 ['Split banks','Cross the bridge or use a ferry ring.'],
 ['Shifting maze','The damaging tiles swap sides every move.'],
 ['Guardian arena','An elite protects the exit. You can slip past.'],
 ['Sanctuary','No pursuit. Visit a gold ring for a free supply.']
];
function makeField(g){
  const d=g.dungeon,n=d.width,l=g.level;
  const order=Array.from({length:13},(_,i)=>i+1);
  const deck={seed:g.seed};shuffle(order,()=>draw(deck,'events'));
  const kind=g.practice||l===1?0:l%10===0?14:l%5===0?15:order[(l-2)%13];
  const f=d.field={kind,pads:[],cover:[],trails:{},used:[],weather:[],intensity:Math.min(4,Math.floor(l/20))};
  g.usedSupply=g.retraced=g.freeStep=g.brace=false;g.harmed=false;g.immune=0;
  if(!kind)return;
  if(kind===15)d.enemies=[];
  if(kind===14){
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
function hotTile(g,i){
  const f=g.dungeon.field,t=g.steps-g.floorStart;
  if(!f)return false;
  if(f.trails[i]>=g.steps)return true;
  if(f.weather.includes(i)&&g.biome.climate==='magma')return t%3===0;
  const j=f.pads.indexOf(i);
  return j>=0&&(f.kind===1&&t>=4*(j+1)||f.kind===6&&t%3===0||f.kind===13&&(j+t)%2===0);
}
function moveTo(g,x,y){
  g.playerX=g.fromPlayerX=g.targetPlayerX=g.renderPlayerX=x;
  g.playerY=g.fromPlayerY=g.targetPlayerY=g.renderPlayerY=y;
  g.recordLanding();g.spawnBurst(x,y,'#83ecd2',12);
}
function fieldStep(g){
  const d=g.dungeon,f=d.field,n=d.width,i=indexOfTile(d,heroPoint(g));
  if(!f||!f.kind)return;
  const on=f.pads.includes(i),k=on?f.kind:0;
  const weather=f.weather.includes(i)?g.biome.climate:'';
  if(hotTile(g,i)){
    g.hp-=g.absorb(10);g.addFloatingText(g.playerX,g.playerY,'Hazard','#ff945e');
  }
  if(weather==='cave'){g.blindTurns=0;g.immune=4}
  if(weather==='desert'&&!g.immune)g.blindTurns=4;
  if(k===2)d.visits[i]=2;
  if(k===5||k===7||weather==='tundra'||k===4||k===12){
    const target=f.pads.find(j=>j!==i);
    let x=g.playerX+(k===5?1:Math.sign(g.playerX-g.stepX)),y=g.playerY+(k===5?0:Math.sign(g.playerY-g.stepY));
    if(k===4||k===12){if(target===undefined)return;x=target%n;y=Math.floor(target/n)}
    if(g.safeLanding(x,y)&&!hotTile(g,y*n+x)&&!d.visits[y*n+x]&&![d.stamp,...d.items].some(t=>t.x===x&&t.y===y))moveTo(g,x,y);
  }
  if(!on||f.used.includes(i))return;
  if(k===8)g.shieldHits=Math.min(2,g.shieldHits+1);
  if(k===9)for(const t of d.traps)if(distance(t,heroPoint(g))<=4)t.triggered=t.revealed=true;
  if(k===11)g.score+=400;
  if(k===15)offerSupply(g,'health');
  if([8,9,11,15].includes(k)){f.used.push(i);g.sound.play('item');g.showToast(events[k][0]+' · '+({8:'+1 armor',9:'Nearby traps disabled',11:'+400 points',15:'Healing supply'})[k])}
}
function fieldHUD(g){
  const f=g.dungeon.field,el=document.getElementById('field-rule');
  el.hidden=!f?.kind||!!g.practice;
  if(el.hidden)return;
  const [name,hint]=events[f.kind],t=g.steps-g.floorStart;
  const timer=f.kind===1?4-t%4:f.kind===6?3-t%3:0;
  el.textContent=name+(timer?' · '+timer+' turns':'')+' ⓘ';
  el.title=hint;
  el.onclick=()=>g.showToast(hint,'#ffe496');
}
function buildSignals(view){
  const T=THREE;
  view.signalShape??=new T.RingGeometry(.32,.39,32).rotateX(-Math.PI/2);
  view.signalInk??=new T.MeshBasicMaterial({transparent:true,opacity:.92,depthWrite:false});
  const layer=view.signals=new T.InstancedMesh(view.signalShape,view.signalInk,240);
  layer.frustumCulled=false;layer.count=0;view.world.add(layer);
}
function signals(view,g,now){
  const layer=view.signals,d=g.dungeon,f=d.field,n=d.width;
  layer.count=0;
  if(!f||g.practice||g.state!=='IN_GAME')return;
  const m=new THREE.Matrix4(),color=new THREE.Color();
  const ring=(i,tint,size=.75,offset=.066)=>{
    if(layer.count>=240)return;
    const x=i%n,z=Math.floor(i/n);
    m.makeScale(size,1,size).setPosition(x+.5,d.heights[z][x]+offset,z+.5);
    layer.setMatrixAt(layer.count,m);layer.setColorAt(layer.count++,color.set(tint));
  };
  const pulse=g.settings?.reduce?0:.06*Math.sin(now*.008);
  const alt=g.settings?.contrast==='Blue / amber';
  const hazard=i=>{ring(i,alt?'#ffb400':'#ff5520',1.1);ring(i,'#ffe584',.65+pulse)};
  if(g.settings?.contrast&&g.settings.contrast!=='Standard'){
    const at=indexOfTile(d,heroPoint(g));
    for(const i of [at-1,at+1,at-n,at+n]){
      const x=i%n,y=Math.floor(i/n);
      if(!d.map[y][x]&&!d.enemies.some(e=>!e.dead&&e.x===x&&e.y===y)){
        if(d.visits[i]>=2||d.traps.some(t=>!t.triggered&&t.x===x&&t.y===y))hazard(i);
        else ring(i,alt?'#42baff':'#fffefd',1);
      }
    }
  }
  for(const i of [...f.pads,...f.weather,...Object.keys(f.trails).map(Number)]){
    if(hotTile(g,i)){hazard(i);continue}
    if(f.used.includes(i))continue;
    if(f.cover.includes(i))ring(i,'#74eb70');
    else if(f.pads.includes(i))ring(i,[4,12].includes(f.kind)?'#e6a3ff':[8,9,11,15].includes(f.kind)?'#ffd336':'#85eaff',.8+pulse);
    else if(f.weather.includes(i))ring(i,'#d0ffff',.52);
  }
  const next=candidates(g)[0];
  if(next)ring(indexOfTile(d,next),'#ffac35',1.14+pulse);
  for(const e of d.enemies)if(!e.dead&&e.warning)for(const j of e.warning)hazard(j);
  for(const [j,t] of (g.pending[0]?.options||[]).entries())if(t.label)ring(indexOfTile(d,t),['#42ffbe','#ffee75','#d7bcff'][j],1.12);
  if(g.daily&&g.bestGhost){
    const p=g.bestGhost.find(r=>r[0]===g.level&&r[1]===g.steps-g.floorStart+1);
    if(p)ring(p[3]*n+p[2],'#fff',.36);
  }
  if(layer.count){layer.instanceMatrix.needsUpdate=true;layer.instanceColor.needsUpdate=true}
}
