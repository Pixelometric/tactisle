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
  if(!returning)startPractice(g,true);
  remember('welcome');
}
function discovery(title,label,proceed,teach){
  const box=document.getElementById('discovery');
  box.querySelector('h2').textContent=title;
  const body=box.querySelector('section');
  body.replaceChildren();
  const brief=box.querySelector('#brief'),go=box.querySelector('#continue');
  brief.textContent='Tutorial';brief.hidden=!teach;
  brief.onclick=()=>{teach(body);brief.hidden=true;go.focus()};
  go.textContent=label;
  box.oncancel=teach?null:event=>{event.preventDefault();go.click()};
  go.onclick=()=>{box.close();proceed()};
  box.showModal();
  go.focus();
  return body;
}
function introduce(g,key,data=ITEMS[key]){
  const flag='item.'+(key==='chest'?data.name:key);
  if(seen(flag))return;
  g.finds??=new Map();
  g.finds.set(flag,{key,data});
}
function showFinds(g){
 if(!g.finds?.size||g.turn||g.state!=='IN_GAME')return;
 for(const [flag,{key,data}] of g.finds){
   const terrain=key.startsWith('terrain-')&&key.slice(8);
   if(!g.practice)notice(g,data.name,data.shortEffect||data.desc,terrain?legendIcon(specialType[terrain]):gearArt[key]?gearIcon(key):enamel(key==='jewel'?'medal':'chest'),terrain?'map':'bag',data.desc);
   remember(flag);
 }
 g.finds.clear();
 if(g.dungeon.startHint)startHint(g);
}