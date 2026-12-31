function installPatch(g){
 const lesson=document.getElementById('lesson');
 new ResizeObserver(()=>document.documentElement.style.setProperty('--lesson-height',lesson.offsetHeight+'px')).observe(lesson);
 document.querySelectorAll('.key-open').forEach(btn=>btn.onclick=()=>tileKey(g));
 const film=document.getElementById('film'),video=film.querySelector('video');
 const retry=rankEl('film-retry');
 let playback=0;
 function play(reload=false){
   const id=++playback;retry.hidden=true;
   if(reload||video.error||video.ended)video.load();
   video.play().catch(()=>{if(id===playback&&film.open)retry.hidden=false});
 }
 video.onerror=()=>{if(film.open)retry.hidden=false};
 video.onstalled=()=>{if(film.open)retry.hidden=false};
 video.onplaying=()=>retry.hidden=true;
 retry.onclick=()=>play(true);
 document.querySelectorAll('.film-open').forEach(btn=>btn.onclick=()=>{film.showModal();play()});
 film.onclose=()=>{playback++;video.pause()};rankEl('film-close').onclick=()=>film.close();
 installRankings(g);installPreviewUI(g);
}
function soundLayer(g,type){
 const ctx=g.sound.ctx;
 if(!ctx||g.sound.muted||!g.settings.effects||document.hidden)return;
 const [hz,end,length,volume]={step:[140,63,.07,.023],crack:[730,81,.17,.044],collapse:[187,32,.62,.11],portal:[380,1100,.54,.032],guardian:[244,74,.26,.044]}[type];
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
 osc.type=type==='crack'||type==='collapse'?'triangle':'sine';
 osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+length);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(volume*g.settings.effects/100,t+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+length);
 osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
// A tapered four-point glint with a bright centre. No particle buffers or extra world pass.
function glint(ctx,x,y,r,color){
 if(r<.8)return;
 ctx.save();ctx.translate(x,y);ctx.scale(r*.76,r);
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,-1);
 ctx.quadraticCurveTo(.08,-.09,1,0);ctx.quadraticCurveTo(.08,.09,0,1);
 ctx.quadraticCurveTo(-.08,.09,-1,0);ctx.quadraticCurveTo(-.08,-.09,0,-1);ctx.fill();
 ctx.fillStyle='#fffcea';ctx.scale(.54,.68);ctx.fill();ctx.restore();
}
function explorerHalo(ctx,g,project,t){
 const x=g.playerX,z=g.playerY;
 const [a,b]=project(x,.94,z),[u,v]=project(x+.5,.94,z,ground(g.dungeon,x,z));
 const r=Math.min(32,Math.max(13,Math.hypot(u-a,v-b)*.55));
 ctx.save();ctx.translate(a,b-r*(1.25+.13*Math.sin(t*3)));
 ctx.beginPath();ctx.ellipse(0,0,r,r*.31,-.09,0,Math.PI*2);
 ctx.strokeStyle='#814511b0';ctx.lineWidth=4.5;ctx.stroke();
 ctx.shadowColor='#ffb400';ctx.shadowBlur=10;ctx.strokeStyle='#ffce37';ctx.lineWidth=3.6;ctx.stroke();
 ctx.shadowBlur=0;ctx.lineWidth=1.7;ctx.strokeStyle='#fffdd6';ctx.stroke();
 glint(ctx,r*.83,-.25*r,6+2*Math.sin(t*4),'#ffdf51');
 glint(ctx,-r*.86,.21*r,4-2*Math.sin(t*4),'#fff794');
 ctx.restore();
}
function breaksOnEntry(g,i){
 const d=g.dungeon;
 return d.visits[i]===2&&!g.collapse&&(!g.perks.includes('Lightfoot')||g.retraced)&&
   !sealed(d,i)&&!d.enemies.some(e=>!e.dead&&indexOfTile(d,e)===i)&&
   !(indexOfTile(d,d.portalPos)===i&&portalLocked(d));
}
function paintKey(ctx,g,project,inWorld){
 if(g.liveUI)placeKitButtons(g,project);
 const d=g.dungeon,n=d.width,f=d.field,now=performance.now();
 if(!f)return;
 const pulse=g.settings.reduce?0:Math.sin(now*.007);
 if(!g.collapse&&!g.settings.reduce){
   // Project each ember from a seam so it rises vertically even during camera rotation.
   ctx.save();
   for(let i=0;i<d.visits.length;i++){
     if(!d.visits[i])continue;
     const x=i%n,z=Math.floor(i/n),deep=d.visits[i]>1;
     const angle=((x*7+z*3+x*z)%4)*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
     const seams=deep?deepCracks:trailCracks;
     const count=(deep?4:2)/(g.settings.quality==='Low'?2:1);
     for(let j=0;j<count;j++){
       const phase=(now*.00086+i*.271+j/count)%1;
       const branch=seams[(i+j*5)%seams.length];
       const [a,b]=branch[(i+j)%(branch.length-1)];
       const [u,v]=project(x+a*c+b*s,.04+phase*.32,z+b*c-a*s,ground(d,x,z));
       ctx.globalAlpha=.855*Math.sin(Math.PI*phase);
       ctx.fillStyle=phase<.45?'#ffbd59':'#ff8b20';
       ctx.beginPath();ctx.ellipse(u+Math.sin(phase*6+i)*1.4,v,1.1,2.2-phase,0,0,Math.PI*2);ctx.fill();
     }
   }
   ctx.restore();
 }
 const tags=[];
 const tSec=g.settings.reduce?0:now*.001;
 function shimmer(x,y,r,color,seed){
   const count=g.settings.quality==='Low'?3:5;
   for(let j=0;j<count;j++){
     const phase=(tSec*.74+j/count+seed)%1;
     const angle=j*2.4+seed*13+tSec*.46;
     const size=Math.min(6,Math.max(3.6,r*.17))*Math.sin(phase*Math.PI)**2;
     glint(ctx,x+Math.cos(angle)*r*.81,y+r*(Math.sin(angle)*.37-.6*phase),size,color);
   }
 }
 const badge=(i,text,color,lift=.19,off=0)=>{
   const [x,y]=project(i%n,lift,Math.floor(i/n));
   if(!g.settings.markings&&!['LOCK','A','B','C'].includes(text))return;
   const width=Math.max(20,text.length*7+10);
   const dy=[off,off-20,off+20,off-40,off+40].find(k=>!tags.some(t=>Math.abs(x-t.x)<(width+t.width)/2+4&&Math.abs(y+k-t.y)<19));
   if(dy===undefined)return;
   if(dy!==off){
     ctx.beginPath();ctx.moveTo(x,y+off);ctx.lineTo(x,y+dy);
     ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
   }
   off=dy;tags.push({x,y:y+dy,width});
   ctx.fillStyle='#03242fea';ctx.beginPath();ctx.roundRect(x-width/2,y-8+off,width,16,6);ctx.fill();
   ctx.fillStyle=color;ctx.font='bold 11px Arial';ctx.fillText(text,x,y+off+.5);
 };
 function halo(t,color,r){
   const [x,y]=project(t.x,.19,t.y);
   ctx.save();ctx.globalCompositeOperation='lighter';
   const grad=ctx.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,color+'40');grad.addColorStop(1,color+'00');
   ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
   shimmer(x,y,r,color,t.x*.37+t.y*.23);
 }
 const at=t=>indexOfTile(d,t),portal=d.portalPos;
 halo(portal,'#53fff6',inWorld?34+3*pulse:42+4*pulse);if(portalLocked(d))badge(at(portal),'LOCK','#78f8ff',.66);
 for(const t of d.items)if(!t.collected&&(t.revealed||distance(t,heroPoint(g))<=2)){
   halo(t,'#ffbd35',18);badge(at(t),'Item','#ffd336',.58);
 }
 if(d.stamp&&!d.stamp.taken)badge(at(d.stamp),'Jewel','#ffd35a',.68);
 const next=!g.practice&&candidates(g)[0];
 if(next&&!next.boss)badge(at(next),'Next','#ffac35',next.boss?1.96:1.42);
 for(const t of d.traps)if(!t.triggered&&t.revealed)badge(at(t),'Trap','#ff7957',.3);
 if(g.settings.markings)for(const [i,type] of d.tileEffects||[]){
   if(tileStyles[type]&&!hotTile(g,i)&&!d.enemies.some(e=>!e.dead&&e.warning?.includes(i)))badge(i,tileStyles[type][1],tileStyles[type][0],.36,-16);
 }
 // The starting tile is recorded on spawn. Waiting or rotating leaves the count at one.
 if(g.state==='IN_GAME'&&!g.collapse&&g.visitedTiles.size===1)explorerHalo(ctx,g,project,tSec);
 for(const i of [...(f.pillars||[]),f.wall])if(i!=null){
   const [x,y]=project(i%n,.13,Math.floor(i/n));ctx.fillStyle='#42586e';ctx.fillRect(x-7,y-5,14,10);ctx.fillStyle='#b3e3ed';ctx.fillRect(x-7,y-7,14,4);
   badge(i,'Wall','#b3e3ed',.5);
 }
 if(g.daily&&g.bestGhost){
   const p=g.bestGhost.find(r=>r[0]===g.level&&r[1]===g.steps-g.floorStart+1);
   if(p)badge(p[3]*n+p[2],'Ghost','#fff');
 }
 if(g.collapse){
   const t=g.settings.reduce?1:Math.min(1,(now-g.collapse.at)/620);
   const [x,y]=project(g.collapse.x,.12,g.collapse.y);
   ctx.fillStyle='#031621';ctx.beginPath();ctx.ellipse(x,y,25*t,14*t,0,0,7);ctx.fill();
   for(let i=0;i<9;i++){
     ctx.fillStyle=i%2?'#e78152':'#673c34';
     ctx.fillRect(x+Math.cos(i*7)*32*t,y+Math.sin(i*7)*24*t+40*t*t,7*(1-t),8*(1-t));
   }

 }
}

// Use base combat stats so a guardian's hue doesn't change when it takes a hit.
function enemyLight(e){
 const hp=e.maxHp??e.data.maxHp??0,damage=e.data.damage??0;
 if(e.boss)return ['Boss','#d277ff'];
 if(hp>=80||damage>=30)return ['Elite','#ff3359'];
 if(hp>=60||damage>=20)return ['Strong','#ff8137'];
 return ['Standard','#78a6ff'];
}
// A single tile-space canvas for both renderers. It never contains UI or floating labels.
function updateFloorLight(view,g,now){
 const d=g.dungeon,n=d.width,low=g.settings.quality==='Low';
 const size=low?40:Math.min(g.viewportWidth<820&&g.settings.quality==='Auto'?56:96,Math.floor(768/n));
 const canvas=view.floorInk??=document.createElement('canvas');
 if(canvas.width!==n*size||canvas.height!==n*size){
   view.floorPaint?.map.dispose();
   canvas.width=canvas.height=n*size;view.inkBoard=null;
 }
 if(view.inkTarget===g.targeting&&view.inkBoard===d&&view.inkSteps===g.steps&&view.inkTurn===(g.turn?.phase==="player")&&
    view.inkLanding===d.landings&&now-view.inkAt<(now<g.cameraActiveUntil?220:low||view.quality<.8?115:75))return false;
 view.inkTarget=g.targeting;view.inkAt=now;view.inkBoard=d;view.inkSteps=g.steps;view.inkTurn=g.turn?.phase==="player";view.inkLanding=d.landings;
 const ctx=canvas.getContext('2d'),at=t=>indexOfTile(d,t);
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if(!d.field)return true;
 const project=(x,h,z)=>[(x+.5)*size,(z+.5)*size];
 const t=g.settings.reduce?0:now*.001;
 tileFX(ctx,g,project);
 function aura(x,z,color,boss=false){
   const [a,b]=project(x,0,z),r=size*(boss?.65:.48);
   const light=ctx.createRadialGradient(a,b,0,a,b,r);
   light.addColorStop(0,color+'42');light.addColorStop(.56,color+'95');light.addColorStop(1,color+'00');
   ctx.fillStyle=light;ctx.fillRect(a-r,b-r,2*r,2*r);
   for(let j=0;j<5;j++){
     const angle=t*.63+j*1.257;
     glint(ctx,a+Math.cos(angle)*r*.76,b+Math.sin(angle)*r*.76,r*(.085+.07*Math.sin(t*4+j*2)),color);
   }
 }
 if(!g.collapse)aura(g.renderPlayerX,g.renderPlayerY,'#ffdf62');
 for(const e of d.enemies)if(!e.dead)aura(e.renderX??e.x,e.renderY??e.y,enemyLight(e)[1],e.boss);
 // Project the warning onto the tile so it follows rotation and zoom.
 if(!g.collapse){
   for(let i=0;i<d.visits.length;i++){
     if(!d.visits[i])continue;
     const deep=d.visits[i]>=2;
     const heat=g.settings.reduce?.5:.5-.5*Math.cos(Math.PI*t);
     ctx.save();ctx.translate(...project(i%n,0,Math.floor(i/n)));
     if(deep){
       // Cast a warm shadow inward from the frame without widening the seams.
       ctx.save();
       ctx.beginPath();ctx.rect(-size*.44,-size*.44,size*.88,size*.88);ctx.clip();
       ctx.shadowColor='rgba(104,35,5,'+(.68+.22*heat)+')';
       ctx.shadowBlur=size*.17;
       ctx.strokeStyle='#632707';ctx.lineWidth=size*.2;
       ctx.strokeRect(-size*.545,-size*.545,size*1.09,size*1.09);
       ctx.restore();
     }
     ctx.shadowColor='#ffab48';
     ctx.shadowBlur=size*.14;
     ctx.strokeStyle=deep?'#ff982cda':'#ffbe72da';
     const frameWidth=size*.033;
     ctx.lineWidth=frameWidth;
     ctx.strokeRect(-size*.44,-size*.44,size*.88,size*.88);
     for(const dx of deep?[-.21,-.13]:[-.21]){
       ctx.beginPath();ctx.arc(size*dx,size*.44,frameWidth/2,0,Math.PI*2);
       ctx.shadowBlur=0;
       ctx.fillStyle='#fff1bddd';ctx.fill();
     }
     ctx.restore();
     if(deep&&!breaksOnEntry(g,i))continue;
     const x=i%n,y=Math.floor(i/n);
     const angle=((x*7+y*3+x*y)%4)*Math.PI/2;
     const c=Math.cos(angle),s=Math.sin(angle);
     const point=(a,b)=>project(x+a*c+b*s,0,y+b*c-a*s);
     const origin=point(0,0),edge=point(.5,0);
     const scale=Math.max(.7,Math.min(3,Math.hypot(edge[0]-origin[0],edge[1]-origin[1])/23));
     ctx.save();ctx.beginPath();ctx.lineJoin=ctx.lineCap='round';
     for(const branch of deep?deepCracks:trailCracks){
       branch.forEach(([a,b],j)=>j?ctx.lineTo(...point(a,b)):ctx.moveTo(...point(a,b)));
     }
     ctx.shadowColor='rgba(255,115,12,'+(.38+.55*heat)+')';
     ctx.shadowBlur=(1.5+2.5*heat)*scale;
     ctx.strokeStyle='rgba(255,'+Math.round(105+80*heat)+',32,.85)';
     ctx.lineWidth=1.25*scale;ctx.stroke();ctx.restore();
   }
 }
 return true;
}
