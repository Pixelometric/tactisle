// Small articulated models. Bake coloured shapes into one indexed mesh per moving
// joint so layered costumes don't require separate draw calls for every detail.
function figureMaterial(T){
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.69});
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=vec3(.17,.124,.073)*velvet;
      #include <opaque_fragment>
    `);
  };
  return material;
}

function figureBuilder(T,material){
  const colors=new Map(),pos=[],rgb=[],indices=[];
  const tr=new T.Matrix4(),rotation=new T.Quaternion(),v=new T.Vector3(),axis=new T.Vector3();
  const euler=new T.Euler();
  function color(hex){
    if(!colors.has(hex))colors.set(hex,new T.Color(hex));
    return colors.get(hex);
  }
  // A short profile revolved about the vertical axis. All dimensions are local.
  function lathe(x,y,z,width,depth,profile,paint,tilt=0,roll=0,sides=12){
    const offset=pos.length/3;
    const c=color(paint);
    rotation.setFromEuler(euler.set(tilt,0,roll));
    tr.compose(v.set(x,y,z),rotation,axis.set(width,1,depth));
    for(let j=0;j<profile.length;j++){
      const [h,r,tint=1]=profile[j];
      for(let i=0;i<sides;i++){
        const a=i*Math.PI*2/sides;
        v.set(r*Math.cos(a),h,r*Math.sin(a)).applyMatrix4(tr);
        pos.push(v.x,v.y,v.z);rgb.push(c.r*tint,c.g*tint,c.b*tint);
        if(!j)continue;
        const k=offset+(j-1)*sides+i,l=offset+(j-1)*sides+(i+1)%sides;
        indices.push(k,k+sides,l,l,k+sides,l+sides);
      }
    }
  }
  function oval(x,y,z,w,h,d,c,tilt=0,roll=0){
    const size=Math.max(w,h,d),n=size>.36?10:size>.12?7:5,profile=[];
    for(let j=0;j<=n;j++){
      const a=Math.PI*(j/n-.5);
      profile.push([h*.5*Math.sin(a),.5*Math.cos(a),.79+.33*j/n]);
    }
    lathe(x,y,z,w,d,profile,c,tilt,roll,n*2);
  }
  // Tapered curved locks, embroidery, beaks, horns and blades.
  function sweep(points,radii,paint,flat=1,sides=7){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const n=(points.length-1)*3,c=color(paint),off=pos.length/3;
    const dir=new T.Vector3(),normal=new T.Vector3(),up=new T.Vector3(0,0,1),other=new T.Vector3();
    for(let j=0;j<=n;j++){
      const t=j/n,idx=Math.min(radii.length-2,Math.floor(j/3));
      const r=radii[idx]+(radii[idx+1]-radii[idx])*(j/3-idx);
      path.getPoint(t,v);path.getTangent(t,dir);
      if(Math.abs(dir.z)>.98)up.set(0,1,0);
      normal.crossVectors(dir,up).normalize();
      other.crossVectors(dir,normal).normalize();
      for(let i=0;i<sides;i++){
        const a=i*2*Math.PI/sides,u=r*Math.cos(a),q=r*Math.sin(a)*flat;
        pos.push(v.x+normal.x*u+other.x*q,v.y+normal.y*u+other.y*q,v.z+normal.z*u+other.z*q);
        const f=.95+.09*Math.sin(a);
        rgb.push(c.r*f,c.g*f,c.b*f);
        if(j){
          const k=off+(j-1)*sides+i,l=off+(j-1)*sides+(i+1)%sides;
          indices.push(k,l,k+sides,l,l+sides,k+sides);
        }
      }
    }
  }
  function joint(parent,x,y,z){
    const bone=new T.Group();
    bone.position.set(x,y,z);
    if(pos.length){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.setIndex(indices);geo.computeVertexNormals();geo.translate(-x,-y,-z);
      const mesh=new T.Mesh(geo,material);
      mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.figure=true;
      bone.add(mesh);
      pos.length=rgb.length=indices.length=0;
    }
    parent.add(bone);
    return bone;
  }
  return {oval,sweep,lathe,joint};
}

function guardianPalette(e){
  if(!e)return {face:'#ffbc85',hair:'#863119',coat:'#ffedbf',trim:'#09615f',scarf:'#ff6920',iris:'#be6b1e'};
  const family=e.data.family,species=e.data.name;
  const palettes={
    thief:['#fbab7b','#4d272b','#802d3b','#882538','#ffbd44'],
    shade:['#98befc','#372652','#492074','#8f64cb','#91ffff'],
    knight:['#efac8b','#26344a','#41607d','#c5e0e4','#76cfff'],
        dragon:['#ff9f60','#862534','#842442','#ed4937','#ffdf3d'],
    witch:['#e7bcac','#371746','#441964','#ad54c6','#8cfcca'],
    skeleton:['#fff3d2','#302e40','#30384a','#ded6b8','#ff694d'],
    giant:['#8aa494','#394455','#324a54','#667c79','#ffe862'],
    element:['#b0ffff','#164782','#08689f','#22dcff','#5df7cd'],
    flame:['#ffcc57','#912047','#b82b19','#ff6b1f','#fffc90'],
    wing:['#ffe6af','#25304b','#463475','#9a85cf','#7fdaff'],
    paw:['#ffd59a','#a63e23','#693145','#f37931','#92bd41'],
    horn:['#ebad77','#572d36','#79364a','#bd7535','#ffc82f'],
    scale:['#a2e2af','#115564','#125262','#37b595','#fad243']
  };
  const [face,hair,coat,trim,iris]=palettes[family]||palettes.paw;
  const snow=/Snow|Ice|Glacier|Frost|Polar|Arctic/.test(species);
  const fur=/Tiger|Lion|Jaguar|Leopard|Cheetah|Lynx/.test(species)?'#eda03c':
    /Bear|Marmot|Moose|Bison|Badger/.test(species)?'#985338':
    /Otter|Seal|Wolf|Hare/.test(species)?'#728da1':
    /Magpie|Raven|Bat|Condor/.test(species)?'#324056':
    /Toucan|Peacock|Trogon|Gecko/.test(species)?'#059b92':trim;
  return {face:snow?'#f4e4cb':face,hair:snow?'#777c96':hair,coat,trim:snow?'#b6d9e1':fur,
    scarf:e.data.color,iris};
}

function makeFigure(view,e){
  const T=THREE,group=new T.Group(),legs=[],arms=[];
  const {oval:o,lathe,sweep:s,joint}=figureBuilder(T,view.figurePaint??=figureMaterial(T));
  if(e?.boss)return beastFigure(view,e,group,o,s,joint);
  const hero=!e,family=e?.data.family,species=e?.data.name||'';
  const wing=family==='wing',paw=family==='paw',horn=family==='horn',scale=family==='scale';
  const {face,hair,coat,trim,scarf,iris}={...guardianPalette(e),...(!e?costumes[view.outfit]:{})};
  const ink='#241a24',leather='#703623',stitch='#eeaf59',gold='#ffc546',cream='#fff2cf';
  const signs=[-1,1];
  // One unit from sole to crown. Keep hip, knee and shoulder pivots in
  // world proportions so flexing the limbs never scales attached equipment.
  const broad=family==='giant'||horn, waist=broad?1.04:hero?.94:.92;
  // Shorten the thigh and shin around their own pivots to keep the boots grounded.
  const hip=.29,legScale=hip/.42,knees=[];
  for(const k of signs){
    const x=k*(broad?.089:.081),pants=hero?'#323d66':coat;
    lathe(x,0,0,broad?1.32:1.19,1.21,[[.185,0],[.20,.046],[.255,.056],[.32,.065],[.397,.061],[.448,.047],[.46,0]],pants);
    if(hero){
      lathe(x,0,0,1,1,[[.18,.061],[.186,.073],[.227,.074],[.232,.066]],'#51648b');
      if(k===1){
        o(x,.305,.075,.078,.072,.013,'#cd844b',0,-.22);
        for(const j of [-1,1])for(const i of [-1,0,1])
          o(x+i*.024,.305+j*.027+i*.005,.082,.006,.014,.005,cream);
      }
    }else o(x,.216,.012,.122,.117,.123,pants);
    const leg=joint(group,x,.42,0);
    leg.position.y=hip;
    leg.children[0].geometry.scale(1.06,legScale,1.06);
    legs.push(leg);
    // Fitted gaiters, folded cuffs and rounded boots.
    if(hero){
      o(x,.164,0,.105,.133,.105,face);
      lathe(x,0,0,1,1,[[.048,.048],[.127,.052],[.145,.059],[.148,0]],cream);
      lathe(x,0,0,1,1,[[.119,.054],[.131,.056]],trim);
      lathe(x,0,0,1,1,[[.03,.055],[.087,.064],[.107,.061],[.109,.043]],'#a85b29');
      for(const j of [-1,1])s([[x-j*.042,.099,.047],[x,.085,.072],[x+j*.042,.07,.065]],[.006,.008,.006],stitch);
    }else{
      lathe(x,0,0,1.12,1.08,[[.037,.048],[.088,.041],[.15,.051],[.18,.05],[.21,.044],[.239,0]],hair);
      lathe(x,0,0,1.1,1.08,[[.133,.052],[.144,.063],[.179,.062],[.184,.048]],trim);
      o(x+k*.06,.159,.026,.02,.028,.028,gold);
    }
    o(x,.048,.028,.133,.099,.184,hero?'#c27831':trim);
    o(x,.018,.028,.138,.036,.195,ink);
    if(paw||scale)for(let i=-1;i<=1;i++)o(x+i*.032,.043,.105,.024,.026,.042,cream);
    const knee=joint(leg,x,.21,0);
    knee.position.set(0,-hip/2,0);
    knee.children[0].geometry.scale(1.09,legScale,1.06);
    knees.push(knee);
  }
  // Coat, travel belt and stitched shoulder strap.
  lathe(0,0,0,1,.82,[[.151,0],[.156,.166],[.168,.188],[.205,.177],[.297,.146],[.38,.169],[.424,.13],[.45,0]],coat);
  lathe(0,0,0,1,.825,[[.156,.165],[.168,.191],[.185,.188]],trim);
  lathe(0,0,0,1,.869,[[.237,.173],[.243,.18],[.284,.17],[.295,.162]],leather);
  if(!hero)s([[-.123,.414,.06],[-.054,.349,.13],[.028,.304,.139],[.107,.25,.119]],[.025,.021,.021,.024],leather,.41);
  o(0,.263,.161,.101,.077,.023,gold);
  o(0,.263,.176,.066,.043,.012,leather);
  o(.019,.263,.187,.045,.013,.01,gold);
  o(-.145,.247,.09,.119,.122,.098,'#9c5031');
  o(-.15,.273,.128,.11,.057,.046,leather);
  o(-.154,.261,.157,.022,.02,.014,gold);
  for(const k of signs){
    o(k*.101,.385,.061,.208,.126,.184,trim,0,-k*.4);
    o(k*.052,.204,.134,.012,.058,.013,stitch,0,k*.2);
  }
  if(hero){
    // Gold-edged travel mantle with overlapping scallops around the shoulders.
    for(let i=-6;i<=6;i++){
      const a=i*.45, x=.194*Math.sin(a), z=-.166*Math.cos(a);
      o(x,.37,z,.135,.112,.096,gold,0,-.42*Math.sin(a));
      o(x,.382,z*1.04,.138,.118,.104,trim,0,-.42*Math.sin(a));
    }
    o(0,.348,.112,.194,.157,.091,coat);
    for(const k of signs){
      s([[k*.065,.411,.121],[k*.091,.349,.143],[k*.097,.293,.145]],[.019,.024,.016],coat);
      s([[k*.128,.423,-.073],[k*.15,.423,.049],[k*.146,.358,.122],[k*.16,.294,.084]],[.022,.025,.021,.016],leather);
      o(k*.148,.362,.145,.041,.033,.013,gold);
    }
    for(let i=0;i<2;i++)o(0,.36-i*.036,.16,.017,.017,.012,stitch);
    o(0,.259,.184,.086,.068,.038,gold);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      o(.047*Math.cos(a),.259+.038*Math.sin(a),.183,.017,.014,.012,stitch);
    }
    o(-.156,.231,.113,.145,.131,.107,'#953524');
    o(-.156,.257,.159,.141,.081,.044,'#eb6430');
    o(-.156,.242,.183,.034,.037,.02,gold);
    // Rolled map, saddle bag and knotted vermilion scarf.
    o(0,.309,-.17,.353,.254,.25,leather);
    o(0,.292,-.253,.335,.183,.158,costumes[view.outfit]?.bag||'#aa5726');
    o(0,.38,-.242,.309,.087,.155,'#8c4420');
    for(const k of signs){
      o(k*.085,.285,-.32,.141,.116,.05,'#a45623');
      o(k*.085,.291,-.344,.034,.091,.012,leather);
      o(k*.085,.296,-.352,.042,.029,.009,gold);
    }
    s([[-.132,.314,-.239],[-.178,.52,-.282]],[.049,.048],cream);
    s([[-.155,.401,-.257],[-.159,.42,-.26]],[.052,.052],stitch);
    s([[.105,.414,-.074],[.216,.407,-.158],[.321,.428,-.193],[.411,.391,-.23]],[.052,.061,.046,.002],scarf,.49);
    s([[.141,.414,-.077],[.256,.369,-.124],[.335,.316,-.133]],[.045,.047,.002],'#c52119',.58);
  }else if(paw||scale){
    s([[0,.211,-.094],[.156,.186,-.243],[.266,.26,-.303],[.298,.394,-.347]],[.041,.086,.076,.004],trim);
    if(paw)o(.286,.361,-.337,.087,.136,.072,cream,-.32,-.36);
  }
  if(!hero){
    // A shared trail outfit with different fittings for each family.
    const piping=family==='skeleton'?cream:family==='witch'?'#de94ff':gold;
    for(const k of signs){
      s([[k*.052,.415,.131],[k*.091,.346,.126],[k*.135,.312,.082]],[.009,.013,.005],piping);
      o(k*.119,.197,.119,.017,.017,.012,piping);
    }
    o(0,.357,.141,.061,.048,.026,gold);
    o(0,.357,.155,.037,.031,.017,iris);
    if(!wing&&family!=='dragon'){
      s([[-.102,.418,-.055],[-.206,.364,-.136],[-.316,.362,-.192]],[.041,.059,.002],scarf,.56);
      o(.111,.246,-.151,.177,.147,.107,leather);
      o(.111,.26,-.2,.143,.069,.043,stitch);
      o(.111,.249,-.229,.028,.028,.011,gold);
    }
  }
  o(0,.422,0,.421,.132,.369,scarf);
  o(-.099,.416,.152,.131,.088,.112,hero?'#fa5925':trim);
  o(.014,.396,.176,.072,.078,.026,gold);
  o(.014,.397,.191,.039,.042,.02,hero?'#69ffcf':iris);
  // Tailoring coordinates are relative to the belt. Bake the slimmer coat
  // directly into its mesh, leaving neck and shoulder rotations independent.
  o(0,.466,0,.166,.146,.158,face);
  const torso=joint(group,0,.2,0);
  torso.position.y=hip;
  torso.children[0].geometry.scale(waist,1.04,.9);
  let bird=null;
  if(hero){
    // The chick sits in the open pocket, facing out from the pack.
    o(0,.029,0,.119,.121,.107,costumes[view.outfit]?.bird||'#ffd747');
    for(const k of signs){
      o(k*.024,.035,-.048,.015,.019,.013,ink);
      o(k*.06,.008,-.017,.039,.054,.031,'#ffb326',0,-k*.65);
      s([[0,.078,0],[k*.015,.105,.004]],[.012,.001],gold);
    }
    s([[0,.021,-.046],[0,.013,-.077]],[.017,.001],'#ef6e12',.7);
    bird=joint(torso,0,0,0);
    bird.position.set(.064,.145,-.31);
  }
  for(const k of signs){
    o(k*.181,.338,.008,.126,.198,.141,coat,0,k*.322);
    o(k*.174,.393,.007,.142,.106,.151,trim,0,k*.256);
    o(k*.212,.289,.049,.119,.112,.124,hero?face:leather,.13,k*.26);
    o(k*.205,.316,.031,.131,.041,.134,hero?cream:stitch,.12,k*.265);
    o(k*.224,.25,.082,.102,.108,.104,hero?face:trim);
    o(k*.198,.262,.119,.054,.057,.052,hero?face:cream);
    if(hero){
      o(k*.19,.373,.018,.162,.147,.171,coat,0,k*.28);
      o(k*.212,.319,.031,.142,.043,.143,cream,.12,k*.265);
    }
    if(family==='witch'&&k===1){
      s([[.26,.041,.132],[.225,.27,.13],[.36,.74,.13]],[.014,.023,.021],leather);
      o(.36,.76,.13,.112,.146,.12,'#76f8cc');
    }
    if(family==='giant')o(k*.245,.316,.048,.223,.24,.215,hair);
    if(hero&&k===-1){
      // Downward grip, curved brass guard and two-tone leaf blade.
      s([[-.201,.298,.06],[-.274,.207,.125]],[.021,.022],leather);
      o(-.201,.298,.06,.057,.041,.051,gold);
      s([[-.336,.235,.13],[-.274,.207,.125],[-.201,.181,.111]],[.012,.019,.011],gold);
      s([[-.274,.207,.125],[-.357,.148,.164],[-.421,.09,.197],[-.506,.026,.237]],
        [.026,.055,.045,.001],costumes[view.outfit]?.blade||'#4aca89',.46);
      s([[-.274,.206,.142],[-.36,.144,.19],[-.482,.044,.24]],[.005,.009,.001],gold);
    }else if(hero){
      // Pocket compass in the free hand.
      o(.237,.261,.16,.144,.144,.063,gold);
      o(.237,.261,.182,.116,.116,.04,trim);
      o(.237,.261,.2,.092,.092,.021,'#88ffdb');
      for(const d of signs)s([[.237,.261,.215],[.237+.018*d,.261+.043*d,.212]],[.014,.001],d===1?'#dc5227':leather);
    }else if(!hero){
      for(let j=-1;j<=1;j++)o(k*.227+j*.026,.219,.107,.018,.041,.027,cream);
    }
    const arm=joint(torso,k*.19,.4,0);
    arm.position.set(k*.19*waist,.208,0);
    arm.children[0].geometry.scale(.97,1.06,.98);
    arms.push(arm);
  }
  const wings=[];
  if(family==='dragon')for(const k of signs){
    o(k*.29,.409,-.17,.321,.397,.058,hair,0,-k*.69);
    for(let j=0;j<3;j++){
      const x=k*(.3+.105*j);
      s([[k*.102,.306,-.141],[k*.358,.586,-.168],[x,.236+.079*j,-.172]],[.024,.035,.002],trim);
    }
    wings.push(joint(torso,k*.111,.331,-.131));
  }
  if(wing)for(const k of signs){
    for(let i=0;i<4;i++){
      const a=.327+i*.054;
      s([[k*.106,.315,-.125],[k*.239,a,-.161],[k*(.329+i*.023),a+.021*i,-.179]],
        [.048,.051,.002],i%2?trim:hair,.59);
    }
    wings.push(joint(torso,k*.111,.331,-.131));
  }
  for(const w of wings){
    w.position.y=(w.position.y-.2)*1.04;
    w.position.x*=waist;
    w.position.z*=.7;
  }
  // Keep the whole face and all its accessories on the same neck joint.
  const brow=.738,eyeY=.661,eyeZ=.222;
  o(0,.68,0,.561,.486,.488,face);
  o(0,.593,.048,.541,.302,.395,face);
  for(const k of signs){
    o(k*.256,.637,0,.09,.133,.105,face,0,-k*.32);
    o(k*.176,.604,.204,.093,.043,.025,hero?'#f08063':'#de8b66',0,-k*.15);
    s([[k*.059,brow,.225],[k*.11,brow+.027,.213],[k*.179,brow+.009,.174]],
      [.009,.016,.003],hair,.72);
  }
  if(hero){
    o(0,.609,.25,.056,.042,.038,'#ee925e');
    // A closed smile follows the curve of the cheeks.
    s([[-.068,.567,.236],[-.033,.556,.24],[0,.553,.241],[.036,.557,.24],[.068,.571,.236]],
      [.002,.007,.008,.007,.002],'#803626');
    for(const k of signs)for(let j=0;j<3;j++)o(k*(.145+j*.021),.61+(j%2)*.009,.219-j*.008,.01,.01,.01,'#a64d32');
    s([[.049,.97,-.075],[.095,1.094,-.063]],[.014,.009],'#598326');
    for(const d of signs)s([[.095,1.09,-.063],[.095+d*.071,1.14,-.056],[.095+d*.15,1.143+d*.045,-.04]],[.004,.043,.001],d===1?'#94cb32':'#60aa37',.53);
    // Copper curls and side-swept bangs.
    o(0,.729,-.073,.606,.535,.496,hair);
    for(let i=-4;i<=4;i++){
      const t=i*.692;
      o(.232*Math.sin(t),.583,-.164*Math.cos(t)-.036,.129,.218,.144,i%2?'#c84a20':hair,.07,.36*Math.sin(t));
    }
    for(const k of signs){
      s([[k*.144,.866,.047],[k*.254,.77,.113],[k*.238,.639,.147],[k*.229,.571,.123]],
        [.06,.061,.044,.001],hair,.84);
    }
    for(let j=-2;j<=2;j++){
      const x=j*.078;
      s([[x+.068,.888,.086],[x,.807,.193],[x-.058,.754+.019*Math.abs(j),.223]],
        [.041,.064,.001],j%2?'#d7531a':'#b33918',.67);
    }
    // Sculpt the hair in overlapping locks so the silhouette reads from above.
    for(let i=-3;i<=3;i++){
      const a=i*.425;
      s([[.064,.914,-.137],[.219*Math.sin(a),.933-.049*Math.abs(a),.084*Math.cos(a)],
        [.304*Math.sin(a),.838,.21*Math.cos(a)],[.285*Math.sin(a)-.064,.756,.215*Math.cos(a)]],
        [.063,.091,.067,.003],i%2?'#d95921':'#ba3f19',.87);
    }
    for(let i=0;i<9;i++){
      const a=i*.698;
      s([[0,.915,-.043],[.176*Math.sin(a),.955,.16*Math.cos(a)-.038],
         [.286*Math.sin(a),.872,.243*Math.cos(a)-.045],[.35*Math.sin(a),.916,.287*Math.cos(a)-.046]],
        [.06,.094,.052,.002],['#c54f1a','#993615','#b84114'][i%3]);
      if(Math.cos(a)<.39)o(.235*Math.sin(a),.755,.224*Math.cos(a)-.045,.21,.235,.188,i%2?'#ac4018':hair);
    }
    s([[.035,.959,-.027],[.026,1.082,0],[-.068,1.123,.038],[-.138,1.056,.055]],[.05,.04,.022,.002],'#d9581b');
  }else{
    if(paw||horn)for(const k of signs){
      s([[0,.571,.28],[k*.036,.541,.277],[k*.075,.553,.255]],[.006,.01,.002],ink);
      o(k*.15,.581,.205,.062,.031,.02,'#ef986d');
    }
    if(['element','flame','witch'].includes(family))
      s([[-.054,.553,.231],[0,.538,.239],[.059,.56,.227]],[.004,.01,.002],ink);
    if(!fantasyHead({family,s,o,lathe,signs,face,hair,coat,trim,gold,cream,ink}))guardianHead({s,o,signs,face,trim,coat,hair,scarf,gold,cream,ink,species,wing,horn,paw,scale});
  }
  const head=joint(torso,0,.492,0);
  head.position.y=.258;
  const headSize=broad?.85:hero?.88:.83;
  head.scale.set(headSize*.98,headSize,headSize);
  // Eyes get their own pivot, keeping the iris, lids and reflected lights together.
  const eyeRoot=new T.Group();eyeRoot.position.y=-.492;head.add(eyeRoot);
  for(const k of signs){
    const x=k*.105;
    o(x,eyeY+.006,eyeZ,.131,.158,.043,ink,0,hero?0:k*.196);
    o(x,eyeY,eyeZ+.009,.124,.142,.045,'#fff0db');
    o(x-k*.005,eyeY,eyeZ+.025,.104,.131,.032,ink);
    o(x-k*.005,eyeY-.022,eyeZ+.04,.085,.081,.017,iris);
    o(x-k*.005,eyeY+.006,eyeZ+.047,.067,.093,.018,'#19212b');
    o(x-.026,eyeY+.029,eyeZ+.058,.031,.035,.012,'#ffffff');
    o(x+.015,eyeY-.044,eyeZ+.052,.013,.016,.01,cream);
  }
  const eyes=joint(eyeRoot,0,eyeY,eyeZ);
  eyes.children[0].geometry.scale(1,1.02,1);
  view.world.add(group);
  return {e,group,bird,torso,hip,legs,knees,arms,eyes,head,wings,phase:e?.bobOffset||0};
}

function guardianHead(a){
  const {o,s,signs,face,hair,trim,scarf,coat,ink,gold,cream,species,wing,paw,scale,horn}=a;
  const roundEar=/Bear|Otter|Panda|Marmot|Sloth|Gorilla|Badger/.test(species);
  const cat=/Lynx|Lion|Jaguar|Leopard|Tiger|Cougar|Puma|Cheetah/.test(species);
  // A fitted hood with a pale face opening and little brass rank pins.
  o(0,.701,-.064,.636,.516,.515,hair);
  for(const k of signs){
    o(k*.221,.712,-.016,.178,.339,.231,trim,0,k*.32);
    s([[k*.084,.855,.108],[k*.182,.787,.151],[k*.244,.685,.124]],[.077,.077,.009],trim,.73);
    for(let j=0;j<2;j++)s([[k*.188,.621+j*.061,.088],[k*.245,.595+j*.034,.113],[k*(.283+.032*j),.551+j*.077,.063]],
      [.063,.045,.001],j?trim:cream,.64);
    if(paw){
      if(/Hare/.test(species)){
        o(k*.15,.999,-.039,.127,.46,.102,trim,0,-k*.26);
        o(k*.15,.999,.011,.066,.33,.018,'#ffb499',0,-k*.26);
      }else if(roundEar){
        o(k*.221,.859,-.047,.189,.191,.119,hair);
        o(k*.221,.862,.009,.126,.125,.051,'#dc8965');
      }else{
        s([[k*.123,.797,-.03],[k*.207,.881,-.043],[k*.269,cat?.99:1.047,-.078]],[.09,.079,.001],hair,.81);
        s([[k*.162,.838,.01],[k*.217,.899,.014],[k*.264,cat?.976:1.014,-.04]],[.037,.044,.001],'#ffad83',.48);
      }
      o(k*.044,.567,.228,.132,.111,.099,cream);
      if(cat)for(let j=0;j<2;j++)s([[k*.173,.581+j*.018,.184],[k*.226,.575+j*.035,.171],[k*.307,.561+j*.052,.182]],
        [.007,.005,.001],ink);
    }else if(horn){
      o(k*.263,.799,.014,.197,.091,.094,trim,0,k*.54);
      const curl=/Ram|Mouflon|Ibex/.test(species);
      s([[k*.157,.837,-.044],[k*.257,.922,-.072],[k*.281,.997,-.098],[k*(curl?.179:.319),curl?.98:1.09,-.111]],
        [.069,.061,.035,.001],cream);
      if(!curl)s([[k*.267,.962,-.077],[k*.211,1.021,-.064],[k*.21,1.046,-.06]],[.029,.015,.001],gold);
      o(k*.033,.565,.234,.115,.088,.082,'#ffcf96');
    }else if(wing){
      for(let j=0;j<3;j++)s([[k*.164,.831,.037],[k*(.225+j*.028),.886-j*.025,.014],[k*(.283+j*.03),1.004-j*.08,-.094]],
        [.046,.051,.001],j===1?scarf:trim,.42);
    }else if(scale){
      for(let j=0;j<3;j++)s([[k*.245,.708-j*.053,-.026],[k*.326,.746-j*.066,-.03],[k*.391,.792-j*.088,-.083]],
        [.046,.037,.001],j%2?gold:trim,.58);
      o(k*.045,.594,.241,.02,.022,.02,coat);
    }
  }
  if(wing){
    s([[0,.59,.232],[0,.576,.267],[0,.52,/Toucan|Hornbill/.test(species)?.404:.315]],[.054,.048,.002],gold);
  }else if(scale){
    s([[-.07,.556,.223],[0,.539,.244],[.07,.556,.223]],[.003,.007,.003],ink);
    for(let j=0;j<4;j++){
      const b=.081-j*.088;
      s([[0,.86,b],[0,.938-j*.013,b],[0,1.025-j*.04,b-.066]],[.061,.041,.001],j%2?trim:gold);
    }
  }else o(0,.593,.279,.083,.052,.037,ink);
  for(let j=-1;j<=1;j++){
    const x=j*.079;
    s([[x+.035,.944,.006],[x,.877,.153],[x-.026,.763+Math.abs(j)*.03,.217]],[.031,.071,.002],j?trim:hair,.6);
  }
  const pins=species.endsWith(' Guard')?3:species.endsWith(' Scout')?2:1;
  for(let i=0;i<pins;i++)o((i-(pins-1)*.5)*.049,.857,.207,.044,.054,.021,gold,0,-.45);
}

function fantasyHead({family,s,o,lathe,signs,face,hair,coat,trim,gold,cream,ink}){
  switch(family){
    case 'knight':
      o(0,.795,-.015,.676,.443,.587,trim);
      o(0,.759,.204,.586,.113,.186,coat);
      for(const k of signs)o(k*.247,.634,.065,.16,.29,.3,trim,0,k*.16);
      s([[0,.934,.092],[0,1.125,.072],[0,1.134,-.109],[0,1.018,-.317]],[.047,.084,.096,.002],'#e74b30',.62);
      o(0,.765,.303,.089,.082,.042,gold);
      break;
    case 'thief':
      o(0,.78,-.055,.674,.486,.59,coat);
      o(0,.641,.196,.514,.159,.124,hair);
      for(const k of signs)s([[k*.182,.847,0],[k*.275,1.067,-.09]],[.109,.003],hair);
      o(0,.555,.198,.407,.128,.145,trim);
      break;
    case 'shade':
      s([[0,.653,-.041],[0,.828,-.075],[.045,.99,-.098],[.13,1.153,-.075]],[.282,.326,.15,.001],coat);
      o(0,.625,.116,.486,.299,.302,hair);
      for(const k of signs)s([[k*.187,.823,.064],[k*.36,.935,.002],[k*.349,1.03,0]],[.072,.035,.001],trim);
      break;
    case 'witch':
      for(const k of signs)o(k*.232,.627,-.062,.204,.544,.28,hair,0,k*.16);
      o(0,.827,0,.876,.079,.76,coat);
      s([[0,.82,0],[0,1.04,0],[.065,1.176,0],[.21,1.16,0]],[.29,.149,.072,.002],coat);
      lathe(0,0,0,1,1,[[.861,.274],[.913,.246]],trim);
      o(0,.89,.26,.088,.092,.038,gold);
      break;
    case 'skeleton':
      o(0,.746,-.034,.62,.436,.51,face);
      for(const k of signs)o(k*.111,.664,.216,.199,.193,.061,ink);
      o(0,.573,.249,.056,.062,.026,ink);
      o(0,.507,.198,.276,.095,.051,hair);
      for(let j=-2;j<=2;j++)o(j*.048,.506+j*j*.005,.224,.043,.069,.036,cream);
      break;
    case 'giant':
      o(0,.781,-.067,.708,.398,.585,hair);
      for(const k of signs){
        o(k*.134,.767,.206,.265,.091,.106,trim,0,k*.34);
        s([[k*.247,.536,.131],[k*.209,.623,.178]],[.044,.002],cream);
      }
      o(0,.587,.226,.147,.093,.101,trim);
      s([[-.036,.521,.228],[.034,.516,.227],[.086,.54,.219]],[.007,.011,.003],ink);
      for(const k of signs)o(k*.181,.595,.202,.065,.039,.021,'#ce8467');
      break;
    case 'dragon':
      o(0,.543,.218,.37,.149,.243,trim);
      s([[-.105,.543,.319],[0,.514,.338],[.105,.543,.319]],[.004,.01,.004],ink);
      for(const k of signs)s([[k*.082,.534,.323],[k*.069,.496,.332]],[.017,.001],cream);
      for(const k of signs){
        o(k*.083,.57,.322,.046,.033,.034,hair);
        s([[k*.164,.815,0],[k*.264,.96,-.05],[k*.296,1.067,-.147]],[.085,.049,.002],cream);
        s([[k*.24,.704,0],[k*.429,.854,-.134]],[.094,.002],trim,.45);
      }
      for(let j=0;j<4;j++)o(0,.908-j*.045,-j*.074,.08,.139,.102,gold);
      break;
    case 'element':case 'flame':
      for(let i=-2;i<=2;i++){
        const h=1.18-Math.abs(i)*.088,x=i*.103;
        s([[x,.692,-.073],[x,.841,.003],[x+.057,h-.099,-.04],[x-.012,h,0]],[.092,.081,.048,.001],i%2?trim:face);
      }
      o(0,.789,.219,.063,.119,.041,cream);
      break;
    default:return false;
  }
  return true;
}
