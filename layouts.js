// Terrain masks are independent of collision. Water is always blocked.
function expeditionLayout(stage){
  const rand=n=>Math.floor(roll()*n);
  const pick=a=>a[rand(a.length)];
  const names=['Twin banks','Switchbacks','Caldera','Four islands','Citadel','Sunken lanes','High passes','Courtyards','Delta','Spiral','Orchard maze','Floodplain','Stone ribs','Broken coast','Hill villages'];
  const choices=names.map((_,i)=>i).filter(i=>!expeditionLayout.recent?.includes(i));
  const kind=stage.pattern??pick(choices);
  expeditionLayout.recent=[kind,...(expeditionLayout.recent||[])].slice(0,7);
  const n=stage.boardSize??Math.min(15,9+Math.floor(stage.difficulty*9));
  const cells=Array.from({length:n*n},(_,i)=>i);
  const inside=cells.filter(i=>i%n>0&&i%n<n-1&&i>=n&&i<n*(n-1));
  const point=i=>({x:i%n,y:Math.floor(i/n)});
  const dirs=[1,-1,n,-n];
  function flood(start,free){
    const q=[start],prev=new Map([[start,null]]),dist=new Map([[start,0]]);
    for(const i of q)for(const j of dirs.map(v=>i+v)){
      if(!free.has(j)||prev.has(j))continue;
      prev.set(j,i);dist.set(j,dist.get(i)+1);q.push(j);
    }
    return {q,prev,dist};
  }
  for(let attempt=0;;attempt++){
    const free=new Set(),water=new Set(),bridges=new Set();
    const flip=rand(2),sx=pick([-1,1]),sy=pick([-1,1]),m=(n-1)/2;
    const a=Math.floor(m)+rand(3)-1,b=Math.floor(m)+rand(3)-1;
    const gate=1+rand(2),end=n-2-rand(2),phase=roll()*6.28;
    // A spanning tree between courtyard rooms, with optional loops.
    const lanes=new Set([n+1]);
    if(kind===10){
      const stack=[n+1];
      while(stack.length){
        const i=stack[stack.length-1];
        const options=dirs.filter(d=>{
          const j=i+2*d;
          return inside.includes(j)&&!lanes.has(j)&&Math.abs(i%n-j%n)<=2;
        });
        if(!options.length){stack.pop();continue}
        const delta=pick(options);
        lanes.add(i+delta);lanes.add(i+2*delta);stack.push(i+2*delta);
      }
    }
    const coves=Array.from({length:4},(_,i)=>({
      x:Math.floor(m+(i%2?1:-1)*m*.46)+rand(2),
      z:Math.floor(m+(i<2?1:-1)*m*.46)+rand(2),
      r:m*(.38+roll()*.21)
    }));
    for(const i of inside){
      const {x,y}=point(i);
      const u=m+sx*((flip?y:x)-m),v=m+sy*((flip?x:y)-m);
      const r=Math.hypot(u-m,v-m),box=Math.max(Math.abs(u-a),Math.abs(v-b));
      let blocked=false,wet=false;
      switch(kind){
        case 0: wet=u===a;blocked=wet&&v!==gate&&v!==end;break;
        case 1: blocked=u%3===0&&(u%2?v>gate:v<end);break;
        case 2: blocked=r<m*.51||r>m*1.13;wet=blocked;break;
        case 3: wet=u===a||v===b;blocked=wet&&!(u===a?[gate,end].includes(v):[gate,end].includes(u));break;
        case 4: blocked=box===2&&u!==a&&v!==b;break;
        case 5: wet=v%3===0;blocked=wet&&u!==a&&u!==(v%2?gate:end);break;
        case 6: blocked=Math.abs(u-v)>m+1||Math.abs(u+v-2*m)>m+2||u===a&&v>gate&&v<end;wet=blocked&&u!==a;break;
        case 7: blocked=u%3===0&&v%3!==1||v%3===0&&u%3!==2;break;
        case 8: wet=u===a+Math.round(Math.sin(v*.7+phase))||v===b&&u<a;blocked=wet&&v!==gate&&v!==end&&u!==1;break;
        case 9: blocked=box>=2&&box%2===0&&!(v===b&&(box%4?u<a:u>a))&&!(u===a&&v<b);break;
        case 10: blocked=!lanes.has(i);break;
        case 11:{
          const shore=Math.sin(.75*u+phase)*1.4+b;
          wet=Math.abs(v-shore)<1.3;
          blocked=wet&&u!==gate&&u!==end&&u!==a;
          break;
        }
        case 12: blocked=(u+v)%4===0&&Math.abs(v-b)>1&&u!==gate&&u!==end;break;
        case 13:
        case 14:{
          const onLand=coves.some(c=>Math.hypot(u-c.x,v-c.z)<c.r);
          wet=!onLand&&kind===13;
          blocked=!onLand&&u!==coves[0].x&&u!==coves[1].x&&v!==coves[2].z&&v!==coves[0].z;
          break;
        }
      }
      // Break up large plazas with ponds and join adjacent lanes with shortcuts.
      if(!wet&&blocked&&rand(9)===0)blocked=false;
      if(!blocked&&!wet&&u>1&&v>1&&u<n-2&&v<n-2&&Math.hypot(u-b,v-a)<1.45&&[1,4,7,9].includes(kind))blocked=wet=true;
      if(attempt>=20){blocked=false;wet=false}
      if(wet)(blocked?water:bridges).add(i);
      if(!blocked&&(wet||kind===10||attempt>=10||roll()>.045+.075*stage.difficulty))free.add(i);
    }
    if(!free.size)continue;
    const start=pick([...free]),{q,prev,dist}=flood(start,free);
    if(q.length<inside.length*(kind===10?.4:.46))continue;
    const far=q.filter(i=>dist.get(i)>=Math.max(5,Math.floor(dist.get(q.at(-1))*.72)));
    if(!far.length||attempt<10&&dist.get(q.at(-1))<n-2)continue;
    const exit=pick(far),passage=new Set();
    for(let i=exit;i!==null;i=prev.get(i))passage.add(i);
    if(q.length-passage.size<8)continue;
    const map=Array.from({length:n},()=>Array(n).fill(1));
    for(const i of q)map[Math.floor(i/n)][i%n]=0;
    // Prefer existing banks. A plaza can give up a tile only if the rest stays connected.
    const open=new Set(q),gardens=new Map();
    // Give a landmark a full courtyard and a campsite a two-tile pitch.
    // These footprints obey the same connectivity check as the smaller plots.
    const lots=new Map(),occupied=new Map();
    function reserve(slot,depth){
      const candidates=[];
      for(const i of inside){
        const x=i%n,z=Math.floor(i/n);
        if(x>n-3||z>n-1-depth)continue;
        const area=depth===2?[i,i+1,i+n,i+n+1]:[i,i+1];
        if(area.some(j=>passage.has(j)||bridges.has(j)||water.has(j)||occupied.has(j)
          ||dirs.some(k=>bridges.has(j+k))))continue;
        if(!area.some(j=>dirs.some(k=>open.has(j+k)&&!area.includes(j+k))))continue;
        const cost=area.filter(j=>open.has(j)).length;
        if(open.size-cost-passage.size<9)continue;
        const score=roll()*3-cost*.46-(slot===0?z*.42:0);
        candidates.push({i,x,z,area,score});
      }
      for(const lot of candidates.sort((a,b)=>b.score-a.score)){
        const rest=new Set(open);
        for(const j of lot.area)rest.delete(j);
        if(flood(start,rest).q.length!==rest.size)continue;
        for(const j of lot.area){
          open.delete(j);map[Math.floor(j/n)][j%n]=1;
          occupied.set(j,lot.i);
        }
        lot.depth=depth;
        lots.set(lot.i,lot);
        gardens.set(lot.i,slot);
        return true;
      }
      return false;
    }
    const estate=reserve(0,2);
    if(estate && (stage.num===1||rand(3)!==0))reserve(4,1);
    const spots=inside.filter(i=>!occupied.has(i));
    const choices=spots.filter(i=>!water.has(i)&&!bridges.has(i)&&!passage.has(i)&&
      dirs.some(k=>open.has(i+k))&&!dirs.some(k=>bridges.has(i+k)));
    const distance=(i,j)=>Math.hypot(i%n-j%n,Math.floor(i/n)-Math.floor(j/n));
    const target=Math.floor(n/2)+rand(3);
    let nextSlot=estate?1:0;
    for(const gap of [2.65,1.95,1.4]){
      for(let count=choices.length;count>0&&gardens.size<target;){
        const j=rand(count),i=choices[j];
        choices[j]=choices[--count];choices[count]=i;
        if([...gardens.keys()].some(k=>distance(k,i)<gap)||!dirs.some(k=>open.has(i+k)))continue;
        if(open.has(i)){
          if(open.size-passage.size<=8)continue;
          open.delete(i);
          if(flood(start,open).q.length!==open.size){open.add(i);continue}
          map[Math.floor(i/n)][i%n]=1;
        }
        if(nextSlot===4&&lots.size===2)nextSlot++;
        gardens.set(i,nextSlot++);
      }
    }
    if(gardens.size<4||nextSlot<4)continue;
    // Rock pools occupy spare solid pockets on otherwise dry boards.
    if(water.size<3){
      const banks=inside.filter(i=>!open.has(i)&&!occupied.has(i)&&!gardens.has(i)&&!bridges.has(i));
      const near=banks.filter(i=>dirs.some(k=>gardens.has(i+k)));
      const first=pick(near.length?near:banks);
      if(first!==undefined){
        water.add(first);
        for(const dir of dirs)if(banks.includes(first+dir)&&water.size<3)water.add(first+dir);
      }
    }
    const channels=new Set(water);
    for(const i of cells){
      const {x,y}=point(i);
      if(x===Math.floor(n/2)&&y===0)continue;
      if((!x||!y||x===n-1||y===n-1)&&(dirs.some(d=>channels.has(i+d))||Math.hypot(x-m,y-m)>m*1.21))water.add(i);
    }
    return {map,width:n,height:n,playerPos:point(start),portalPos:point(exit),passage,water,bridges,gardens,occupied,lots,layout:names[kind]};
  }
}

// Shortest legal route at this turn. The player and enemies share these corridors.
function tilePath(d,from,to,blocked){
  const n=d.width,start=from.y*n+from.x,end=to.y*n+to.x;
  const prev=new Int16Array(n*n).fill(-1),q=[start];
  prev[start]=start;
  for(const i of q){
    if(i===end){
      const path=[];
      for(let j=end;;j=prev[j]){
        path.push({x:j%n,y:Math.floor(j/n)});
        if(j===start)return path.reverse();
      }
    }
    for(const j of [i-n,i+1,i+n,i-1]){
      if(prev[j]!==-1||d.map[Math.floor(j/n)][j%n]||blocked.has(j))continue;
      prev[j]=i;q.push(j);
    }
  }
  return [];
}
