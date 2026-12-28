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
  introduce(g,key);
  if(weight(g)<capacity(g)&&g.inventory[key]<3){
    g.inventory[key]++;
    return true;
  }
  if(g.inventory[key]>=3){
    g.score+=40;g.addFloatingText(g.playerX,g.playerY,'Stack full · +40','#ffdc73');
  }else g.pending.push({kind:'swap',key});
  return false;
}
function rewards(g){
  if(g.practice||g.state!=='IN_GAME'||g.turn||!g.pending.length)return;
  const dlg=document.getElementById('reward');
  if(dlg.open)return;
  g.nextStep=null;
  const task=g.pending[0],choices=dlg.querySelector('section');
  dlg.querySelector('h2').textContent=({swap:'Make room for '+ITEMS[task.key]?.name,perk:'Choose a blessing',warp:'Choose a landing',gold:'Golden coffer',curse:'Thorn coffer'})[task.kind];
  choices.replaceChildren();
  function accept(fn){
    g.pending.shift();fn();dlg.close();g.updateInventoryUI();g.updateHUD();checkpoint(g);rewards(g);
  }
  function add(title,desc,icon,fn){
    const btn=document.createElement('button');
    btn.innerHTML=(gearArt[icon]?gearIcon(icon):enamel(icon))+'<span><b>'+title+'</b>'+desc+'</span>';
    btn.onclick=()=>accept(fn);
    choices.appendChild(btn);
  }
  if(task.kind==='swap'){
    // Earlier offers in the queue can fill this stack before the choice opens.
    if(g.inventory[task.key]>=3){
      accept(()=>offerSupply(g,task.key));
      return;
    }
    for(const [k,n] of Object.entries(g.inventory))if(n&&k!==task.key)add('Leave one '+ITEMS[k].name,n+' held',k,()=>{g.inventory[k]--;g.inventory[task.key]++});
  }else if(task.kind==='perk'){
    for(const key of task.options)add(key,blessings[key],'medal',()=>{g.perks.push(key);g.sound.play('portal')});
  }else if(task.kind==='warp'){
    for(const t of task.options)add(t.label,distance(t,g.dungeon.portalPos)+' tiles from the portal by grid distance','warp',()=>{
      if(task.free)g.dungeon.field.ghostUsed=true;
      else {g.usedSupply=true;g.inventory.warp--;g.progress('supplies')}
      moveTo(g,t.x,t.y);g.sound.play('warp');
    });
  }else if(task.kind==='gold'){
    for(const k of ['health','bomb','scanner'])add(ITEMS[k].name,ITEMS[k].desc,k,()=>offerSupply(g,k));
  }else if(task.kind==='curse'&&g.hp>20){
    add('Trade one heart','Gain a bomb and a shield','shield',()=>{g.hp-=20;g.harmed=true;offerSupply(g,'bomb');offerSupply(g,'shield')});
  }
  add(task.kind==='warp'?'Cancel':'Pass',task.kind==='warp'?'Stay here':'Keep moving','play',()=>{});
  dlg.oncancel=e=>{e.preventDefault();accept(()=>{})};
  dlg.showModal();
}
function warpChoices(g,free=false){
  const d=g.dungeon,options=[];
  for(let y=1;y<d.height-1;y++)for(let x=1;x<d.width-1;x++){
    const t={x,y},i=y*d.width+x;
    if(distance(heroPoint(g),t)>(free?2:4)||!g.safeLanding(x,y)||hotTile(g,i)||d.enemies.some(e=>!e.dead&&e.warning?.includes(i)))continue;
    if([d.stamp,...d.items].some(p=>p.x===x&&p.y===y)||d.field.pads.includes(i)||d.field.weather.includes(i))continue;
    const dx=x-g.playerX,dy=y-g.playerY;
    const label=[dx?Math.abs(dx)+(dx>0?' east':' west'):'',dy?Math.abs(dy)+(dy>0?' south':' north'):''].filter(Boolean).join(', ');
    options.push({x,y,label});
  }
  options.sort((a,b)=>distance(a,d.portalPos)-distance(b,d.portalPos));
  if(!options.length)return g.showToast('No clear landing nearby');
  g.pending.push({kind:'warp',options:options.slice(0,3),free});rewards(g);
}
function milestone(g){
  if(g.mode!=='endless')return;
  if(g.level%3===0&&g.perks.includes('Pathfinder'))offerSupply(g,'scanner');
  if(!g.harmed&&g.perks.includes('Safe harbor'))g.shieldHits=Math.min(2,g.shieldHits+1);
  if(g.level%5)return;
  const options=Object.keys(blessings).filter(k=>!g.perks.includes(k)&&!(k==='Second chance'&&g.revived));
  shuffle(options,()=>draw(g.rng,'perks'));
  if(options.length)g.pending.push({kind:'perk',options:options.slice(0,3)});
  else g.pending.push({kind:'gold'});
}

