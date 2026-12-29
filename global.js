// Global leaderboard Worker (Cloudflare, deployed 2026-12-29). Empty would keep all results local — never ship empty.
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
 dlg.innerHTML='<h2>Global top 50</h2><div><button data-mode="endless">Endless</button> <button data-mode="sprint">Biome Sprint</button></div><div><button data-period="daily">Today · UTC</button> <button data-period="all">All time</button></div><p role="status"></p><section id="world-list"></section><button id="world-back">Back</button>';
 document.body.append(dlg);
 let mode='endless',period='all',version=0;
 async function refresh(){
   const id=++version,body=rankEl('world-list'),status=dlg.querySelector('p');
   for(const b of dlg.querySelectorAll('[data-mode],[data-period]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode||b.dataset.period===period));
   body.replaceChildren();status.textContent='Checking scores…';
   const value=r=>mode==='endless'?r.score+' pts · Island '+r.islands:raceTime(r.ms)+(r.score!=null?' · '+r.score+' pts':'');
   try{
     const data=await boardRequest('/leaderboard?'+new URLSearchParams({mode,period,nickname:localAlias()}));
     if(version!==id)return;
     status.textContent=data.own?'Your nickname · #'+data.own.rank+' · '+value(data.own):data.top.length?'No result for your nickname yet.':'No results yet.';
     data.top.forEach((r,i)=>row(i+1,r));
   }catch{
     if(version!==id)return;
     status.textContent='Offline · Showing all-time device bests';
     let rows=[];
     try{rows=mode==='endless'?JSON.parse(localStorage.getItem('rg-highs')||'[]').map(r=>({...r,islands:r.level})):g.leaderboard}catch{}
     rows.slice(0,50).forEach((r,i)=>row(i+1,r));
     if(!rows.length)status.textContent+=' · No scores saved';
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
   if(data.mode||data.period){mode=data.mode||mode;period=data.period||period;refresh()}
 };
 rankEl('world-open').onclick=()=>{
   mode=rankEl('rank-mode').value==='endless'?'endless':'sprint';
   dlg.showModal();refresh();
 };
}
function preparePost(g,won){
 const panel=rankEl('publish-run'),btn=panel.querySelector('button'),message=panel.querySelector('small'),input=rankEl('player-name-input');
 panel.hidden=g.mode==='sprint'&&!won;
 if(panel.hidden)return;
 input.value=localAlias();btn.hidden=!BOARD_URL;
 rankEl('highscore-input-container').style.display=BOARD_URL||g.result?'block':'none';
 input.previousElementSibling.textContent=BOARD_URL?'Public nickname · use a game alias only':'Name for this device';
 message.textContent=BOARD_URL?'Public nickname and result · No account':'Offline · Device rankings only';
 const result={mode:g.mode,score:g.score,islands:g.level,ms:Math.round(g.elapsedTime*1000),turns:g.steps};
 btn.onclick=async()=>{
   const nickname=input.value.trim();
   if(!nickname){message.textContent='Choose a nickname first.';return}
   btn.disabled=true;
   try{
     await boardRequest('/score',{...result,nickname});
     try{localStorage.setItem('ti.nickname',nickname)}catch{}
     message.textContent='Posted · Check Rankings → Global top 50';
   }catch(e){btn.disabled=false;message.textContent=e.message+' · Device rankings still available'}
 };
}
