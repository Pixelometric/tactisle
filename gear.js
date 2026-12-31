// Shared illustrations for the field belt and pack.
const gearArt={
  kit:'<path fill="#bedce4" d="M24 4L21 18L44 50L35 56L12 21L14 9ZM40 4L43 18L20 50L29 56L52 21L50 9Z"/><path fill="#ff7040" d="M23 33L32 40L19 60L8 54ZM41 33L32 40L45 60L56 54Z"/><circle fill="#ffda65" cx="32" cy="28" r="6"/>',
  repair:'<path fill="#7fce86" d="M22 8H42V23L52 31V55H12V31L22 23Z"/><path fill="#f6b85e" d="M18 6H46V17H18Z"/><path fill="#fff7c0" d="M29 29H36V36H43V43H36V50H29V43H22V36H29Z"/>',
  health:'<path fill="#deb676" d="M22 5h20v12H22z"/><path fill="#ffd7c9" d="M20 15h24v6h-4v5a18 18 0 1 1-16 0v-5h-4z"/><path fill="#ec344b" stroke="none" d="M17 36Q25 31 32 36T47 36A15.5 15.5 0 1 1 17 36"/><path stroke="white" d="M32 39v11m-5.5-5.5h11"/>',
  shield:'<path fill="#ffd26c" d="M32 4Q41 12 56 13V29Q55 49 32 60Q9 49 8 29V13Q23 12 32 4Z"/><path fill="#2f88be" d="M32 12L49 18V31Q48 43 32 52Q16 43 15 31V18Z"/><path fill="#94ecff" stroke="none" d="M32 15L18 20V30Q19 41 32 49Z"/><path fill="#fff2b0" d="M32 20L39 31L32 41L25 31Z"/>',
  scanner:'<circle cx="32" cy="34" r="25" fill="#ecae49"/><circle cx="32" cy="34" r="19" fill="#1e596b"/><path stroke="#63f0c6" fill="none" d="M16 34H48M32 18V50M23 34a9 9 0 1 0 18 0a9 9 0 1 0-18 0"/><path fill="#fff2a0" d="M32 34L46 22L37 37L19 46Z"/>',
  multiplier:'<path fill="#a571ec" d="M5 24L17 10H47L59 24L32 56Z"/><path fill="#e8acff" d="M5 24H59L47 10H17Z"/><path fill="#7631ca" d="M19 24L32 10L45 24L32 56Z"/><path fill="#fff" stroke="none" d="M19 12L22 20L31 22L22 24L19 33L16 24L7 22L16 20Z"/>',
  antidote:'<g transform="rotate(28 32 32)"><path fill="#e8bb69" d="M25 4h14v13H25z"/><path fill="#d7fcfa" d="M20 13h24v7h-3v29a9 9 0 1 1-18 0V20h-3Z"/><path fill="#16bd89" stroke="none" d="M26 28l12 6v15a6 6 0 0 1-12 0Z"/><path stroke="white" d="M30 35v9"/></g><path fill="#90da58" d="M38 49Q37 33 56 32Q55 48 38 49Z"/>',
  warp:'<path fill="#39ccdf" d="M15 10L43 6L57 27L45 54L22 58L6 35Z"/><path fill="none" stroke="#143e6f" stroke-width="5" d="M30 31Q28 39 37 35C48 28 30 15 21 29S33 54 43 41"/><path stroke="white" d="M18 15L35 12"/>',
  bomb:'<path fill="none" stroke="#ffbd3e" stroke-width="5" d="M30 24Q31 3 49 13"/><circle fill="#39415a" cx="29" cy="38" r="21"/><path fill="#f7bb50" d="M22 14H36V21H22Z"/><path stroke="white" d="M16 34l5-6"/><path fill="#ff9533" d="M50 3l3 7 8 2-7 4-4 8-3-8-7-4 7-2Z"/>'
};
function gearIcon(key){
  return '<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#422e26" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+gearArt[key]+'</svg>';
}
function unavailable(g,key){
  if(!g.inventory[key])return 'Not in pack';
  if(key==='shield'&&g.shieldHits>=2)return 'Armor full';
  if(key==='scanner'&&g.routeOn)return 'Already guiding this island';
  if(key==='health'&&g.hp>=g.maxHp)return 'Health full';
  if(key==='antidote'&&g.hp>=g.maxHp&&!g.poisonTurns&&!g.blindTurns&&!g.dungeon.field.burn)return 'No ailment';
  if(key==='kit'&&!g.nearbyTrap())return 'Stand beside a trap';
  if(key==='bomb'&&!g.dungeon.enemies.some(t=>!t.triggered&&!t.dead&&Math.max(Math.abs(t.x-g.playerX),Math.abs(t.y-g.playerY))<=1))return 'No nearby targets';
  return '';
}
function drawPack(g){
  const keys=Object.keys(gearArt),held=keys.filter(k=>g.inventory[k]);
  const total=held.reduce((sum,k)=>sum+g.inventory[k],0);
  g.headerInventoryBadge.textContent=total;
  g.headerInventoryBadge.style.display=total?'flex':'none';
  const button=(key,quick)=>{
    const item=ITEMS[key],count=g.inventory[key];
    return `<button type="button" class="gear ${count?'':'depleted'}" data-item="${key}" aria-label="${item.name}, ${count} held, shortcut ${item.key}">${gearIcon(key)}<span>${count}</span><kbd>${item.key}</kbd>${quick?'':'<b>'+item.name+'</b>'}</button>`;
  };
  g.inventoryQuickbar.innerHTML=held.map(k=>button(k,true)).join('');
  g.inventoryQuickbar.onclick=e=>{
    const key=e.target.closest('[data-item]')?.dataset.item;
    if(key)g.useItem(key);
  };
  packDetails(g);const grid=g.modalInventoryList;
  const info=document.getElementById('pack-inspect');
  const use=document.getElementById('pack-use');
  const clock=document.getElementById('pack-clock');
  if(clock){clock.hidden=!!g.practice;clock.textContent=g.formatTime(g.elapsedTime);clock.title='Run time · Opening the pack does not pause a Sprint'}
  document.getElementById('pack-count').textContent=total+' / '+capacity(g)+' supplies';
  const ghost=document.getElementById('ghost-step');
  ghost.hidden=!g.perks.includes('Ghost step')||g.dungeon?.field?.ghostUsed;
  ghost.onclick=()=>{g.overlayInventory.close();warpChoices(g,true)};
  document.getElementById('traits').textContent=g.perks.map(k=>k+' · '+blessings[k]).join('\n');
  use.hidden=!held.length;
  if(!held.length){
    grid.replaceChildren();
    info.innerHTML=enamel('bag')+'<div><h3>Your pack is empty</h3>Look for supplies in chests and along the trail.</div>';
    return;
  }
  grid.innerHTML=held.map(k=>button(k,false)).join('');
  function select(key){
    g.packSelection=key;
    const item=ITEMS[key],reason=unavailable(g,key)||(g.practice&&!roaming(g)&&lessons[g.practice.index][0]!==({health:'heal',scanner:'path',kit:'disarm',antidote:'antidote',bomb:'bomb',repair:'repair',warp:'warp'})[key]?'Finish PiP’s current step first':'');
    for(const tile of grid.children)tile.setAttribute('aria-pressed',tile.dataset.item===key);
    info.innerHTML=gearIcon(key)+'<div><h3>'+item.name+'</h3><p>'+item.desc+'</p></div>';
    use.disabled=!!reason;
    use.textContent=reason||'Use '+item.name;
    use.onclick=()=>{g.overlayInventory.close();g.useItem(key)};
  }
  grid.onclick=e=>{
    const key=e.target.closest('[data-item]')?.dataset.item;
    if(key)select(key);
  };
  select(g.inventory[g.packSelection]?g.packSelection:held.find(key=>!unavailable(g,key))||held[0]||keys[0]);
}
