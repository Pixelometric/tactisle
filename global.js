const BOARD_URL='https://tactisle-leaderboard.pixelometric-design.workers.dev';
const rankEl=id=>document.getElementById(id);
function localAlias(){try{return localStorage.getItem('ti.nickname')||''}catch{return ''}}
async function boardRequest(path,body){
 if(!BOARD_URL||!navigator.onLine)throw Error('Global board offline');
 const response=await fetch(BOARD_URL+path,{credentials:'omit',referrerPolicy:'no-referrer',
   signal:AbortSignal.timeout(6500),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const data=await response.json();
 if(!response.ok)throw Error(data.error||'Global board unavailable');
 return data;
}
function installRankings(g){
 const dlg=document.createElement('dialog');dlg.id='global-board';
 dlg.setAttribute('aria-labelledby','ranks-title');
 dlg.innerHTML='<h2 id="ranks-title">Rankings</h2><div role="group" aria-label="Leaderboard"><button data-source="global">Global</button><button data-source="local">This device</button></div><div role="group" aria-label="Game mode"><button data-mode="endless">Endless</button><button data-mode="sprint">Biome Sprint</button></div><div role="group" aria-label="Period"><button data-period="all">All time</button><button data-period="daily">Today · UTC</button></div><p role="status"></p><header><b>Rank · Explorer</b><b id="columns"></b></header><section id="world-list" tabindex="0" aria-label="Results"></section><button id="world-back">Back</button>';
 document.body.append(dlg);
 const filter=document.createElement('section');filter.id='rank-filters';
 dlg.querySelector('h2').after(filter);
 filter.append(...dlg.querySelectorAll('[role=group]'));
 for(const [i,b] of [...filter.querySelectorAll('button')].entries())b.textContent=['◎ Global','▣ Device','∞ Endless','⚑ Sprint','★ All time','◷ Today'][i];
 filter.insertAdjacentHTML('afterend','<form id="alias"><label>Ranking name <input aria-label="Ranking name" required minlength="2" maxlength="16" placeholder="Your nickname"></label><button>Save</button></form><small>Endless results and completed Sprints post automatically under this public nickname. Today uses UTC.</small>');
 const alias=rankEl('alias'),field=alias.querySelector('input');
 alias.onsubmit=e=>{
   e.preventDefault();if(field.value.trim().length<2){field.focus();return}
   try{localStorage.setItem('ti.nickname',field.value.trim())}catch{return}
   rankEl('player-name-input').value=localAlias();alias.querySelector('button').textContent='Saved';refresh();
 };
 field.oninput=()=>alias.querySelector('button').textContent='Save';
 let source='global',mode='endless',period='all',version=0;
 async function refresh(){
   const id=++version,body=rankEl('world-list'),status=dlg.querySelector('p');
   for(const b of dlg.querySelectorAll('[data-mode],[data-period],[data-source]'))b.setAttribute('aria-pressed',String(b.dataset.source===source||b.dataset.mode===mode||b.dataset.period===period));
   body.replaceChildren();rankEl('columns').textContent=mode==='endless'?'Score · Island':'Time · Score';status.textContent='Your rank · Checking…';
   const value=r=>mode==='endless'?r.score+' pts · Island '+r.islands:raceTime(r.ms)+(r.score!=null?' · '+r.score+' pts':'');
   try{
     if(source==='local')throw Error('local');
     const data=await boardRequest('/leaderboard?'+new URLSearchParams({mode,period,nickname:localAlias()}));
     if(version!==id)return;
     status.textContent=data.own?'Your rank · #'+data.own.rank+' · '+value(data.own):'Your rank · Unranked';
     if(!data.top.length)body.textContent='Be the first name here';
     data.top.forEach((r,i)=>row(i+1,r));
   }catch{
     if(version!==id)return;
     let rows=[];
     try{rows=mode==='endless'?JSON.parse(localStorage.getItem('rg-highs')||'[]').map(r=>({...r,islands:r.level})):g.leaderboard.slice()}catch{}
     if(period==='daily')rows=rows.filter(r=>(r.date||r.day)===today());
     rows.sort((a,b)=>mode==='endless'?b.score-a.score||b.islands-a.islands:a.ms-b.ms||b.score-a.score);
     const idx=rows.findIndex(r=>!r.name||r.name===(localAlias()||'Explorer'));
     status.textContent=(source==='global'?'Offline · Device bests · ':'Device · ')+(idx<0?'Your rank · Unranked':'Your rank #'+(idx+1));
     rows.slice(0,50).forEach((r,i)=>row(i+1,r));
     if(!rows.length)body.textContent='Be the first name here';
   }
   function row(rank,r){
     const p=document.createElement('p'),strong=document.createElement('strong');
     strong.textContent='#'+rank+' '+(r.nickname||r.name||'You');
     p.append(strong,value(r));body.append(p);
   }
 }
 dlg.onclick=e=>{
   if(e.target.id==='world-back')return dlg.close();
   const data=e.target.dataset;
   if(data.source||data.mode||data.period){source=data.source||source;mode=data.mode||mode;period=data.period||period;refresh()}
 };
 g.openRanks=rankEl('world-open').onclick=()=>{
   source='global';mode=g.state==='GAME_OVER'?g.mode:'endless';period='all';
   field.value=localAlias();alias.querySelector('button').textContent='Save';dlg.showModal();refresh();
 };
}
function preparePost(g,won){
 const panel=rankEl('publish-run'),btn=panel.querySelector('button'),message=panel.querySelector('small');
 const input=rankEl('player-name-input'),box=rankEl('highscore-input-container');
 const result={mode:g.mode,score:g.score,islands:g.level,ms:Math.round(g.elapsedTime*1000),turns:g.steps};
 g.postResult=result;
 panel.hidden=g.practice||!BOARD_URL||(g.mode==='sprint'&&!won);
 box.style.display='none';
 if(panel.hidden)return;
 input.value=localAlias().trim();
 input.previousElementSibling.textContent='Public nickname · 2–16 characters';
 let busy=false,posted=false;
 function prompt(text,label){
   box.style.display='block';btn.hidden=false;btn.disabled=false;
   btn.textContent=label;message.textContent=text;
 }
 async function submit(){
   if(busy||posted||g.postResult!==result||g.state!=='GAME_OVER')return;
   const nickname=input.value.trim();
   if(nickname.length<2||nickname.length>16){
     prompt('Choose a nickname to post this result and future scores automatically.','Save nickname');
     return;
   }
   busy=true;btn.hidden=true;box.style.display='none';
   message.textContent='Posting score as '+nickname+'…';
   if(localAlias()!==nickname)try{localStorage.setItem('ti.nickname',nickname)}catch{}
   g.recordScore(nickname);
   try{
     const data=await boardRequest('/score',{...result,nickname});
     if(!data.ok)throw Error(data.error||'Score not accepted');
     posted=true;
     if(g.postResult===result)message.textContent='Posted as '+nickname+' · Global rankings';
   }catch(e){
     if(g.postResult===result)prompt('Score not posted · '+e.message+' · Device bests still available','Retry');
   }finally{busy=false}
 }
 btn.onclick=submit;
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit()}};
 submit();
}
