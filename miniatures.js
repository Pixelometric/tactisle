// Shared meshes for hand-cut stone, ragged conifers and foliage. Each variant is
// built once, then instanced across the island, including the fine leaf tips.
function miniatureMeshes(T,geo){
  let seed=7351;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let coords=[],tints=[];
  function point(p,light){
    coords.push(...p);
    tints.push(light,light,.94*light+.04);
  }
  function tri(a,b,c,light=1){
    point(a,light);point(b,light);point(c,light);
  }
  function finish(name){
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    mesh.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    mesh.computeVertexNormals();mesh.computeBoundingSphere();
    geo[name]=mesh;coords=[];tints=[];
  }
  const tau=Math.PI*2;
  for(let v=0;v<3;v++){
    const outlines=[[-.33,-.5],[.32,-.5],[.5,-.33],[.5,.34],[.36,.5],[-.32,.5],[-.5,.32],[-.5,-.32]];
    const base=outlines.map(([x,z])=>[x+(rand()-.5)*.102,z+(rand()-.5)*.102]);
    const ring=(y,scale,noise)=>base.map(([x,z])=>[x*scale,y+noise*(rand()-.5),z*scale]);
    const levels=[ring(-.5,.86,0),ring(-.28,1,.16),ring(.29,.99,.16),ring(.5,.82,0)];
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      for(let h=0;h<3;h++){
        const [a,b]=[levels[h],levels[h+1]],light=.65+h*.165;
        tri(a[j],b[j],b[k],light);tri(b[k],a[k],a[j],light+.06);
      }
      tri([0,.5,0],levels[3][k],levels[3][j]);
      tri([0,-.5,0],levels[0][j],levels[0][k],.65);
    }
    finish('slab'+v);
  }
  // Give each foliage cluster a solid shadow and a broken, light-catching silhouette.
  const core=new T.IcosahedronGeometry(.438,1),vertices=core.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const s=1+.085*Math.sin(x*17+z*8)*Math.cos(y*23);
    point([s*x,s*y,s*z],.84+y*.46);
  }
  core.dispose();
  for(let i=0;i<119;i++){
    const t=i*2.39996,y=rand()*1.73-.73,a=Math.sqrt(1-y*y),r=.426+rand()*.091;
    const x=a*Math.cos(t),z=a*Math.sin(t),w=.032+rand()*.077;
    const cx=x*r,cy=y*r,cz=z*r;
    const u=[cx-w*Math.sin(t),cy,cz+w*Math.cos(t)],v=[cx+w*Math.sin(t),cy,cz-w*Math.cos(t)];
    const tip=[cx+x*.046,cy+.048,cz+z*.046],mid=[cx*.85,cy-.072,cz*.85];
    const light=.76+.54*rand()+y*.32;
    tri(u,mid,v,light);tri(v,tip,u,light+.1);
  }
  finish('bough');
  for(let i=0;i<13;i++){
    const t=i*2.4,r=rand()*.376,x=Math.cos(t)*r,z=Math.sin(t)*r;
    const dx=.082*Math.cos(t),dz=.082*Math.sin(t);
    const a=[x-dz,0,z+dx],b=[x+dz,0,z-dx],c=[x+dx*3,.49+.51*rand(),z+dz*3];
    tri(a,b,c,.63+rand()*.6);tri(b,a,c,.84);
  }
  finish('tuft');
  const skirt=Array.from({length:24},(_,i)=>{
    const t=i*tau/24,r=i%2?.35:.47+rand()*.063;
    return [Math.cos(t)*r,i%2?-.28:-.5+rand()*.099,Math.sin(t)*r];
  });
  for(let i=0;i<24;i++){
    const a=skirt[i],b=skirt[(i+1)%24];
    tri(a,[0,.5,0],b,i%2?.81:1.06);
    tri(a,b,[0,-.21,0],.59);
  }
  finish('fir');
}

// Low-chroma stone unifies the different regions. Blossoms, grass and roof
// colours carry the changes of season above it.
const miniaturePalettes={
  forest:['#d9c795','#817263','#8daa50','#487938','#adcb50','#f9dca5'],
  dungeon:['#c6b498','#71665b','#989d6b','#6b7541','#b5b664','#efd599'],
  desert:['#e4be87','#a77958','#d4a348','#998442','#e4c556','#e7ae50'],
  magma:['#c89979','#69504a','#ad6740','#834333','#ca7130','#f69d42'],
  cave:['#aca8ad','#595769','#648976','#357171','#6faf89','#82c6be'],
  tundra:['#bcd3d8','#637887','#eef3f2','#64999c','#bfdfdf','#f4fdff']
};
const canopyTones={
  blossom:['#b9566c','#e78392','#fda7ba','#ffd0cd'],
  maple:['#ac4928','#d7652e','#ea8931','#ffc24f'],
  honey:['#996323','#cea12b','#e6b738','#fcd766'],
  frost:['#749caa','#aac9d3','#dbedee','#ffffff'],
  pine:['#194039','#236050','#358265','#6ba06e'],
  grove:['#285836','#448438','#7ba638','#b3c949']
};
function miniatureTree(view,x,y,z,s,tone,shape){
  const r=view.random,colors=canopyTones[tone],p=(kind,a,h,b,w,t,d,c,...rot)=>view.part(kind,x+a*s,y+h*s,z+b*s,w*s,t*s,d*s,c,...rot);
  const wood='#65442e',bark='#865439';
  for(let i=0;i<4;i++){
    const t=i*1.571;
    p('rock',.084*Math.sin(t),.065,.084*Math.cos(t),.115,.139,.32,wood,0,t);
  }
  if(shape==='fir'){
    p('pole',0,.46,0,.12,.96,.12,wood);
    for(let i=0;i<5;i++){
      const w=1.02-i*.144,h=.64+i*.211;
      p('fir',0,h,0,w,.71-i*.047,w,canopyTones.pine[Math.min(3,i)],0,i*.53);
      if(tone==='frost')p('fir',0,h+.088,0,w*.91,.61-i*.04,w*.91,i>2?'#fbfbff':'#c6dfe2',0,i*.53+.062);
    }
    return;
  }
  const bonsai=shape==='bonsai';
  if(tone==='blossom'&&view.blossoms.length<5)view.blossoms.push([x,view.baseY+y,z,s]);
  p('pole',-.035,.289,0,.186,.59,.16,wood,0,0,.147);
  p('pole',.013,.73,0,.12,.46,.125,bark,0,0,-.37);
  for(let j=0;j<6;j++){
    const t=j*2.4+x,dx=Math.sin(t),dz=Math.cos(t),len=j===5?.087:.29+r()*.094;
    const h=.704+j*.147+r()*.127;
    p('pole',dx*len*.42,h-.201,dz*len*.45,.073,.534,.067,j%2?wood:bark,.824*dz,0,-.824*dx);
    const a=dx*len,b=dz*len;
    const w=j===5?.786:.572+r()*.279;
    p('bough',a,h,b,w,bonsai?.294:w*.742,w,colors[Math.floor(j*.54)],0,t);
    if(!bonsai){
      p('bough',a+.128,h+.132,b-.064,w*.79,w*.606,w*.79,colors[Math.min(3,1+Math.floor(j*.5))],.153,t+.9);
    }
  }
}

function lantern(p,x,y,z,s=1){
  const rock='#918b78',pale='#dbccae';
  const layer=(kind,h,w,t,c)=>p(kind,x,y+h*s,z,w*s,t*s,w*s,c);
  layer('slab0',.037,.235,.074,rock);layer('pole',.177,.083,.261,pale);
  layer('box',.298,.203,.044,rock);layer('box',.393,.147,.155,'#ffcf63');
  for(const u of [-1,1])for(const v of [-1,1])p('box',x+u*.073*s,y+.398*s,z+v*.073*s,.022*s,.171*s,.022*s,rock);
  layer('box',.489,.248,.044,pale);layer('cone',.556,.328,.128,rock);layer('round',.629,.087,.102,pale);
}

function teaHouse(view,x,y,z,s){
  const p=(kind,a,h,b,w,t,d,c,...rot)=>view.part(kind,x+a*s,y+h*s,z+b*s,w*s,t*s,d*s,c,...rot);
  const frame='#573629',beam='#905b38',board='#c28451',paper='#ffdda1',ridge='#293846';
  p('slab1',0,.056,0,1.98,.111,1.75,'#8f7d68');
  for(let i=-7;i<=7;i++)p('box',i*.119,.153,0,.115,.115,1.53,i%2?board:'#ae7047');
  p('box',0,.54,-.094,1.43,.707,1.067,paper);
  for(const side of [-1,1]){
    const face=side*.542-.094;
    for(let j=-4;j<=4;j++){
      const w=j%2?.018:.044;
      p('box',j*.178,.549,face,w,.692,.055,frame);
      if(j<4)p('box',j*.178+.089,.543,face,.009,.62,.019,beam);
    }
    for(let j=0;j<=5;j++)p('box',0,.243+.115*j,face,1.46,j?.015:.075,.046,frame);
    p('box',0,.86,face,1.73,.081,.125,frame);
    for(let j=-3;j<=3;j++)p('box',side*.723,.538,j*.172-.094,.034,.69,j%3?.022:.062,frame);
    for(let j=0;j<4;j++)p('box',side*.726,.307+j*.156,-.094,.04,.019,1.07,frame);
    for(const k of [-1,1]){
      p('box',side*.739,.523,k*.54-.094,.081,.747,.08,beam);
      p('box',side*.739,.762,k*.54-.094,.135,.092,.15,frame);
    }
    p('box',side*.595,.329,.745,.48,.04,.041,beam);
    p('box',side*.595,.43,.745,.48,.04,.041,frame);
    for(let j=0;j<4;j++)p('pole',side*(.381+j*.153),.31,.747,.039,.281,.039,frame);
    p('box',side*.83,.417,0,.053,.037,1.49,frame);
    for(let j=0;j<6;j++)p('pole',side*.83,.313,.74-j*.282,.044,.264,.044,frame);
    for(let i=0;i<8;i++)p('box',side*.698,.882+i*.053,-.094,.046,.055,1.26-i*.151,'#f5dcaf');
    // Upturned eaves, alternating tiles, ridge caps and individual ribs.
    for(let j=0;j<6;j++){
      const q=j/5,angle=side*(.738-q*.632),h=1.346-.725*q+.32*q*q;
      const b=side*(.058+j*.134)-.094;
      p('box',0,h,b,1.92,.056,.188,j%2?'#374858':'#415360',angle);
      for(let i=-11;i<=11;i++){
        const rise=Math.pow(Math.abs(i)/11,6)*.102*q;
        p('box',i*.083,h+.035+rise,b,.036,.038,.193,i%3?'#60707b':'#74838a',angle);
      }
      for(const end of [-1,1])p('box',end*.948,h+.055,b,.055,.086,.191,ridge,angle);
    }
    p('round',side*.96,1.461,-.094,.106,.142,.107,'#987644');
  }
  p('box',0,1.411,-.094,1.972,.089,.093,ridge);
  p('box',0,.534,.469,.362,.632,.038,'#412c25');
  for(let j=0;j<3;j++)p('box',0,.057+j*.054,.925-j*.094,.589,.053,.109,board);
  for(const k of [-1,1]){
    p('pole',k*.47,.721,.552,.122,.169,.115,'#eb5333');
    p('pole',k*.47,.623,.552,.092,.036,.092,frame);
    lantern(p,k*.763,.01,.879,.655);
  }
}

// A little roadside scene, with a roof rack, rolled blankets, awning and chairs.
function camper(view,x,y,z){
  const p=(kind,a,h,b,...rest)=>view.part(kind,x+a,y+h,z+b,...rest);
  const cream='#fff0c6',red='#c94032',dark='#333d43',teal='#387d77',umber='#945337';
  p('slab1',-.337,.385,-.108,1.125,.582,.585,cream);
  p('slab1',-.337,.236,-.108,1.132,.209,.608,teal);
  p('slab1',-.337,.672,-.108,1.137,.087,.621,cream);
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      p('pole',-.322+j*.329,.143,-.109+k*.286,.278,.082,.278,dark,Math.PI/2);
      p('pole',-.322+j*.329,.143,-.109+k*.336,.151,.023,.151,cream,Math.PI/2);
    }
    p('box',-.459,.47,-.109+k*.297,.574,.195,.032,dark);
    p('box',-.459,.47,-.109+k*.319,.539,.152,.021,'#82b9bb');
    p('box',-.459,.47,-.109+k*.336,.023,.158,.025,cream);
    p('box',-.018,.392,-.109+k*.304,.238,.453,.034,umber);
    p('box',-.018,.392,-.109+k*.324,.204,.421,.02,cream);
    p('box',-.022,.502,-.109+k*.346,.145,.139,.019,dark);
    p('box',-.32,.766,-.109+k*.229,.892,.044,.035,dark);
    for(const j of [-1,1])p('box',-.32+j*.4,.743,-.109+k*.229,.038,.117,.037,dark);
  }
  for(let i=0;i<8;i++){
    const c=i%2?red:cream;
    p('box',-.811+i*.096,.602,.324,.098,.037,.336,c,.285);
    p('box',-.811+i*.096,.517,.479,.096,.085,.034,c);
  }
  p('slab2',-.486,.824,-.085,.397,.192,.322,'#be5533');
  for(const k of [-1,1]){
    p('box',-.486+k*.112,.826,-.085,.033,.213,.337,umber);
    p('pole',-.143,.817,-.101+k*.113,.168,.226,.168,k>0?'#326e86':'#a5b249',0,0,Math.PI/2);
    p('pole',-.143,.817,-.101+k*.113,.177,.038,.177,umber,0,0,Math.PI/2);
  }
  for(let j=0;j<2;j++){
    const a=.421+j*.349;
    for(const k of [-1,1]){
      p('box',a+k*.142,.158,.173,.028,.415,.025,umber,-.74);
      p('box',a+k*.142,.111,.172,.028,.328,.025,umber,.738);
    }
    for(let i=-2;i<=2;i++){
      const col=i%2?cream:red;
      p('box',a+i*.053,.235,.102,.055,.281,.021,col,-.516);
      p('box',a+i*.053,.123,.217,.055,.024,.151,col);
    }
  }
  if(view.random()<.65){
    // A little two-tone estate with luggage lashed to its roof.
    const car='#ffc239',glass='#436270';
    p('slab2',.612,.174,-.232,.712,.208,.359,car);
    p('slab0',.574,.314,-.232,.459,.197,.334,glass);
    p('slab1',.563,.407,-.232,.438,.053,.331,cream);
    for(const k of [-1,1]){
      for(const j of [-1,1]){
        p('pole',.599+j*.211,.092,-.232+k*.179,.18,.059,.18,dark,Math.PI/2);
        p('pole',.599+j*.211,.092,-.232+k*.217,.095,.02,.095,cream,Math.PI/2);
        p('box',.572+j*.117,.451,-.232+k*.113,.025,.081,.034,dark);
      }
      p('box',.572,.332,-.232+k*.167,.025,.16,.022,car);
      p('box',.572,.462,-.232+k*.118,.325,.023,.022,umber);
      p('box',.948,.213,-.232+k*.105,.063,.071,.076,cream);
    }
    p('box',.962,.141,-.232,.048,.053,.323,dark);
    p('slab0',.536,.501,-.243,.181,.121,.201,'#a74b2c');
    p('pole',.68,.512,-.233,.105,.216,.105,teal,Math.PI/2);
    p('box',.544,.509,-.243,.029,.132,.212,umber);
    return;
  }
  p('slab1',.412,.118,-.292,.285,.227,.273,'#3383a2');
  p('box',.412,.239,-.292,.282,.05,.278,cream);
  for(let i=0;i<3;i++)p('pole',.538+i*.09,.14,-.365,.073,.28,.073,teal);
  miniatureTree(view,x+.807,y,z-.263,.684,'pine','fir');
}

function archBridge(view,d,x,z){
  const i=z*d.width+x,n=d.width;
  const along=d.water.has(i+1)||d.water.has(i-1);
  const p=(a,h,b,w,t,l,c,tilt=0)=>view.part('box',x+.5+(along?a:b),h,z+.5+(along?b:a),along?w:l,t,along?l:w,c,along?tilt:0,0,along?0:-tilt);
  const r=view.random,frame='#57382b';
  for(let j=-4;j<=4;j++){
    const q=j/4,h=.055*(1-q*q);
    p(0,h-.064,j*.111,.922,.098,.108,r()<.52?'#bc804a':'#da9d5a',q*.204);
    for(const k of [-1,1])p(k*.394,h-.139,j*.111,.094,.139,.119,frame,q*.204);
  }
  for(const k of [-1,1]){
    if(!d.map[z+(along?0:k)][x+(along?k:0)])continue;
    for(const j of [-1,0,1]){
      p(k*.419,.014,j*.42,.065,.613,.065,frame);
      p(k*.419,.332,j*.42,.082,.051,.082,'#d3ab6b');
    }
    for(const j of [-1,1]){
      p(k*.419,.284,j*.211,.058,.059,.452,'#954c2a',j*.106);
      p(k*.419,.171,j*.211,.033,.031,.446,frame,j*.106);
    }
  }
}

function miniatureCliff(view,d,x,z,edge,cap,region,top){
  const p=view.part.bind(view),r=view.random,n=d.width;
  const X=x+.5,Z=z+.5,h=view.baseY+top;
  const stone=region==='tundra'||region==='cave'?['#788290','#a7a7ae','#cacacf','#999799']:
    region==='magma'?['#684943','#855947','#9d6a50','#6c5148']:['#897462','#a58b76','#c4ad90','#978473'];
  p('box',X,top-(h+1.07)*.5-.02,Z,.989,h+1.07,.989,edge);
  for(const [a,b] of [[1,0],[-1,0],[0,-1],[0,1]]){
    const u=x+a,v=z+b,j=v*n+u;
    const outside=u<0||v<0||u>=n||v>=n;
    const other=outside||d.water.has(j)&&(!u||!v||u===n-1||v===n-1)?-1.11:d.water.has(j)?-.34:d.bridges.has(j)?-.48:d.heights[v][u];
    const drop=h-other;
    if(drop<.33)continue;
    const coast=outside||d.water.has(j)&&(!u||!v||u===n-1||v===n-1);
    const cliff=coast||d.water.has(j);
    const count=cliff?(r()<.28?1:2):1;
    for(let i=0;i<count;i++){
      const shift=(i+.5)/count-.5,depth=coast?.369+r()*.281:cliff?.274+r()*.089:.111;
      const ax=X+a*(cliff?.468:.436)+b*shift,bz=Z+b*(cliff?.468:.436)+a*shift;
      const layers=Math.max(1,Math.min(4,Math.round(drop/(.493+r()*.55))));
      let bottom=top-drop-.09;
      for(let k=0;k<layers;k++){
        const end=k===layers-1?top-.079:top-drop+(k+1)*drop/layers+r()*.136;
        const width=1/count+.091+r()*.078;
        p('slab'+Math.floor(r()*3),ax,(bottom+end)*.5,bz,a?depth:width,end-bottom+.091,a?width:depth,stone[(k+i+Math.floor(r()*3))%4],r()*.259-.127,r()*.262-.131,r()*.262-.131);
        bottom=end;
      }
      if(cliff&&r()<.59){
        p('slab2',ax,top-.072,bz,a?.354:.546,.142,a?.546:.356,cap,0,r()*.27);
        if(region!=='tundra'&&r()<.6){
          for(let k=0;k<3;k++)p('bough',ax+a*.157+.045*Math.sin(k*2.8),top-.089-k*.103,bz+b*.157,.18-k*.025,.167,.177,k?'#4c7135':'#879c42',0,k);
        }
      }
      if(coast&&r()<.53){
        const over=depth*.43;
        const m=top-drop*.71;
        p('rock',ax+a*over,m,bz+b*over,.358+r()*.284,.415+r()*.461,.463+r()*.126,stone[i+1],.23,r()*3,.165);
        p('rock',ax+a*over+.109,m+.167,bz+b*over-.067,.167,.28,.205,stone[0],.42,r(),.256);
      }
      if(coast&&r()<.54)p('slab1',ax+a*.177,other-view.baseY+.047,bz+b*.177,.345+r()*.33,.221+r()*.414,.411,stone[1],.152,r()*2,.24);
    }
  }
}

function groundCover(view,x,y,z,id,wall,level,plot){
  const r=view.random,p=view.part.bind(view);
  const [, ,cap,grass,tip,flower]=miniaturePalettes[id];
  if(wall){
    const count=plot?6:13;
    for(let j=0;j<count;j++){
      const t=j*2.4,l=plot?.463:Math.sqrt(r())*.504;
      const X=x+l*Math.cos(t),Z=z+l*Math.sin(t);
      p('tuft',X,y,Z,.272,.089+r()*.185,.252,j%3?grass:tip,0,t);
      if(!plot&&j%4===0){
        for(let k=0;k<3;k++)p('leaf',X+r()*.103,y+.114+r()*.068,Z+r()*.107,.066,.059,.066,k?flower:'#fff6d3');
      }
    }
  }else{
    // Cut stones set nearly flush so the visited-tile cracks still show.
    const col=id==='tundra'?['#d0e0df','#e0ece4']:id==='cave'?['#bfbac4','#d2c6b9']:id==='magma'?['#cb9f81','#dcb399']:['#dbc99f','#eddab2'];
    if(r()<.59){
      for(let j=-1;j<=1;j++){
        const a=x+r()*.113-.057,b=z+j*.265;
        p('slab'+((level+j)%3),a,-.022,b,.442+r()*.165,.057,.254+r()*.03,col[j?0:1],0,r()*.152-.076);
      }
    }
    for(let j=0;j<4;j++){
      const a=x+(r()-.5)*.936,b=z+(r()-.5)*.926;
      p('rock',a,.003,b,.047+r()*.081,.018,.035+r()*.042,j?col[0]:cap,0,r()*3);
    }
  }
}

function treeTone(id,r){
  const shades={
    forest:['grove','blossom','grove','pine','honey'],
    dungeon:['honey','grove','maple'],desert:['honey','maple','grove'],
    cave:['pine','frost','grove'],magma:['maple','honey'],tundra:['frost','frost','pine']
  }[id];
  return shades[Math.floor(r()*shades.length)];
}
function alpinePeak(view,x,y,z,s){
  const p=view.part.bind(view);
  for(let j=0;j<3;j++){
    const a=x+.24*(j-1),b=z+(j===1?-.143:.071),h=s*(j===1?1:.62);
    p('cone',a,y+h*.5,b,.79,h,.68,'#807f81',0,j);
    p('fir',a,y+h*.77,b,.5,h*.51,.471,'#feffff',0,j);
  }
}
function courtyard(view,b,x,y,z){
  const p=view.part.bind(view);
  if(b.style==='pagoda')teaHouse(view,x,y,z-.114,.871);
  else{
    const s=1.09;
    landmark({part:(kind,a,h,c,w,t,d,col,...rot)=>p(kind,x+a*s,y+h*s,z+c*s-.116,w*s,t*s,d*s,col,...rot)},b,0,0,0);
    for(let j=-1;j<=1;j++)for(let k=0;k<3;k++)p('slab2',x+.203*j,y+.036,z+.552+k*.164,.198,.081,.161,k%2?'#dbbc8b':'#d5b785');
    for(const k of [-1,1])lantern(p,x+k*.468,y,z+.738,.732);
  }
  const pink=b.style==='pagoda'?'blossom':treeTone(b.climate,view.random);
  miniatureTree(view,x-.828,y,z+.497,.776,pink,'broad');
  miniatureTree(view,x+.857,y,z-.622,.927,b.climate==='tundra'?'frost':'grove','bonsai');
  for(const k of [-1,1])for(let i=0;i<6;i++){
    const a=x+k*(.42+i*.094),c=z+.881;
    p('bough',a,y+.097,c,.212,.157+i*.023,.216,i%2?'#6f9a3a':'#92ab38',0,i);
    if(i%2===0)p('leaf',a,y+.227,c,.068,.057,.066,'#f5c2a0');
  }
}

function poolTile(view,d,x,z,id){
  const p=view.part.bind(view),r=view.random,n=d.width,X=x+.5,Z=z+.5;
  const lava=id==='magma'&&d.water.size>8;
  p(lava?'box':'tide',X,-.37,Z,1,.085,1,lava?'#ef632c':'#32bebe');
  if(!lava&&view.ponds.length<5)view.ponds.push([X,Z]);
  if(!lava&&r()<.31)for(const k of [-1,1]){
    p('pole',X+k*.232,-.317,Z+k*.135,.219,.024,.23,'#61984b');
    for(let j=0;j<5;j++)p('leaf',X+k*.232+.036*Math.cos(j*1.257),-.269,Z+k*.135+.036*Math.sin(j*1.257),.066,.098,.072,k>0?'#ffc8d9':'#fff3c4',0,j*1.257,.35);
  }
  let falling=false;
  for(const [a,b] of [[0,-1],[-1,0],[1,0],[0,1]]){
    const u=x+a,v=z+b,idx=v*n+u;
    if(d.water.has(idx)&&(!u||!v||u===n-1||v===n-1)){
      view.falls.push([X+a*.49,Z+b*.49,-.32,-a,-b,lava,-1.06]);
      // Join the pond lip to sea level, including both exposed edges at corners.
      for(let j=-4;j<=4;j++){
        const L=X+a*.49+b*j*.111,B=Z+b*.49+a*j*.111;
        const tint=lava?(j%3?'#f96829':'#ffbc48'):(j%3?'#3ebecb':'#90edf2');
        p('box',L,-.77,B,.119,.89,.119,tint);
        p('round',L+a*.046,-1.06,B+b*.046,.2,.14,.19,lava?'#ffc851':'#d8ffff');
      }
      continue;
    }
    if(d.water.has(idx)||d.bridges.has(idx))continue;
    const h=d.heights[v][u]+(d.map[v][u]?.1:0);
    if(!falling&&view.falls.length<3&&h>=.23&&!d.occupied?.has(idx)&&!d.gardens.has(idx)){
      const fallX=X+a*.283,fallZ=Z+b*.283;
      for(let j=-4;j<=4;j++){
        const l=j*.061,top=h-.025+r()*.038;
        const L=fallX+b*l,B=fallZ+a*l;
        const tint=lava?'#ff9b3c':j%3?'#5bc7d3':'#a9edf6';
        p('box',L,(top-.33)*.5,B,a?.098:.066,top+.33,b?.098:.066,tint);
        p('box',L+a*.138,top,B+b*.138,a?.319:.064,.039,b?.319:.064,tint);
        p('round',L-a*.071,-.286,B-b*.071,.129,.126,.146,lava?'#ffcf32':'#d4f5f4');
      }
      view.falls.push([fallX,fallZ,h,a,b,lava]);
      falling=true;
    }else if(r()<.61){
      for(let j=-1;j<=1;j++){
        const L=X+a*.359+b*j*.221,B=Z+b*.359+a*j*.221;
        p('slab1',L,-.295,B,.263,.24+r()*.31,.299,'#9d968a',.217,r()*3);
        if(!lava)p('tuft',L,-.179,B,.21,.18+r()*.21,.188,'#7eaa45',0,r()*6);
      }
    }
  }
}

