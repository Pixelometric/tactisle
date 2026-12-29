/**
 * ============================================================================
 * PROCEDURAL MAP GENERATION WITH ENEMIES
 * ============================================================================
 */
class DungeonGenerator {
  static generate(level, baseBiome) {
    const plan=baseBiome.arena?arenaPlan(baseBiome):expeditionLayout(baseBiome);
    const {map,width,height,playerPos,portalPos,passage}=plan;

    // Available tiles for traps, items & enemies
    const available = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        if (map[y][x] === 0 && !passage.has(y * width + x)) {
          available.push({ x, y });
        }
      }
    }
    shuffle(available,()=>roll('loot'));

    // 1. Generate Procedural Enemies
    const enemies = [];
    const enemyCount = 1 + Math.ceil((level-1)/16);
    for (let i = 0; i < enemyCount && available.length > 0; i++) {
      // Find candidate at least 2.5 distance away from player
      const candIdx = available.findIndex(tile => (Math.abs(tile.x - playerPos.x) + Math.abs(tile.y - playerPos.y)) >= 3);
      const tile = candIdx !== -1 ? available.splice(candIdx, 1)[0] : available.pop();
      if (!tile) break;

      enemies.push(spawnGuardian(baseBiome,i,tile));
    }

    // 2. Generate Traps
    const traps = [];
    const trapKeys = Object.keys(TRAPS);
    const avgTrapRate = baseBiome ? baseBiome.trapRate : 0.12;
    const trapCount = Math.max(1, Math.floor(available.length * avgTrapRate));
    for (let i = 0; i < trapCount && available.length > 0; i++) {
      const tile = available.pop();
      const tKey = trapKeys[Math.floor(roll('loot') * trapKeys.length)];
      traps.push({ x: tile.x, y: tile.y, type: tKey, data: TRAPS[tKey], revealed: false, triggered: false });
    }

    // Allow pickups on the reserved route only after all hazards have been placed.
    for (const index of passage) {
      const x = index % width, y = Math.floor(index / width);
      if ((x !== playerPos.x || y !== playerPos.y) && (x !== portalPos.x || y !== portalPos.y))
        available.push({ x, y });
    }
    shuffle(available,()=>roll('loot'));

    // 3. Generate Items
    const items = [];
    const itemKeys = Object.keys(ITEMS).filter(key=>key!=='kit');
    const avgItemRate = baseBiome ? baseBiome.itemRate : 0.10;
    const itemCount = Math.max(1, Math.floor(available.length * avgItemRate));
    for (let i = 0; i < itemCount && available.length > 0; i++) {
      const tile = available.pop();
      const iKey = itemKeys[Math.floor(roll('loot') * itemKeys.length)];
      items.push({ x: tile.x, y: tile.y, type: iKey, data: ITEMS[iKey], collected: false, revealed: false });
    }

    // 4. Decor features matching this floor's biome
    const decorTiles = [];
    const decorCount = Math.floor(available.length * 0.25);
    const decPool = (baseBiome && baseBiome.decorations) || ['mossy_stone'];
    for (let i = 0; i < decorCount && available.length > 0; i++) {
      const tile = available.pop();
      decorTiles.push({
        x: tile.x,
        y: tile.y,
        type: decPool[Math.floor(roll('loot') * decPool.length)],
        biomeId: baseBiome ? baseBiome.id : 'forest'
      });
    }

    const board=relief({...plan,biome:baseBiome,enemies,traps,items,decorTiles},baseBiome);
    stockRelics(board);
    return board;
  }

}
