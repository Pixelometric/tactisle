// Discovery flags are independent of checkpoints, including tutorial rollback.
const seenThisSession=new Set();
function seen(key){
  if(seenThisSession.has(key))return true;
  try{return !!localStorage.getItem('ti.seen.'+key)}catch{return false}
}
function remember(key){
  seenThisSession.add(key);
  try{localStorage.setItem('ti.seen.'+key,'1')}catch{}
}
function welcome(g){
  if(seen('welcome'))return;
  let returning=g.pausedRun;
  try{returning ||= Object.keys(localStorage).some(k=>/^rg-(depth|feats|passport|highs|sprints|settings|endless)/.test(k))}catch{}
  if(!returning)startPractice(g);
  remember('welcome');
}
function discovery(title,label,proceed,teach){
  const box=document.getElementById('discovery');
  box.querySelector('h2').textContent=title;
  const body=box.querySelector('section');
  body.replaceChildren();
  const brief=box.querySelector('#brief'),go=box.querySelector('#continue');
  brief.hidden=!teach;
  brief.onclick=()=>{teach(body);brief.hidden=true;go.focus()};
  go.textContent=label;
  box.oncancel=teach?null:event=>{event.preventDefault();go.click()};
  go.onclick=()=>{box.close();proceed()};
  box.showModal();
  go.focus();
  return body;
}
function offerBriefing(g,mode,launch){
  if(seen(mode))return false;
  const race=mode==='sprint';
  const body=discovery(race?'Biome Sprint':'Endless','Start run',()=>{
    remember(mode);
    launch();
  },section=>{
    section.textContent=race?
      'Race through ten portals with one life. The clock starts when you choose Start run and keeps ticking in menus and hidden tabs. Use a Trail Compass to plan around traps.':
      'Reach the pool to move on. Finish within the turn target for 150 points. Bring the jewel on time for a shield, too. Every fifth crossing restores one heart.';
    const tip=document.createElement('p');
    tip.textContent='Tap a neighbor or use the arrows. One guardian can respond each turn. Step toward it to strike. A third visit collapses a tile. Wait to brace without another visit.';
    section.append(tip);
  });
  body.textContent=race?'Ten islands, one life. The clock starts with your run.':'How many islands can you cross on five hearts?';
  return true;
}
function introduce(g,key,data=ITEMS[key]){
  const flag='item.'+(key==='chest'?data.name:key);
  if(seen(flag))return;
  g.finds??=new Map();
  g.finds.set(flag,{key,data});
}
function showFinds(g){
  if(!g.finds?.size||g.turn||g.state!=='IN_GAME'||document.querySelector('dialog[open]'))return false;
  g.nextStep=null;g.openPackOnRest=false;
  const body=discovery('New finds','Got it',()=>rewards(g));
  for(const [flag,{key,data}] of g.finds){
    const row=document.createElement('article');
    row.innerHTML=(gearArt[key]?gearIcon(key):enamel(key==='jewel'?'medal':'chest'))+'<div><strong></strong><span></span></div>';
    row.querySelector('strong').textContent=data.name;
    row.querySelector('span').textContent=data.desc;
    body.append(row);
    remember(flag);
  }
  g.finds.clear();
  return true;
}

