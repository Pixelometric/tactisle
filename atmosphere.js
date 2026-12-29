// Decorative meshes share the landscape's instanced geometry and materials.
class Atmosphere {
  constructor(view,game){
    this.v=view;
    this.id=game.biome.id;
    this.n=game.dungeon.width;
    this.lights=[];
    this.sprites=new Map();
    this.rand=view.random;
    this.p=view.part.bind(view);
    const r=this.rand;
    this.drift=Array.from({length:36},()=>[r(),r(),r(),r()]);
    const [sun,sky,glow,sea]={
      forest:[0xffe1aa,0xd2edff,'#ffda79','#117b89'],
      cave:[0xbdadff,0x859fff,'#59efff','#1e4778'],
      dungeon:[0xffc689,0xb6c2dc,'#ff953e','#2b627c'],
      magma:[0xff9866,0xffafa0,'#ff632e','#395079'],
      desert:[0xffdb94,0xffe6cb,'#ffdf8a','#238b99'],
      tundra:[0xfff5dc,0xc3e2ff,'#bceaff','#448bae']
    }[this.id];
    this.glow=glow;
    view.sea.value.set(sea);
    const world=view.world;
    world.children[0].color.set(sky);
    world.children[1].color.set(sun);
    const rim=new THREE.DirectionalLight(0xb0dfff,.68);
    rim.position.set(4,3,-7);world.add(rim);
    const portal=game.dungeon.portalPos;
    this.beacon=new THREE.PointLight(0x42ffe7,2.1,2.65);
    this.beacon.position.set(portal.x+.5,.53,portal.y+.5);
    world.add(this.beacon);
  }
  prop(x,y,z){
    const r=this.rand,p=this.p,id=this.id;
    const roll=r(),wood='#805232',gold='#ebad54',stone='#807568';
    const box=(a,b,c,w,h,d,color,tilt=0)=>p('box',x+a,y+b,z+c,w,h,d,color,0,0,tilt);
    const pole=(a,b,c,w,h,color)=>p('pole',x+a,y+b,z+c,w,h,w,color);
    if(roll<.16){
      // Hanging lantern with a pitched copper roof.
      pole(-.15,.48,0,.068,.96,wood);
      box(.01,.93,0,.5,.066,.07,wood);
      pole(.14,.815,0,.02,.18,stone);
      box(.14,.65,0,.16,.22,.16,this.glow);
      p('cone',x+.14,y+.81,z,.32,.13,.32,'#744238');
      box(.14,.52,0,.22,.05,.22,wood);
      this.lights.push([x+.14,y+.66,z]);
    }else if(id==='forest'&&roll<.48){
      for(let i=0;i<6;i++){
        const a=r()*.55-.28,b=r()*.52-.26,h=.095+r()*.17;
        pole(a,h/2,b,.052,h,'#eddaaf');
        p('round',x+a,y+h,z+b,.18,.118,.18,i%3?'#d7532b':'#e69b35');
        pole(a,h+.059,b,.042,.012,'#fff4cb');
      }
      p('pole',x-.08,y+.12,z-.2,.21,.67,.21,wood,0,.32,1.57);
    }else if(id==='forest'&&roll<.68){
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5;
        p('rock',x+.28*Math.sin(a),y+.065,z+.28*Math.cos(a),.17,.15,.15,stone);
      }
      for(let j=0;j<3;j++){
        p('pole',x,y+.11,z,.083,.48,.083,wood,0,j*2.1,1.57);
        p('leaf',x+(j-1)*.073,y+.25,z,.14,.34+r()*.18,.18,j===1?'#ffdb53':'#ff5924',0,0,(j-1)*.24);
      }
      this.lights.push([x,y+.31,z]);
    }else if(id==='forest'&&roll<.83){
      for(const k of [-1,1])box(k*.17,.24,0,.56,.046,.65,k===1?'#c76e3c':'#e8ae59',-k*.88);
      for(const k of [-1,1])pole(0,.23,k*.32,.042,.46,wood);
      box(0,.47,0,.055,.06,.79,wood);
    }else if(id==='forest'||id==='dungeon'&&roll<.46){
      for(const a of [-.18,.16]){
        const h=.36+r()*.17;
        pole(a,h/2,0,.31,h,wood);
        for(const b of [.12,.84])pole(a,h*b,0,.335,.042,'#414548');
        pole(a,h,0,.29,.02,'#c58b54');
      }
      box(0,.37,-.25,.07,.74,.07,wood);
      box(0,.68,-.24,.59,.17,.058,'#c18a49',.12);
      box(.01,.69,-.2,.32,.026,.018,'#ffe0a0',.12);
    }else if(id==='desert'){
      if(roll<.62){
        pole(0,.39,0,.19,.78,'#43845a');
        for(const a of [-1,1]){
          box(a*.12,.32,0,.22,.11,.1,'#397754');
          pole(a*.21,.43,0,.105,.26,'#589a55');
          p('leaf',x+a*.21,y+.59,z,.11,.1,.11,'#ec7366');
        }
      }else{
        for(const a of [-.14,.15]){
          p('round',x+a,y+.2,z,.32,.41,.32,'#be6134');
          pole(a,.38,0,.18,.12,'#da8744');pole(a,.44,0,.21,.045,gold);
          pole(a,.465,0,.15,.01,'#552e24');
        }
      }
    }else if(id==='dungeon'){
      const h=.45+r()*.76;
      box(0,.08,0,.58,.16,.58,stone);
      pole(0,h/2+.12,0,.36,h,'#b4a58d');
      box(0,h+.12,0,.53,.11,.53,stone);
      box(0,h+.2,0,.61,.09,.61,'#c0b59c');
      box(0,h*.7,.193,.22,h*.62,.03,'#942e40');
      box(0,h*.7,.214,.055,.11,.02,gold,.7);
    }else if(id==='tundra'&&roll<.6){
      pole(0,.28,0,.16,.56,wood);
      for(let j=0;j<4;j++){
        const w=.89-j*.16;
        p('cone',x,y+.47+j*.22,z,w,.71,w,'#224e53');
        p('cone',x,y+.56+j*.22,z,w*.86,.62,w*.86,'#eaf8ff');
      }
    }else{
      const hot=id==='magma';
      for(let j=0;j<7;j++){
        const a=j*2.4,h=.25+r()*.65,l=j?.245:0;
        const X=x+l*Math.sin(a),Z=z+l*Math.cos(a);
        p('pole',X,y+h/2,Z,.16,h,.16,hot?'#402d34':j%2?'#4576ac':'#599fd0');
        p('cone',X,y+h+.11,Z,.16,.23,.16,hot?'#ff5424':'#83f4ff');
      }
      this.lights.push([x,y+.62,z]);
    }
  }
  detail(x,z){
    const p=this.p,r=this.rand;
    if(this.id==='forest'&&r()<.56)return false;
    const a=x+(r()-.5)*.52,b=z+(r()-.5)*.52;
    if(r()<.42){
      for(let j=0;j<3;j++)p('box',a+j*.09,.017,b,.074,.034,.39,'#956440',0,.13);
    }else{
      for(let i=0;i<7;i++)p('rock',a+r()*.38-.19,.029,b+r()*.34-.17,.05+r()*.1,.067,.1,
        i%3?'#918271':this.glow,0,r()*6);
    }
    return true;
  }
  draw(ctx,g,now){
    const v=this.v,w=v.w,h=v.h,t=now/1000,n=this.n;
    const point=new THREE.Vector3();
    const project=(x,y,z)=>{
      point.set(x,y+ground(g.dungeon,x-.5,z-.5),z).project(v.camera);
      return [(1+point.x)*w/2,(1-point.y)*h/2];
    };
    const scale=Math.min(w,h)/n;
    const halo=(x,y,r,color,strength)=>{
      let sprite=this.sprites.get(color);
      if(!sprite){
        sprite=document.createElement('canvas');
        sprite.width=sprite.height=64;
        const paint=sprite.getContext('2d'),gradient=paint.createRadialGradient(32,32,0,32,32,32);
        gradient.addColorStop(0,color);gradient.addColorStop(.23,color+'80');gradient.addColorStop(1,color+'00');
        paint.fillStyle=gradient;paint.fillRect(0,0,64,64);
        this.sprites.set(color,sprite);
      }
      ctx.globalAlpha=strength;ctx.drawImage(sprite,x-r,y-r,r*2,r*2);
    };
    const ring=(x,z,r,y,color,alpha,width,start=0,end=6.29)=>{
      ctx.beginPath();
      for(let i=0;i<=52;i++){
        const a=start+(end-start)*i/52;
        const xy=project(x+Math.cos(a)*r,y,z+Math.sin(a)*r);
        if(i)ctx.lineTo(...xy);else ctx.moveTo(...xy);
      }
      ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    };
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(const [x,y,z] of this.lights){
      const rim=Math.max(0,(x-n/2)*Math.sin(v.angle)+(z-n/2)*Math.cos(v.angle));
      if(rim>n*.33)continue;
      halo(...project(x,y,z),scale*.47,this.glow,.46+.09*Math.sin(t*5+x));
    }
    for(const item of g.dungeon.items){
      if(item.collected||!item.data.extra)continue;
      for(let i=0;i<3;i++){
        const u=(t*.7+i/3)%1,angle=t*2+i*2.09;
        const [x,y]=project(item.x+.5+.245*Math.cos(angle),.32+.52*u,item.y+.5+.194*Math.sin(angle));
        halo(x,y,scale*.115,'#ffe78e',Math.sin(u*Math.PI));
      }
    }
    const portal=g.dungeon.portalPos,X=portal.x+.5,Z=portal.y+.5;
    const tint=costumes[v.outfit]?.portal||'#39eedd';
    const pulse=g.settings?.reduce?0:Math.sin(t*2.5);
    halo(...project(X,.17,Z),scale*(.88+.04*pulse),tint,.74);
    halo(...project(X,.35,Z),scale*.38,'#bcfff9',.46+.06*pulse);
    if(!g.settings?.reduce){
      for(let j=0;j<8;j++)halo(...project(X,.2+j*.135,Z),scale*(.38-.018*j),tint,.25-.02*j);
      for(let k=0;k<2;k++){
        const u=(t*.75+k*.5)%1;
        ring(X,Z,.23*(1-u*.7),.25+u*.91,'#a6ffed',.65*(1-u),1.6);
      }
    }
    for(let i=0;i<3;i++){
      const a=t*1.85+i*2.094;
      ring(X,Z,.27,.16+.035*Math.sin(t*3),'#8cfff5',.88,2,a,a+1.52);
    }
    for(let i=0;i<14;i++){
      const u=(t*.63+i*.618)%1,a=i*2.4+t*1.2;
      halo(...project(X+.24*Math.cos(a),u*.94,Z+.24*Math.sin(a)),5.5,'#aafffa',Math.sin(u*3.14));
    }
    for(const [a,b,c,d] of this.drift){
      const snow=this.id==='tundra';
      const x=a*n+.27*Math.sin(t*.58+b*12),z=b*n+.16*Math.cos(t*.42+c*14);
      const height=(t*(.13+d*.13)+c)%1;
      const [u,j]=project(x,.14+(snow?1-height:height)*1.82,z);
      const size=1.2+2.8*d;
      halo(u,j,size,snow?'#ffffff':this.glow,Math.sin(height*Math.PI)*.84);
    }
    for(const a of g.particles){
      const u=1-a.life/a.maxLife;
      const [x,y]=project(a.x,.15+u*(1-u)*2.6,a.y);
      const color=/^#[0-9a-f]{6}$/i.test(a.color)?a.color:'#ffebbc';
      halo(x,y,a.size*2.3,color,1-u);
    }
    for(const {e,group} of v.people){
      if(!group.visible)continue;
      const {attack,hit}=v.motion.get(e)||{};
      const {x,z}=group.position;
      if(attack){
        const u=(now-attack.start)/150;
        if(u>=0&&u<1){
          const end=Math.atan2(attack.dz,attack.dx)-1.25+2.6*u;
          for(let i=0;i<5;i++)ring(x,z,.48+i*.023,.48,e?'#ff8452':'#b9fcff',
            Math.sin(Math.PI*u)*(.92-i*.14),2,end-1.13,end);
        }
      }
      if(hit){
        const u=(now-hit.start)/180;
        if(u>=0&&u<1){
          halo(...project(x,.45,z),scale*.44,'#ffb459',(1-u)**3);
          for(let i=0;i<9;i++){
            const a=i*2.4,r=u*(.37+(i%3)*.12);
            const pt=k=>project(x+Math.cos(a)*r*k,.45+Math.sin(a)*r*k,z);
            ctx.beginPath();ctx.moveTo(...pt(.64));ctx.lineTo(...pt(1));
            ctx.lineWidth=2;ctx.strokeStyle='#ffda85';ctx.globalAlpha=1-u;ctx.stroke();
          }
        }
      }
    }
    if(this.scan){
      const u=(now-this.scan.start)/820;
      if(u<1)ring(this.scan.x,this.scan.z,this.scan.radius*u,.11,'#77faff',1-u,3);
      else this.scan=null;
    }
    ctx.restore();
    ctx.save();
    if(!(now<g.cameraActiveUntil)&&g.settings?.quality!=='Low'&&!(g.world3d?.quality<.78)&&w>=760&&globalThis.location&&g.state==='IN_GAME'){ 
      // Blur a quarter-size emission mask only, never read pixels back from WebGL.
      const light=this.bloom??=document.createElement('canvas');
      const bw=Math.ceil(w/4),bh=Math.ceil(h/4);
      if(light.width!==bw||light.height!==bh){light.width=bw;light.height=bh}
      const ink=light.getContext('2d');
      if(this.glowStep!==g.steps||this.glowBoard!==g.dungeon||now-(this.glowAt||0)>65||this.haze?.width!==bw||this.haze?.height!==bh){
      this.glowStep=g.steps;this.glowBoard=g.dungeon;this.glowAt=now;
      ink.clearRect(0,0,bw,bh);
      const dot=(x,z,r,color)=>{
        const [a,b]=project(x+.5,.2,z+.5);
        ink.fillStyle=color;ink.beginPath();ink.arc(a/4,b/4,r,0,Math.PI*2);ink.fill();
      };
      const board=g.dungeon;
      dot(board.portalPos.x,board.portalPos.y,5,'#59ffe9');
      for(const it of board.items)if(!it.collected&&distance(it,heroPoint(g))<=2)dot(it.x,it.y,3,'#ffc257');
      const haze=this.haze??=document.createElement('canvas');
      if(haze.width!==bw||haze.height!==bh){haze.width=bw;haze.height=bh}
      const pass=haze.getContext('2d');
      pass.clearRect(0,0,bw,bh);pass.filter='blur(3px)';pass.drawImage(light,0,0);
      }
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.38;
      ctx.drawImage(this.haze,0,0,w,h);ctx.restore();
    }
    if(g.impactFlash>.01){
      ctx.globalAlpha=g.impactFlash;
      ctx.fillStyle=g.impactFlashColor;ctx.fillRect(0,0,w,h);
    }
    ctx.restore();
  }
}
