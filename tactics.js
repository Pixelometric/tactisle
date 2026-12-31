// A warning belongs to a guardian, and fires only on its next activation.
const styles={
  dragon:'Fire line',witch:'Hex',giant:'Ground slam',wing:'Leap',paw:'Stalk',horn:'Charge',
  scale:'Venom',skeleton:'Patrol',flame:'Embers',element:'Frost',knight:'Guard',
  thief:'Steal',shade:'Haunt'
};
function school(e){return e.style||e.data.family}
function indexOfTile(d,p){return p.y*d.width+p.x}
function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
function heroPoint(g){return {x:g.playerX,y:g.playerY}}
function hitGuardian(g,e,damage,trap=false){
  if(e.dead||e.boss)return;
  e.hp-=damage;
  g.world3d?.impact?.(e,0,0);
  g.addFloatingText(e.x,e.y,'−'+damage/20+' ♥','#ffbd6c');
  if(e.hp>0)return;
  if(e.stolen)offerSupply(g,e.stolen);
  e.dead=true;g.kills++;g.score+=e.data.scoreValue||100;g.addFloatingText(e.x,e.y,'+'+(e.data.scoreValue||100),'#ffd35a');
  if(trap)g.trapKills++;
  g.progress('wins',trap&&'trapWins');
  g.spawnBurst(e.x,e.y,e.data.color,12);
  g.sound.play('enemy_death');
}
function landEnemy(g,e,x,y){
  const d=g.dungeon,from=indexOfTile(d,e);
  if(['scale','flame'].includes(school(e))&&!d.passage.has(from))
    d.field.trails[from]=g.steps+3;
  e.fromX=e.renderX;e.fromY=e.renderY;
  e.x=e.targetX=x;e.y=e.targetY=y;e.moveProgress=0;
  const t=d.traps.find(t=>!t.triggered&&t.x===x&&t.y===y);
  if(t){t.triggered=t.revealed=true;hitGuardian(g,e,40,true)}
  else if(hotTile(g,indexOfTile(d,e)))hitGuardian(g,e,20,true);
}
function attackValue(g,e,dx,dy){
  if(g.practice&&g.practice.section!==5)return 20;
  const rear=(e.x-e.fromX)*dx+(e.y-e.fromY)*dy>0;
  const high=g.dungeon.heights[g.playerY][g.playerX]>g.dungeon.heights[e.y][e.x]+.12;
  if(school(e)==='knight'&&!rear&&!g.brace)return 10;
  return (high||rear||g.brace)?40:20;
}
function shove(g,e,dx,dy){
  const x=e.x+dx,y=e.y+dy;
  if(g.isTileWalkableForEnemy(x,y,e)){
    landEnemy(g,e,x,y);e.pushed=g.steps+1;
  }else e.stun=true;
  e.warning=null;
}
function candidates(g){
  const d=g.dungeon,a=d.enemies,p=heroPoint(g),active=[],idle=[];
  const hidden=d.field?.cover.includes(indexOfTile(d,p));
  for(let i=0;i<a.length;i++){
    const e=a[(g.enemyCursor+i)%a.length];
    if(e.dead)continue;
    const range=hidden?1:(e.data.detectionRadius||4);
    const near=e.warning||distance(e,p)<=range;
    (near?active:idle).push(e);
  }
  return active.concat(idle);
}
function wound(g,e,amount){
  if(g.brace)amount=Math.max(0,amount-10);
  const dmg=g.absorb(amount);
  g.hp-=dmg;
  g.world3d?.strike?.(e,Math.sign(g.playerX-e.x),Math.sign(g.playerY-e.y));
  g.sound.play('enemy_attack');soundLayer(g,'guardian');
  if(dmg){
    g.flashImpact(dmg>10?'heavy_damage':'damage');
    g.world3d?.impact?.(null,Math.sign(g.playerX-e.x),Math.sign(g.playerY-e.y),32);
    g.addFloatingText(g.playerX,g.playerY,'−'+dmg/20+' ♥','#ff654c');
    g.spawnBurst(g.playerX,g.playerY,'#ff8355',12);
    if(g.perks.includes('Thorns')&&distance(e,heroPoint(g))===1)hitGuardian(g,e,10);
  }
}
function actGuardian(g,e){
  const p=heroPoint(g),d=g.dungeon,n=d.width,dist=distance(p,e),type=school(e);
  const dx=Math.sign(p.x-e.x),dy=Math.sign(p.y-e.y),i=indexOfTile(d,p);
  if(e.stun||e.pushed===g.steps){e.stun=false;return}
  if(e.warning){
    const cells=e.warning;e.warning=null;
    for(const j of cells)g.spawnBurst(j%n,Math.floor(j/n),e.data.color,5);
    if(cells.includes(i)){
      wound(g,e,20);
      if(type==='witch'&&!g.immune)g.blindTurns=4;
      if(type==='element'&&!g.immune)g.poisonTurns=2;
    }
    if(type==='horn'&&!cells.includes(i)){
      for(const j of cells){
        if(!g.isTileWalkableForEnemy(j%n,Math.floor(j/n),e))break;
        const x=j%n,y=Math.floor(j/n);
        if(d.traps.some(t=>!t.triggered&&t.x===x&&t.y===y)||j===cells.at(-1)){landEnemy(g,e,x,y);break}
      }
      e.stun=true;
    }
    return;
  }
  const hiding=d.field?.cover.includes(i);
  const active=dist===1||(!hiding&&dist<=(e.data.detectionRadius||4));
  if(active&&!e.alerted){g.sound.play('alert');g.spawnBurst(e.x,e.y,'#ffd867',6)}
  e.alerted=active;
  const line=!(dx&&dy)&&['dragon','horn'].includes(type);
  if(active&&(line&&dist<=4||type==='giant'&&dist<=2||['witch','element'].includes(type)&&dist<=3)){
    const cells=[];
    if(line){
      for(let j=1;j<=4;j++){
        const x=e.x+j*dx,y=e.y+j*dy;
        if(d.map[y]?.[x]!==0)break;
        cells.push(y*n+x);
      }
    }else if(type==='giant'){
      for(let y=e.y-1;y<=e.y+1;y++)for(let x=e.x-1;x<=e.x+1;x++)if(!d.map[y][x])cells.push(y*n+x);
    }else cells.push(i);
    if(cells.includes(i)){
      e.warning=cells;
      g.sound.play('alert');g.showToast(e.data.name+' · '+styles[type]+' · Move off the stripes!');
      return;
    }
  }
  if(dist===1&&!e.flee){
    wound(g,e,e.data.damage||10);
    if(type==='thief'&&!e.dead&&!g.brace){
      const k=Object.keys(g.inventory).find(k=>g.inventory[k]);
      if(k){g.inventory[k]--;e.flee=3;e.stolen=k;g.updateInventoryUI();g.showToast('Thief took '+ITEMS[k].name+' · Defeat to recover')}
    }
    return;
  }
  const options=[[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>({x:e.x+x,y:e.y+y}))
    .filter(t=>g.isTileWalkableForEnemy(t.x,t.y,e));
  let dest;
  if(e.flee){e.flee--;dest=options.sort((a,b)=>distance(b,p)-distance(a,p))[0]}
  else if(type==='skeleton'){
    const axis=e.axis||1;
    dest=options.find(t=>t.x===e.x+axis);
    if(!dest){e.axis=-axis;dest=options.find(t=>t.x===e.x-axis)||options[0]}
  }else if(type==='wing'&&active&&dist>2&&!(dx&&dy)&&g.isTileWalkableForEnemy(e.x+2*dx,e.y+2*dy,e))
    dest={x:e.x+2*dx,y:e.y+2*dy};
  else if(type==='shade')dest=options.find(t=>d.visits[indexOfTile(d,t)]);
  if(!dest&&active){
    // Pack hunters lose the trail behind walls unless they can see along one axis.
    if(type==='paw'&&dist>2){
      const visible=!(dx&&dy)&&Array.from({length:dist-1},(_,j)=>j+1).every(j=>!d.map[e.y+dy*j][e.x+dx*j]);
      if(visible)dest=g.findEnemyNextStep(e,p.x,p.y);
    }else dest=g.findEnemyNextStep(e,p.x,p.y);
  }
  if(!dest&&options.length)dest=options[Math.floor(draw(g.rng,'enemy')*options.length)];
  if(dest)landEnemy(g,e,dest.x,dest.y);
}
function respond(g){
  if(g.practice?.section===4)return;
  if(!g.practice&&g.mode==='endless'&&g.level<=7&&(g.steps-g.floorStart)%(g.level===5?2:3)===1)return;
  if(g.freeStep){g.freeStep=false;return}
  const e=candidates(g)[0];
  if(!e)return;
  g.enemyCursor=(g.dungeon.enemies.indexOf(e)+1)%g.dungeon.enemies.length;
  if(e.boss)actBoss(g,e);else actGuardian(g,e);
  return e;
}
