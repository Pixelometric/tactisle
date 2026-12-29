const REGIONS = [
  {"name":"Petalwake","style":"pagoda","climate":"forest","guardian":"Ember Fox"},
  {"name":"Moonperch","style":"pagoda","climate":"forest","guardian":"Moon Magpie"},
  {"name":"Jadebend","style":"pagoda","climate":"cave","guardian":"Jade Serpent"},
  {"name":"Kitesong","style":"tent","climate":"desert","guardian":"Dust Eagle"},
  {"name":"Mistbell","style":"house","climate":"forest","guardian":"Mist Gecko"},
  {"name":"Reedlight","style":"spire","climate":"forest","guardian":"River Naga"},
  {"name":"Canopyrun","style":"spire","climate":"forest","guardian":"Canopy Gibbon"},
  {"name":"Copperleaf","style":"spire","climate":"forest","guardian":"Copper Cobra"},
  {"name":"Heronfall","style":"stilt","climate":"forest","guardian":"Reed Heron"},
  {"name":"Orchidwell","style":"pagoda","climate":"forest","guardian":"Orchid Hornbill"},
  {"name":"Otterbay","style":"tower","climate":"cave","guardian":"Tide Otter"},
  {"name":"Cinderpool","style":"stilt","climate":"magma","guardian":"Cinder Monitor"},
  {"name":"Starfruit","style":"stilt","climate":"forest","guardian":"Cloud Tarsier"},
  {"name":"Honeydeep","style":"dome","climate":"forest","guardian":"Amber Sun Bear"},
  {"name":"Coralmaw","style":"chapel","climate":"forest","guardian":"Coral Crocodile"},
  {"name":"Tanglefen","style":"dome","climate":"forest","guardian":"Mangrove Tiger"},
  {"name":"Skyburrow","style":"pagoda","climate":"forest","guardian":"Himalayan Marmot"},
  {"name":"Snowglass","style":"pagoda","climate":"tundra","guardian":"Snow Leopard"},
  {"name":"Marigold","style":"spire","climate":"desert","guardian":"Saffron Peacock"},
  {"name":"Teabrook","style":"dome","climate":"forest","guardian":"Tea Grove Tusker"},
  {"name":"Pearlwing","style":"house","climate":"cave","guardian":"Reef Ray"},
  {"name":"Stonehorn","style":"dome","climate":"tundra","guardian":"Granite Markhor"},
  {"name":"Frostpine","style":"dome","climate":"desert","guardian":"Pamir Lynx"},
  {"name":"Icecrest","style":"dome","climate":"tundra","guardian":"Glacier Ram"},
  {"name":"Windspool","style":"tent","climate":"forest","guardian":"Steppe Falcon"},
  {"name":"Saltmirror","style":"tent","climate":"cave","guardian":"Lake Saiga"},
  {"name":"Silkhaven","style":"arch","climate":"desert","guardian":"Silk Road Jackal"},
  {"name":"Foxfire","style":"dome","climate":"desert","guardian":"Dune Caracal"},
  {"name":"Rosevault","style":"arch","climate":"desert","guardian":"Persian Leopard"},
  {"name":"Sunmane","style":"fort","climate":"desert","guardian":"Euphrates Lion"},
  {"name":"Dunewisp","style":"fort","climate":"desert","guardian":"Sand Oryx"},
  {"name":"Shellspire","style":"fort","climate":"desert","guardian":"Pearl Falcon"},
  {"name":"Miragewell","style":"fort","climate":"desert","guardian":"Mirage Camel"},
  {"name":"Ambercut","style":"arch","climate":"desert","guardian":"Wadi Ibex"},
  {"name":"Cedarsong","style":"chapel","climate":"forest","guardian":"Cedar Wolf"},
  {"name":"Lynxwatch","style":"dome","climate":"cave","guardian":"Anatolian Lynx"},
  {"name":"Riftwind","style":"fort","climate":"forest","guardian":"Gorge Eagle"},
  {"name":"Blackglass","style":"column","climate":"magma","guardian":"Basalt Viper"},
  {"name":"Stagmere","style":"fort","climate":"forest","guardian":"Caspian Stag"},
  {"name":"Laurelport","style":"column","climate":"forest","guardian":"Olympian Griffin"},
  {"name":"Figshore","style":"fort","climate":"tundra","guardian":"Troodos Mouflon"},
  {"name":"Rosehollow","style":"dome","climate":"forest","guardian":"Rose Valley Bear"},
  {"name":"Duskwick","style":"castle","climate":"forest","guardian":"Carpathian Bat"},
  {"name":"Lilygate","style":"dome","climate":"forest","guardian":"Lake Heron"},
  {"name":"Hazelarch","style":"chapel","climate":"cave","guardian":"Karst Marten"},
  {"name":"Glowgrotto","style":"chapel","climate":"forest","guardian":"Cave Salamander"},
  {"name":"Cloudstep","style":"chapel","climate":"tundra","guardian":"Alpine Chamois"},
  {"name":"Briarfrost","style":"castle","climate":"tundra","guardian":"Frost Boar"},
  {"name":"Goldenfern","style":"castle","climate":"forest","guardian":"Amber Bison"},
  {"name":"Pineburrow","style":"house","climate":"forest","guardian":"Pine Badger"},
  {"name":"Tidebell","style":"castle","climate":"cave","guardian":"Strait Seal"},
  {"name":"Ravenreach","style":"stilt","climate":"tundra","guardian":"Fjord Raven"},
  {"name":"Elkhaven","style":"house","climate":"forest","guardian":"Archipelago Elk"},
  {"name":"Silverbirch","style":"fort","climate":"tundra","guardian":"Birch Wolverine"},
  {"name":"Steamveil","style":"house","climate":"magma","guardian":"Steam Fox"},
  {"name":"Mosslight","style":"fort","climate":"forest","guardian":"Mist Hare"},
  {"name":"Heatherfell","style":"tower","climate":"forest","guardian":"Heather Stag"},
  {"name":"Rushtide","style":"mill","climate":"forest","guardian":"Marsh Otter"},
  {"name":"Bramblewick","style":"house","climate":"forest","guardian":"Ardennes Boar"},
  {"name":"Cloudcap","style":"house","climate":"tundra","guardian":"Summit Marmot"},
  {"name":"Icefall","style":"house","climate":"tundra","guardian":"Ice Ibex"},
  {"name":"Wolfwood","style":"arch","climate":"forest","guardian":"Apennine Wolf"},
  {"name":"Emberstone","style":"house","climate":"magma","guardian":"Lava Lizard"},
  {"name":"Lemonquay","style":"column","climate":"desert","guardian":"Coast Lynx"},
  {"name":"Spicecrest","style":"fort","climate":"desert","guardian":"Atlas Macaque"},
  {"name":"Sunwhisk","style":"arch","climate":"desert","guardian":"Fennec Scout"},
  {"name":"Saltbloom","style":"dome","climate":"desert","guardian":"Salt Gazelle"},
  {"name":"Lotusreach","style":"pyramid","climate":"desert","guardian":"Nile Crocodile"},
  {"name":"Cliffbell","style":"castle","climate":"forest","guardian":"Walia Ibex"},
  {"name":"Swiftgrass","style":"hut","climate":"desert","guardian":"Savanna Cheetah"},
  {"name":"Thornbowl","style":"chapel","climate":"forest","guardian":"Crater Rhino"},
  {"name":"Reedglass","style":"chapel","climate":"forest","guardian":"Shoebill Sentinel"},
  {"name":"Raincrest","style":"hut","climate":"magma","guardian":"Cloud Gorilla"},
  {"name":"Tangerine","style":"house","climate":"forest","guardian":"Sunset Lemur"},
  {"name":"Seasilk","style":"fort","climate":"cave","guardian":"Lagoon Dugong"},
  {"name":"Sablebend","style":"spire","climate":"desert","guardian":"Zambezi Sable"},
  {"name":"Floodsong","style":"hut","climate":"forest","guardian":"Delta Buffalo"},
  {"name":"Honeydune","style":"chapel","climate":"desert","guardian":"Dune Gemsbok"},
  {"name":"Windcliff","style":"house","climate":"forest","guardian":"Cliff Springbok"},
  {"name":"Giltgrove","style":"fort","climate":"forest","guardian":"Gold Coast Pangolin"},
  {"name":"Mistmarsh","style":"stilt","climate":"desert","guardian":"Sahel Pelican"},
  {"name":"Goldwing","style":"arch","climate":"desert","guardian":"Savanna Eagle"},
  {"name":"Maplefall","style":"tower","climate":"tundra","guardian":"Maple Moose"},
  {"name":"Redgorge","style":"fort","climate":"desert","guardian":"Canyon Cougar"},
  {"name":"Nightjade","style":"pyramid","climate":"magma","guardian":"Obsidian Jaguar"},
  {"name":"Featherwell","style":"chapel","climate":"forest","guardian":"Jade Quetzal"},
  {"name":"Fernshade","style":"arch","climate":"forest","guardian":"Canopy Sloth"},
  {"name":"Lockhaven","style":"arch","climate":"forest","guardian":"Canal Harpy"},
  {"name":"Rubywood","style":"chapel","climate":"cave","guardian":"Ruby Trogon"},
  {"name":"Nectarpeak","style":"chapel","climate":"forest","guardian":"Blue Peak Hummingbird"},
  {"name":"Skyplume","style":"house","climate":"forest","guardian":"Mist Condor"},
  {"name":"Shellfire","style":"fort","climate":"magma","guardian":"Caldera Tortoise"},
  {"name":"Prismvale","style":"pyramid","climate":"desert","guardian":"Rainbow Vicuna"},
  {"name":"Woolcloud","style":"arch","climate":"cave","guardian":"Highland Llama"},
  {"name":"Blueice","style":"house","climate":"tundra","guardian":"Icefield Puma"},
  {"name":"Hightrail","style":"house","climate":"tundra","guardian":"Summit Guanaco"},
  {"name":"Sunfruit","style":"arch","climate":"forest","guardian":"Sun Toucan"},
  {"name":"Rustwood","style":"house","climate":"desert","guardian":"Red Kangaroo"},
  {"name":"Rainwhistle","style":"house","climate":"tundra","guardian":"Kea Trickster"},
  {"name":"Starreef","style":"hut","climate":"forest","guardian":"Reef Iguana"}
];
const lands={forest:'Orchards',cave:'Glowgrotto',desert:'Windcliff',tundra:'Coralmaw',magma:'Duskwick',dungeon:'Ruins'};
const sights={pagoda:'Bell pavilion',tent:'Caravan camp',house:'Tile cottage',spire:'Sun spire',stilt:'Stilt lodge',tower:'Watchtower',dome:'Pearl dome',chapel:'Hill chapel',arch:'Stone arch',fort:'Ramparts',column:'Colonnade',castle:'High keep',mill:'Windmill',pyramid:'Step temple',hut:'Reed lodge'};
const paints=['#e45f40','#188489','#3f72ac','#b44c79','#dd8226','#6b57a5','#438252','#dc464f'];
REGIONS.forEach((r,i)=>Object.assign(r,{num:i+1,place:lands[r.climate],landmark:sights[r.style],accent:paints[i%paints.length]}));

function countryStage(level,difficulty=(level-1)/99){
  const row=REGIONS[level-1];
  const options=REGIONS.filter(r=>r.climate!==row.climate && r.style!==row.style);
  const guest=options[Math.floor(roll()*options.length)];
  return {...BIOME_TYPES[row.climate],...row,guest,difficulty,trapRate:.055+difficulty*.115,
    itemRate:.145-difficulty*.04,place:row.place+' / '+guest.place,
    wind:roll()*Math.PI*2};
}
function spawnGuardian(stage,slot,{x,y}){
  const data=guardianFor(stage,slot);
  return {id:'enemy_'+slot,type:data.id,data,x,y,renderX:x,renderY:y,fromX:x,fromY:y,
    targetX:x,targetY:y,moveProgress:1,hp:data.maxHp,maxHp:data.maxHp,alerted:false,dead:false,bobOffset:roll()*Math.PI*2};
}

const bestiary=[
  ['dragon','Cinder Drake','#fd613f',60,20,4],
  ['skeleton','Skeleton Knight','#faeacd',40,10,5],
  ['witch','Dusk Witch','#c980ff',40,20,5],
  ['giant','Granite Giant','#a2c0bd',80,20,3],
  ['element','Tide Elemental','#44dbff',40,10,6],
  ['paw','Bramble Bear','#b87531',60,20,3],
  ['paw','Sun Lynx','#ffb233',40,10,6],
  ['paw','Moon Hare','#e5cfac',40,10,5],
  ['knight','Iron Knight','#7ea8c4',40,10,4],
  ['thief','Berry Thief','#d6cf51',40,10,5],
  ['shade','Trail Specter','#bb96da',40,10,5],
    ['flame','Flame Elemental','#ff8334',40,20,4]
];
function guardianFor(stage,slot){
  if(slot){
    const offset=stage.rosterStart??=Math.floor(roll()*bestiary.length);
    const [family,name,color,hp,damage,radius]=bestiary[(offset+slot-1)%bestiary.length];
    return {id:family,family,name,color,maxHp:hp+(stage.difficulty>.7?20:0),damage,
      detectionRadius:radius+Math.floor(stage.difficulty*2),scoreValue:hp*2+damage};
  }
  const name=stage.guardian;
  if(stage.native){
    const [,family,label]=habitats[stage.climate];
    const hp=40+20*Math.floor(stage.difficulty*2);
    return {id:family,family,name:label,color:stage.accent,maxHp:hp,damage:stage.difficulty>.55||family==='horn'?20:10,detectionRadius:4,scoreValue:Math.round(80+170*stage.difficulty)};
  }
  const family=/Eagle|Magpie|Falcon|Heron|Peacock|Hornbill|Raven|Condor|Pelican|Quetzal|Trogon|Toucan|Hummingbird|Kea|Harpy|Shoebill|Bat|Griffin/.test(name)?'wing':
    /Ibex|Oryx|Stag|Ram|Elk|Bison|Markhor|Saiga|Mouflon|Chamois|Rhino|Sable|Buffalo|Gemsbok|Springbok|Gazelle|Moose|Guanaco|Llama|Vicuna/.test(name)?'horn':
    /Serpent|Naga|Cobra|Gecko|Monitor|Crocodile|Ray|Viper|Iguana|Salamander|Lizard|Tortoise|Dugong|Seal/.test(name)?'scale':'paw';
  const type={wing:'shadow',horn:'demon',scale:'slime',paw:'goblin'}[family];
  const t=stage.difficulty,rank=slot%3;
  return { id:type,family,name:rank?name+(rank===1?' Scout':' Guard'):name,
    color:stage.accent,maxHp:40+20*Math.floor(t*2+rank*.5),damage:(rank===2||t>.55||family==="horn")?20:10,
    detectionRadius:3+Math.floor(t*3)+Number(rank===1),
    scoreValue:Math.round(80+170*t+rank*15)};
}
function relief(d,stage){
  const n=d.width,k=stage.num,phase=roll()*6.28;
  const heights=d.map.map((row,z)=>row.map((_,x)=>{
    const a=x-n/2,b=z-n/2;
    const axis=a*Math.cos(k*2.4)+b*Math.sin(k*2.4);
    const profile=[axis,Math.hypot(a,b),Math.abs(axis),Math.max(Math.abs(a),Math.abs(b)),
      Math.sin(a*.7+phase)*1.4+b*.55,Math.sin(b*.7+phase)*1.4+a*.55][k%6];
    return Math.floor(profile*.67+phase);
  }));
  const min=Math.min(...heights.flat());
  const step=.215+roll()*.038;
  d.heights=heights.map(row=>row.map(v=>(v-min)*step));
  for(const lot of d.lots.values()){
    const high=Math.max(...lot.area.map(i=>d.heights[Math.floor(i/n)][i%n]));
    for(const i of lot.area)d.heights[Math.floor(i/n)][i%n]=high;
  }
  d.centerY=Math.max(...d.heights.flat())*.46+.15;
  // Price the optional detour in walkable turns. Enemies remain free to intercept.
  const index=p=>p.y*n+p.x, start=index(d.playerPos), exit=index(d.portalPos);
  const occupied=new Set(d.enemies.map(index));
  function distances(from,stop){
    const q=[from],dist=new Map([[from,0]]);
    for(const i of q){
      if(i===stop)continue;
      for(const j of [i+1,i-1,i+n,i-n]){
        if(dist.has(j)||occupied.has(j)||d.map[Math.floor(j/n)][j%n])continue;
        q.push(j);dist.set(j,dist.get(i)+1);
      }
    }
    return dist;
  }
  const outward=distances(start,exit),back=distances(exit);
  const allowance=Math.max(3,7-Math.floor(k/20));
  d.par=outward.get(exit)+allowance;
  const busy=new Set([...d.items,...d.traps].map(index));
  let best=-Infinity;
  for(const [i,steps] of outward){
    if(i===start||i===exit)continue;
    const total=steps+back.get(i);
    // Preserve the original jewel locations and seeded course draws.
    if(total>d.par-1)continue;
    const score=total+roll()-(busy.has(i)?20:0);
    if(score>best){best=score;d.stamp={x:i%n,y:Math.floor(i/n),turns:total};}
  }
  for(const key of ['items','traps','decorTiles'])
    d[key]=d[key].filter(p=>index(p)!==index(d.stamp));
  if(new Set([...outward.keys()].map(i=>d.heights[Math.floor(i/n)][i%n])).size===1)
    d.heights[d.portalPos.y][d.portalPos.x]+=.145;
  return d;
}
function ground(d,x,z){
  const get=(i,j)=>d.heights?.[j]?.[i]??0;
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;
  return (1-v)*((1-u)*get(i,j)+u*get(i+1,j))+v*((1-u)*get(i,j+1)+u*get(i+1,j+1));
}

function landmark(view,b,x,y,z){
  const p=(kind,a,h,c,w,t,d,col,rx=0,ry=0,rz=0)=>view.part(kind,x+a,y+h,z+c,w,t,d,col,rx,ry,rz);
  const wall=['#f3dab0','#ead3b8','#cf9f77','#e3c18f'][b.num%4],trim='#61402e',roof=b.accent;
  const block=(a,h,c,w,t,d,col)=>p('box',a,h,c,w,t,d,col);
  const peak=(h,w,t,col)=>p('cone',0,h,0,w,t,w,col);
  const style=b.style;
  block(0,.05,0,1.25,.1,1.14,'#91765d');
  if(['spire','pyramid'].includes(style)){
    const floors=style==='spire'?8:5;
    for(let i=0;i<floors;i++){
      const w=1.15-i*(.92/floors);
      block(0,.18+i*.155,0,w,.16,w,i%2?wall:'#bf8a57');
      block(0,.245+i*.155,0,w+.04,.036,w+.04,trim);
    }
    peak(.2+floors*.155,.26,.27,roof);
  }else if(['arch','column'].includes(style)){
    for(const side of [-1,1])for(let i=0;i<3;i++){
      p('pole',side*.48,.55,(i-1)*.38,.164,.96,.164,wall);
      block(side*.48,.95,(i-1)*.38,.24,.11,.24,trim);
    }
    block(0,1.07,0,1.24,.14,1.1,wall);
    if(style==='arch')p('hoop',0,.66,.42,1.08,1,.9,roof);
    else peak(1.26,1.47,.32,wall);
  }else if(['tent','hut'].includes(style)){
    p('pole',0,.31,0,1.04,.48,1.04,wall);
    peak(.74,1.42,style==='tent'?.41:.77,style==='tent'?'#efdbb3':'#bd8639');
    block(0,.29,.5,.22,.39,.04,trim);
  }else if(style==='pagoda'){
    for(let i=0;i<3;i++){
      const w=1-i*.18;
      block(0,.29+i*.39,0,w*.74,.37,w*.74,wall);
      for(const side of [-1,1])block(side*w*.32,.29+i*.39,w*.37,.05,.38,.05,trim);
      p('cone',0,.58+i*.39,0,w*1.6,.33,w*1.6,'#324c56',0,Math.PI/4);
    }
    peak(1.59,.11,.51,'#ffc954');
  }else{
    const high=['castle','tower','mill'].includes(style),base=style==='stilt'?.39:.1;
    for(const a of [-.39,.39])for(const c of [-.3,.3])p('pole',a,.2,c,.09,.4,.09,trim);
    const h=high?1.13:.65;
    block(0,base+h/2,0,.91,h,.78,wall);
    for(const a of [-.26,0,.26])for(const c of [-.399,.399])block(a,base+h*.56,c,.114,.22,.032,'#403746');
    if(style==='dome')p('round',0,base+h,0,.94,.91,.94,roof);
    else if(style==='fort'||style==='castle'){
      for(const a of [-.41,.41])for(const c of [-.34,.34]){
        p('pole',a,base+h*.57,c,.28,h*1.19,.28,wall);
        p(style==='castle'?'cone':'pole',a,base+h*1.2,c,.34,style==='castle'?.47:.12,.34,roof);
      }
    }else{
      for(const side of [-1,1])p('box',side*.26,base+h+.13,0,.68,.082,1,roof,0,0,-side*.55);
      if(style==='chapel'||style==='tower')peak(base+h+.5,.43,.77,trim);
      if(style==='mill')for(let i=0;i<4;i++){
        const t=i*1.571+.46;
        p('box',Math.sin(t)*.31,.89+Math.cos(t)*.31,.49,.108,.62,.05,'#fff0ce',0,0,-t);
      }
    }
  }
}

