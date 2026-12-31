// Perspective miniature world. Geometry is expressed in world coordinates
// (east, height, south) and projected onto the game's existing canvas.
// Local tile coordinates shared by the WebGL decal and canvas fallback.
const trailCracks = [
  [[-.37,-.22],[-.19,-.14],[-.13,-.02],[.04,.03],[.11,.17],[.31,.29]],
  [[-.13,-.02],[-.23,.10],[-.21,.22],[-.31,.29]],
  [[.04,.03],[.16,-.10],[.26,-.09],[.35,-.18]]
];
// On the second landing the original seams widen and fork towards the edges.
const deepCracks=trailCracks.concat([
  [[-.37,-.22],[-.4,-.31],[-.48,-.34]],
  [[-.19,-.14],[-.09,-.26],[-.13,-.32],[-.04,-.48]],
  [[-.09,-.26],[.05,-.28],[.16,-.38]],
  [[.31,.29],[.32,.4],[.43,.48]],
  [[.11,.17],[.03,.28],[.06,.35],[-.02,.48]],
  [[.26,-.09],[.28,.05],[.39,.08],[.47,.19]],
  [[.35,-.18],[.36,-.31],[.47,-.39]],
  [[-.31,.29],[-.33,.4],[-.47,.44]],
  [[-.23,.1],[-.36,.03],[-.47,.07]]
]);
class RogueWorld3D {
  constructor() {
    this.scene = null;
    this.key = '';
    this.faces = [];
    this.angle = Math.PI / 6;
    this.targetAngle = this.angle;
    this.sin = Math.sin(this.angle);
    this.cos = Math.cos(this.angle);
  }

  project(x, y, z) {
    const p = this.projection;
    y+=this.tileElevation??ground(this.scene,x-.5,z-.5);
    const dx=x-p.wx, dz=z-p.wz;
    const u=this.cos*dx-this.sin*dz;
    const v=this.sin*dx+this.cos*dz;
    const depth=this.cp*v+this.sp*y;
    const perspective=1/(1-depth/p.distance);
    return [p.cx + u*p.scale*perspective,
      p.cy + (this.sp*v-this.cp*y)*p.scale*perspective];
  }

  layout(w, h, vw, vh) {
    this.projection = {wx:w/2,wz:h/2,distance:Math.max(w,h)*2.8,
      scale:1,cx:0,cy:0};
    const samples=[];
    for(const x of [0,w]) for(const z of [0,h]) for(const y of [-1,1.35])
      samples.push(this.project(x,y,z));
    const xs=samples.map(a=>a[0]), ys=samples.map(a=>a[1]);
    const minX=Math.min(...xs), maxX=Math.max(...xs);
    const minY=Math.min(...ys), maxY=Math.max(...ys);
    const scale=Math.max(1,Math.min((vw-20)/(maxX-minX),(vh-24)/(maxY-minY)));
    Object.assign(this.projection,{scale,cx:vw/2-(minX+maxX)*scale/2,
      cy:vh/2-(minY+maxY)*scale/2});
  }

  pick(sx, sy, dungeon) {
    if (!this.projection) return null;
    const p = this.projection;
    const a=(sx-p.cx)/p.scale, b=(sy-p.cy)/p.scale;
    for(const h of [...new Set(dungeon.heights.flat())].sort((a,b)=>b-a)){
      const v=(b+h*(this.cp-this.sp*b/p.distance))/(this.sp+b*this.cp/p.distance);
      const u=a*(1-(this.cp*v+this.sp*h)/p.distance);
      const x=Math.floor(p.wx+this.cos*u+this.sin*v);
      const y=Math.floor(p.wz-this.sin*u+this.cos*v);
      if(dungeon.heights[y]?.[x]===h)return {x,y};
    }
    return null;
  }

  color(hex, light) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, Math.round((n >> 16) * light + 5)));
    const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * light + 5)));
    const b = Math.min(255, Math.max(0, Math.round((n & 255) * light + 8)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  face(points, color, shade = 1, bias = 0) {
    const a = points[0], b = points[1], c = points[2];
    const u = b.map((v, i) => v - a[i]), v = c.map((n, i) => n - a[i]);
    const normal = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
    const len = Math.hypot(...normal) || 1;
    const light = (0.72 + 0.24 * Math.abs(normal[1]/len) +
      0.12 * Math.abs((normal[0] - normal[2])/len)) * shade;
    const depth = points.reduce((s, p) => s + this.sin*p[0]+this.cos*p[2]+this.sp/Math.max(.001,this.cp)*p[1], 0) / points.length;
    this.faces.push({ points: points.map(p => this.project(...p)), fill: this.color(color, light), depth: depth + bias });
  }

  box(x, y, z, w, h, d, color) {
    const a=[x,y,z], b=[x+w,y,z], c=[x+w,y,z+d], e=[x,y,z+d];
    const A=[x,y+h,z], B=[x+w,y+h,z], C=[x+w,y+h,z+d], E=[x,y+h,z+d];
    const eyeX=this.projection.wx+this.projection.distance*.8660254*this.sin;
    const eyeZ=this.projection.wz+this.projection.distance*.8660254*this.cos;
    if(eyeX>x+w) this.face([b,c,C,B], color, 0.82);
    if(eyeX<x) this.face([a,e,E,A], color, 0.82);
    if(eyeZ>z+d) this.face([e,c,C,E], color, 0.9);
    if(eyeZ<z) this.face([a,b,B,A], color, 0.9);
    this.face([A,B,C,E], color, 1.08);
  }

  ring(x,y,z,rx,rz,n) {
    return Array.from({length:n}, (_,i) => {
      const t = i * Math.PI * 2/n;
      return [x + Math.cos(t)*rx, y, z + Math.sin(t)*rz];
    });
  }

  cone(x,y,z,rx,rz,height,color,top = 0.08,n = 7) {
    const low=this.ring(x,y,z,rx,rz,n);
    const high=this.ring(x,y+height,z,rx*top,rz*top,n);
    for (let i=0;i<n;i++) {
      const j=(i+1)%n;
      this.face([low[i],low[j],high[j],high[i]], color, 0.92 + (i%3)*0.035);
    }
    if (top > 0.1) this.face(high,color,1.1);
  }

  blob(x,y,z,rx,ry,rz,color) {
    const low=this.ring(x,y-ry*0.45,z,rx*0.8,rz*0.8,7);
    const mid=this.ring(x,y+ry*0.18,z,rx,rz,7);
    const high=this.ring(x,y+ry*0.76,z,rx*0.55,rz*0.55,7);
    const tip=[x,y+ry,z];
    for(let i=0;i<7;i++) {
      const j=(i+1)%7;
      this.face([low[i],low[j],mid[j],mid[i]],color,0.89);
      this.face([mid[i],mid[j],high[j],high[i]],color,1.02);
      this.face([high[i],high[j],tip],color,1.08);
    }
  }

  shadow(x,z,rx,rz) {
    this.face(this.ring(x,0.024,z,rx,rz,12), '#29352f', 0.82, 0.025);
  }

  decor(x,z,biome,seed) {
    if (biome === 'forest') {
      if (seed % 3 === 0) {
        this.box(x-.075,0,z-.075,.15,.62,.15,'#906044');
        this.blob(x,.83,z,.39,.44,.39,'#50864c');
        this.blob(x-.17,.68,z+.12,.24,.26,.25,'#78a65d');
      } else if (seed % 3 === 1) {
        this.cone(x,0,z,.08,.08,.25,'#ead6a3',.7);
        this.cone(x,.2,z,.23,.23,.17,'#c56842',.15);
      } else {
        for(let i=0;i<3;i++) this.cone(x+(i-1)*.09,0,z,.045,.045,.18+i*.045,'#83ae61',0,4);
      }
    } else if (biome === 'cave' || biome === 'tundra') {
      const col=biome === 'cave' ? '#58bbd4' : '#a6dce5';
      this.cone(x,0,z,.21,.21,.55,col,0,5);
      this.cone(x+.17,0,z,.1,.1,.32,col,0,5);
    } else {
      const col=biome === 'magma' ? '#d46b3d' : biome === 'desert' ? '#b79a61' : '#76828a';
      this.blob(x,.16,z,.27,.22,.25,col);
    }
  }

  build(game) {
    const d=game.dungeon,main=game.biome;
    d.sights=new Map();
    this.faces=[];
    for(let z=0;z<d.height;z++) for(let x=0;x<d.width;x++) {
      if(d.water.has(z*d.width+x))continue;
      const angle=main.wind,slot=d.gardens.get(z*d.width+x);
      const guest=(x-d.width/2)*Math.cos(angle)+(z-d.width/2)*Math.sin(angle)+Math.sin(x*.93+z*.7)>.45;
      const b=guest?BIOME_TYPES[main.guest.climate]:main;
      this.tileElevation=d.heights[z][x];
      const seed=((x*73856093) ^ (z*19349663)) >>> 0;
      const wall=d.map[z][x] === 1;
      const col=seed%3 === 0 ? b.floor2 : b.floor1;
      // Exposed layers give the map a carved, rocky miniature base.
      this.box(x+.025,-.78-(seed%4)*.055,z+.025,.95,.55,.95,
        seed%3 === 0 ? '#716955' : '#625d50');
      this.box(x,-.24,z,1,.24,1,col);
      if (wall) {
        if(slot!==undefined){
          const region=slot===1?main.guest:main;
          d.sights.set(slot,slot<2?region.landmark:slot===2?'Lotus spring':'Blossom tree');
          if(slot===2){
            this.cone(x+.5,0,z+.5,.46,.46,.19,'#fed59c',1,12);
            this.cone(x+.5,.19,z+.5,.38,.38,.028,'#43dbe4',1,12);
            this.blob(x+.5,.36,z+.5,.099,.21,.099,'#7ffaff');
          }else if(slot<2){
            this.box(x+.16,0,z+.16,.68,.54,.68,'#ffd397');
            this.box(x+.41,0,z+.85,.16,.35,.02,'#61382b');
            const levels=region.style==='pagoda'?3:1;
            for(let k=0;k<levels;k++)this.cone(x+.5,.54+k*.2,z+.5,.56-k*.092,.56-k*.092,.32,region.accent,0,4);
          }else{
            this.box(x+.425,0,z+.425,.15,.59,.15,'#964328');
            this.blob(x+.5,.72,z+.5,.43,.48,.43,orchards[b.id][slot%3]);
          }
        }else if(b.id === 'forest') {
          this.box(x+.13,0,z+.13,.74,.48,.74,b.wallColor);
          this.blob(x+.5,.64,z+.5,.48,.36,.48,'#507b49');
          this.blob(x+.32,.49,z+.62,.25,.25,.25,'#71945a');
        } else {
          this.box(x+.035,0,z+.035,.93,.58,.93,b.wallColor);
          this.box(x+.02,.58,z+.02,.96,.13,.96,b.wallTopColor);
        }
      } else {
        // Small, deterministic brush-like flecks break up the tile surface.
        for(let k=0;k<2;k++) {
          const fx=x+.15+((seed >>> (k*5))%60)/100;
          const fz=z+.14+((seed >>> (k*7+3))%60)/100;
          this.face([[fx,.008,fz],[fx+.12,.008,fz+.025],[fx+.08,.008,fz+.045]],
            b.floorAccent, .84, .012);
        }
        const decor=d.decorTiles.find(t=>t.x===x && t.y===z);
        if(decor) this.decor(x+.5,z+.5,b.id,seed);
      }
    }
  }

  hero(x,z,time,enemy) {
    const b=guardianPalette(enemy),family=enemy?.data.family;
    const bob=Math.sin(time*3)*.005;
    this.shadow(x,z,.161,.121);
    const side=(offset,forward=0)=>[x+offset*this.cos+forward*this.sin,z-offset*this.sin+forward*this.cos];
    for(const k of [-1,1]){
      const [lx,lz]=side(k*.058),[ax,az]=side(k*.15);
      this.cone(lx,.049,lz,.048,.054,.235,enemy?b.coat:'#284659',1.21,8);
      this.blob(lx,.048,lz,.051,.053,.076,'#67372b');
      this.cone(lx,.056,lz,.044,.05,.117,'#934a29',1.18,8);
      this.blob(ax,.36,az,.059,.112,.054,b.coat);
      this.blob(ax,.259,az,.044,.051,.046,b.face);
    }
    this.cone(x,.215,z,.155,.134,.25,b.coat,.87,10);
    this.cone(x,.302,z,.144,.13,.038,'#814226',.98,10);
    this.blob(x,.453,z,.162,.055,.115,b.scarf);
    this.blob(x,.645+bob,z,.209,.203,.188,b.hair);
    this.blob(x+.033*this.sin,.622+bob,z+.033*this.cos,.18,.178,.171,b.face);
    for(const k of [-1,1]){
      const [u,v]=side(k*.075,.199);
      this.blob(u,.632+bob,v,.036,.047,.018,'#1d182a');
      this.blob(u,.65+bob,v,.009,.008,.012,'#fffbd7');
      if(enemy)this.cone(x+k*.124,.76+bob,z,.041,.04,family==='horn'?.127:.075,family==='horn'?'#ffe9af':b.trim);
      if(family==='wing'||family==='scale')this.blob(x+k*.161,.41,z,.068,.124,.053,b.trim);
    }
    if(!enemy){
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        this.blob(x+.128*Math.cos(a),.782+bob,z+.13*Math.sin(a),.107,.098,.108,i%2?b.hair:'#c55019');
      }
      this.blob(x-.017,.879+bob,z,.026,.058,.029,'#df6427');
      for(const k of [-1,1]){
        const [lx,lz]=side(k*.061);
        this.cone(lx,.137,lz,.069,.074,.134,'#194856',1.08,8);
        this.cone(lx,.094,lz,.048,.049,.053,'#fff1c9',1,8);
      }
      const [bx,bz]=side(-.109,.076),[sx,sz]=side(-.21,.099);
      this.blob(bx,.31,bz,.053,.06,.044,'#e18a32');
      this.box(sx,.068,sz,.035,.214,.024,'#d4f3fc');
      const [px,pz]=side(0,-.161);
      this.blob(px,.352,pz,.135,.118,.075,'#90461e');
      this.blob(px,.46+bob,pz,.048,.051,.051,'#ffd747');
    }
  }

  render(ctx, game) {
    const d=game.dungeon, w=game.viewportWidth, h=game.viewportHeight;
    if(!w || !h) return;
    const now=performance.now();
    const delta=this.targetAngle-this.angle;
    const blend=1-Math.exp(-Math.min(80,now-(this.lastFrame ?? now-16))/55);
    this.lastFrame=now;
    this.angle=Math.abs(delta)<.001 ? this.targetAngle : this.angle+delta*blend;
    this.sin=Math.sin(this.angle);
    this.cos=Math.cos(this.angle);
    this.cp=Math.cos(game.pitch??Math.PI/6);this.sp=Math.sin(game.pitch??Math.PI/6);
    const key=[game.pitch,game.magnification,w,h,d.width,d.height,this.angle,game.focusHero,game.focusHero?game.playerX:0,game.focusHero?game.playerY:0].join(':');
    if(this.scene !== d || this.key !== key) {
      this.scene=d; this.key=key;
      this.tileElevation=0;
      this.layout(d.width,d.height,w,h);
      const z=game.magnification??(game.focusHero?1:0),p=this.projection;
      p.scale*=1+.6*z;
      if(z>0)Object.assign(p,{wx:p.wx+(game.playerX+.5-p.wx)*z,wz:p.wz+(game.playerY+.5-p.wz)*z,cx:w/2,cy:h/2});
      this.build(game);
      this.tileElevation=null;
      this.staticFaces=this.faces.slice();
    }
    this.faces=[];
    const time=performance.now()/1000;
    const portal=d.portalPos;
    if(d.stamp&&!d.stamp.taken){
      const {x,y}=d.stamp;
      this.cone(x+.5,.06,y+.5,.24,.24,.08,'#ffd050',1);
      this.cone(x+.5,.14,y+.5,.16,0,.37,game.biome.accent,1);
    }
    this.cone(portal.x+.5,0,portal.y+.5,.34,.34,.12,game.biome.portalColor,.85);
    const ring=this.ring(portal.x+.5,.14,portal.y+.5,.22,.22,10);
    this.face(ring,game.biome.portalColor,1.35);
    for(const t of d.traps) if(t.revealed&&!t.triggered){
      this.box(t.x+.06,0,t.y+.06,.88,.093,.88,'#db3824');
      this.box(t.x+.14,.09,t.y+.14,.72,.06,.72,'#452233');
      for(const dx of [.32,.68])for(const dz of [.32,.68])
        this.cone(t.x+dx,.14,t.y+dz,.16,.01,.28,t.data.color,1,5);
    }
    for(const item of d.items) if(!item.collected) {
      const close=item.revealed || Math.hypot(item.x-game.playerX,item.y-game.playerY)<=(game.blindTurns?1.5:2.2);
      if(!close||item.type==='chest'){
        this.box(item.x+.25,0,item.y+.29,.5,.286,.42,item.data.lacquer||'#945035');
        this.box(item.x+.24,.211,item.y+.28,.52,.05,.44,'#ffca53');
      }
      if(close)this.blob(item.x+.5,.375+Math.sin(time*2+item.x)*.035,item.y+.5,.14,.174,.14,item.data.color);
    }
    for(const e of d.enemies) if(!e.dead) this.hero((e.renderX ?? e.x)+.5,(e.renderY ?? e.y)+.5,time,e);
    this.hero(game.renderPlayerX+.5,game.renderPlayerY+.5,time,null);
    for(const key of game.visitedTiles){
      const [x,z]=key.split(',').map(Number);
      const deep=d.visits[z*d.width+x]>=2;
      for(const branch of deep?deepCracks:trailCracks){
        const points=branch.map(([a,b])=>this.project(x+.5+a,.018,z+.5+b));
        this.faces.push({points,deep,stroke:true,depth:this.sin*(x+.5)+this.cos*(z+.5)+.035});
      }
    }
    // Insert the same floor art in the software renderer's painter order.
    if(game.state!=='TITLE_SCREEN'){
      updateFloorLight(this,game,time*1000);
      for(let z=1;z<d.width-1;z++)for(let x=1;x<d.width-1;x++){
        if(d.map[z][x])continue;
        this.tileElevation=d.heights[z][x];
        const points=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>this.project(x+u,.02,z+v));
        this.faces.push({points,ink:[x,z],depth:this.sin*(x+.5)+this.cos*(z+.5)+.04});
      }
      this.tileElevation=null;
    }
    const all=this.staticFaces.concat(this.faces).sort((a,b)=>a.depth-b.depth);
    ctx.save();
    const bg=ctx.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#226b85');bg.addColorStop(.48,'#45d4bd');bg.addColorStop(1,'#146077');
    ctx.fillStyle=bg; ctx.fillRect(0,0,w,h);
    ctx.lineWidth=1.5;
    for(let i=0;i<110;i++){
      const x=w*((i*.618+time*.008)%1),y=h*((i*.3541)%1)+3*Math.sin(time+i);
      ctx.strokeStyle='rgba(191,255,239,'+(.26+.22*Math.sin(time*2.1+i))+')';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4+i%8,y-1);ctx.stroke();
    }
    for(const face of all) {
      ctx.beginPath();
      face.points.forEach((p,i)=>i ? ctx.lineTo(...p) : ctx.moveTo(...p));
      if(face.ink){
        const [x,z]=face.ink,s=this.floorInk.width/d.width,[a,b,,c]=face.points;
        ctx.save();ctx.clip();
        ctx.transform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);
        ctx.drawImage(this.floorInk,x*s,z*s,s,s,0,0,1,1);ctx.restore();
      }else if(face.stroke){
        ctx.lineWidth=Math.max(1,this.projection.scale*(face.deep?.052:.025));
        ctx.strokeStyle='rgba(36,23,28,.72)';ctx.stroke();
      }else{ctx.closePath(); ctx.fillStyle=face.fill; ctx.fill();}
    }
    drawMarkers(ctx,game,(x,y,z)=>this.project(x+.5,y,z+.5));
    for(const ft of game.floatingTexts) {
      const p=this.project(ft.x+.5,.85,ft.y+.5);
      ctx.globalAlpha=Math.max(0,ft.life/ft.maxLife);
      ctx.font='bold 12px sans-serif'; ctx.textAlign='center';
      ctx.fillStyle=ft.color; ctx.shadowColor='#152020'; ctx.shadowBlur=4;
      ctx.fillText(ft.text,...p);
    }
    if(game.blindTurns)curseShade(ctx,game,(x,z)=>this.project(x,0,z));
    ctx.restore();
  }
}

window.RogueWorld3D = RogueWorld3D;

function drawMarkers(ctx,g,project,inWorld=false){
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowBlur=0;
  const d=g.dungeon;
  if(g.state!=='TITLE_SCREEN')paintKey(ctx,g,project,inWorld);
  const target=g.nearbyTrap();
  const wave=Math.sin(performance.now()*.005);
  function outline(x,y,h,r,color,width){
    const corners=[[-r,-r],[r,-r],[r,r],[-r,r]];
    ctx.beginPath();
    for(const [dx,dy] of corners)ctx.lineTo(...project(x+dx,h,y+dy,d.heights[y][x]));
    ctx.closePath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke();
  }
  if(!inWorld){
    ctx.shadowColor='#ffeabe';ctx.shadowBlur=3;
    for(let z=1;z<d.height-1;z++)for(let x=1;x<d.width-1;x++){
      if(d.map[z][x]||d.traps.some(t=>t.revealed&&!t.triggered&&t.x===x&&t.y===z)||d.enemies.some(e=>!e.dead&&e.x===x&&e.y===z))continue;
      const near=Math.abs(g.playerX-x)+Math.abs(g.playerY-z)===1;
      outline(x,z,.025,.474,near?'#95ffe7':'#fff2b36b',near?2:1);
    }
    ctx.shadowBlur=0;
  }
  if(!inWorld)for(const t of d.traps){
    if(!t.revealed||t.triggered)continue;
    const active=t===target;
    ctx.globalAlpha=active?1:t.revealed?.9:.58+.2*wave;
    outline(t.x,t.y,.116,.428,active?'#fff18a':'#ff4525',active?3:1.6);
  }
  ctx.globalAlpha=1;
  if(g.practice?.tile&&!g.turn){
    const [x,z]=g.practice.tile;
    outline(x,z,.05,.41,'#104151',5);
    outline(x,z,.06,.41,'#fff49a',3+wave);
  }
  if(g.routeOn&&g.route?.length>1){
    const path=g.route.map(p=>project(p.x,.052,p.y));
    ctx.beginPath();
    for(const pt of path)ctx.lineTo(...pt);
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle='#462c2480';ctx.lineWidth=5;ctx.stroke();
    ctx.setLineDash([1,8]);ctx.lineDashOffset=-performance.now()*.012;
    ctx.strokeStyle='#fff4ac';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([]);
  }
  for(const e of g.dungeon.enemies){
    if(e.dead||!e.boss&&distance(e,heroPoint(g))>1&&e.hp>=e.maxHp)continue;
    const [x,y]=project(e.renderX,e.boss?2.15:e.data.family==='giant'?1.57:e.data.family==='witch'?1.32:e.data.family==='dragon'?1.34:e.type==='slime'?.9:1.17,e.renderY),count=e.maxHp/20;
    if(e.boss){
      ctx.save();ctx.translate(x,y-21);
      const open=e.swordMark;
      ctx.shadowColor='#152737';ctx.shadowBlur=3;
      ctx.fillStyle=open?'#ffbe47':'#a9edff';ctx.beginPath();
      ctx.moveTo(-42,-7);ctx.lineTo(-28,-7);ctx.lineTo(-29,2);ctx.lineTo(-35,8);ctx.lineTo(-41,2);ctx.fill();
      if(open){
        ctx.beginPath();ctx.moveTo(-33,-8);ctx.lineTo(-37,0);ctx.lineTo(-33,0);ctx.lineTo(-36,8);
        ctx.strokeStyle='#482523';ctx.lineWidth=2;ctx.stroke();
      }
      ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(open?'Vulnerable':'Armored',9,0);
      ctx.restore();
    }
    ctx.font='bold 16px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#2a1324';ctx.shadowBlur=3;
    for(let i=0;i<count;i++){
      const px=x+(i-(count-1)/2)*15;
      ctx.strokeStyle='#ffe8bb';ctx.lineWidth=2;ctx.strokeText('♥',px,y);
      ctx.fillStyle=i*20<e.hp?'#f13550':'#797286';ctx.fillText('♥',px,y);
    }
  }
  ctx.restore();
}

// Cut a cross-shaped opening following the four legal directions in board space.
function curseShade(ctx,g,project){
 const x=g.renderPlayerX,z=g.renderPlayerY;
 ctx.save();ctx.globalAlpha=1;ctx.shadowBlur=0;
 ctx.beginPath();ctx.rect(-10000,-10000,20000,20000);
 const corners=[[0,-1],[1,-1],[1,0],[2,0],[2,1],[1,1],[1,2],[0,2],[0,1],[-1,1],[-1,0],[0,0]];
 corners.forEach(([a,b],j)=>{const p=project(x+a,z+b);if(j)ctx.lineTo(...p);else ctx.moveTo(...p)});
 ctx.closePath();ctx.fillStyle='#09091afc';ctx.fill('evenodd');ctx.restore();
}
