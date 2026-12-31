class Diorama extends RogueWorld3D {
  constructor(canvas) {
    super();
    const T=THREE, r=this.r=new T.WebGLRenderer({antialias:window.innerWidth>820,alpha:false});
    this.quality=window.innerWidth<820?.84:1;
    r.domElement.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      this.contextLost=true;
      r.domElement.remove();
    },{once:true});
    this.frameSum=0;this.headroom=0;
    this.frameCount=0;
    r.shadowMap.enabled=true;
    r.shadowMap.autoUpdate=false;
    r.shadowMap.type=T.PCFSoftShadowMap;
    Object.assign(r.domElement.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});
    canvas.before(r.domElement);
    canvas.style.position='relative';
    this.camera=new T.PerspectiveCamera(32,1,.1,180);
    this.ray=new T.Raycaster();
    this.geo={box:new T.BoxGeometry(),rock:new T.DodecahedronGeometry(.5),
      leaf:new T.IcosahedronGeometry(.55,0),round:new T.IcosahedronGeometry(.5,1),
      cone:new T.ConeGeometry(.5,1,7),pole:new T.CylinderGeometry(.45,.5,1,8),
      hoop:new T.TorusGeometry(.4,.055,6,28)};
    miniatureMeshes(T,this.geo);
    this.mat=new T.MeshStandardMaterial({flatShading:true,roughness:.94});
    this.clock={value:0};
    this.trailPlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    const crackMaterial=deep=>{
      const decal=document.createElement('canvas');
      decal.width=decal.height=256;
      const ink=decal.getContext('2d');
      ink.scale(2,2);ink.translate(64,64);
      ink.lineJoin=ink.lineCap='round';
      for(const [offset,color] of [[deep?4:2,deep?'#ffae482e':'rgba(255,232,175,.58)'],[0,deep?'#a7491233':'#b46a2522']]){
        (deep?deepCracks:trailCracks).forEach((branch,i)=>{
          ink.beginPath();
          for(const [x,z] of branch)ink.lineTo(x*128,z*128+offset);
          ink.strokeStyle=color;ink.lineWidth=i?2.5:4;ink.stroke();
        });
      }
      const map=new T.CanvasTexture(decal);
      map.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());
      map.colorSpace=T.SRGBColorSpace;
      return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    };
    this.trailMaterial=crackMaterial(false);
    this.fractureMaterial=crackMaterial(true);
    this.sea={value:new T.Color()};
    this.span={value:8};
    this.shore={value:new T.DataTexture(new Uint8Array(192*192),192,192,T.RedFormat)};
    this.shore.value.minFilter=this.shore.value.magFilter=T.LinearFilter;
    this.geo.tide=this.geo.box;
    this.shadeCanvas=document.createElement('canvas');
    this.shadeCanvas.width=this.shadeCanvas.height=512;
    this.shade={value:new T.CanvasTexture(this.shadeCanvas)};
    this.shade.value.flipY=false;
    // World-space pigment mottling keeps the grain anchored as the camera orbits.
    this.mat.onBeforeCompile=shader=>{
      shader.vertexShader='uniform float seconds; varying vec3 terrainPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        terrainPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        if(instanceColor.g>instanceColor.r*1.13 && instanceColor.g>instanceColor.b*1.4){
          float bend=max(0.,terrainPoint.y-instanceMatrix[3].y);
          terrainPoint.x+=bend*.063*sin(seconds*2.2+terrainPoint.z*1.9+terrainPoint.x);
        }
        vec4 mvPosition=viewMatrix*vec4(terrainPoint,1.);
        gl_Position=projectionMatrix*mvPosition;
      `);
      Object.assign(shader.uniforms,{seconds:this.clock,span:this.span,groundShade:this.shade,sea:this.sea,coastMap:this.shore});
      shader.fragmentShader=`varying vec3 terrainPoint;
        uniform float seconds,span;
        uniform vec3 sea;
        uniform sampler2D groundShade,coastMap;
        float grain(vec2 p){
          vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
          a+=dot(a,a.yzx+33.33);
          return fract((a.x+a.y)*a.z);
        }
        float wash(vec2 p){
          vec2 i=floor(p), f=smoothstep(vec2(0.),vec2(1.),fract(p));
          return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
            mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);
        }
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        #ifdef OPEN_WATER
          vec2 uv=terrainPoint.xz;
          float t=seconds;
          bool pool=terrainPoint.y> -1.;
          float coast=texture2D(coastMap,(uv+4.)/(span+8.)).r*4.;
          float swell=wash(uv*1.36+vec2(.12,-.09)*t);
          float ripples=wash(uv*vec2(4.,8.)+vec2(.27,.34)*t);
          float surf=coast+.23*(swell-.5)+.069*(ripples-.5);
          float shoal=1.-smoothstep(.05,3.8,surf);
          vec3 lagoon=mix(sea*.68,sea*1.95+vec3(.015,.086,.049),shoal);
          if(pool)lagoon=mix(vec3(.018,.31,.36),vec3(.061,.66,.64),1.-smoothstep(.06,1.22,surf));
          float wave=sin(surf*15.-t*1.84+swell*2.2);
          float foam=(.43+.57*ripples)*(1.-smoothstep(.05,1.11,surf))*smoothstep(.81,1.,wave);
          foam+=.47*(1.-smoothstep(.025,.12,surf));
          vec2 flow=uv+vec2(.11,-.055)*t+.2*swell;
          float mesh=sin(flow.x*7.+sin(flow.y*6.+t)) + cos(flow.y*9.+sin(uv.x*6.-t));
          float caustic=pow(max(0.,1.-abs(mesh)*1.9),3.)*shoal;
          float sheen=sin(uv.y*31.+swell*12.+ripples*4.+t*1.74);
          float fleck=wash(uv*vec2(6.,22.)+vec2(t*.42,swell*3.-t*.35));
          float glitter=smoothstep(.71,.98,sheen)*smoothstep(.57,.88,fleck)*smoothstep(.36,.79,swell);
          diffuseColor.rgb=lagoon*(.68+.4*wash(uv*.63)+.23*swell+.09*ripples);
          diffuseColor.rgb+=vec3(.54,.78,.66)*(foam*.83+glitter*.64+caustic*.095);
        #else
        if(terrainPoint.y> -.43 && terrainPoint.y<2.2 && diffuseColor.g>.48 && diffuseColor.g>diffuseColor.r*3.2
           && diffuseColor.b>diffuseColor.r*1.6){
          diffuseColor.rgb+=.34*pow(.5+.5*sin(terrainPoint.y*17.+seconds*6.+terrainPoint.z*18.),6.);
        }
        vec2 uvw=terrainPoint.xz+terrainPoint.y*vec2(.35,1.7);
        float tint=wash(uvw*2.)*.42+wash(uvw*9.)*.28+wash(uvw*40.)*.17+grain(floor(uvw*120.))*.13;
        diffuseColor.rgb*=.68+.56*tint;
        if(terrainPoint.y>=0. && diffuseColor.g>diffuseColor.r*1.22 && diffuseColor.g>diffuseColor.b*1.37){
          float pollen=wash(uvw*36.)*.45+wash(uvw*15.)*.55;
          diffuseColor.rgb*=.68+.64*pollen;
          diffuseColor.rgb+=vec3(.086,.089,.014)*smoothstep(.58,.825,pollen);
        }
        if(terrainPoint.y>=0. && terrainPoint.y<2.4) diffuseColor.rgb*=mix(1.,texture2D(groundShade,terrainPoint.xz/span).r,.46);
        #endif
      `);
    };
    this.botanical=this.mat.clone();
    this.botanical.vertexColors=true;
    this.botanical.onBeforeCompile=this.mat.onBeforeCompile;
    this.ocean=this.mat.clone();
    this.ocean.defines={OPEN_WATER:1};
    this.ocean.onBeforeCompile=this.mat.onBeforeCompile;
    this.geo.soft=new T.SphereGeometry(.5,14,10);
    this.fabric=new T.MeshStandardMaterial({roughness:.75});
    this.colors=new Map();
  }
  part(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0) {
    const t=this.transform??=new THREE.Object3D();
    t.position.set(x,y+(this.baseY||0),z); t.scale.set(w,h,d); t.rotation.set(rx,ry,rz); t.updateMatrix();
    (this.batch[kind]??=[]).push([t.matrix.clone(),color]);
  }
  flush(parent) {
    for(const [kind,list] of Object.entries(this.batch)){
      const material=
        kind==='soft'?this.fabric:kind==='tide'?this.ocean:this.geo[kind].attributes.color?this.botanical:this.mat;
      const m=new THREE.InstancedMesh(this.geo[kind],material,list.length);
      list.forEach(([matrix,color],i)=>{
        if(!this.colors.has(color))this.colors.set(color,new THREE.Color(color));
        m.setMatrixAt(i,matrix);m.setColorAt(i,this.colors.get(color));
      });
      m.castShadow=kind!=='tide'&&kind!=='tuft';m.receiveShadow=true; parent.add(m);
    }
    this.batch={};
  }
  cottage(x,y,z,paint=0) {
    const p=this.part.bind(this);
    const timber='#623b2c',walls=['#ffe2a7','#82c2d1','#fff0d5','#cc8264'];
    const tiles=[['#b74829','#d76531','#ed8842','#c9522e'],['#185947','#298465','#569552','#266c5e'],['#304464','#49587c','#76809a','#364f74'],['#973d28','#d45629','#ee9838','#b14a2d']];
    p('box',x,y+.36,z,.88,.72,.72,walls[paint]);
    for(const k of [-1,1]){
      p('box',x+k*.449,y+.37,z,.04,.45,.38,timber);
      for(const a of [-1,1]){
        p('box',x+k*.475,y+.39,z+a*.08,.03,.29,.126,'#ffe489');
        p('pole',x+k*.45,y+.19,z+a*.47,.045,.42,.045,timber);
      }
      p('box',x+k*.47,y+.32,z,.04,.052,1,timber);
      p('box',x,y+.155,z+k*.47,1,.055,.06,timber);
      for(const a of [-.33,-.22,.22,.33]){
        p('box',x+a,y+.233,z+k*.47,.035,.2,.04,'#a06238');
        p('leaf',x+a,y+.266,z+k*.44,.12,.18,.1,a>0?'#79a346':'#abbe43');
        p('round',x+a,y+.36,z+k*.47,.105,.1,.09,a>0?'#f3866a':'#ffdc75');
      }
      p('box',x,y+.29,z+k*.48,.96,.045,.044,'#bd7b42');
      for(let i=0;i<5;i++)p('box',x+k*.442,y+.75+i*.057,z,.035,.059,.68-i*.137,timber);
    }
    for(const side of [-1,1]){
      p('box',x+side*.4,y+.36,z+.37,.065,.75,.075,'#71412c');
      p('box',x,y+.39,z+side*.365,.29,.32,.035,'#683d30');
      p('box',x,y+.4,z+side*.39,.22,.22,.025,'#ffa646');
      p('box',x,y+.4,z+side*.41,.022,.24,.02,'#69372a');
      for(let i=0;i<5;i++)for(let j=0;j<8;j++){
        p('box',x+(j-3.5)*.14,y+1.04-i*.078,z+side*(.05+i*.105),
          .137,.052,.15,tiles[paint][(i*3+j*7)%4],side*.64);
      }
    }
    p('box',x,y+1.08,z,1.16,.065,.09,tiles[paint][0]);
    p('box',x+.28,y+1,z-.17,.15,.52,.15,'#907058');
    p('box',x+.28,y+1.27,z-.17,.2,.08,.2,'#d1ad85');
    for(let i=0;i<6;i++)p('box',x+(i-2.5)*.16,y+.04,z+.52,.15,.07,.36,'#b07a49');
  }
  build(game) {for(const _ of this.buildSlices(game)){}}
  *buildSlices(game) {
    const T=THREE,d=game.dungeon,n=d.width;
    this.world?.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.figure||o.userData.lane)o.geometry.dispose();if(o.isLight)o.dispose?.()});
    const scene=this.world=new T.Scene();
    this.trail=new T.InstancedMesh(this.trailPlane,this.trailMaterial,n*n);
    this.trail.count=0;
    this.trail.frustumCulled=false;
    this.fractures=new T.InstancedMesh(this.trailPlane,this.fractureMaterial,n*n);
    this.fractures.frustumCulled=false;
    this.fractures.count=0;
    this.lastLanding=-1;
    this.batch={};
    let seed=d.map.flat().reduce((s,t)=>Math.imul(s,31)+t|0,game.level*7141);
    const r=this.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const p=this.part.bind(this);
    scene.background=new T.Color('#95c6bf');
    scene.fog=new T.FogExp2('#aecdc3',.009);
    scene.add(new T.HemisphereLight(0xd5ecff,0x987966,1.47));
    const sun=new T.DirectionalLight(0xffe0a4,3.22);
    sun.position.set(n/2-7,9,n/2+5);sun.target.position.set(n/2,0,n/2);
    sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-n*.81,right:n*.81,top:n*.81,bottom:-n*.81,near:.1,far:40});
    sun.shadow.camera.updateProjectionMatrix();
    const shadow=game.settings?.quality==='Low'||(game.viewportWidth<820&&game.settings.quality==='Auto')?512:1024;
    sun.shadow.mapSize.set(shadow,shadow);sun.shadow.radius=2.4;sun.shadow.normalBias=.016;sun.shadow.bias=-.00018;
    scene.add(sun,sun.target);
    const main=game.biome,guest=main.guest;
    this.hearths=[];this.springs=[];this.groves=[];this.ponds=[];this.falls=[];this.blossoms=[];
    d.sights=new Map();
    const plots=['local','guest','spring','tree','cottage',...['bench','stall','tree','stall','bench'].sort(()=>r()-.5)];
    this.fx=new Atmosphere(this,game);
    this.span.value=n;
    paintShore(d,this.shore.value);
    const shade=this.shadeCanvas.getContext('2d');
    shade.setTransform(512/n,0,0,512/n,0,0);
    shade.fillStyle='white';shade.fillRect(0,0,n,n);
    for(let z=0;z<n;z++)for(let x=0;x<n;x++)if(d.map[z][x]){
      const g=shade.createRadialGradient(x+.5,z+.5,.36,x+.5,z+.5,1.22);
      g.addColorStop(0,'#000c');g.addColorStop(.39,'#0008');g.addColorStop(1,'#0000');
      shade.fillStyle=g;shade.fillRect(x-.75,z-.75,2.5,2.5);
    }
    this.shade.value.needsUpdate=true;
    const colors=miniaturePalettes;
    p('tide',n/2,-1.15,n/2,130,.1,130,'#268e99');
    let homes=0;
    const village=d.layout==='Hill villages'||d.layout==='Courtyards';
    for(let x=0;x<n;x++)for(let z=0;z<n;z++){
      if(z===0)yield;
      const band=(x-n/2)*Math.cos(main.wind)+(z-n/2)*Math.sin(main.wind)+Math.sin(x*.93+z*.7)*1.28;
      const region=band>.45?guest:main,id=region.climate,forest=id==='forest';
      const [floor,edge,cap]=colors[id];
      this.fx.id=id;
      this.baseY=0;
      if(d.water.has(z*n+x)){
        if(x&&z&&x<n-1&&z<n-1)poolTile(this,d,x,z,id);
        continue;
      }
      const X=x+.5,Z=z+.5,wall=d.map[z][x],border=!x||!z||x===n-1||z===n-1;
      this.baseY=d.heights[z][x];
      if(!wall&&d.bridges.has(z*n+x)){
        archBridge(this,d,x,z);continue;
      }
      const index=z*n+x,slot=d.gardens.get(index);
      const lot=d.lots?.get(index),covered=d.occupied?.has(index);
      const y=wall?((covered||slot!==undefined) ? .094 : border ? .125 : .17+r()*.14):0;
      miniatureCliff(this,d,x,z,edge,cap,id,y);
      p('box',X,y-.051,Z,.999,.102,.999,wall?cap:floor);
      if(covered){
        if(lot){
          if(lot.depth===2){
            d.sights.set(slot,main.landmark);
            courtyard(this,main,X+.5,y,Z+.5);
            const hx=X+.94,hz=Z+.97;
            this.hearths.push([hx,this.baseY+y,hz]);
            for(let j=0;j<8;j++)p('rock',hx+.145*Math.cos(j*.785),y+.047,hz+.145*Math.sin(j*.785),.107,.085,.118,'#886d59');
            for(const k of [-1,1])p('box',hx,y+.094,hz,.233,.054,.057,'#613521',0,k*.74);
            p('leaf',hx,y+.165,hz,.159,.259,.155,'#ff9628');
          }else{
            d.sights.set(slot,'Juniper camp');
            camper(this,X+.5,y,Z);
          }
        }
        continue;
      }
      groundCover(this,X,y,Z,id,wall,game.level,slot!==undefined);
      if(!wall){
        for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const rise=d.heights[z+dz][x+dx]-this.baseY;
          if(!d.map[z+dz][x+dx]&&rise>.1){
            for(let j=1;j<=2;j++)p('box',X+dx*(.21+j*.11),rise*j/6,Z+dz*(.21+j*.11),dx?.118:.62,rise*j/3,dz?.118:.62,'#d8b47c');
          }
        }
      }
      if(!wall&&r()<.76){
        // Flowering verges leave the middle of every walking tile clear.
        const side=[[-1,0],[1,0],[0,-1],[0,1]].find(([a,b])=>d.map[z+b][x+a]);
        if(side){
          const [a,b]=side,petals=orchards[id][3];
          for(let j=-1;j<=1;j++){
            const u=X+a*.438+j*b*.133,v=Z+b*.438+j*a*.133;
            p('tuft',u,.001,v,.17,.119+r()*.062,.171,colors[id][j?3:4],0,j);
            p('leaf',u,.068,v,.073,.19,.08,j?'#4c9a4b':'#84b731',0,j,j*.44);
            p('round',u,.14,v,.085,.075,.079,j?petals:'#ffefb5');
            if(!j)p('round',u,.177,v,.048,.042,.048,'#ffae3a');
          }
        }
      }
      if(wall){
        if(slot!==undefined){
          const type=plots[slot%plots.length];
          d.sights.set(slot,({local:main.landmark,guest:guest.landmark,spring:'Lotus spring',tree:'Blossom tree',stall:'Fruit market',bench:'Garden bench',cottage:'Tile cottage'})[type]);
          if(type==='cottage')this.cottage(X,y,Z,Math.floor(r()*4));
          else if(type==='local'&&main.style==='pagoda')teaHouse(this,X,y,Z,.595);
          else garden(this,type==='local'?main:type==='guest'?guest:region,X,y,Z,type);
          continue;
        }
        if(border && homes<(village?3:1)&&z<n*.35&&r()<.13){
          this.cottage(X,y,Z,(game.level+homes++)%4);
          continue;
        }
        const back=z<n*.52, tall=back&&x<n*.88;
        const trees=id==='forest'||id==='tundra'||id==='dungeon';
        if((!border||back)&&r()<(trees?.46:.295)){
          const tone=treeTone(id,r);
          const shape=r()<(id==='tundra'?.74:.21)?'fir':r()<.33?'bonsai':'broad';
          miniatureTree(this,X,y,Z,(tall?1.03:.59)+r()*.32,tone,shape);
          if(this.groves.length<5)this.groves.push([X,this.baseY+y,Z]);
        }else if((!border||back)&&r()<.32)this.fx.prop(X,y,Z);
        else if(id==='tundra'&&back&&r()<.47)alpinePeak(this,X,y,Z,.65+r()*.5);
        else {
          if(r()<.17)lantern(p,X,y,Z,.85);
          for(let j=0;j<3;j++){
            const a=X+r()*.68-.34,b=Z+r()*.68-.34;
            const shrub=r()<.69;
            p(shrub?'bough':'slab'+(j%3),a,y+.081,b,.235+r()*.36,.144+r()*.293,.296+r()*.12,
              shrub?colors[id][3+j%2]:j%2?edge:'#a39a81',.12,r()*5);
          }
        }
      }else if(d.decorTiles.some(t=>t.x===x&&t.y===z)){
        if(this.fx.detail(X,Z))continue;
        for(let i=0;i<4;i++){
          const a=X+r()*.35-.17,b=Z+r()*.35-.17;
          p('pole',a,.07,b,.025,.14,.025,'#557831');
          p('leaf',a,.15,b,.086,.067,.086,i%2?'#fff4bc':'#fa993e');
        }
      }
    }
    this.baseY=0;
    if(game.state==='TITLE_SCREEN'&&!game.pausedRun){
      const a=game.playerX+.85,b=game.playerY+.8,h=d.heights[game.playerY][game.playerX];
      this.hearths.push([a,h,b]);
      for(let i=0;i<8;i++)p('rock',a+.167*Math.cos(i*.785),h+.032,b+.167*Math.sin(i*.785),.133,.092,.132,'#886b4f');
      p('leaf',a,h+.165,b,.17,.227,.158,'#ff8731');
    }
    this.fx.id=main.id;
    this.spritePose=new T.Object3D();
    this.wildlife=new T.InstancedMesh(this.geo.leaf,this.fabric,this.hearths.length*9+this.springs.length*16+this.groves.length*2+this.ponds.length*12+this.falls.length*16+this.blossoms.length*8);
    this.wildlife.count=0;this.wildlife.frustumCulled=false;
    scene.add(this.wildlife);
    this.fx.beacon.position.y+=d.heights[d.portalPos.y][d.portalPos.x];
    yield;
    this.flush(scene);
    laneLight(this,d);
    scene.add(this.trail,this.fractures);
    buildSignals(this);
    this.actors=new T.Group();scene.add(this.actors);
    this.people=null;
    this.motion=new Map();
    this.actorKey='';
  }
  hazard(t){
    const x=t.x+.5,z=t.y+.5;
    const p=(kind,a,h,b,...rest)=>this.part(kind,x+a,h,z+b,...rest);
    if(t.triggered){
      p('box',0,.012,0,.73,.024,.73,'#786b5b');
      for(const k of [-1,0,1])p('box',0,.035,.16*k,.53,.028,.09,'#484140');
      return;
    }
    const color={spike:'#ff3623',poison:'#95eb25',fire:'#ff7425',teleport:'#c457ff',curse:'#fc348c'}[t.type];
    p('box',0,.045,0,.92,.09,.92,'#4a2229');
    p('box',0,.097,0,.81,.035,.81,color);
    p('box',0,.12,0,.68,.045,.68,'#2f222c');
    for(const side of [-1,1]){
      for(const k of [-1,0,1]){
        p('box',.405*side,.121,.22*k,.079,.042,.116,'#ffe06a',0,.32);
        p('box',.22*k,.121,.405*side,.116,.042,.079,'#ffe06a',0,.32);
      }
    }
    if(t.type==='spike'){
      for(const a of [-1,0,1])for(const b of [-1,0,1]){
        p('pole',a*.218,.159,b*.218,.19,.06,.19,'#c52a1d');
        p('cone',a*.218,.30,b*.218,.167,a||b?.31:.51,.167,'#fff5dc');
      }
    }else if(t.type==='poison'){
      p('pole',0,.148,0,.63,.04,.63,'#72bf16');
      for(let j=0;j<5;j++){
        const a=Math.sin(j*2.4)*.19,b=Math.cos(j*2.4)*.19;
        p('pole',a,.22,b,.083,.17,.083,'#ece8ba');
        p('round',a,.305+j*.02,b,.24,.218,.24,'#8ddc23');
        p('rock',a-.04,.387+j*.02,b,.09,.063,.08,'#f2ffa0');
      }
    }else if(t.type==='fire'){
      for(let j=0;j<7;j++){
        const a=Math.sin(j*2.4)*.215,b=Math.cos(j*2.4)*.215;
        p('leaf',a,.257,b,.26,.39,.27,'#ff3b0b',0,0,a*1.4);
        p('cone',a*.84,.37,b*.84,.152,.36,.146,'#ffe53f',0,0,a*1.5);
      }
    }else if(t.type==='teleport'){
      for(let j=0;j<3;j++)p('hoop',0,.18+j*.096,0,.78-j*.19,.78-j*.19,.78-j*.19,j===1?'#f0caff':color,Math.PI/2);
      p('leaf',0,.45,0,.19,.31,.19,'#ffabff');
    }else{
      p('round',0,.236,0,.71,.275,.46,color);
      p('round',0,.295,0,.48,.22,.36,'#fff4be');
      p('round',0,.39,0,.134,.121,.31,'#41173a');
      for(const k of [-1,1])p('cone',.25*k,.29,-.22,.2,.39,.2,'#bd2670',0,0,-k*.34);
    }
  }
  populate(g) {
    const d=g.dungeon,p=this.part.bind(this),T=THREE;
    this.actors.traverse(o=>{if(o.isInstancedMesh)o.dispose()});this.actors.clear();
    const x=d.portalPos.x+.5,z=d.portalPos.y+.5;
    this.baseY=d.heights[d.portalPos.y][d.portalPos.x];
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      p('box',x+.34*Math.cos(a),.056,z+.34*Math.sin(a),.14,.11,.17,'#89705d',0,-a);
    }
    p('pole',x,.07,z,.58,.08,.58,'#43e6df');
    for(const side of [-1,1]){
      const a=x+side*.39;
      p('pole',a,.26,z,.068,.52,.068,'#653d28');
      p('pole',a,.52,z,.16,.08,.16,'#573b36');
      p('leaf',a,.64,z,.14,.3,.14,'#ff7531');
      p('leaf',a,.63,z+.035,.11,.18,.11,'#fff199');
    }
    for(const trap of d.traps){
      if(!trap.revealed)continue;
      this.baseY=d.heights[trap.y][trap.x];
      this.hazard(trap);
    }
    for(const t of d.items)if(!t.collected){
      this.baseY=d.heights[t.y][t.x];
      treasure(this,t,g);
    }
    if(d.stamp&&!d.stamp.taken){
      const {x,y}=d.stamp;
      this.baseY=d.heights[y][x];
      p('pole',x+.5,.05,y+.5,.47,.095,.47,'#6e4323');
      p('hoop',x+.5,.32,y+.5,.52,.52,.52,'#ffdf68');
      p('leaf',x+.5,.32,y+.5,.24,.35,.24,g.biome.accent);
      p('hoop',x+.5,.32,y+.5,.52,.52,.52,'#ffdf68',0,Math.PI/2);
    }
    if(d.field?.kind===8&&d.field.pads.length&&!d.field.used.length){
      const i=d.field.pads[0],a=i%d.width,b=Math.floor(i/d.width);
      this.baseY=d.heights[b][a];
      p('round',a+.5,.216,b+.5,.36,.38,.34,'#4aa099');
      p('round',a+.5,.453,b+.5,.36,.335,.36,'#ffd495');
      p('pole',a+.5,.618,b+.5,.5,.072,.5,'#ffb936');
      for(const k of [-1,1])p('round',a+.5+k*.063,.478,b+.66,.033,.05,.039,'#362638');
    }
    this.baseY=0;
    this.flush(this.actors);
    if(!this.people)this.people=[makeFigure(this,null)];
    for(const e of d.enemies)if(!e.dead&&!this.people.some(p=>p.e===e))this.people.push(makeFigure(this,e));
  }
  cue(e,name,dx,dz,delay=0){
    this.motionUntil=performance.now()+delay+330;
    if(!this.motion)return;
    const state=this.motion.get(e)||{};
    state[name]={start:performance.now()+delay,dx,dz};
    this.motion.set(e,state);
  }
  strike(e,dx,dz){this.cue(e,'attack',dx,dz)}
  impact(e,dx,dz,delay){this.cue(e,'hit',dx,dz,delay)}

  animate(g,now){
    animateGardens(this,now*.001);
    for(const {e,group,bird,torso,hip,legs,knees,arms,eyes,head,wings,phase} of this.people){
      const {attack,hit}=this.motion.get(e)||{};
      const progress=(event,ms)=>event?Math.min(1,Math.max(0,(now-event.start)/ms)):1;
      const swing=progress(attack,188),hurt=progress(hit,175);
      const fall=e?.dead?progress(hit,325):0;
      group.visible=fall<1;
      if(!group.visible)continue;
      const t=now*.001+phase,breath=Math.sin(t*3.1);
      const step=e?e.moveProgress:g.moveProgress;
      const stride=Math.sin(2*Math.PI*step);
      // Accelerate into contact, then ease back before another strike.
      const thrust=.5-.5*Math.cos(Math.PI*(swing<.29?swing/.29:(1-swing)/.71));
      const recoil=Math.sin(Math.PI*hurt)*(1-hurt);
      const offset=axis=>thrust*.27*(attack?.[axis]||0)+recoil*.23*(hit?.[axis]||0);
      const slime=e?.type==='slime',ghost=e?.type==='shadow';
      const glide=ghost ? .078+.032*Math.sin(t*3.4) : 0;
      group.position.set((e?e.renderX:g.renderPlayerX)+.5+offset('dx'),
        ground(g.dungeon,e?e.renderX:g.renderPlayerX,e?e.renderY:g.renderPlayerY)+glide+.17*Math.sin(fall*Math.PI),(e?e.renderY:g.renderPlayerY)+.5+offset('dz'));
      if(!e&&g.collapse){
        const fallTime=g.settings.reduce?1:Math.min(1,(now-g.collapse.at)/600);
        group.position.y-=3*fallTime*fallTime;group.visible=fallTime<1;
      }
      const idle=this.angle+(e?-.19:.21);
      const aim=attack?Math.atan2(attack.dx,attack.dz):idle;
      const dx=e?e.targetX-e.fromX:g.targetPlayerX-g.fromPlayerX;
      const dz=e?e.targetY-e.fromY:g.targetPlayerY-g.fromPlayerY;
      const facing=attack&&attack.start>=(group.userData.walkStart||0)?aim:dx||dz?Math.atan2(dx,dz):idle;
      const heading=step<1||now-(group.userData.walkStart||0)<660||now-(attack?.start||0)<760?facing:idle;
      if(step<1)group.userData.walkStart=now;
      const yaw=heading+Math.atan2(Math.sin(aim-heading),Math.cos(aim-heading))*Math.min(1,thrust*2);
      const turn=yaw-group.rotation.y;
      group.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*
        (group.userData.tick ? 1-Math.exp(-(now-group.userData.tick)/(step<1||thrust>.1?28:140)) : 1);
      group.userData.tick=now;
      group.rotation.z=fall*1.65+recoil*.19;
      if(e?.boss){
        group.scale.setScalar(1.56*(1-fall*fall)*(1+.024*breath));
        group.rotation.x=.1*stride+.21*thrust-.15*recoil;
        continue;
      }
      const stature=!e ? .865:e.data.family==='giant'?1.29:e.data.family==='dragon'?1.04:slime?.677:ghost?.794:e.type==='demon'?.921:.884;
      const size=stature*(1-fall*fall);
      const squash=(slime?.04:.009)*breath+.13*recoil;
      group.scale.set(size*(1+squash),size*(1-squash),size*(1+squash));
      // Bend the knees after a lethal hit. Collapse has its own fall.
      const down=!e&&!g.collapse&&g.state==='GAME_OVER'&&g.defeatAt!=null
        ?Math.max(0,Math.min(1,(now-g.defeatAt-100)/630)):0;
      const kneel=down*down*(3-2*down);
      torso.position.y=hip*Math.cos(.98*kneel)+.004*breath-.01*stride*stride-.016*thrust;
      torso.rotation.x=.23*thrust-.29*recoil+(e?.warning?-.22:!e&&g.hp<=30?.12+.04*breath:0);
      torso.rotation.y=(e?-.44:.53)*thrust+.08*stride;
      if(!e&&g.celebrateUntil>now&&!g.settings?.reduce){
        const cheer=Math.sin(Math.PI*(g.celebrateUntil-now)/540);
        torso.position.y+=.028*cheer;head.rotation.z=.15*cheer;
      }else if(!e)head.rotation.z=0;
      if(bird){
        bird.position.y=.145+.006*Math.sin(5*t)+.016*Math.abs(stride)-.028*recoil;
        bird.rotation.y=.4*Math.sin(t*2.4);
        bird.rotation.z=.16*Math.sin(t*3.15);
      }
      head.rotation.y=.13*Math.sin(t*1.65)*(1-thrust);
      if(!e&&step===1)head.rotation.y+=Math.max(0,Math.sin(t*.72)-.75)*1.8;
      torso.rotation.x+=kneel*.55;
      head.rotation.x=-.28+.038*breath-.12*recoil+.087*thrust+kneel*.52;
      for(let j=0;j<wings.length;j++)wings[j].rotation.z=(j?1:-1)*(.29+.47*Math.sin(t*6.8));
      eyes.scale.y=1-.92*Math.max(0,1-Math.abs(t%3.65-2.79)/.085);
      for(let i=0;i<2;i++){
        const sign=i?1:-1;
        const leg=legs[i],swingPhase=sign*stride;
        const lift=Math.max(0,swingPhase);
        const bend=.54*lift+.12*thrust+1.96*kneel;
        leg.rotation.x=-swingPhase*.49-bend*.5;
        knees[i].rotation.x=bend;
        const shin=leg.rotation.x+bend;
        // Keep the supporting sole on the ground during each half-stride.
        leg.position.y=hip*.5*(Math.cos(leg.rotation.x)+Math.cos(shin))
          +Math.max(0,.115*Math.sin(shin),-.061*Math.sin(shin))+.036*lift;
        arms[i].rotation.x=swingPhase*.36+.045*breath-(e?1.08:i?.38:1.54)*thrust;
        arms[i].rotation.z=sign*((!e&&g.celebrateUntil>now&&!g.settings?.reduce?Math.sin(Math.PI*(g.celebrateUntil-now)/540)*.9:0)+.075+.05*breath+.24*recoil);
      }
    }
  }
  pick(x,y,d) {
    this.ray.setFromCamera({x:2*x/this.w-1,y:1-2*y/this.h},this.camera);
    const {origin,direction}=this.ray.ray;
    let best=Infinity,result=null;
    for(let z=0;z<d.height;z++)for(let x=0;x<d.width;x++){
      const t=(d.heights[z][x]-origin.y)/direction.y;
      if(!d.water.has(z*d.width+x)&&t>0&&t<best&&Math.floor(origin.x+t*direction.x)===x&&Math.floor(origin.z+t*direction.z)===z){
        best=t;result={x,y:z};
      }
    }
    return result;
  }
  render(ctx,g) {
    const d=g.dungeon,w=g.viewportWidth,h=g.viewportHeight,n=d.width;
    if(!w||!h)return;
    const now=performance.now(),da=this.targetAngle-this.angle;
    this.angle+=Math.abs(da)<.001?da:da*(1-Math.exp(-Math.min(80,now-(this.lastFrame??now-16))/55));
    this.lastFrame=now;
    const appearance=g.settings?.outfit||'Sunrise';
    const fresh=d!==this.scene||appearance!==this.outfit||this.detail!==g.settings?.quality;
    this.detail=g.settings?.quality;
    this.outfit=appearance;
    if(fresh){this.scene=d;this.build(g)}
    const sense=t=>t.revealed||Math.hypot(t.x-g.playerX,t.y-g.playerY)<=(g.blindTurns?1.5:g.perks.includes('Keen eye')?4.4:2.2);
    let opening=false;
    for(const t of d.items)if(!t.collected&&t.type==='chest'&&sense(t)){
      if(t.openedAt==null){t.openedAt=now;if(g.state==='IN_GAME')audioCue(g,320,.09)}
      const progress=g.settings?.reduce?1:Math.min(1,(now-t.openedAt)/220);
      opening ||=progress<1;t.lid=progress;
    }
    const key=(d.field?.used.length||0)+"/"+Number(!!d.stamp?.taken)+":"+d.items.map(t=>t.collected?2:+sense(t)).join('')+'/'+d.traps.map(t=>t.revealed?t.triggered?2:1:0).join('')+'|'+d.enemies.length;
    const changed=fresh||key!==this.actorKey||opening||this.wasOpening;
    this.wasOpening=opening;
    if(changed||this.stepTurn!==g.steps||this.laneBusy!==!!g.turn||this.lessonStep!==g.practice?.index){
      this.lessonStep=g.practice?.index;
      this.stepTurn=g.steps;this.laneBusy=!!g.turn;
      this.updateSteps(g);
    }
    if(changed){this.populate(g);this.actorKey=key}
    const elapsed=now-(this.sampleTime??now);
    this.sampleTime=now;
    // Drop resolution promptly under load and recover slowly to avoid reallocating every second.
    if(g.state==='IN_GAME'&&g.settings.quality==='Auto'&&elapsed>0&&elapsed<200){
      this.frameSum+=elapsed;
      if(++this.frameCount>=24){
        const avg=this.frameSum/this.frameCount,cap=g.settings.fps==='30';
        if(avg>(cap?38:26)){
          this.quality=Math.max(.52,this.quality-(avg>43?.16:.08));this.headroom=0;
        }else if(avg<(cap?34:18)&&++this.headroom>=8){
          this.quality=Math.min(1,this.quality+.04);this.headroom=0;
        }else if(avg>=(cap?34:18))this.headroom=0;
        this.frameCount=this.frameSum=0;
      }
    }
    if(g.settings?.quality&&g.settings.quality!=='Auto')this.quality=({High:1,Low:.58,Medium:.8})[g.settings.quality];
    if(w!==this.w||h!==this.h||this.appliedQuality!==this.quality){
      this.w=w;this.h=h;this.appliedQuality=this.quality;
      const ratio=Math.min(devicePixelRatio,w<820&&g.settings.quality==='Auto'?1:1.25,Math.sqrt(1800000/(w*h)))*this.quality;
      this.r.setDrawingBufferSize(w,h,ratio);
    }
    const cam=this.camera;
    const lobby=g.state==='TITLE_SCREEN',stacked=w/h<.96;
    cam.aspect=w/h;
    // Glide from the center of the chart to the home screen without a scene swap.
    const left=lobby?Math.max(0,(g.introUntil||0)-now):0;
    const fade=Math.min(1,left/1450),intro=fade*fade*(3-2*fade);
    if(lobby)cam.setViewOffset(w,h,stacked?0:-w*.195*(1-intro),h*((stacked?.167:0)*(1-intro)-(stacked?.042:.009)*intro),w,h);
    else if(g.practice&&matchMedia('(max-height: 500px) and (orientation: landscape)').matches)cam.setViewOffset(w,h,w*.058,0,w,h);
    else if(cam.view?.enabled)cam.clearViewOffset();
    cam.updateProjectionMatrix();
    const pitch=lobby?.826-.19*intro:(g.pitch??.745);
    const overheadFit=n*2.87/Math.min(cam.aspect,1);
    const baseFit=n*Math.max(2.36,2.54/cam.aspect);
    const overview=baseFit+(overheadFit-baseFit)*Math.max(0,(pitch-.745)/(Math.PI/2-.745));
    const ending=g.state==='GAME_OVER'&&g.defeatAt!=null;
    const focus=ending?Math.min(1,(now-g.defeatAt)/920):0;
    const normalZoom=g.magnification??(g.focusHero?1:0);
    const follow=lobby?0:normalZoom+Math.max(0,1-normalZoom)*focus*focus*(3-2*focus);
    const blend=1-Math.exp(-Math.min(70,elapsed)/90);
    const zoom=this.zoom=fresh?follow:(this.zoom??0)+(follow-(this.zoom??0))*blend;
    const homeFit=Math.max(2.39,stacked?2.75/cam.aspect:3.98/cam.aspect,stacked?5.04:0);
    const approach=Math.max(homeFit,3.76)+.58*Math.min(1,left/5000);
    const radius=lobby?n*(homeFit+(approach-homeFit)*intro):overview+(Math.min(overview*.78,Math.max(8.3,7.6/cam.aspect))-overview)*zoom;
    const focusX=g.renderPlayerX+.5,focusZ=g.renderPlayerY+.5;
    this.panX=fresh?focusX:this.panX+(focusX-this.panX)*blend;
    this.panZ=fresh?focusZ:this.panZ+(focusZ-this.panZ)*blend;
    const tracking=lobby?0:Math.max(0,Math.min(zoom,1));
    const cx=n/2+(this.panX-n/2)*tracking,cz=n/2+(this.panZ-n/2)*tracking;
    const center=d.centerY+(ground(d,this.panX-.5,this.panZ-.5)-d.centerY+.26)*tracking;
    const flat=radius*Math.cos(pitch);
    cam.up.set(-Math.sin(this.angle)*Math.sin(pitch),Math.cos(pitch),-Math.cos(this.angle)*Math.sin(pitch));
    cam.position.set(cx+flat*Math.sin(this.angle),radius*Math.sin(pitch)+center,cz+flat*Math.cos(this.angle));
    cam.lookAt(cx,center,cz);cam.updateMatrixWorld();
    this.animate(g,now);
    this.clock.value=now*.001;
    this.fx.beacon.intensity=1.4+.34*Math.sin(now*.004);
    // Shadows follow turns at a lower cadence. Always bake the final resting pose.
    const travelling=g.moveProgress<1||g.turn?.actor?.moveProgress<1;
    const moving=travelling||now<(this.motionUntil||0);
    this.r.shadowMap.needsUpdate=changed||(this.wasMoving&&!moving)||
      (travelling&&now-(this.lastShadow||0)>=(this.quality<.85?150:90));
    if(this.r.shadowMap.needsUpdate)this.lastShadow=now;
    this.wasMoving=moving;
    // Rebatch only on arrival, including repeat visits where the set size stays fixed.
    if(!g.isSliding&&this.lastLanding!==d.landings){
      this.lastLanding=d.landings;
      this.trail.count=this.fractures.count=0;
      const matrix=new THREE.Matrix4();
      for(const key of g.visitedTiles){
        const [x,z]=key.split(',').map(Number),i=z*n+x;
        const layer=d.visits[i]>=2?this.fractures:this.trail;
        const turn=((x*7+z*3+x*z)%4)*Math.PI/2;
        const height=d.bridges.has(i)?.056:d.traps.some(t=>t.triggered&&t.x===x&&t.y===z)?.052:.018;
        matrix.makeRotationY(turn).setPosition(x+.5,d.heights[z][x]+height,z+.5);
        layer.setMatrixAt(layer.count++,matrix);
      }
      this.trail.instanceMatrix.needsUpdate=this.fractures.instanceMatrix.needsUpdate=true;
    }
    this.floorLayer.visible=!lobby;
    if(!lobby&&updateFloorLight(this,g,now))this.floorPaint.map.needsUpdate=true;
    signals(this,g,now);
    this.r.render(this.world,cam);
    ctx.clearRect(0,0,w,h);ctx.save();ctx.textAlign='center';ctx.font='bold 14px sans-serif';ctx.shadowColor='#17212b';ctx.shadowBlur=4;
    if(lobby){ctx.restore();return}
    this.fx.draw(ctx,g,now);
    const marker=new THREE.Vector3();
    drawMarkers(ctx,g,(x,y,z,base)=>{
      const v=marker.set(x+.5,y+(base??ground(d,x,z)),z+.5).project(cam);
      return [(v.x+1)*w/2,(1-v.y)*h/2];
    },true);
    for(const ft of g.floatingTexts){
      const v=new THREE.Vector3(ft.x,1+ground(d,ft.x-.5,ft.y-.5),ft.y).project(cam);
      ctx.fillStyle=ft.color;ctx.globalAlpha=Math.max(0,ft.life/ft.maxLife);ctx.fillText(ft.text,(v.x+1)*w/2,(1-v.y)*h/2);
    }
    if(g.blindTurns)curseShade(ctx,g,(x,z)=>{
      const v=marker.set(x,ground(d,g.playerX,g.playerY)+.04,z).project(cam);
      return [(v.x+1)*w/2,(1-v.y)*h/2];
    });
    ctx.restore();
  }
}


// A two-pass distance field follows every shoreline and flows under bridges.
// Bake once per island so the waves need only one texture lookup per pixel.
function paintShore(d,texture){
  const {data,width}=texture.image,n=d.width,scale=(n+8)/width;
  const stride=255*scale/4,diag=stride*Math.SQRT2;
  const field=new Float32Array(data.length);
  for(let j=0;j<width;j++){
    const z=((j+.5)*scale|0)-4;
    for(let i=0;i<width;i++){
      const x=((i+.5)*scale|0)-4,k=j*width+i,index=z*n+x;
      if(x>=0&&x<n&&z>=0&&z<n&&!d.water.has(index)&&!d.bridges.has(index))continue;
      let v=255;
      if(i)v=field[k-1]+stride;
      if(j){
        if(field[k-width]+stride<v)v=field[k-width]+stride;
        if(i&&field[k-width-1]+diag<v)v=field[k-width-1]+diag;
        if(i+1<width&&field[k-width+1]+diag<v)v=field[k-width+1]+diag;
      }
      field[k]=v;
    }
  }
  for(let k=field.length-1;k>=0;k--){
    const i=k%width;
    let v=field[k];
    if(i+1<width&&field[k+1]+stride<v)v=field[k+1]+stride;
    if(k+width<field.length){
      if(field[k+width]+stride<v)v=field[k+width]+stride;
      if(i&&field[k+width-1]+diag<v)v=field[k+width-1]+diag;
      if(i+1<width&&field[k+width+1]+diag<v)v=field[k+width+1]+diag;
    }
    field[k]=v;
    const sample=v-stride*.5;
    data[k]=sample>255?255:sample<0?0:sample;
  }
  texture.needsUpdate=true;
}

// One transparent pass follows only playable terrain. Outer banks get a soft
// illuminated lip, shared edges a faint seam, and legal next steps a brighter inset.
function laneLight(view,d){
  const T=THREE,n=d.width,positions=[],tex=[],edges=[],cells=[],faces=[];
  for(let z=1;z<n-1;z++)for(let x=1;x<n-1;x++){
    if(d.map[z][x])continue;
    const base=positions.length/3;
    const y=d.heights[z][x]+(d.bridges.has(z*n+x)?.052:.012);
    const sides=[d.map[z][x-1],d.map[z][x+1],d.map[z-1][x],d.map[z+1][x]];
    cells.push([x,z,y]);
    for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]]){
      positions.push(x+u,y,z+v);tex.push(u,v);edges.push(...sides);
    }
    faces.push(base,base+1,base+2,base,base+2,base+3);
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  mesh.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  mesh.setAttribute('bank',new T.Float32BufferAttribute(edges,4));
  const weights=new T.Float32BufferAttribute(new Float32Array(cells.length*4),1);
  mesh.setAttribute('stepLight',weights);
  mesh.setIndex(faces);
  view.lanePaint??=new T.ShaderMaterial({
    transparent:true,depthWrite:false,extensions:{derivatives:true},
    vertexShader:`
      attribute vec4 bank;
      attribute float stepLight;
      varying vec2 tile;
      varying float live;
      varying vec4 rim;
      void main(){
        tile=uv;live=stepLight;rim=bank;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 tile;
      varying float live;
      varying vec4 rim;
      void main(){
        vec2 px=max(fwidth(tile),vec2(.0001));
        vec4 edge=vec4(tile.x,1.-tile.x,tile.y,1.-tile.y);
        vec4 width=px.xxyy;
        vec4 dist=edge/width;
        if(live< -4.5){
          float border=min(min(edge.x,edge.y),min(edge.z,edge.w));
          float distRed=abs(border-.042);
          float core=1.-smoothstep(.55,1.6,distRed/max(fwidth(border),.001));
          float bloom=exp(-distRed*18.);
          gl_FragColor=vec4(1.,.54,.09,max(.22*core,.12*bloom));
          return;
        }
        if(live< -1.5){
          float border=min(min(edge.x,edge.y),min(edge.z,edge.w));
          float d=abs(border-(live< -3.5?.082:.064))/max(fwidth(border),.001);
          float center=1.-smoothstep(.65,1.58,d);
          vec3 ink=live< -2.5?vec3(1.,.948,.42):vec3(1.,.24,.06);
          gl_FragColor=vec4(mix(vec3(.18,.095,.043),ink,center),.92*(1.-smoothstep(1.06,2.23,d)));
          return;
        }
        vec4 glow=live<0.?vec4(0.):max(rim*.77,vec4(live));
        vec4 line=1.-smoothstep(vec4(.1),vec4(1.16),abs(dist-.034/width));
        vec4 gleam=glow*(.74*line+.39*exp(-edge*17.));
        float light=max(max(gleam.x,gleam.y),max(gleam.z,gleam.w));
        float joint=min(min(dist.x,dist.y),min(dist.z,dist.w));
        float shade=.38*(1.-smoothstep(.0,1.25,joint));
        vec3 tint=mix(vec3(1.,.975,.786),vec3(.48,1.,.91),max(0.,live));
        gl_FragColor=vec4(mix(vec3(.09,.185,.18),tint,light/(light+shade+.001)),min(.93,light+shade));
      }`
  });
  const light=new T.Mesh(mesh,view.lanePaint);
  light.renderOrder=1;light.userData.lane=true;
  view.world.add(light);
  // Separate quads follow the terrain steps. Opaque scenery and actors occlude them
  // through the normal depth test, even at oblique camera angles.
  if(!view.floorPaint){
    view.floorInk=document.createElement('canvas');
    const map=new T.CanvasTexture(view.floorInk);
    map.flipY=false;map.colorSpace=T.SRGBColorSpace;
    map.generateMipmaps=false;map.minFilter=T.LinearFilter;
    view.floorPaint=new T.MeshBasicMaterial({map,transparent:true,depthTest:true,depthWrite:false,toneMapped:false});
  }
  const floor=new T.BufferGeometry(),coords=[],vertices=[];
  for(const [x,z,y] of cells){
    for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]]){
      vertices.push(x+u,y+.01,z+v);coords.push((x+u)/n,(z+v)/n);
    }
  }
  floor.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  floor.setAttribute('uv',new T.Float32BufferAttribute(coords,2));floor.setIndex(faces);
  const layer=view.floorLayer=new T.Mesh(floor,view.floorPaint);
  layer.renderOrder=2;layer.userData.lane=true;view.world.add(layer);
  view.updateSteps=g=>{
    const blocked=new Set(),danger=new Set(),near=g.nearbyTrap();
    const target=g.practice?.tile;
    for(const t of d.traps)if(t.revealed&&!t.triggered)danger.add(t.y*n+t.x);
    for(const e of d.enemies)if(!e.dead)blocked.add(e.y*n+e.x);
    for(let i=0;i<cells.length;i++){
      const [x,z,y]=cells[i],next=Math.abs(g.playerX-x)+Math.abs(g.playerY-z)===1;
      const active=danger.has(z*n+x);
      const teaching=target&&target[0]===x&&target[1]===z&&!g.turn;
      const power=breaksOnEntry(g,z*n+x)?-5:teaching?-4:active?(near?.x===x&&near.y===z?-3:-2):blocked.has(z*n+x)?-1:next?.9:.126;
      const spent=d.traps.some(t=>t.triggered&&t.x===x&&t.y===z);
      for(let j=i*4;j<i*4+4;j++){
        mesh.attributes.position.setY(j,active?y+.129:y);
        floor.attributes.position.setY(j,y+(spent?.042:.01));
      }
      weights.array.fill(power,i*4,i*4+4);
    }
    floor.attributes.position.needsUpdate=true;
    mesh.attributes.position.needsUpdate=true;
    weights.needsUpdate=true;
  };
}
