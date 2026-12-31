// Each plot occupies one blocked tile. All the static details share the terrain batches.
const orchards={
  forest:['#8ec642','#ffac3a','#29b99e','#ff6375'],
  cave:['#7596eb','#bb78da','#29c3c0','#f9b6e9'],
  desert:['#64a680','#f99034','#aecb5e','#f64861'],
  tundra:['#8acbcd','#e0f7ff','#419993','#e85b7e'],
  dungeon:['#52a799','#b6c64b','#ff9061','#fff1c5'],
  magma:['#db593a','#ffa834','#894b77','#ffcf40']
};
function garden(view,region,x,y,z,type){
  const r=view.random, palette=orchards[region.climate],wood='#7e452e',gold='#ffbc48',cream='#fff1c2';
  const p=(kind,a,h,b,...args)=>view.part(kind,x+a,y+h,z+b,...args);
  const ring=(a,h,b,s,col)=>p('hoop',a,h,b,s,s,s,col,Math.PI/2);
  const flower=(a,h,b,s,col)=>{
    for(let i=0;i<5;i++){
      const t=i*1.257;
      p('round',a+s*.49*Math.cos(t),h+s*.33*Math.sin(t),b+s*.39*Math.sin(t),s*.82,s*.64,s*.8,col);
    }
    p('round',a,h+s*.26,b+s*.3,s*.68,s*.61,s*.68,gold);
  };
  function pot(a,b,s){
    p('round',a,.106,b,s,.22,s,'#c36239');
    ring(a,.18,b,s,'#ffaf68');
    for(let j=-2;j<=2;j++)p('leaf',a+j*.042,.26,b+j*.016,.079,.21+r()*.13,.092,j%2?'#6db043':'#379579',0,0,-j*.5);
    flower(a,.4,b,.072,palette[3]);
  }
  if(type==='local'||type==='guest'){
    // Keep tall silhouettes within a lane's sightline.
    const scale=.69;
    landmark({part:(kind,a,h,b,w,t,d,...rest)=>p(kind,a*scale,h*scale,b*scale,w*scale,t*scale,d*scale,...rest)},region,0,0,0);
    for(const k of [-1,1]){
      p('pole',k*.36,.24,.39,.034,.46,.034,wood);
      p('round',k*.36,.47,.39,.14,.18,.14,'#ff9435');
      p('pole',k*.36,.57,.39,.14,.041,.14,wood);
    }
    for(let i=-1;i<=1;i++)p('box',i*.115,.046,.447,.11,.084,.124,cream);
  }else if(type==='spring'){
    p('pole',0,.088,0,.98,.18,.98,'#b3724d');
    for(let i=0;i<14;i++){
      const t=i*Math.PI/7;
      p('box',.422*Math.sin(t),.166,.422*Math.cos(t),.191,.19,.107,i%2?cream:'#ffc781',0,t);
    }
    p('pole',0,.206,0,.815,.052,.815,'#35deea');
    ring(0,.241,0,.56,'#a2ffff');
    p('pole',0,.38,0,.11,.34,.11,cream);
    p('round',0,.506,0,.42,.125,.42,'#e4955b');
    p('pole',0,.563,0,.325,.036,.325,'#82edee');
    p('soft',0,.661,0,.124,.234,.124,'#73ffff');
    for(const k of [-1,1])p('round',k*.255,.232,.08,.16,.035,.123,'#81bd41');
    flower(.26,.27,.08,.064,'#ff85a2');
    view.springs.push([x,view.baseY+y,z]);
  }else if(type==='stall'){
    for(const k of [-1,1])for(const b of [-.22,.22])p('pole',k*.38,.39,b,.052,.78,.052,wood);
    for(let j=0;j<7;j++){
      const a=(j-3)*.135,c=j%2?cream:region.accent;
      p('box',a,.79,0,.137,.072,.81,c,.17);
      p('round',a,.688,.385,.141,.161,.081,c);
      p('box',a,.163,.17,.126,.303,.35,j%2?'#b9693d':'#dd874b');
      for(let k=0;k<3;k++)p('round',a,.363,.071+k*.105,.115,.125,.113,[gold,'#ef493a','#9bc835'][j%3]);
    }
    for(const h of [.07,.3])p('box',0,h,.358,.97,.046,.038,wood);
    pot(-.36,-.35,.19);
  }else if(type==='bench'){
    for(let i=-1;i<=1;i++){
      p('box',0,.21,.096*i,.681,.046,.087,'#dc8539');
      p('box',0,.41+i*.082,-.151,.68,.071,.041,'#f5a74a',-.15);
    }
    for(const k of [-1,1]){
      p('box',k*.244,.285,-.143,.044,.55,.05,wood);
      p('box',k*.244,.101,.095,.051,.2,.054,wood);
      pot(k*.332,.312,.198);
    }
  }else{
    miniatureTree(view,x,y,z,.847,region.climate==='forest'?'blossom':treeTone(region.climate,r),'broad');
    view.groves.push([x,view.baseY+y,z]);
  }
  for(let i=0;i<4;i++){
    const a=(i%2?-1:1)*(.276+r()*.154),b=(i>1?-1:1)*.401;
    for(let j=-1;j<=1;j++)p('leaf',a+j*.046,.093,b,.072,.184,.083,j?'#379765':'#abc746',0,0,-j*.78);
    if(i%2)flower(a,.19,b,.058,palette[3]);
  }
}

// A single small dynamic batch for the water arcs and the butterflies.
function animateGardens(view,seconds){
  const mesh=view.wildlife;
  if(!mesh)return;
  const obj=view.spritePose;
  let i=0;
  function add(x,y,z,w,h,d,color,tilt,yaw=seconds){
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,yaw,tilt);obj.updateMatrix();
    mesh.setMatrixAt(i,obj.matrix);
    if(!mesh.count)mesh.setColorAt(i,new THREE.Color(color));
    i++;
  }
  for(const [x,y,z] of view.springs)for(let j=0;j<16;j++){
    const u=(seconds*1.35+j*.213)%1,a=j*Math.PI/2;
    add(x+Math.cos(a)*.303*u,y+.698-.45*u*u+.101*Math.sin(u*3.14),z+Math.sin(a)*.303*u,.044,.071,.044,'#bcffff',0);
  }
  for(const [x,y,z] of view.groves){
    const t=seconds+x;
    for(const k of [-1,1])add(x+.48*Math.sin(t)+k*.043*Math.cos(seconds),y+1.36+.14*Math.sin(t*2.4),z+.429*Math.cos(t)-k*.043*Math.sin(seconds),.128,.039,.094,k>0?'#fff4c4':'#ffba35',k*Math.sin(t*13));
  }
  for(const [x,y,z,s] of view.blossoms)for(let j=0;j<8;j++){
    const u=(seconds*.327+j*.618)%1,a=seconds+j*2.4;
    add(x+Math.sin(a)*.34*s+u*.58,y+s*(1.31-1.26*u),z+Math.cos(a)*.406*s,.067,.033,.047,j%2?'#ffd9de':'#ff8b9c',a);
  }
  // Koi trace small circles under the surface. The tail beats independently.
  for(const [x,z] of view.ponds)for(let j=0;j<3;j++){
    const a=seconds*(.63+.11*j)+j*2.094+x,dx=Math.cos(a),dz=Math.sin(a);
    const X=x+.276*dx,Z=z+.247*dz,wag=.62*Math.sin(seconds*8+j);
    const tint=j===1?'#f29b36':'#fff1d7';
    add(X,-.319,Z,.058,.036,.194,tint,0,-a);
    add(X-.042*dz,-.304,Z+.042*dx,.058,.029,.065,'#f4451a',0,-a);
    for(const k of [-1,1])add(X+.101*dz+k*.013*dx,-.316,Z-.101*dx+k*.013*dz,.028,.022,.067,tint,0,-a+wag+k*.47);
  }
  for(const [x,z,h,a,b,lava,base=-.308] of view.falls)for(let j=0;j<16;j++){
    const u=(seconds*1.49+j*.618)%1,q=.284*Math.cos(j*4.1);
    const splash=j>9;
    const H=splash?base+.012+.58*u*(1-u):h-(h-base)*u*u;
    const out=splash?.08+u*.216:.048+u*.034;
    add(x+b*q-a*out,H,z+a*q-b*out,.037,splash?.051:.166,.04,lava?'#ffac4c':'#f2ffff',0);
  }
  for(const [x,y,z] of view.hearths){
    add(x,y+.211,z,.086,.21+.07*Math.sin(seconds*13),.096,'#ffec82',.22*Math.sin(seconds*7));
    for(let j=0;j<8;j++){
      const t=(seconds*.45+j/8)%1;
      const w=.026+.083*Math.sin(t*Math.PI);
      add(x+.19*t+.065*Math.sin(seconds*3+t*9),y+.28+t*.93,z+.08*t,w,w,w,j%3?'#c7c7b9':'#ffd770',.15);
    }
  }
  mesh.count=i;mesh.instanceMatrix.needsUpdate=true;
}

function treasure(view,t,g){
  const x=t.x+.5,z=t.y+.5;
  const p=(kind,a,h,b,...args)=>view.part(kind,x+a,h,z+b,...args);
  const gold='#ffc34a',light='#ffefad',dark='#542d38',c=t.data.color;
  const near=t.revealed||Math.hypot(t.x-g.playerX,t.y-g.playerY)<=(g.blindTurns?1.5:g.perks.includes('Keen eye')?4.4:2.2);
  const trim=t.data.lacquer||[g.biome.accent,g.biome.guest.accent,'#218b86','#774085'][(t.x*5+t.y+g.level)%4];
  if(!near||t.type==='chest'){
    p('box',0,.14,0,.52,.24,.353,trim);
    p('box',0,.055,0,.554,.062,.379,dark);
    p('box',0,.255,0,.548,.047,.378,gold);
    const angle=near?-1.16*(t.lid??1):0;
    for(let i=-2;i<=2;i++){
      const b=.17+i*.075,h=.042+.073*Math.cos(i*.68);
      const y=.26+h*Math.cos(angle)-b*Math.sin(angle),z=-.17+h*Math.sin(angle)+b*Math.cos(angle);
      p('box',0,y,z,.512,.089,.089,trim,angle);
      for(const k of [-1,1])p('box',k*.189,y,z,.054,.108,.093,gold,angle);
    }
    for(const k of [-1,1])p('box',k*.189,.15,0,.05,.212,.376,gold);
    p('box',0,.203,.207,.118,.118,.05,light,0,0,.785);
    p('leaf',0,.205,.238,.073,.093,.052,t.data.extra?ITEMS[t.data.extra].color:'#28e9ef');
    if(t.data.extra)for(const k of [-1,1]){
      p('box',k*.27,.17,0,.04,.229,.315,dark);
      p('leaf',k*.303,.194,0,.069,.146,.153,light);
      p('round',k*.219,.309,near?-.22:0,.104,.104,.104,gold);
    }
    if(near)for(let i=-2;i<=2;i++)p('leaf',i*.076,.341+.08*Math.cos(i),.02,.137,.26,.119,[gold,'#57eeff',light][Math.abs(i)],0,0,-i*.3);
    return;
  }
  p('pole',0,.058,0,.465,.1,.465,dark);
  p('pole',0,.119,0,.508,.042,.508,gold);
  if(['health','antidote','bomb'].includes(t.type)){
    p('soft',0,.307,0,.32,.32,.32,t.type==='bomb'?'#392e4e':c);
    p('pole',0,.469,0,.147,.123,.147,gold);
    p('pole',0,.545,0,.105,.082,.105,t.type==='bomb'?'#ff6a24':'#94542c');
    p('round',-.058,.374,.127,.052,.063,.042,light);
    if(t.type==='health')for(const k of [0,1])p('box',0,.286,.157,k?.155:.048,k?.048:.155,.02,'#ffffff');
  }else if(t.type==='shield'||t.type==='scanner'){
    p('hoop',0,.366,0,.476,.47,.45,gold);
    p('round',0,.366,0,.379,.391,.159,c);
    p('leaf',0,.371,.079,.137,.224,.07,light);
    if(t.type==='scanner')p('box',0,.373,.097,.042,.31,.027,'#da3b38',0,0,-.65);
  }else{
    p('leaf',0,.394,0,.352,.509,.331,c);
    p('hoop',0,.376,0,.593,.59,.57,light,1.12,.43);
  }
}

// One special cache per island keeps bonus supplies scarce.
const chestTypes=[
      ['gold','Golden coffer','#e79920','Choose a supply.'],
      ['curse','Thorn coffer','#883b76','Optional trade · one heart for two supplies.'],
      ['wood','Birch chest','#aa582c','Contains a Purify Vial.'],
      ['silver','Silver chest','#849fa8','Contains a bomb and a compass.'],
      ['relic','Ancient chest','#337769','A ward against poison and curses for this island.'],
      ['journal','Lost sketchbook','#9b4e76','Collect a new illustration for your journal.']
    ];
const bonusChests=[
    ['Sunberry coffer','health','#ce3852'],
    ['Tidekeeper vault','shield','#1465ae'],
    ['Nightbloom trove','multiplier','#863aa8'],
    ['Mosswood cache','repair','#508550'],
    ['Firecracker box','bomb','#c5521c']
  ];
function stockRelics(d){
  for(const t of d.items)if(t.type==='chest'){
    const options=chestTypes;
    const [choice,name,lacquer,desc]=options[Math.floor(roll('loot')*options.length)];
    t.data={...ITEMS.chest,choice,name,lacquer,desc};
  }
  const choices=bonusChests;
  const [name,extra,lacquer]=choices[Math.floor(roll('loot')*choices.length)];
  // Prefer a detour so players decide whether to spend turns on the reward.
  const optional=d.items.filter(t=>!d.passage.has(t.y*d.width+t.x));
  const pool=optional.length?optional:d.items;
  const item=pool.find(t=>t.type==='chest')||pool[0];
  if(!item)return;
  item.type='chest';
  item.data={...ITEMS.chest,name,extra,lacquer,kit:true,desc:'350 points, a Trap Kit and a '+ITEMS[extra].name+' for your pack.'};
}
