/**
 * ============================================================================
 * MAIN ROGUELIKE ENGINE WITH PROXIMITY TILE REVEAL & ALL MAP VISIBLE
 * ============================================================================
 */
class RogueEngine {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.sound = new SoundEngine();

    this.state = 'TITLE_SCREEN';
    this.mode='endless';
    this.pool=[];
    this.level = 1;
    this.score = 0;
    this.steps = 0;
    this.itemsCollected = 0;
    this.elapsedTime = 0;
    this.visitedTiles = new Set();

    this.maxHp = 100;
    this.hp = 100;
    this.shieldHits = 0;
    this.scoreMultiplier = 1.0;
    this.multiplierTurns = 0;
    this.poisonTurns = 0;
    this.blindTurns = 0;

    this.playerX = 1;
    this.playerY = 1;
    this.renderPlayerX = 1;
    this.renderPlayerY = 1;
    this.fromPlayerX = 1;
    this.fromPlayerY = 1;
    this.targetPlayerX = 1;
    this.targetPlayerY = 1;
    this.moveProgress = 1.0;
    this.enemyDuration = .135;
    this.moveDuration = .165; // One complete walking stride per tile
    this.isSliding = false;

    this.particles = [];
    this.floatingTexts = [];
    this.impactFlash = 0;
    this.impactFlashColor = 'rgba(239, 68, 68, 0.5)';

    this.dungeon = null;
    this.biome = BIOME_TYPES.forest;
    this.leaderboard = this.loadLeaderboard();
    this.bestDepth=0;
    try{this.bestDepth=Number(localStorage.getItem('rg-depth'))||0}catch{}

    this.inventory = {
      health: 0,
      shield: 0,
      kit: 0,
      scanner: 0,
      multiplier: 0,
      antidote: 0,
      repair: 0, warp: 0,
      bomb: 0
    };

    this.initDOM();
    this.feats={};
    try{this.feats=JSON.parse(localStorage.getItem('rg-feats')||'{}')||{}}catch{}
    this.stamps=new Set();
    try { this.stamps=new Set(JSON.parse(localStorage.getItem('rg-passport-v1')||'[]')); } catch {}
    this.runStamps=0;
    this.earnedCount=achievementList(this).filter(a=>a.done).length;
    this.book=document.getElementById('passport');
    this.book.querySelector('#close-book').onclick=()=>this.book.close();
    for(const id of ['open-book','travel'])document.getElementById(id).onclick=()=>this.openBook();
    expeditionUI(this);
    setupPreferences(this);
    if(this.feats.sketches>=8&&!this.feats.alpineWelcomed){
      const greet=()=>{
        if(document.getElementById('dawn'))return requestAnimationFrame(greet);
        this.welcomeExplorer();
      };
      requestAnimationFrame(greet);
    }
    installGuide(this);
    this.setupListeners();
    resetVoyage(this);
    this.updateInventoryUI();
    this.loadFloor(1);
    restoreVoyage(this);
    this.state = 'TITLE_SCREEN';
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    if (typeof ResizeObserver !== 'undefined') {
      this.canvasObserver = new ResizeObserver(() => this.resizeCanvas());
      this.canvasObserver.observe(document.querySelector('.canvas-frame'));
    }

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  flashImpact(type){
    if(this.settings.buzz&&typeof navigator!=='undefined')navigator.vibrate?.(18);
    if(!this.settings.shake||this.settings.reduce)return;
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
    this.impactFlash=type==='heavy_damage'?.33:.18;
    this.impactFlashColor=type==='crit'?'#ffc953':'#dc3333';
  }

  initDOM() {

    this.hudHpText = document.getElementById('hud-hp-text');
    this.hudBiomeName = document.getElementById('hud-biome-name');
    this.hudFloorNum = document.getElementById('hud-floor-num');
    this.hudScore = document.getElementById('hud-score');
    this.hudTimer = document.getElementById('hud-timer');
    this.toast = document.getElementById('event-toast');

    this.headerInventoryBadge = document.getElementById('header-inventory-badge');
    this.btnInventoryHeader = document.getElementById('btn-inventory-header');
    this.overlayTitle = document.getElementById('overlay-title');
    this.overlayGuide = document.getElementById('overlay-guide');
    this.overlayInventory = document.getElementById('overlay-inventory');
    this.modalInventoryList = document.getElementById('modal-inventory-list');
    this.inventoryQuickbar = document.getElementById('inventory-quickbar');

    this.overlayLeaderboard = document.getElementById('overlay-leaderboard');
    this.overlayGameOver = document.getElementById('overlay-game-over');
    this.btnAudio = document.getElementById('btn-audio');
  }

  formatTime(sec) {
    const totalSec = Math.max(0, Math.floor(sec || 0));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const mm = mins < 10 ? `0${mins}` : `${mins}`;
    const ss = secs < 10 ? `0${secs}` : `${secs}`;
    return `${mm}:${ss}`+(this.mode==='sprint'?'.'+String(Math.floor(sec*100)%100).padStart(2,'0'):'');
  }

  welcomeExplorer(){
    if(this.feats.alpineWelcomed||!(this.feats.sketches>=8))return;
    this.feats.alpineWelcomed=true;
    try{localStorage.setItem('rg-feats',JSON.stringify(this.feats))}catch{}
    const banner=document.createElement('div');
    banner.setAttribute('role','status');
    banner.style.cssText='position:fixed;z-index:99999;left:50%;top:24%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:12px 18px;background:#073e48;color:#ffdc84;border:2px solid #ffc451;border-radius:22px;box-shadow:0 0 24px #ffc45199;font-weight:bold;width:max-content;max-width:90vw;pointer-events:none';
    banner.innerHTML=portrait('Alpine')+'A hidden explorer joins you!';
    banner.firstChild.style.cssText='width:48px;height:48px';
    (document.querySelector('dialog[open]')||document.body).append(banner);
    popIn(this,banner);
    audioCue(this,990,.34);
    setTimeout(()=>banner.remove(),4200);
  }

  progress(...keys){
    if(this.practice)return;
    const old=this.earnedCount??0;
    for(const key of keys)if(key)this.feats[key]=(this.feats[key]||0)+1;
    if(keys.includes('sketches'))this.welcomeExplorer();
    const earned=achievementList(this).filter(a=>a.done).length;
    if(earned>old)audioCue(this,990,.34);
    if(earned>old)this.addFloatingText(this.playerX,this.playerY,'★ Achievement unlocked','#ffd277');
    this.earnedCount=earned;
    try{localStorage.setItem('rg-feats',JSON.stringify(this.feats))}catch{}
  }

  openBook(){
    const find=id=>this.book.querySelector('#'+id);
    const list=achievementList(this);
    let page=0;
    const perPage=Math.min(10,Math.max(1,Math.floor((innerHeight*.92-215)/117))*(innerWidth>=720?2:1));
    const last=Math.ceil(list.length/perPage);
    const flip=delta=>{
      page=Math.min(last,Math.max(0,page+delta));
      find('back-page').disabled=!page;
      find('forward-page').disabled=page===last;
      find('binding').hidden=!page;
      find('folio').textContent='Achievements · '+page+' / '+last;
      const offset=(page-1)*perPage;
      const sheet=find('book-list');
      find('stats-tab').setAttribute('aria-pressed',String(!page));
      find('seals-tab').setAttribute('aria-pressed',String(!!page));
      if(!page)showPlayerStats(this,sheet);
      else sheet.innerHTML=list.slice(offset,page*perPage).map((a,j)=>
        '<article style="--rot:'+((page*5+j*7)%13-6)+'deg;--ink:hsl('+((offset+j)*137%360)+' 61% 29%)" class="'+(a.done?'earned':'pending')+'"><i data-seal="ISLE · '+String(offset+j+1).padStart(2,'0')+'" aria-hidden="true">'+(gearArt[a.icon]?gearIcon(a.icon):glyphs[a.icon]?enamel(a.icon):a.icon)+'</i><strong>'+a.name+
        '</strong><small>'+a.goal+'</small><progress aria-label="'+a.name+'" value="'+a.value+'" max="'+a.total+'"></progress><b>'+
        (a.done?'Unlocked':a.value+' / '+a.total)+'</b></article>').join('');
      sheet.scrollTop=0;
      if(delta)audioCue(this,290,.075);
      if(delta&&!this.settings.reduce&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        sheet.animate?.([{opacity:.45,transform:'perspective(800px) translateX('+delta*10+'px) rotateY('+delta*6+'deg)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
    };
    find('stats-tab').onclick=()=>flip(-page);
    find('seals-tab').onclick=()=>flip(1-page);
    find('back-page').onclick=()=>flip(-1);
    find('forward-page').onclick=()=>flip(1);
    this.book.onkeydown=e=>{if(!page||e.defaultPrevented||find('journal').open||e.target?.tagName==="INPUT")return;if(e.key==='ArrowLeft')flip(-1);if(e.key==='ArrowRight')flip(1)};
    let startX;
    find('book-list').ontouchstart=e=>startX=e.touches[0].clientX;
    find('book-list').ontouchend=e=>{const dx=startX-e.changedTouches[0].clientX;if(page&&Math.abs(dx)>50)flip(Math.sign(dx))};
    flip(0);
    audioCue(this,430);const plates=['forest','cave','desert','endless','magma','pip','cup','bag'];
    find('sketches').innerHTML=plates.map((k,i)=>i<(this.feats.sketches||0)?enamel(k):'<span>◇</span>').join('');
    this.book.showModal();
  }

  showToast(message, color = '#38bdf8') {
    if(this.practice){
      if(roaming(this)&&!this.turn&&/choose|clear landing|deep crack first|no nearby|full|no ailment|defeat the guardian|blocked/i.test(message)){
        trialNote('PiP’s tip',message,'inventory-quickbar');
      }
      return;
    }
    if(this.liveUI&&this.state==='IN_GAME'){
      audioCue(this, /heart|crack|poison|curse|rim|break/i.test(message)?205:580,.13);
      this.warningMotion?.cancel();
    }
    this.toast.textContent=message;
    if(this.liveUI)notifyGlow(this.toast,/crack|poison|curse|rim|break|red tiles|thief|damage|collaps|trap first/i.test(message)?'danger':/heal|cured|mended|armor/i.test(message)?'heal':/gold|points|jewel|kept|found|defeated/i.test(message)?'loot':'info');
    this.toast.classList.add('show');
    if(this.liveUI&&!this.settings.reduce&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const shine=document.createElement('i');
      shine.setAttribute('aria-hidden','true');this.toast.append(shine);
      this.warningMotion=this.toast.animate([
        {translate:'0 -16px',opacity:0,offset:0,easing:'cubic-bezier(.2,.63,.32,1)'},
        {translate:'0 2px',opacity:1,offset:.16,easing:'ease-in-out'},
        {translate:'0 0',opacity:1,offset:.26},
        {translate:'0 0',opacity:1,offset:.84,easing:'ease-in'},
        {translate:'0 -10px',opacity:0,offset:1}
      ],{duration:2400,easing:'linear',composite:'replace'});
    }
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.classList.remove('show'), 2400);
  }

  chooseMode(mode,climate=null,ranked=false){
    if(needsPassport())return askNickname(this,true,()=>this.chooseMode(mode,climate,ranked));
    transition(this,'Preparing your island',()=>this.launch(mode,climate,ranked));
  }
  launch(mode,climate=null,ranked=false){
    if(this.pausedRun)return confirmRun(this,'Replace your paused run?',()=>{
      this.pausedRun=false;this.launch(mode,climate,ranked);
    });
    this.pausedRun=false;
    document.getElementById('resume').hidden=true;
    this.ranked=ranked;
    this.mode=mode;
    this.climate=climate;
    this.startNewGame(1);
    if(globalThis.location)notice(this,mode==='sprint'?'Biome Sprint':'Endless',mode==='sprint'?'Timer starts on your first step each island.':'Reach the turquoise portal. Three visits break a tile.',enamel('compass'),'map');
  }

  startNewGame(stage) {
    if(this.pausedRun&&!stage&&needsPassport())return askNickname(this,true,()=>this.startNewGame(stage));
    clearNotes(this);if(stage&&!this.practice)this.recent=[];
    if(this.pausedRun){
      if(stage)return confirmRun(this,'Start a new run?',()=>{this.pausedRun=false;this.startNewGame(stage)});
      this.pausedRun=false;
      document.getElementById('resume').hidden=true;
      if(!stage){
        this.overlayTitle.classList.add('hidden');
        this.state='IN_GAME';applyPreferences(this);mixAudio(this);this.updateHUD();rewards(this);
        return;
      }
    }
    if(this.state==='TITLE_SCREEN'&&!stage){this.mode='endless';this.ranked=false}
    document.getElementById('crossing').classList.remove('arrive');
    this.result=null;this.collapse=null;
    this.pool=[];
    resetVoyage(this);
    if(!this.practice&&this.mode!=='endless')try{localStorage.removeItem(saveKey)}catch{}
    stage=stage||1;
    this.runStamps=0;
    this.level = stage;
    this.packSelection=null;
    this.score = 0;
    this.steps = 0;
    this.itemsCollected = 0;
    this.elapsedTime = 0;
    this.visitedTiles = new Set();
    this.hp = this.maxHp;
    this.shieldHits = 0;
    this.scoreMultiplier = 1.0;
    this.multiplierTurns = 0;
    this.poisonTurns = 0;
    this.blindTurns = 0;

    this.inventory = {
      health: 0,
      shield: 0,
      kit: 0,
      scanner: 0,
      multiplier: 0,
      antidote: 0,
      repair: 0, warp: 0,
      bomb: 0
    };

    this.overlayTitle.classList.add('hidden');
    this.overlayGameOver.classList.add('hidden');
    this.overlayLeaderboard.classList.add('hidden');
    this.overlayGuide.classList.add('hidden');
    if(this.overlayInventory.open)this.overlayInventory.close();

    this.state = 'IN_GAME';
    applyPreferences(this);
    this.loadFloor(this.level);
    if(this.liveUI&&!this.practice)this.arrival(0,0,0);
    checkpoint(this);
    this.updateInventoryUI();
    this.sound.play('portal');
  }

  updateInventoryUI(){ drawPack(this); }

  useItem(itemId) {
    if(this.loading||this.collapse||document.getElementById('discovery').open||document.getElementById('reward').open)return;
    if (this.turn || this.state !== 'IN_GAME'||this.overlayInventory.open) return;
    if(this.targeting)cancelLanding(this);
    if(itemId==='kit')return this.disarm();
    if(this.practice&&!practiceAction(this,itemId==='health'?'heal':itemId==='scanner'?'path':itemId))return;
    const def = ITEMS[itemId];
    if (!def) return;

    const count = this.inventory[itemId] || 0;
    if (count <= 0) {
      this.showToast(`No ${def.name} left in satchel!`, '#ef4444');
      return;
    }

    const reason=unavailable(this,itemId);
    if(reason)return this.showToast(reason,'#ffbe65');
    if(itemId==='repair')return repairChoices(this);
    if(itemId==='warp')return warpChoices(this);
    this.usedSupply=true;this.inventory[itemId]--;
    this.progress('supplies',itemId==='health'&&'elixirs',itemId==='shield'&&'shields');

    switch (itemId) {
      case 'health': {
        const healed = Math.min(def.heal || 30, this.maxHp - this.hp);
        this.hp = Math.min(this.maxHp, this.hp + (def.heal || 30));
        this.sound.play('heal');
        this.addFloatingText(this.playerX, this.playerY, `+${healed/20} ♥`, '#10b981');
        this.spawnBurst(this.playerX, this.playerY, '#10b981', 16);
        this.showToast(`Restored +${healed/20} ♥!`, '#10b981');
        break;
      }
      case 'shield': {
        const gain=2-this.shieldHits;
        this.shieldHits=2;
        this.sound.play('shield');
        this.addFloatingText(this.playerX, this.playerY, `+${gain} armor ♥`, '#38bdf8');
        this.spawnBurst(this.playerX, this.playerY, '#38bdf8', 18);
        this.showToast(`Aegis Barrier (+${gain} armor hearts)`, '#38bdf8');
        break;
      }
      case 'scanner': {
        this.progress('paths');
        this.routeOn=true;
        this.sound.play('item');
        this.refreshRoute();
        lessonDone(this,'path');
        this.showToast('Compass active until the portal','#ffdc74');
        break;
      }
      case 'multiplier': {
        this.scoreMultiplier = 2.0;
        this.multiplierTurns = 15;
        this.sound.play('item');
        this.addFloatingText(this.playerX, this.playerY, '2x Multiplier!', '#c084fc');
        this.spawnBurst(this.playerX, this.playerY, '#c084fc', 20);
        this.showToast('Arcane Surge: 2x Score for 15 moves!', '#c084fc');
        break;
      }
      case 'antidote': {
        this.dungeon.field.burn=0;this.immune=3;
        this.poisonTurns = 0;
        this.blindTurns = 0;
        const healed = Math.min(10, this.maxHp - this.hp);
        this.hp = Math.min(this.maxHp, this.hp + 10);
        this.sound.play('antidote');
        this.addFloatingText(this.playerX, this.playerY, 'Purified! +½ ♥', '#10b981');
        this.spawnBurst(this.playerX, this.playerY, '#10b981', 18);
        this.showToast('Cured poison & curses completely!', '#10b981');
        break;
      }
      case 'bomb': {
        let enemiesHit = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const tx = this.playerX + dx;
            const ty = this.playerY + dy;
            if (this.dungeon.enemies) {
              const hitEnemy = this.dungeon.enemies.find(e => !e.dead && e.x === tx && e.y === ty);
              if (hitEnemy&&!hitEnemy.boss) {
                hitEnemy.hp -= 40;
                this.world3d?.impact?.(hitEnemy, dx, dy);
                this.spawnBurst(hitEnemy.x, hitEnemy.y, '#f97316', 16);
                this.addFloatingText(hitEnemy.x, hitEnemy.y, '-2 ♥ Bomb!', '#f97316');
                enemiesHit++;
                if (hitEnemy.hp <= 0) {
                  hitEnemy.dead = true; this.kills++; this.progress('wins');
                  if(hitEnemy.stolen)offerSupply(this,hitEnemy.stolen);
                  this.sound.play('enemy_death');
                  const killScore = Math.round(hitEnemy.data.scoreValue * this.scoreMultiplier);
                  this.score += killScore;
                  this.addFloatingText(hitEnemy.x, hitEnemy.y, `+${killScore} Defeated!`, '#10b981');
                }
              }
            }
          }
        }
        this.sound.play('bomb');
        this.flashImpact('crit');
        this.spawnBurst(this.playerX, this.playerY, '#f97316', 24);
        const msg='Blast struck '+enemiesHit+' enemies!';
        this.addFloatingText(this.playerX, this.playerY, 'Pulse Blast!', '#f97316');
        this.showToast(msg, '#f97316');
        break;
      }
    }

    this.updateHUD();
    this.updateInventoryUI();
    checkpoint(this);rewards(this);
    if(itemId==='health')lessonDone(this,'heal');
    if(itemId==='bomb')lessonDone(this,'bomb');
    if(itemId==='antidote')lessonDone(this,'antidote');
  }

  loadFloor(level) {
    const generating=performance.now();
    closeStory(this);
    this.turn = null;
    this.openPackOnRest=false;
    this.particles.length=0;
    this.floatingTexts.length=0;
    this.nextStep=null;
    this.enemyCursor = 0;
    this.rng={seed:this.seed+'/'+level};
    building=this.rng;
    const timed=this.mode==='sprint'&&!this.practice;
    if(!this.pool.length){
      this.pool=REGIONS.filter(r=>!timed||r.climate===this.climate);
      for(let i=this.pool.length-1;i>0;i--){
        const j=Math.floor(roll('pool')*(i+1));
        [this.pool[i],this.pool[j]]=[this.pool[j],this.pool[i]];
      }
      if(level>1&&this.pool.length>1&&this.pool.at(-1)===REGIONS[this.biome?.num-1])this.pool.unshift(this.pool.pop());
    }
    const challenge=timed?1+(level-1)*7:Math.min(100,level+Math.floor((level-1)*1.5));
    this.biome=countryStage(this.practice||this.state==='TITLE_SCREEN'?1:this.pool.pop().num,(challenge-1)/99);
    const deck=Array.from({length:15},(_,i)=>i),patternSeed={seed:this.seed+'/patterns/'+Math.floor((level-1)/15)};
    shuffle(deck,()=>draw(patternSeed,'deck'));
    this.biome.pattern=deck[(level-1)%15];
    this.biome.boardSize=9+Math.min(6,Math.floor(Math.sqrt(level-1)*(timed?2:1.35)));
    if(timed){
      this.biome.guest=REGIONS[this.biome.num-1];
      this.biome.place=lands[this.biome.climate];
    }
    if(!this.practice&&this.state!=='TITLE_SCREEN'){
      this.biome.native=true;
      this.biome.guardian=habitats[this.biome.climate][2];
      this.biome.arena=level%(timed?10:5)===0&&!this.legacyFloor;
    }
    if(this.practice){
      Object.assign(this.biome,{name:chapters[this.practice.section],place:'Practice garden',guest:REGIONS[3],wind:.45});
      this.dungeon=practiceBoard(this.biome,this.practice.section);
    }else this.dungeon = DungeonGenerator.generate(challenge, this.biome);

    this.biome.rosterStart??=Math.floor(roll('roster')*bestiary.length);
    building=undefined;
    this.routeOn=false;this.route=[];
    this.dungeon.visits=new Uint8Array(this.dungeon.width*this.dungeon.height);
    this.floorStart=this.steps;
    this.par=this.dungeon.par;
    this.playerX = this.dungeon.playerPos.x;
    this.playerY = this.dungeon.playerPos.y;
    this.renderPlayerX = this.playerX;
    this.renderPlayerY = this.playerY;
    this.fromPlayerX = this.playerX;
    this.fromPlayerY = this.playerY;
    this.targetPlayerX = this.playerX;
    this.targetPlayerY = this.playerY;
    this.moveProgress = 1.0;
    this.isSliding = false;

    this.visitedTiles = new Set();
    this.recordLanding();
    makeField(this);
    if(this.practice)setupLesson(this,this.practice.section);
    if(this.biome.arena)prepareArena(this);
    else if(this.biome.native&&!this.legacyFloor){
      if(!timed&&level<8)learningFloor(this);else habitatTiles(this);
    }
    this.dungeon.timing=false;this.dungeon.arrivedAt=this.elapsedTime;
    mixAudio(this);
    this.updateHUD();

    const formattedFloor = level < 10 ? `0${level}` : `${level}`;
    this.showToast(`${this.biome.name} · ${this.dungeon.layout} · ${this.biome.guardian}`, this.biome.portalColor);

    // Ambient burst
    for (let i = 0; i < 20; i++) {
      this.spawnParticle(
        this.playerX + (Math.random() - 0.5) * 2,
        this.playerY + (Math.random() - 0.5) * 2,
        this.biome.particleColor,
        (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 1.5,
        0.8
      );
    }
    if(timed)this.startClock+=performance.now()-generating;
  }

  handleMove(dx, dy) {
    if(this.targeting)cancelLanding(this);
    if(this.loading)return;
    if(this.liveUI){
      for(const id of ['points','fieldbook','overlay-inventory','reward'])if(rankEl(id).open)rankEl(id).close();
      
    }
    if(this.state!=='IN_GAME'||this.openPackOnRest||this.book.open||this.overlayInventory.open||!this.overlayGuide.classList.contains('hidden'))return;
    if(this.collapse||document.getElementById('discovery').open)return;
    if(this.turn){
      if(this.practice)return;
      if(dx||dy)this.nextStep={dx,dy,at:performance.now()};
      return;
    }

    closeStory(this);
    for(const id of ['fieldbook','points'])if(rankEl(id).open)rankEl(id).close();
    const nx = this.playerX + dx;
    const ny = this.playerY + dy;
    if(this.practice){
      const action=!dx&&!dy?'wait':this.dungeon.enemies.some(e=>!e.dead&&e.x===nx&&e.y===ny)?'strike':'step';
      if(!practiceAction(this,action,nx,ny))return;
    }
    const board=this.dungeon;
    if(sealed(board,ny*board.width+nx))return this.showToast('Blocked · Go around the pillar');
    if(portalLocked(board)&&nx===board.portalPos.x&&ny===board.portalPos.y)return this.showToast('Defeat the guardian to open the portal.');
    // Check if bumping into an enemy to attack
    if (dx !== 0 || dy !== 0) {
      const targetEnemy = this.dungeon.enemies ? this.dungeon.enemies.find(e => !e.dead && e.x === nx && e.y === ny) : null;
      if (targetEnemy) {
        if(targetEnemy.boss)return strikeBoss(this,targetEnemy,dx,dy);
        // Player strikes enemy with sword!

        const playerDmg=attackValue(this,targetEnemy,dx,dy),isCrit=playerDmg>20;
        targetEnemy.hp-=playerDmg;
        const strikeX=targetEnemy.x,strikeY=targetEnemy.y;
        if(this.brace&&targetEnemy.hp>0)shove(this,targetEnemy,dx,dy);
        this.brace=false;
        this.world3d?.strike?.(null, dx, dy);
        this.world3d?.impact?.(targetEnemy, dx, dy, 32);

        if (isCrit) {
          // Critical hit
          this.sound.play('crit_hit');
          this.flashImpact('crit');
          this.spawnBurst(targetEnemy.x, targetEnemy.y, '#fde047', 28);
          this.spawnBurst(targetEnemy.x, targetEnemy.y, '#f59e0b', 16);
          this.addFloatingText(strikeX, strikeY, `Heavy −${playerDmg/20} ♥`, '#fde047');
        } else {
          // Standard slash attack
          this.sound.play('slash');
          this.spawnBurst(targetEnemy.x, targetEnemy.y, '#f59e0b', 14);
          this.addFloatingText(targetEnemy.x, targetEnemy.y, `-${playerDmg/20} ♥`, '#fbbf24');
        }

        if (targetEnemy.hp <= 0&&!targetEnemy.dead) {
          targetEnemy.dead = true; this.kills++; this.progress('wins');
          if(targetEnemy.stolen)offerSupply(this,targetEnemy.stolen);
          this.sound.play('enemy_death');
          this.spawnBurst(targetEnemy.x, targetEnemy.y, targetEnemy.data.color || '#ef4444', 26);
          const killScore = Math.round(targetEnemy.data.scoreValue * this.scoreMultiplier);
          this.score += killScore;
          this.addFloatingText(targetEnemy.x, targetEnemy.y, `+${killScore} Defeated!`, '#10b981');
          this.showToast(`Defeated ${targetEnemy.data.name}! +${killScore} PTS`, '#10b981');

          // Item drop chance upon defeat
          if (!this.practice && (this.mode==='sprint'||this.level>=8) && draw(this.rng,'drops') < 0.28 && !this.dungeon.items.some(it => it.x === targetEnemy.x && it.y === targetEnemy.y)) {
            const dropKeys = ['health', 'shield', 'multiplier', 'antidote', 'bomb'];
            // One draw as before. Split the remaining 76% equally.
            const pick=draw(this.rng,'events');
            const dKey=pick<.24?'health':dropKeys[1+Math.floor((pick-.24)/.19)];
            this.dungeon.items.push({ x: targetEnemy.x, y: targetEnemy.y, type: dKey, data: ITEMS[dKey], collected: false, revealed: true });
            this.spawnBurst(targetEnemy.x, targetEnemy.y, ITEMS[dKey].color || '#38bdf8', 12);
          }
        }

        this.steps++;
        this.beginResponse(.09);
        return;
      }
    }

    let isActualMove = false;
    let isRetread = false;

    if (dx === 0 && dy === 0) {
      // Resting/waiting turn
      this.bracedAt=this.steps+1;this.brace=true;
      this.addFloatingText(this.playerX, this.playerY, this.practice?'Wait...':'Brace −½ ♥', '#94a3b8');
    } else if (nx >= 0 && ny >= 0 && nx < this.dungeon.width && ny < this.dungeon.height) {
      if (this.dungeon.map[ny][nx] === 1) {
        this.addFloatingText(this.playerX, this.playerY, 'Blocked', '#94a3b8');
        return;
      }

      // Check backtracking penalty vs exploration bonus
      const tileKey = `${nx},${ny}`;
      if (this.visitedTiles.has(tileKey)) {
        isRetread = true;
      } else {
        this.visitedTiles.add(tileKey);
      }
      this.dungeon.field.burn=0;
      isActualMove = true;
      startIslandTimer(this);

      // Initialize smooth slide trajectory
      this.fromPlayerX = this.renderPlayerX;
      this.fromPlayerY = this.renderPlayerY;
      this.stepX=this.playerX;this.stepY=this.playerY;
      this.targetPlayerX = nx;
      this.targetPlayerY = ny;
      this.playerX = nx;
      this.playerY = ny;
      this.moveProgress = 0.0;
      this.isSliding = true;

      // Sliding launch dust puff
      for (let i = 0; i < 3; i++) {
        this.spawnParticle(
          this.fromPlayerX + 0.5 - dx * 0.25,
          this.fromPlayerY + 0.75 - dy * 0.25,
          'rgba(255,255,255,0.35)',
          -dx * 0.5 + (Math.random() - 0.5) * 0.4,
          -dy * 0.5 - Math.random() * 0.3,
          0.28
        );
      }
    } else {
      return;
    }

    this.steps++;
    if(isActualMove&&!this.practice)try{localStorage.setItem('ti.walked',String((Number(localStorage.getItem('ti.walked'))||0)+1))}catch{}
    const stepSound = (this.biome && this.biome.ambientSound) ? `step_${this.biome.ambientSound}` : 'step';
    if(this.dungeon.bridges.has(this.playerY*this.dungeon.width+this.playerX))audioCue(this,135,.055);
    else this.sound.play(stepSound);
    if(isActualMove)soundLayer(this,"step");

    // Apply exploration gain or backtracking penalty
    if (isActualMove) {
      if (isRetread) {
        const lost=Math.min(this.score,1);this.score-=lost;
        this.addFloatingText(this.playerX, this.playerY, lost?'−1 Retread':'Retread', '#f87171');
      } else {
        const evaded=this.dungeon.enemies.some(e=>!e.dead&&e.warning?.includes(this.stepY*this.dungeon.width+this.stepX)&&!e.warning.includes(ny*this.dungeon.width+nx));
        const closer=distance({x:nx,y:ny},this.dungeon.portalPos)<distance({x:this.stepX,y:this.stepY},this.dungeon.portalPos);
        const moveGain = (5+(closer?2:0)+(evaded?5:0))*this.scoreMultiplier;
        this.score += moveGain;this.addFloatingText(nx,ny,'+'+moveGain,'#ffdf64');
      }
    }

    if(isActualMove&&this.perks.includes('Windstep')&&(this.steps-this.floorStart)%7===0)this.freeStep=true;
    this.beginResponse(isActualMove ? this.moveDuration : .05);
    if(this.turn)this.turn.arrival=isActualMove;
  }

  beginResponse(delay) {
    if(this.brace&&this.bracedAt!==this.steps)this.brace=false;
    this.updateHUD();
    if(this.hp<=0&&inTrial(this))return trialFailure(this,false);
    if (this.hp <= 0) return this.triggerGameOver('Fell in ' + this.biome.name);
    this.hudScore.innerText=this.score.toLocaleString();
    if(this.practice)this.practice.pending=lessons[this.practice.index][0];
    this.turn = { phase: 'player', remaining: delay };
  }

  updateTurn(dt) {
    if (!this.turn || this.state !== 'IN_GAME') return;
    this.turn.remaining -= dt;
    if (this.turn.remaining > 0) return;
    if (this.turn.phase === 'player') {
      if (this.moveProgress < 1) return;
      if(this.turn.arrival){
        if(!this.recordLanding()){
          this.turn=null;this.nextStep=null;
          this.collapse={at:performance.now(),x:this.playerX,y:this.playerY};
          this.spawnBurst(this.playerX,this.playerY,'#ff845e',22);
          soundLayer(this,'collapse');
          if(inTrial(this))return trialFailure(this,true);
          if(this.practice)return lessonDone(this,'step');
          this.hp=0;this.updateHUD();
          return this.triggerGameOver('The ground collapsed on your third visit');
        }
        if(this.practice&&this.practice.section===0&&this.practice.index<5){
          this.turn=null;this.nextStep=null;this.updateHUD();lessonDone(this,'step');return;
        }
        if(!this.practice)this.dungeon.leftStart=true;
        this.resolveTileEvents(this.playerX,this.playerY);
        const d=this.dungeon,i=indexOfTile(d,heroPoint(this));
        const sliding=this.turn.gliding;
        if(sliding&&!hotTile(this,i,this.steps-1)&&!d.field.special?.some(t=>t.i===i)&&!d.field.pads.includes(i)&&!d.field.weather.includes(i)&&
           ![d.portalPos,d.stamp,...d.traps,...d.items].some(t=>t&&indexOfTile(d,t)===i)&&this.hp>0){
          if(glide(this))return;
        }else if(fieldStep(this)===true)return;
      }
      const actor = this.hp>0?this.processEnemyTurns():null;
      if(outer(this.dungeon,indexOfTile(this.dungeon,heroPoint(this)))){this.hp-=this.absorb(10);this.showToast('Shrinking rim · Move inward');}
      this.resolveTurnEffects();
      if(roaming(this)&&this.turn.arrival){
        const step=++this.practice.walked;
        if(step===1){this.scoreMultiplier=2;this.multiplierTurns=15}
        if(step===2&&!this.immune)this.poisonTurns=4;
      }
      if(!this.practice&&this.hp<=0&&this.perks.includes('Second chance')){
        this.revived=true;this.perks.splice(this.perks.indexOf('Second chance'),1);this.hp=20;this.showToast('Second chance · One heart');
      }
      this.updateHUD();
      this.turn = {phase:'enemy', remaining: actor ? (actor.moveProgress<1?this.enemyDuration:.095) : 0, actor};
      if (actor) return;
    }
    if (this.turn.actor?.moveProgress < 1) return;
    this.turn = null;
    if(this.daily&&!this.practice)this.ghost.push([this.level,this.steps-this.floorStart,this.playerX,this.playerY]);
    if(this.hp<=0&&inTrial(this))return trialFailure(this,false);
    if (this.hp <= 0) return this.triggerGameOver('Fell in ' + this.biome.name);
    if(this.practice){
      lessonDone(this,this.practice.pending);
      if(!roaming(this))return;
    }
    const portal = this.dungeon.portalPos;
    if (!this.practice && this.playerX === portal.x && this.playerY === portal.y&&!bossAlive(this.dungeon))return this.advanceLevel();
    if(!this.practice&&(this.mode==='sprint'||this.level>=8)&&(this.steps-this.floorStart)%Math.max(7,12-Math.floor(this.level/20))===0)this.reinforce();
    checkpoint(this);
    
    if(this.pending.length)rewards(this);
    if(this.openPackOnRest){
      this.openPackOnRest=false;
      this.updateInventoryUI();
      this.overlayInventory.show();
      return;
    }
    const queued=this.nextStep;
    this.nextStep=null;
    if(queued&&performance.now()-queued.at<345)this.handleMove(queued.dx,queued.dy);
  }

  /**
   * ==========================================================================
   * TURN-BASED ENEMY AI: DETECTION RANGE, AGGRO, PURSUIT & MELEE ATTACKS
   * ==========================================================================
   */
  reinforce(){
    const d=this.dungeon,slots=[];
    if(d.field?.kind===15||d.field?.kind===14||d.enemies.filter(e=>!e.dead).length>=10)return;
    for(let y=1;y<d.height-1;y++)for(let x=1;x<d.width-1;x++){
      if(!this.safeLanding(x,y)||Math.abs(this.playerX-x)+Math.abs(this.playerY-y)<4)continue;
      if(d.passage?.has(y*d.width+x)||[d.stamp,...d.items].some(t=>t&&t.x===x&&t.y===y))continue;
      slots.push({x,y});
    }
    if(!slots.length)return;
    const tile=slots[Math.floor(draw(this.rng,'enemy')*slots.length)];
    const e=spawnGuardian(this.biome,d.enemies.length,tile);
    d.enemies.push(e);
    this.spawnBurst(tile.x,tile.y,e.data.color,12);
    this.showToast(e.data.name+' arrived!','#ff9966');
    this.updateHUD();
  }

  processEnemyTurns() { return respond(this); }

  findEnemyNextStep(enemy, targetX, targetY) {
    const d=this.dungeon;
    const occupied=new Set(d.enemies.filter(e=>e!==enemy&&!e.dead).map(e=>e.y*d.width+e.x));
    for(const i of d.field?.pillars||[])occupied.add(i);
    if(d.field?.wall!=null)occupied.add(d.field.wall);
    return tilePath(d,enemy,{x:targetX,y:targetY},occupied)[1];
  }

  isTileWalkableForEnemy(x, y, currentEnemy) {
    if (x < 0 || y < 0 || x >= this.dungeon.width || y >= this.dungeon.height) return false;
    if (this.dungeon.map[y][x] === 1||sealed(this.dungeon,y*this.dungeon.width+x)) return false;
    if (this.dungeon.enemies.some(other => other !== currentEnemy && !other.dead && other.x === x && other.y === y)) {
      return false;
    }
    if (x === this.playerX && y === this.playerY) return false;
    return true;
  }

  resolveTileEvents(px, py) {
    const stamp=this.dungeon.stamp;
    if(stamp&&!stamp.taken&&stamp.x===px&&stamp.y===py){
      stamp.taken=true;
      offerSupply(this,'scanner');
      this.updateInventoryUI();
      if(!this.practice){this.stamps.add(this.biome.num);this.progress()}
      if(!this.practice||inTrial(this))this.runStamps++;
      if(!this.practice)try {localStorage.setItem('rg-passport-v1',JSON.stringify([...this.stamps]))} catch {}
      this.score+=200;this.addFloatingText(px,py,'+200','#ffd35a');this.celebrateUntil=performance.now()+540;
      this.spawnBurst(px,py,'#ffe572',22);
      this.showToast(this.biome.name+' jewel · +200 · +1 compass','#ffdc74');
    }
    const item = this.dungeon.items.find(i => !i.collected && i.x === px && i.y === py);
    if (item) {
      item.collected = true;
      this.itemsCollected++;

      if (item.data.isInstant) {
        this.progress('chests');
        const bonus = Math.round(item.data.bonusScore * this.scoreMultiplier);
        this.score += bonus;
        this.sound.play('item');
        this.addFloatingText(this.playerX, this.playerY, `+${bonus} Gold!`, '#fbbf24');
        this.spawnBurst(this.playerX, this.playerY, '#fbbf24', 18);
        if(item.data.kit)offerSupply(this,'kit');
        const choice=item.data.choice;
        if(choice==='wood')offerSupply(this,'antidote');
        if(choice==='silver'){offerSupply(this,'bomb');offerSupply(this,'scanner')}
        if(choice==='relic'){this.immune=999;this.blindTurns=this.poisonTurns=0}
        if(choice==='journal')this.progress('sketches');
        if(choice==='gold'||choice==='curse')this.pending.push({kind:choice});
        audioCue(this,item.data.choice?740:480,.24);
        this.celebrateUntil=performance.now()+540;
        const extra=item.data.extra;
        if(extra)offerSupply(this,extra);
        this.showToast(item.data.name+(item.data.kit?' · Trap Kit':'')+' · +'+bonus+(extra?' · '+ITEMS[extra].name:''),'#fbbf24');
      } else {
        const kept=offerSupply(this,item.type);
        this.score += Math.round(60 * this.scoreMultiplier);
        this.sound.play('item');
        this.addFloatingText(this.playerX, this.playerY, `+${60*this.scoreMultiplier} · ${item.data.name}`, item.data.color || '#38bdf8');
        this.spawnBurst(this.playerX, this.playerY, item.data.color || '#38bdf8', 14);
        if(kept)this.showToast(`Found ${item.data.name}! Added to satchel`, item.data.color || '#38bdf8');
      }

      this.updateInventoryUI();
    }

    const trap = this.dungeon.traps.find(t => t.x === px && t.y === py);
    if (trap && !trap.triggered) {
      trap.revealed = true;
      trap.triggered = true;
      this.applyTrapEffect(trap);
    }
  }

  toggleRoute(){this.useItem('scanner')}

  refreshRoute(){
    if(!this.routeOn)return;
    const d=this.dungeon;
    const avoid=[...d.enemies.filter(e=>!e.dead),...d.traps.filter(t=>!t.triggered)];
    const blocked=new Set(avoid.map(t=>t.y*d.width+t.x));
    for(const e of d.enemies)if(!e.dead)for(const i of e.warning||[])blocked.add(i);
    d.visits.forEach((n,i)=>{if(n>=2||hotTile(this,i))blocked.add(i)});
    for(const i of d.field?.pillars||[])blocked.add(i);
    if(d.field?.wall!=null)blocked.add(d.field.wall);
    blocked.delete(this.playerY*d.width+this.playerX);
    this.route=tilePath(d,{x:this.playerX,y:this.playerY},d.portalPos,blocked);
  }

  recordLanding(){
    const d=this.dungeon,x=this.playerX,y=this.playerY;
    this.visitedTiles.add(x+','+y);
    d.landings=(d.landings||0)+1;
    const index=y*d.width+x;
    if(d.visits[index]){
      if(!this.retraced&&this.perks.includes('Lightfoot'))d.visits[index]--;
      this.retraced=true;
    }
    const count=++d.visits[index];
    for(const t of d.traps)if(Math.abs(x-t.x)+Math.abs(y-t.y)===1)t.revealed=true;
    if(count===2){
      soundLayer(this,'crack');
      this.showToast('One visit left · Returning here breaks the tile.','#ff866d');
    }
    return count<3;
  }

  safeLanding(x,y){
    const d=this.dungeon;
    return !sealed(d,y*d.width+x)&&d.visits[y*d.width+x]<2&&!d.map[y][x]&&(x!==this.playerX||y!==this.playerY)&&
      !(x===d.portalPos.x&&y===d.portalPos.y)&&
      !d.enemies.some(e=>!e.dead&&e.x===x&&e.y===y)&&
      !d.traps.some(t=>!t.triggered&&t.x===x&&t.y===y);
  }

  nearbyTrap(){
    return this.dungeon.traps.find(t=>!t.triggered&&Math.abs(t.x-this.playerX)+Math.abs(t.y-this.playerY)===1);
  }

  disarm(selected){
    if(this.targeting)cancelLanding(this);
    if(this.state!=='IN_GAME'||this.turn||this.book.open||this.overlayInventory.open)return;
    if(!practiceAction(this,'disarm'))return;
    const t=selected||this.nearbyTrap();
    if(selected&&(selected.triggered||distance(heroPoint(this),selected)!==1))return;
    if(!t)return;
    if(!this.inventory.kit)return this.showToast('Find a Trap Kit in a chest first.','#ffcf77');
    this.usedSupply=true;this.inventory.kit--;
    this.updateInventoryUI();
    t.triggered=true;
    this.progress('disarmed','supplies');
    this.steps++;
    this.spawnBurst(t.x,t.y,'#69ffcc',14);
    this.refreshRoute();
    this.beginResponse(.055);
  }

  absorb(amount){
    const used=Math.min(amount,this.shieldHits*20);
    if(used){
      this.shieldHits-=used/20;
      this.addFloatingText(this.playerX,this.playerY,'−'+used/20+' armor ♥','#82eaff');
    }
    if(amount>used)this.harmed=true;
    return amount-used;
  }

  applyTrapEffect(trap) {
    const def={...trap.data,damage:this.absorb(trap.data.damage)};
    if(!def.damage)return;
    if (def.damage >= 18 || this.hp <= 35) {
      this.sound.play('heavy_hurt');
      this.flashImpact('heavy_damage');
    } else {
      this.sound.play('trap');
      this.flashImpact('damage');
    }

    if (def.damage > 0) {
      this.hp -= def.damage;
      this.world3d?.impact?.(null, 0, 0);
      this.addFloatingText(this.playerX, this.playerY, `-${def.damage/20} ♥`, '#ef4444');
      this.spawnBurst(this.playerX, this.playerY, def.color, 18);
    }
    if (!this.immune&&def.poisonTurns) {
      this.poisonTurns = def.poisonTurns;

    }
    if (!this.immune&&def.blindTurns) {
      this.blindTurns = def.blindTurns;

    }
    if (def.isTeleport) {
      const safe = [];
      for (let y = 1; y < this.dungeon.height - 1; y++) {
        for (let x = 1; x < this.dungeon.width - 1; x++) {
          if(this.safeLanding(x,y)) safe.push({ x, y });
        }
      }
      if (safe.length > 0) {
        const p = safe[Math.floor(draw(this.rng,'events') * safe.length)];
        this.playerX = p.x;
        this.playerY = p.y;
          this.recordLanding();
        this.renderPlayerX = p.x;
        this.renderPlayerY = p.y;
        this.fromPlayerX = p.x;
        this.fromPlayerY = p.y;
        this.targetPlayerX = p.x;
        this.targetPlayerY = p.y;
        this.moveProgress = 1.0;
        this.isSliding = false;
        this.addFloatingText(this.playerX, this.playerY, 'WARPED!', '#06b6d4');
      }
    }
  }

  resolveTurnEffects() {
    if(this.immune>0)this.immune--;
    if(this.hp>0&&this.hp<=40&&this.perks.includes('Alchemist')&&this.inventory.antidote&&this.inventory.health<3){
    }
    if(this.dungeon.field?.kind===10&&this.steps%2&&!this.immune)this.blindTurns=2;
    if (this.poisonTurns > 0 && --this.poisonTurns===0) {

      if(this.absorb(10)){
        this.hp -= 10;
        this.world3d?.impact?.(null, 0, 0);
        this.addFloatingText(this.playerX, this.playerY, '-½ ♥ Poison', '#a855f7');
      }
    }
    if (this.multiplierTurns > 0) {
      this.multiplierTurns--;
      if (this.multiplierTurns === 0) this.scoreMultiplier = 1.0;
    }
    if (this.blindTurns > 0) this.blindTurns--;
  }

  advanceLevel() {
    closeStory(this);
    this.sound.play('portal');soundLayer(this,'portal');
    const rating=explorerRating(this.steps-this.floorStart,this.par,this.level);
    const quick=rating.stars===3;
    const combo=quick&&this.dungeon.stamp?.taken;
    if(this.mode==='sprint'){this.elapsedTime=islandSeconds(this);this.splits.push(Math.round(this.elapsedTime*1000))}
    this.perfect=this.harmed?0:this.perfect+1;
    this.progress(this.perfect>=5&&'untouched',this.mode==='sprint'&&this.level===10&&!this.kills&&'peace',
      this.hp===10&&'close',!this.retraced&&'straight',!this.usedSupply&&'frugal','crossings',this.mode==='endless'&&this.level===20&&'deep',quick&&'fast',combo&&'combo',this.hp===this.maxHp&&'full',this.mode==='sprint'&&this.level===10&&'finish');
    const restored=this.level%5===0?Math.min(this.perks.includes("Wild herbs")?30:20,this.maxHp-this.hp):0;
    this.hp+=restored;
    const gained=combo?Math.min(1,2-this.shieldHits):0;
    this.shieldHits+=gained;
    clearNotes(this);this.pending=[];this.recent=[];
    milestone(this);
    const bonus = Math.round((300 + this.level * 150) * this.scoreMultiplier)+rating.points;
    this.score += bonus;
    if(this.mode==='sprint'&&this.level===10)return this.triggerGameOver('All ten islands cleared',true,rating);
    this.level++;
    if(this.mode==='endless'&&this.level>this.bestDepth){
      this.bestDepth=this.level;
      try{localStorage.setItem('rg-depth',this.level)}catch{}
    }
    transition(this,'Crossing to island '+this.level,()=>{
    this.loadFloor(this.level);
    this.addFloatingText(this.playerX,this.playerY,"+"+bonus+" crossing","#ffe077");
    checkpoint(this);
    this.arrival(restored,bonus,gained,rating);
    this.updateInventoryUI();rewards(this);
    });
  }

  arrival(restored,bonus,combo,rating){
    this.toast.classList.remove('show');
    const veil=document.getElementById('crossing');
    veil.querySelector('small').textContent='Island '+this.level+'  ·  '+this.biome.place;
    veil.querySelector('strong').textContent=this.biome.name;
    const split=this.mode==='sprint'&&this.splits.length?' · '+raceTime(this.splits.at(-1)):'';
    veil.querySelector('span').textContent=bonus?'+'+bonus+' total'+(combo?'   ✦   +'+combo+' armor':'')+(restored?'   ✦   +'+restored/20+' ♥':'')+split:this.dungeon.layout;
    if(this.liveUI)showAward('island-award',rating);
    veil.classList.remove('arrive');
    if(this.loading){this.arrivalPending=true;return}
    void veil.offsetWidth;
    veil.classList.add('arrive');
  }

  triggerGameOver(cause,won=false,rating=null) {
    if(this.liveUI)showAward('final-award',rating);
    if(this.state==='GAME_OVER')return;
    finishVoyage(this);
    if(this.mode==='sprint')this.elapsedTime=islandSeconds(this);
    this.overlayGameOver.querySelector('.game-over-header').textContent=won?'Sprint complete':'Run ended';
    this.overlayGameOver.querySelector('.game-over-skull').textContent=won?'✦':'◇';
    this.defeatAt=null;
    this.state = 'GAME_OVER';
    document.getElementById('voyage-note').textContent=won?'All ten portals reached!':(this.collapse||cause.includes('collapsed'))?'Next time, take the long way around glowing cracks.':'Try waiting to brace before your next strike.';
    this.overlayGameOver.querySelector('.game-over-skull').innerHTML=enamel(won?'cup':this.mode==='sprint'?'sprint':'endless');
    this.overlayGameOver.querySelector('.game-over-header').textContent=won?'Sprint complete!':'Journey to '+this.biome.name;
    if(!won)this.sound.play('game_over');

    const formattedFloor = this.level < 10 ? `0${this.level}` : `${this.level}`;
    const timeFormatted = this.formatTime(this.elapsedTime);
    document.getElementById('game-over-cause').innerText = `${cause}`;
    document.getElementById('summary-floor').innerText = `Island ${formattedFloor}`;
    const summaryTime = document.getElementById('summary-time');
    if (summaryTime) summaryTime.innerText = timeFormatted;
    document.getElementById('summary-steps').innerText = `${this.steps} ${this.steps===1?'turn':'turns'}`;
    document.getElementById('summary-items').innerText = `${this.itemsCollected} ${this.itemsCollected===1?'relic':'relics'} · ${this.runStamps} ${this.runStamps===1?'jewel':'jewels'}`;
    document.getElementById('summary-score').innerText = `${this.score.toLocaleString()} PTS`;
    if (this.biome) {
      document.getElementById('summary-biome').innerText = `${this.biome.name}`;
      document.getElementById('summary-biome').style.color = this.biome.portalColor || '#cbd5e1';
    }

    const runs=this.leaderboard.filter(r=>r.biome===this.climate&&(r.day||'')===this.daily);
    const ms=Math.round(this.elapsedTime*1000);
    if(won&&this.mode==='sprint'&&!this.practice)sprintPoints(this,true);
    const isHigh=won&&this.mode==='sprint'&&(runs.length<20||ms<runs.at(-1).ms||ms===runs.at(-1).ms&&this.steps<runs.at(-1).turns);
    document.getElementById('split-report').textContent=won?
      (runs.length&&ms>=runs[0].ms?'Best '+raceTime(runs[0].ms)+' · +'+raceTime(ms-runs[0].ms):'Personal best · '+raceTime(ms))+
      ' · Splits '+this.splits.map((v,i)=>raceTime(v-(this.splits[i-1]||0))).join(' / '):'';
    document.getElementById('rank-mode').value=this.mode==='endless'?'endless':this.daily?'daily':'free';
    if(isHigh){
      this.result={score:this.score,date:today(),day:this.daily,splits:this.splits,ghost:this.daily?this.ghost:undefined,name:'Explorer',biome:this.climate,ms:Math.round(this.elapsedTime*1000),turns:this.steps};
      document.getElementById('player-name-input').value='';
      this.leaderboard.push(this.result);
      this.recordScore('');
      const rank=this.leaderboard.filter(r=>r.biome===this.climate&&(r.day||'')===this.daily).indexOf(this.result)+1;
      document.getElementById('split-report').textContent='Device rank '+rank+' · '+document.getElementById('split-report').textContent;
    }
    const highContainer = document.getElementById('highscore-input-container');
    if(highContainer)highContainer.style.display=won||this.mode==='endless'?'block':'none';
    if(globalThis.location)preparePost(this,won);
    clearNotes(this);
    if(this.liveUI)finishAnimation(this,won);
    else this.overlayGameOver.classList.remove('hidden');
    if(this.mode==='sprint')this.clockBoard=this.dungeon;
  }

  updateHUD() {
    if(inTrial(this))spawnTrialBoss(this);
    if(this.liveUI)updatePlayerCard(this);
    updateHints(this);recordEnemies(this);
    this.refreshRoute();
    const hearts=(value,armor=false)=>Array.from({length:armor?Math.min(5,Math.ceil(value)):5},(_,i)=>
      '<i class="'+(armor?'armor':'life')+'" style="--life:'+Math.max(0,Math.min(100,(value-i)*100))+'%">♥</i>').join('');
    const healthKey=this.hp+"/"+this.shieldHits;
    if(this.hudHpText._health!==healthKey){
      this.hudHpText._health=healthKey;
      this.hudHpText.innerHTML=hearts(this.hp/20)+(this.shieldHits?'<span class="armor-row" data-count="'+this.shieldHits+'">'+hearts(this.shieldHits,true)+(this.shieldHits>5?'<b class="extra">+'+(this.shieldHits-5)+'</b>':'')+'</span>':'');
    }
    if(this.liveUI){renderConditions(this);if(inTrial(this))trialEffects(this)}
    this.hudHpText.setAttribute('aria-label',Math.max(0,this.hp)/20+' of 5 hearts, '+this.shieldHits+' armor hearts');
    if(this.liveUI)kitControls(this);
    document.getElementById('hud').dataset.mode=this.mode;
    this.hudFloorNum.innerText = this.biome.name;
    const journey=document.getElementById('journey'),used=this.steps-this.floorStart;
    const rating=explorerRating(used,this.par,this.level);
    const turnKey=used+"/"+this.par+"/"+rating.stars;
    if(journey._turnKey!==turnKey){
      journey._turnKey=turnKey;journey.innerHTML=badgeStrip(rating.stars)+' '+used+' / '+this.par+' turns';
    }
    journey.dataset.hint='★★★  +150 pts\n★★☆  +100 pts\n★☆☆  +50 pts\n☆☆☆  0 pts';
    journey.setAttribute('aria-label',used+' of '+this.par+' turns. '+journey.dataset.hint);
    this.hudBiomeName.innerText = `${this.mode==="sprint"?lands[this.climate]+" sprint":"Island"} · ${this.level}${this.mode==="sprint"?"/10":""}`;
    if(this.practice)this.hudBiomeName.innerText='Tutorial · '+(this.practice.section+1);
    if(this.liveUI){updateLearning(this);updatePace(this)}
    this.hudBiomeName.style.color = this.biome.portalColor;
    this.hudScore.innerText = this.score.toLocaleString();

    const timeFormatted = this.formatTime(this.elapsedTime);
    if (this.hudTimer) this.hudTimer.textContent = timeFormatted;

  }

  setupListeners() {
    // Only the foreground screen participates in keyboard navigation.
    const layers=[this.overlayLeaderboard,this.overlayGuide,this.overlayGameOver,this.overlayTitle];
    const syncFocus=()=>{
      const front=layers.find(el=>!el.classList.contains('hidden'));
      for(const el of layers)el.inert=el!==front;
      for(const id of ['hud','main-content-layout','controls-panel','lesson'])document.getElementById(id).inert=!!front;
    };
    if(typeof MutationObserver!=='undefined'){
      const observer=new MutationObserver(syncFocus);
      for(const el of layers)observer.observe(el,{attributes:true,attributeFilter:['class']});
      syncFocus();
    }
    const bindBtn = (id, handler) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          handler(e);
        });
        btn.addEventListener('touchend', (e) => {
          e.preventDefault();
          handler(e);
        });
      }
    };

    bindBtn('disarm',()=>this.disarm());
    bindBtn('btn-start',()=>this.chooseMode('endless'));
    bindBtn('resume',()=>transition(this,'Resuming your island',()=>this.startNewGame()));
    bindBtn('btn-restart', () => {
      if(this.loading||this.state!=='GAME_OVER')return;
      this.recordScore(document.getElementById('player-name-input').value);
      this.chooseMode(this.mode,this.climate,this.ranked);
    });

    bindBtn('btn-how-to-play', () => {
      if (this.overlayGuide){this.overlayGuide.classList.remove('compact','hidden');rankEl('guide-heading').textContent='Field guide';rankEl('btn-close-guide').textContent='Back';this.showGuideTopic('Travel');}
    });
    bindBtn('btn-close-guide', () => {
      if (this.overlayGuide) this.overlayGuide.classList.add('hidden');
    });

    bindBtn('btn-leaderboard', () => {
      this.openRanks();
    });
    bindBtn('btn-over-leaderboard', () => {
      this.recordScore(document.getElementById('player-name-input').value);
      this.openRanks();
    });
    bindBtn('btn-close-leaderboard', () => {
      if (this.overlayLeaderboard) this.overlayLeaderboard.classList.add('hidden');
    });

    // Inventory satchel controls
    const toggleBag = () => {
      if(this.state!=='IN_GAME')return;
      if(this.turn){this.openPackOnRest=true;this.nextStep=null;return}
      this.updateInventoryUI();
      this.nextStep=null;
      this.overlayInventory.show();
    };

    if (this.btnInventoryHeader) {
      this.btnInventoryHeader.addEventListener('click', toggleBag);
    }
    const focus=()=>{
      if(this.practice&&this.practice.section===0)return;
      if(this.practice&&lessons[this.practice.index][0]==='focus')this.focusHero=false;
      if(!this.focusHero && (this.pitch??.745)<1.08)tilt(1.08);
      setZoom(this.focusHero?0:1);
      lessonDone(this,'focus');
    };
    const setZoom=value=>{
      this.magnification=Math.max(-.35,Math.min(1,value));
      this.focusHero=this.magnification>0;
      const btn=document.getElementById('camera-focus');
      btn.setAttribute('aria-pressed',String(this.focusHero));
      const label=this.focusHero?'Wide':'Follow';if(btn.textContent!==label)btn.textContent=label;
    };
    bindBtn('camera-focus',focus);
    const tilt=value=>{
      this.pitch=Math.max(.43,Math.min(Math.PI/2,value));
      const top=document.getElementById('camera-top'),pressed=String(this.pitch===Math.PI/2);
      if(top.getAttribute('aria-pressed')!==pressed)top.setAttribute('aria-pressed',pressed);
    };
    const overhead=()=>{
      const top=this.pitch!==Math.PI/2;
      tilt(top?Math.PI/2:.745);
      if(top)setZoom(0);
    };
    bindBtn('camera-top',overhead);
    let pinch;
    this.canvas.addEventListener('touchmove',e=>{
      if(e.touches.length!==2||this.state!=='IN_GAME')return;
      e.preventDefault();dragged=true;this.cameraActiveUntil=performance.now()+120;
      const [a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      if(pinch)setZoom((this.magnification??0)+(d-pinch)/300);
      pinch=d;
    },{passive:false});
    for(const type of ['touchend','touchcancel'])this.canvas.addEventListener(type,()=>{if(pinch)endDrag();pinch=null});
    this.canvas.addEventListener('wheel',e=>{
      if(this.state!=='IN_GAME'||!this.overlayGuide.classList.contains('hidden'))return;
      e.preventDefault();
      setZoom((this.magnification??0)-Math.sign(e.deltaY)*Math.min(.13,Math.abs(e.deltaY)*(e.deltaMode ? .05 : .0013)));
    },{passive:false});
    bindBtn('btn-close-inventory', () => {
      if(this.overlayInventory.open)this.overlayInventory.close();
    });

    bindBtn('btn-audio', () => {
      this.sound.muted = !this.sound.muted;mixAudio(this);
      this.btnAudio.setAttribute('aria-pressed',String(this.sound.muted));
    });

    bindBtn('restart-run',()=>{
      if(this.practice)return leavePractice(this);
      confirmRun(this,'End this run?',()=>{
        clearNotes(this);closeStory(this);this.pausedRun=false;this.turn=null;
        if(this.mode==='endless')try{localStorage.removeItem(saveKey)}catch{}
        this.overlayGuide.classList.add('hidden');this.state='TITLE_SCREEN';
        this.overlayTitle.classList.remove('hidden');this.homeStats();
      });
    });

    bindBtn('btn-menu-action', () => {
      if (this.overlayGuide) toggleTrailMenu(this);
    });

    // Match the nearest compass quarter to the rotated board.
    const move=(x,y)=>{
      const quarter=Math.round((this.world3d?.angle||0)/(Math.PI/2));
      const a=Math.round(Math.cos(quarter*Math.PI/2)),b=Math.round(Math.sin(quarter*Math.PI/2));
      this.handleMove(a*x+b*y,a*y-b*x);
    };
    // D-Pad
    const bindDpad = (id, dx, dy) => {
      const btn = document.getElementById(id);
      const press = (e) => {
        e.preventDefault();
        move(dx,dy);
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('click',e=>{if(!e.detail)press(e)});
    };

    bindDpad('dpad-up', 0, -1);
    bindDpad('dpad-down', 0, 1);
    bindDpad('dpad-left', -1, 0);
    bindDpad('dpad-right', 1, 0);
    bindDpad('dpad-wait', 0, 0);

    const resetCamera = () => {
      const view = this.world3d;
      if (!view) return;
      this.orbitDirection = 0;
      tilt(.745);setZoom(0);
      const offset = Math.PI / 6 - view.angle;
      view.targetAngle = view.angle + Math.atan2(Math.sin(offset), Math.cos(offset));
    };
    bindBtn('camera-reset', resetCamera);
    const stopOrbit = () => { this.orbitDirection = 0; };
    for (const [id, direction] of [['camera-left', -1], ['camera-right', 1]]) {
      const button = document.getElementById(id);
      button.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        button.setPointerCapture(e.pointerId);
        this.orbitDirection = direction;
      });
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
        button.addEventListener(event, stopOrbit);
    }
    window.addEventListener('keyup', e => {
      if (['q','f'].includes(e.key.toLowerCase())) stopOrbit();
    });
    let drag = null, dragged = false;
    const endDrag = () => {
      drag = null;
      this.canvas.style.cursor = '';
    };
    window.addEventListener('blur', () => { stopOrbit(); endDrag(); });
    this.canvas.addEventListener('pointerdown', e => {
      if (drag || !e.isPrimary || e.button !== 0 || !this.world3d || this.state !== 'IN_GAME') return;
      dragged = false;
      stopOrbit();
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, w:this.canvas.clientWidth,h:this.canvas.clientHeight,pitch:this.pitch??.745, angle:this.world3d.angle };
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', e => {
      if (pinch||!drag || drag.id !== e.pointerId) return;
      const samples=e.getCoalescedEvents?.();if(samples?.length)e=samples.at(-1);
      const dx = e.clientX - drag.x;
      if (!dragged && Math.hypot(dx, e.clientY - drag.y) < 4) return;
      dragged = true;
      if(e.pointerType==='touch')this.cameraActiveUntil=performance.now()+120;
      else this.canvas.style.cursor = 'grabbing';
      const view = this.world3d;
      tilt(drag.pitch+(e.clientY-drag.y)*1.9/drag.h);
      view.targetAngle = view.angle = drag.angle - dx * this.rotationSpeed * 2 * Math.PI / Math.max(1, drag.w);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      this.canvas.addEventListener(event, e => {
        if (drag && drag.id === e.pointerId) endDrag();
      });

    // Universal Keyboard
    window.addEventListener('keydown', (e) => {
      if(this.overlayInventory.open){
        if(['i','b'].includes(e.key.toLowerCase()))this.overlayInventory.close();
        return;
      }
      if(document.querySelector('dialog[open]:not(#fieldbook):not(#points)')||this.loading||e.target.tagName==='INPUT')return;
      if(!this.overlayLeaderboard.classList.contains('hidden')){
        if(e.key==='Escape')this.overlayLeaderboard.classList.add('hidden');
        return;
      }
      if(document.getElementById('settings').open||document.getElementById('reward').open)return;
      if(e.target.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;
      if(e.key.toLowerCase()==='p'&&this.state!=='GAME_OVER'){this.openBook();return;}
      if (e.key === 'F3') {
        e.preventDefault();
        const meter = document.getElementById('fps-meter');
        if (!e.repeat) meter.hidden = !meter.hidden;
        this.fpsMeter = meter.hidden ? null : meter;
        this.fpsStart = performance.now();
        this.frames = 0;
        return;
      }
      if (e.key === 'Escape') {
        closeStory(this);
        if(this.overlayInventory.open)this.overlayInventory.close();
        this.overlayGuide.classList.add('hidden');
        this.overlayLeaderboard.classList.add('hidden');
        return;
      }
      if (this.state === 'TITLE_SCREEN') {
        if(!this.overlayGuide.classList.contains('hidden')||!this.overlayLeaderboard.classList.contains('hidden'))return;
        if(e.target.tagName==='BUTTON')return;
        if (e.key === 'Enter' || e.key === ' ') {
          if(this.pausedRun)this.startNewGame();else this.chooseMode('endless');
          e.preventDefault();
        }
        return;
      }
      if(!this.overlayGuide.classList.contains('hidden'))return;
      if (this.state === 'GAME_OVER') {
        if(this.overlayGameOver.classList.contains('hidden'))return;
        const nameInput = document.getElementById('player-name-input');
        if (document.activeElement === nameInput && e.key === ' ') {
          return; // Allow typing space in name input
        }
        if (e.key === 'Enter' || e.key === ' ') {
          if(!e.repeat)document.getElementById('btn-restart').click();
          e.preventDefault();
        }
        return;
      }
      if (this.state !== 'IN_GAME') return;

      if(e.target.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;
      if(e.repeat&&/^[1-7]$/.test(e.key))return;
      if(e.repeat&&this.turn&&!['q','f'].includes(e.key.toLowerCase())){e.preventDefault();return;}
      let handled = true;
      switch (e.key) {
        case 'q': case 'Q': this.orbitDirection = -1; break;
        case 'f': case 'F': this.orbitDirection = 1; break;
        case 'v':case 'V': if(!e.repeat)overhead(); break;
        case '+':case '=':
          if(this.practice&&lessons[this.practice.index][0]==='focus'){if(!e.repeat)focus()}
          else setZoom((this.magnification??0)+.12);
          break;
        case '-': setZoom((this.magnification??0)-.12);break;
        case '0': resetCamera(); break;
        case 'ArrowUp': case 'w': case 'W': case 'k': move(0, -1); break;
        case 'ArrowDown': case 's': case 'S': case 'j': move(0, 1); break;
        case 'ArrowLeft': case 'a': case 'A': case 'h': move(-1, 0); break;
        case 'ArrowRight': case 'd': case 'D': case 'l': move(1, 0); break;
        case ' ': case '.': this.handleMove(0, 0); break;
        case 'z': case 'Z': if(!e.repeat)focus();break;
        case 'g': case 'G': if(!e.repeat)this.toggleRoute();break;
        case 't': case 'T': if(!e.repeat)this.disarm();break;
        case '1': this.useItem('health'); break;
        case '2': this.useItem('shield'); break;
        case '3': this.useItem('scanner'); break;
        case '4': this.useItem('multiplier'); break;
        case '5': this.useItem('antidote'); break;
        case '6': this.useItem('warp'); break;
        case '8': this.useItem('repair');break;
        case '7': this.useItem('bomb'); break;
        case 'i': case 'I': case 'b': case 'B':
          toggleBag();
          break;
        case 'm': case 'M':
          toggleTrailMenu(this);
          break;
        default: handled = false;
      }
      if (handled) e.preventDefault();
    });

    // Canvas click & touch move
    this.canvas.addEventListener('click', (e) => {
      if (dragged) { dragged = false; return; }
      if (this.state !== 'IN_GAME' || !this.dungeon) return;
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const grid = this.screenToGrid(clickX, clickY);
      if (grid) {
        if(this.targeting)return selectLanding(this,grid);
        if(!this.practice&&!this.turn&&openStory(this,grid))return;
        const dx = grid.x - this.playerX;
        const dy = grid.y - this.playerY;
        if (Math.abs(dx) + Math.abs(dy) === 1) {
          this.handleMove(dx, dy);
        } else if (dx === 0 && dy === 0) {
          this.handleMove(0, 0);
        }
      }
    });

  }

  resizeCanvas() {
    const wrapper = document.querySelector('.canvas-frame');
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.canvas.style.width = `${rect.width}px`;
    this.canvas.style.height = `${rect.height}px`;
    this.ctx.scale(dpr, dpr);
    this.viewportWidth = rect.width;
    this.viewportHeight = rect.height;
  }

  screenToGrid(screenX, screenY) {
    if (this.world3d && this.dungeon) return this.world3d.pick(screenX, screenY, this.dungeon);
    return null;
  }

  spawnParticle(x, y, color, vx, vy, life) {
    this.particles.push({ x, y, color, vx, vy, life, maxLife: life, size: Math.random() * 2.5 + 1.5 });
  }

  spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = Math.random() * 2 + 0.6;
      this.spawnParticle(x + 0.5, y + 0.5, color, Math.cos(a) * spd, Math.sin(a) * spd, Math.random() * 0.4 + 0.3);
    }
  }

  addFloatingText(x, y, text, color) {
    const lift=this.floatingTexts.filter(t=>t.x===x+.5&&t.life>.22).length*.38;
    this.floatingTexts.push({ x: x + 0.5, y: y + 0.2-lift, text, color, life: .62, maxLife: .62 });
  }

  loop(timestamp) {
    if(this.loading){this.lastTime=timestamp;requestAnimationFrame(t=>this.loop(t));return}
    const limit=this.settings.fps==='Auto'?60:Number(this.settings.fps);
    // Keep fractional frame time instead of losing a full refresh on 75/90/144 Hz displays.
    const interval=1000/limit;
    if(timestamp+1<this.nextFrame){requestAnimationFrame(t=>this.loop(t));return}
    this.nextFrame=(timestamp-(this.nextFrame??timestamp)>interval?timestamp:(this.nextFrame??timestamp))+interval;
    if(this.music&&timestamp>(this.ambientAt||0))ambientDetail(this,timestamp);
    if (this.fpsMeter) this.frames++;
    if (this.fpsMeter && timestamp - this.fpsStart >= 750) {
      this.fpsMeter.textContent = Math.round(this.frames * 1000 / (timestamp - this.fpsStart)) + ' FPS';
      this.fpsStart = timestamp;
      this.frames = 0;
    }
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    if (this.orbitDirection && this.world3d && this.state === 'IN_GAME') {
      const view = this.world3d;
      view.targetAngle = view.angle += this.orbitDirection * this.rotationSpeed * dt * 2.4;
    }
    if(this.state==='TITLE_SCREEN'&&!this.book.open&&this.overlayGuide.classList.contains('hidden')&&this.overlayLeaderboard.classList.contains('hidden')&&!document.querySelector('dialog[open]')){
      this.render();
    }
    if(this.state!=='TITLE_SCREEN' && !this.book.open && !document.getElementById('settings').open && this.overlayGuide.classList.contains('hidden')){
      this.update(dt);
      this.updateTurn(dt);
      if(this.loading){requestAnimationFrame(t=>this.loop(t));return}
      if(this.liveUI)showLearning(this);
      this.render();
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    if (this.state === 'IN_GAME') {
      if(this.dungeon.field.burn)tickBurn(this,dt);
      const previous = Math.floor(this.elapsedTime);
      if(this.dungeon.timing&&!this.practice)this.elapsedTime=this.mode==='sprint'?islandSeconds(this):this.elapsedTime+dt;
      if(this.liveUI&&previous!==Math.floor(this.elapsedTime))updatePace(this);
      if (this.mode==="sprint"||previous !== Math.floor(this.elapsedTime)) {
      const timeFormatted = this.formatTime(this.elapsedTime);
      if(this.hudTimer&&this.hudTimer.textContent!==timeFormatted)this.hudTimer.textContent=timeFormatted;
      const packClock=document.getElementById('pack-clock');if(packClock&&packClock.textContent!==timeFormatted)packClock.textContent=timeFormatted;
      const menuTime=document.getElementById('menu-clock');if(menuTime&&!this.practice&&menuTime.textContent!==timeFormatted)menuTime.textContent=timeFormatted;

      }
    }

    if (this.moveProgress < 1.0) {
      this.moveProgress += dt / (this.turn?.gliding?.085:this.moveDuration);
      if (this.moveProgress >= 1.0) {
        this.moveProgress = 1.0;
        this.renderPlayerX = this.targetPlayerX;
        this.renderPlayerY = this.targetPlayerY;
        this.isSliding = false;

      } else {
        const t = this.moveProgress;
        // Near-uniform travel with gentle acceleration and deceleration
        const ease = t*t*(3-2*t);
        this.renderPlayerX = this.fromPlayerX + (this.targetPlayerX - this.fromPlayerX) * ease;
        this.renderPlayerY = this.fromPlayerY + (this.targetPlayerY - this.fromPlayerY) * ease;

      }
    } else {
      this.renderPlayerX += (this.playerX - this.renderPlayerX) * Math.min(1, dt * 24);
      this.renderPlayerY += (this.playerY - this.renderPlayerY) * Math.min(1, dt * 24);
    }

    // Smooth movement interpolation for all living enemies
    if (this.dungeon && this.dungeon.enemies) {
      for (const enemy of this.dungeon.enemies) {
        // Finish the slide even when a trap killed the actor during its move.
        if (enemy.moveProgress < 1.0) {
          enemy.moveProgress += dt / this.enemyDuration;
          if (enemy.moveProgress >= 1.0) {
            enemy.moveProgress = 1.0;
            enemy.renderX = enemy.targetX;
            enemy.renderY = enemy.targetY;
          } else {
            const t = enemy.moveProgress;
            const ease = t*t*(3-2*t);
            enemy.renderX = enemy.fromX + (enemy.targetX - enemy.fromX) * ease;
            enemy.renderY = enemy.fromY + (enemy.targetY - enemy.fromY) * ease;
          }
        } else {
          enemy.renderX += (enemy.x - enemy.renderX) * Math.min(1, dt * 20);
          enemy.renderY += (enemy.y - enemy.renderY) * Math.min(1, dt * 20);
        }
      }
    }

    if (this.impactFlash > 0) {
      this.impactFlash = Math.max(0, this.impactFlash - dt * 3.5);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= dt * 0.8;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  /**
   * ==========================================================================
   * GRAPHICAL RENDER ENGINE: WHOLE MAP REVEALED + PROXIMITY TILE CONTENTS
   * ==========================================================================
   */
  render() {
    if (this.dungeon) {
      if(this.world3d?.contextLost){
        const lost=this.world3d;
        this.world3d=new RogueWorld3D();
        this.world3d.angle=lost.angle;
        this.world3d.targetAngle=lost.targetAngle;
        lost.r.dispose();
      }
      if (!this.world3d) {
        try { this.world3d = new Diorama(this.canvas); }
        catch (error) { console.warn('Using canvas fallback', error); this.world3d = new RogueWorld3D(); }
      }
      const first=this.mode==='sprint'&&this.clockBoard!==this.dungeon;
      const start=performance.now();
      this.world3d.render(this.ctx, this);
      if(first){this.clockBoard=this.dungeon;this.startClock+=performance.now()-start}
      return;
    }
  }

  loadLeaderboard(){
    try{
      const records=JSON.parse(localStorage.getItem('rg-sprints-v1')||'[]');
      return trimTimes(records.filter(r=>Number.isFinite(r?.ms)&&r.ms>=0&&lands[r.biome]));
    }catch{return []}
  }

  recordScore(name){
    if(!this.result)return;
    this.result.name=name.trim().slice(0,16)||'Explorer';
    this.leaderboard=trimTimes(this.leaderboard);
    try{localStorage.setItem('rg-sprints-v1',JSON.stringify(this.leaderboard))}
    catch{this.showToast('Time kept for this session only · Storage unavailable')}
  }

  renderLeaderboardTable(){
    const body=document.getElementById('leaderboard-rows');
    body.replaceChildren();
    const zone=document.getElementById('rank-zone').value;
    const category=document.getElementById('rank-mode').value,endless=category==='endless';
    const records=document.getElementById('records');
    document.getElementById('times').hidden=endless;
    document.getElementById('rank-zone').hidden=endless;
    this.overlayLeaderboard.querySelector('h2').textContent=endless?'Endless scores':'Sprint rankings';
    this.overlayLeaderboard.querySelector('p').textContent=endless?'Highest scores on this device':category==='daily'?'Daily · '+today()+' UTC · local times':'Random courses · fastest times on this device';
    records.replaceChildren();
    if(endless){
      let highs=[];
      try{highs=JSON.parse(localStorage.getItem('rg-highs')||'[]')}catch{}
      records.textContent=highs.map((r,i)=>(i+1)+'.  Island '+r.level+'  ·  '+r.steps+' turns  ·  '+r.score+' pts').join('\n')||'Finish an Endless run to record a score.';
      return;
    }
    const runs=this.leaderboard.filter(r=>(!zone||r.biome===zone)&&(r.day||'')===(category==='daily'?today():'')).slice(0,20);
    if(runs.length)records.textContent='Fewest turns in view · '+Math.min(...runs.map(r=>r.turns));
    if(!runs.length){
      const cell=body.insertRow().insertCell();
      cell.colSpan=5;
      cell.textContent=zone?'No top 20 times in this biome yet.':'Finish a ten-island sprint to set the first time.';
    }
    runs.forEach((r,i)=>{
      const row=body.insertRow();
      const pad=n=>String(n).padStart(2,'0');
      const time=pad(Math.floor(r.ms/60000))+':'+pad(Math.floor(r.ms/1000)%60)+'.'+String(r.ms%1000).padStart(3,'0');
      for(const value of [i+1,r.name,time,lands[r.biome],r.turns])row.insertCell().textContent=value;
    });
  }
}




