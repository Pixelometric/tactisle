const BOARD_URL='https://tactisle-leaderboard.pixelometric-design.workers.dev';
const rankEl=id=>document.getElementById(id);
async function boardRequest(path,body,key,method=body?'POST':'GET'){
 if(!BOARD_URL||!navigator.onLine)throw Error('Offline');
 const headers={};
 if(body)headers['Content-Type']='application/json';
 if(key)headers.Authorization='Bearer '+key;
 const response=await fetch(BOARD_URL+path,{method,headers,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',
   signal:AbortSignal.timeout(10000),body:body?JSON.stringify(body):undefined});
 const raw=await response.text();
 let data;try{data=raw?JSON.parse(raw):{}}catch{throw Error('Invalid server response')}
 if(!raw&&method!=='DELETE')throw Error('Empty server response');
 if(!response.ok)throw Object.assign(Error(data.error||data.code||'Global board unavailable'),{status:response.status});
 return data;
}
const playerStore='ti.player.v2';
let sessionProfile;
function profile(){
 if(sessionProfile)return sessionProfile;
 try{
   const p=JSON.parse(localStorage.getItem(playerStore)||'null');
   if(p)return p;
   return {name:localStorage.getItem('ti.nickname')||'',share:localStorage.getItem('ti.share')==='on'};
 }catch{return {name:'',share:false}}
}
function needsPassport(){
 const p=profile();return !p.skipped&&!p.credential&&!validName(p.name);
}
function savePlayer(p){
 podiums.clear();
 try{
   localStorage.setItem(playerStore,JSON.stringify(p));sessionProfile=null;
   return true;
 }catch{sessionProfile=p;return false}
}
function localAlias(){return profile().name}
function validName(name){return /^[A-Za-z0-9][A-Za-z0-9_-]{1,13}$/.test(name)&&/[a-z]/i.test(name)}
function pipFace(prefix){
 return document.querySelector('#lesson>svg').outerHTML.replaceAll('pip-',prefix+'-pip-');
}
function passportConfirm(message,action){
 return new Promise(resolve=>{
   const dlg=document.createElement('dialog');
   dlg.className='passport-confirm';
   dlg.innerHTML=pipFace('confirm')+'<h2></h2><p></p><form method="dialog"><button value="cancel">Cancel</button><button value="yes"></button></form>';
   dlg.querySelector('h2').textContent=action+'?';
   dlg.querySelector('p').textContent=message;
   dlg.querySelector('[value=yes]').textContent=action;
   dlg.onclose=()=>{dlg.remove();resolve(dlg.returnValue==='yes')};
   document.body.append(dlg);dlg.showModal();
 });
}
function askNickname(g,required,done){
 const d=document.createElement('dialog'),old=profile(),claimed=!!old.credential;
 d.id='explorer-name';d.setAttribute('aria-labelledby','name-title');
 d.innerHTML='<form><div class="crest">'+pipFace('name')+'</div><h2 id="name-title">Explorer passport</h2>'+
 '<p>'+(claimed?'Your nickname is protected. Renaming immediately frees your old name for anyone to claim.':'I’m PiP! Choose a local nickname, claim a unique one, or play offline.')+'</p>'+
 '<label for="alias-entry">Nickname</label><div class="alias-row"><input id="alias-entry" name="alias" required autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="rules name-error">'+
 '<button type="button" id="roll-alias" title="Suggest a nickname" aria-label="Suggest a nickname">'+enamel('random')+'</button></div><small id="rules">Use 2–14 letters (A–Z), numbers, _ or -. Start with a letter or number and include a letter. Avoid real names.</small>'+
 '<label class="permission"><input name="share" type="checkbox">Post my scores publicly</label>'+
 '<small>Sharing sends your nickname and results for Endless runs and completed Sprints. Turn it off anytime in Profile.</small>'+
 '<p role="alert" id="name-error"></p><button type="submit"></button>'+
 (claimed?'':'<button type="button" id="claim-name">Claim unique nickname</button>')+
 '<button id="name-cancel" type="button">'+(required?'Skip · Play offline':'Cancel')+'</button>'+
 '<details><summary>Recover a nickname</summary><label>Recovery code<input type="password" autocomplete="off" name="code"></label><button type="button" id="recover-name">Recover on this device</button></details>'+
 (claimed?'<button type="button" id="delete-name">Delete nickname and scores</button>':'')+
 '<button id="read-policy" type="button">Privacy, recovery & fair play</button></form>';
 document.body.append(d);
 const form=d.querySelector('form'),{alias,share,code}=form.elements,error=d.querySelector('[role=alert]'),save=form.querySelector('[type=submit]');
 alias.value=old.name;share.checked=!!old.share;
 if(claimed&&!old.name)form.querySelector('p').textContent='Enter the nickname you recovered to finish setup. Sharing is off until you choose it.';
 const changed=()=>claimed&&!!old.name&&alias.value.trim()!==old.name;
 function labels(){
   save.textContent=claimed?(changed()?'Rename & save':'Save changes'):share.checked?'Save & share without claiming':'Save locally';
   error.textContent='';
 }
 labels();alias.oninput=share.onchange=labels;
 rankEl('roll-alias').onclick=()=>{
   const safe=['ReefFox','SnowFin','MapleLeaf','SunPebble','MoonShell','SeaOtter','BlueSpruce','RiverStone','SkyTurtle','MintOwl','PineCone','CoralStar'].filter(word=>!alias.value.startsWith(word));
   const suffix=['12','23','31','45','52','63','75','81','92','101','202','303','505','707','909'];
   alias.value=safe[Math.floor(Math.random()*safe.length)]+suffix[Math.floor(Math.random()*suffix.length)];
   labels();error.textContent='Suggestion only. Availability is checked when you claim.';
 };
 rankEl('read-policy').onclick=()=>openCredits(1);
 let busy=false;
 function finish(){
   rankEl('player-name-input').value=localAlias();d.close();d.remove();updatePlayerCard(g);applyFrame(rankEl('player-id').firstChild);done();
 }
 function cancel(){
   if(busy)return;
   if(required){savePlayer({name:'',skipped:true,share:false});finish()}
   else{d.close();d.remove()}
 }
 d.oncancel=e=>{e.preventDefault();cancel()};
 rankEl('name-cancel').onclick=cancel;
 function commit(p){
   const stored=savePlayer(p);
   finish();
   if(!stored)g.showToast('Storage unavailable. Profile changes last only this session.');
 }
 async function action(kind){
   if(busy)return;
   const name=alias.value.trim(),sharing=share.checked;
   if(kind==='recover'){
     if(!code.value.trim()){error.textContent='Enter your recovery code.';code.focus();return}
     if(!await passportConfirm('This replaces the active device key and issues a new code. If switching names, make sure you saved the previous name’s recovery code.','Recover nickname'))return;
   }else if(kind==='delete'){
     if(!await passportConfirm('Permanently delete '+old.name+' and all its global scores? Anyone can claim the name afterwards. Your local progress stays.','Delete nickname'))return;
   }else{
     if(!validName(name)){error.textContent='Check the nickname rules and try again.';alias.focus();return}
     if(kind==='save')return commit({...old,name,share:sharing,skipped:false});
     if(kind==='rename'&&!await passportConfirm('Release '+old.name+' immediately and rename to '+name+'?','Rename'))return;
   }
   busy=true;
   const controls=[...form.querySelectorAll('input,button')];controls.forEach(b=>b.disabled=true);
   error.textContent='Contacting the leaderboard…';
   try{
     if(kind==='delete'){
       await boardRequest('/player',null,old.credential,'DELETE');
       try{localStorage.removeItem(playerStore);localStorage.removeItem('ti.nickname');localStorage.removeItem('ti.share')}catch{}
       return commit({name:'',share:false,skipped:true});
     }
     const data=await boardRequest('/player/'+kind,kind==='recover'?{recovery_code:code.value.trim()}:{nickname:name},kind==='rename'?old.credential:null);
     if(kind==='rename')return commit({...old,name:data.nickname||name,share:sharing});
     if(!data.credential||!data.recovery_code)throw Error('Incomplete response');
     const recovered=kind==='recover'&&!data.nickname;
     commit({name:recovered?'':data.nickname||name,player_id:data.player_id,credential:data.credential,recovery_code:data.recovery_code,share:recovered?false:sharing});
   }catch(e){
     error.textContent=e.status===409?'That nickname is taken. Try another.':e.status===429?'Too many attempts. Please wait a minute.':kind==='recover'&&[400,401,404].includes(e.status)?'Check your recovery code or contact Pixelometric.':e.status===401?'Device key expired. Recover your nickname.':e.status===400?'That nickname is invalid or reserved. Choose another.':'Could not confirm the change. Check your connection. Offline play is available.';
     error.scrollIntoView({block:'nearest'});
   }finally{busy=false;controls.forEach(b=>b.disabled=false)}
 }
 form.onsubmit=e=>{e.preventDefault();action(document.activeElement===code?'recover':changed()?'rename':'save')};
 if(!claimed)rankEl('claim-name').onclick=()=>action('register');
 else rankEl('delete-name').onclick=()=>action('delete');
 rankEl('recover-name').onclick=()=>action('recover');
 d.showModal();
}
const courses=['forest','cave','desert','tundra','magma'];
const podiums=new Map();
async function refreshPodiums(){
 const {credential,name}=profile();
 if(!credential||!navigator.onLine)return;
 try{
   const data=await boardRequest('/player/podiums',null,credential);
   if(profile().credential!==credential)return;
   const rows=data.boards||data.podiums||data.ranks||data;
   const today=new Date().toISOString().slice(0,10);
   if(data.day&&data.day!==today)return;
   for(const [k,row] of Object.entries(rows)){
     if(!row||typeof row!=='object')continue;
     const zone=row.biome||k.split(/[:/]/).pop();
     const label=(row.mode||k)==='endless'?'Endless':courses.includes(zone)?lands[zone]:null;
     if(!label)continue;
     for(const period of ['all','daily']){
       if(row.period&&row.period!==period)continue;
       const v=row.period?row.rank:row[period]??row[period+'_rank'];
       podiums.set(label+period,{name,label,period,rank:Number(v?.rank??v),day:data.day||today});
     }
   }
   for(const el of document.querySelectorAll('#player-id>span:first-child,#player-stats [data-frame]'))applyFrame(el);
 }catch{} // Local records and the last known frames remain available offline.
}
function applyFrame(el){
 const {share,name}=profile();
 const best=(share||profile().credential)&&[...podiums.values()].filter(x=>x.name===name&&x.rank>=1&&x.rank<=3&&(x.period==='all'||x.day===new Date().toISOString().slice(0,10))).sort((a,b)=>Number(a.period==='daily')-Number(b.period==='daily')||a.rank-b.rank)[0];
 el.dataset.frame=best?best.period+best.rank:'';
 el.title=best?best.label+' · '+(best.period==='daily'?'Today':'All time')+' #'+best.rank:'Explorer';
}
async function fetchRanks(mode,period,biome,nickname){
 const q={mode,period,nickname};
 if(mode==='sprint')q.biome=biome;
 const data=await boardRequest('/leaderboard?'+new URLSearchParams(q));
 if(data.day&&data.day!==new Date().toISOString().slice(0,10))throw Error('Ranking day mismatch');
 if(mode==='sprint'&&data.biome!==biome)throw Error('Biome rankings are awaiting the server update.');
 return data;
}
function installRankings(g){
 const dlg=document.createElement('dialog');dlg.id='global-board';
 dlg.setAttribute('aria-labelledby','ranks-title');
 dlg.innerHTML='<h2 id="ranks-title">'+enamel('cup')+' Global rankings</h2><section id="rank-filters"><div role="group" aria-label="Mode"><button data-mode="endless">Endless</button><button data-mode="sprint">Biome Sprint</button></div><nav aria-label="Sprint biome">'+courses.map(k=>'<button data-biome="'+k+'" aria-label="'+lands[k]+'" title="'+lands[k]+'">'+enamel(k==='tundra'?'endless':k)+'</button>').join('')+'</nav></section><small id="rank-rule"></small><section class="standings"></section><button id="world-back">Back</button>';
 document.body.append(dlg);
 let mode,zone,version=0;
 function refresh(){
   const id=++version,race=mode==='sprint',label=race?lands[zone]:'Endless';
   const {name,share}=profile();
   dlg.querySelector('nav').hidden=!race;
   for(const b of dlg.querySelectorAll('[data-mode],[data-biome]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode||b.dataset.biome===zone));
   rankEl('rank-rule').textContent=race?label+' · Fastest ten-island time wins. Points break ties.':'Highest score wins. Island reached breaks ties.';
   const grid=dlg.querySelector('.standings');grid.replaceChildren();
   for(const period of ['all','daily']){
     const col=document.createElement('section'),title=period==='all'?'All time':'Today · UTC';
     col.innerHTML='<header>'+enamel(period==='all'?'cup':'compass')+title+'</header><output aria-live="polite"></output><section tabindex="0" class="scores" aria-label="'+title+'"></section>';
     grid.append(col);
     const status=col.querySelector('output'),body=col.querySelector('.scores');
     async function read(){
       col.querySelector('.page-strip')?.remove();status.textContent='Checking results…';body.replaceChildren();
       try{
         const data=await fetchRanks(mode,period,zone,share?name:'');
         if(version!==id||!dlg.open)return;
         const own=share&&data.own;
         status.textContent=!share?'Sharing off':own?name+' · #'+own.rank+' · '+(race?raceTime(own.ms):own.score.toLocaleString()+' pts'):'No result for '+name;
         if(share)podiums.set(label+period,{name,label,period,rank:own?.rank,day:data.day||new Date().toISOString().slice(0,10)});
         applyFrame(rankEl('player-id').firstChild);
         if(!data.top.length)body.textContent='No entries yet';
         data.top.forEach((r,i)=>{
           const p=document.createElement('div');
           p.innerHTML='<b>'+(i+1)+'</b><strong></strong><span></span>';
           p.querySelector('strong').textContent=r.nickname;
           p.lastChild.textContent=race?raceTime(r.ms)+' · '+r.score.toLocaleString()+' pts':r.score.toLocaleString()+' pts · Island '+r.islands;
           if(Number(own?.rank)===i+1)p.className='mine';
           body.append(p);
         });
         if(data.top.length)splitCards(body,Math.max(1,Math.floor((innerHeight*.9-(innerWidth<540?400:335))/70)));
       }catch(e){
         if(version!==id)return;
         status.textContent=e.message.startsWith('Biome rankings')?e.message:'Results unavailable';
         const retry=document.createElement('button');retry.textContent='Try again';retry.onclick=read;body.replaceChildren(retry);
       }
     }
     read();
   }
 }
 dlg.onclose=()=>version++;
 dlg.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.id==='world-back')return dlg.close();
   if(b.dataset.mode||b.dataset.biome){mode=b.dataset.mode||mode;zone=b.dataset.biome||zone;refresh()}
 };
 g.openRanks=rankEl('world-open').onclick=()=>{
   mode=g.state==='GAME_OVER'?g.mode:'endless';zone=courses.includes(g.climate)?g.climate:'forest';
   dlg.showModal();refresh();
 };
}
function preparePost(g,won){
 const panel=rankEl('publish-run'),btn=panel.querySelector('button'),message=panel.querySelector('small');
 const input=rankEl('player-name-input'),box=rankEl('highscore-input-container');
 const result={mode:g.mode,score:g.score,islands:g.level,ms:Math.round(g.elapsedTime*1000),turns:g.steps};
 if(g.mode==='sprint')result.biome=g.climate;
 g.postResult=result;
 panel.hidden=!!g.practice||!BOARD_URL||(g.mode==='sprint'&&!won);
 box.style.display='none';
 if(panel.hidden)return;
 input.value=localAlias().trim();
 btn.hidden=true;
 if(!profile().share){g.recordScore(input.value);message.textContent='Score sharing off · Profile';return}
 let busy=false,posted=false;
 function prompt(text,label){
   btn.onclick=submit;btn.hidden=false;btn.disabled=false;
   btn.textContent=label;message.textContent=text;
 }
 async function submit(){
   if(busy||posted||g.postResult!==result||g.state!=='GAME_OVER')return;
   const {name:nickname,share}=profile();if(!share||!validName(nickname))return;
   busy=true;btn.hidden=true;box.style.display='none';
   input.value=nickname;g.recordScore(nickname);
   message.textContent='Posting score as '+nickname+'…';

   try{
     const data=await boardRequest('/score',{...result,nickname},profile().credential);
     if(data.saved===false||data.ok===false)throw Error(data.error||'Score not accepted');
     posted=true;
     if(g.postResult===result)message.textContent='Posted as '+nickname+' · Global rankings';
   }catch(e){
     if(g.postResult!==result)return;
     if(e.status===401||[400,409].includes(e.status)&&/nickname/i.test(e.message)){
       prompt(e.status===401?'Name protected. Recover it or choose another.':'Choose another nickname, then retry this result.','Edit profile');
       btn.onclick=()=>askNickname(g,false,()=>{if(profile().share)submit();else{message.textContent='Sharing off';btn.hidden=true}});
     }else if([400,403,422].includes(e.status)){
       message.textContent='Result not accepted. '+e.message+' Your local records are unchanged.';
     }else prompt(e.status===429?'Too many attempts. Wait a minute before retrying.':'Score not posted · '+e.message,'Retry');
   }finally{busy=false}
 }
 btn.onclick=submit;
 submit();
}

// Shared paging for touch, mouse and keyboard.
function pageControls(area,nav,change){
 nav.innerHTML='<button aria-label="Previous page">‹</button><output aria-live="polite"></output><button aria-label="Next page">›</button>';
 nav.firstChild.onclick=()=>change(-1);
 nav.lastChild.onclick=()=>change(1);
 let x,y,last=0;
 area.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 area.ontouchend=e=>{
   const t=e.changedTouches[0],dx=x-t.clientX;
   if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(y-t.clientY))change(Math.sign(dx));
 };
 area.onwheel=e=>{
   const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
   if(Math.abs(d)>4&&performance.now()-last>270){change(Math.sign(d));last=performance.now()}
 };
 nav.parentNode.onkeydown=e=>{
   if(nav.id==='guide-pages'&&(e.target.closest('#guide-tabs')||nav.parentNode.closest('.compact')))return;
   if(e.target.tagName==='SELECT')return;
   if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}
 };
}
function openCredits(index=0){
 const dlg=rankEl('credits'),header=dlg.querySelector('header'),card=dlg.querySelector('section'),nav=dlg.querySelector('nav');
 if(!header.querySelector('svg')){
   header.insertAdjacentHTML('afterbegin',gearIcon('scanner'));
   header.insertAdjacentHTML('beforeend',document.querySelector('#lesson>svg').outerHTML.replaceAll('pip-','studio-pip-'));
 }
 const sheets=[
 ['Behind Tactisle','Pixelometric Games led game design and creative direction. Our team created the artwork and 3D assets with AI assistance.','Development tools included OpenAI Codex, Google Gemini and Meta Muse.','Our team also uses AI to help create marketing materials, videos and social posts. People guide the work, review it and make every final decision.'],
 ['Privacy & your data','This device stores progress, preferences and local records. Play offline anytime without tracking. There are no cookies, analytics or ads.','You can skip claiming and leave sharing off. Online requests expose your connection address to the service. The server stores a rate-limit hash of the IP address.'],
 ['Public scores','Sharing is optional. Endless runs and completed Sprints send your nickname, mode, Sprint biome, score, islands, time and turns. The public board shows the nickname, score, islands, time, mode, biome and UTC day.','Opening rankings looks up your nickname if sharing is enabled. Turn off sharing in Profile to stop future posts. Earlier scores remain until deleted.'],
 ['Claim your name','Claimed nicknames are unique regardless of letter case. Only your device key can post under your claimed name. No email or account needed.','Your device saves the key and recovery code automatically. No memorising needed. To keep a backup, tap Save recovery code in Profile. Recovery on another device replaces both. The server stores only hashes.'],
 ['Renaming & deletion','In Profile → Edit profile, rename anytime. The old name becomes free immediately. You can also delete your nickname and global scores there.','Keep your device key and recovery code private. Never post them publicly. We will never ask for your password.'],
 ['Lost your device and code?','Contact Pixelometric at pixelometric.design@gmail.com or through Discord. Provide proof such as score history, screenshots or your claim date.','We can verify your claim and restore access manually. Never send a device key or recovery code.'],
 ['Fair play & licence','Choose a friendly nickname. Avoid impersonation, insults and advertising. Submit only your own unmodified runs.','Tactisle belongs to Pixelometric Games. Three.js powers 3D rendering under the MIT licence. The included LICENSE contains the third-party terms.']
 ];
 function turn(delta){
   index=(index+delta+sheets.length)%sheets.length;
   const [title,...lines]=sheets[index];
   card.innerHTML='<h3>'+title+'</h3>'+lines.map(t=>'<p>'+t+'</p>').join('');
   nav.querySelector('output').textContent=(index+1)+' / '+sheets.length;
 }
 pageControls(card,nav,turn);turn(0);dlg.showModal();
}

function splitCards(area,size){
 const cards=[...area.children];
 if(cards.length<=size)return;
 const nav=document.createElement('nav');nav.className='page-strip';
 area.after(nav);
 let index=0;
 function change(dir){
   const total=Math.ceil(cards.length/size);
   index=(index+dir+total)%total;
   area.replaceChildren(...cards.slice(index*size,index*size+size));
   nav.querySelector('output').textContent=(index+1)+' / '+total;
 }
 pageControls(area,nav,change);change(0);
}

function passportIdentity(aside,p){
 const row=document.createElement('div');
 row.className='passport-identity';
 row.innerHTML='<span>Player ID <bdi></bdi></span><button type="button" aria-label="Copy player ID">Copy</button><button type="button">Save recovery code</button>';
 aside.append(row);
 function bindCopy(value,node,button){
   node.textContent=value||'Unavailable';
   button.disabled=!value;
   button.onclick=async()=>{
     try{
       await navigator.clipboard.writeText(String(value));
       button.textContent='Copied';
     }catch{
       const range=document.createRange(),sel=getSelection();
       range.selectNodeContents(node);sel.removeAllRanges();sel.addRange(range);
       button.textContent='Copy manually';
     }
   };
 }
 bindCopy(p.player_id,row.querySelector('bdi'),row.querySelector('button'));
 row.lastChild.disabled=!p.recovery_code;
 row.lastChild.onclick=()=>{
   const dlg=document.createElement('dialog');
   dlg.className='passport-confirm backup-code';
   dlg.setAttribute('aria-label','Save recovery code');
   dlg.innerHTML='<h2>Save recovery code</h2><p>This optional backup restores your nickname on another device. Keep it private.</p><code></code><button type="button" aria-label="Copy recovery code">Copy</button><button type="button">Done</button>';
   bindCopy(p.recovery_code,dlg.querySelector('code'),dlg.querySelector('button'));
   dlg.lastChild.onclick=()=>dlg.close();
   dlg.onclose=()=>dlg.remove();
   document.body.append(dlg);dlg.showModal();
 };
}
