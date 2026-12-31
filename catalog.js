/**
 * ============================================================================
 * PROCEDURAL BIOME DEFINITIONS & ARCHETYPES
 * ============================================================================
 */
const BIOME_TYPES = {
  forest: {
    id: 'forest',
    num: 1,
    name: 'Ancient Forest',
    style: 'forest_foliage',
    wallType: 'hedge_trees',
    floor1: '#15803d',
    floor2: '#166534',
    floorAccent: '#22c55e',
    gridLine: 'rgba(134, 239, 172, 0.22)',
    wallColor: '#064e3b',
    wallTopColor: '#10b981',
    portalColor: '#fbbf24',
    portalGlow: '#d97706',
    particle: 'leaf_spore',
    particleColor: '#86efac',
    ambientSound: 'grass',
    decorations: ['oak_tree', 'wild_mushroom', 'mossy_stone', 'flower_tuft'],
    trapRate: 0.08,
    itemRate: 0.11
  },
  dungeon: {
    id: 'dungeon',
    num: 2,
    name: 'Stone Dungeon',
    style: 'dungeon_cobble',
    wallType: 'fortress_stone',
    floor1: '#334155',
    floor2: '#1e293b',
    floorAccent: '#64748b',
    gridLine: 'rgba(203, 213, 225, 0.22)',
    wallColor: '#0f172a',
    wallTopColor: '#475569',
    portalColor: '#a855f7',
    portalGlow: '#7c3aed',
    particle: 'stone_spark',
    particleColor: '#cbd5e1',
    ambientSound: 'stone',
    decorations: ['iron_torch', 'prison_grate', 'armor_rack', 'stone_sarcophagus'],
    trapRate: 0.12,
    itemRate: 0.10
  },
  cave: {
    id: 'cave',
    num: 3,
    name: 'Crystal Cavern',
    style: 'crystal_slate',
    wallType: 'obsidian_crag',
    floor1: '#1e1b4b',
    floor2: '#0f172a',
    floorAccent: '#38bdf8',
    gridLine: 'rgba(56, 189, 248, 0.28)',
    wallColor: '#172554',
    wallTopColor: '#0284c7',
    portalColor: '#38bdf8',
    portalGlow: '#06b6d4',
    particle: 'crystal_sparkle',
    particleColor: '#38bdf8',
    ambientSound: 'crystal',
    decorations: ['cyan_crystal', 'stalagmite', 'geode_rock', 'glow_lichen'],
    trapRate: 0.13,
    itemRate: 0.10
  },
  magma: {
    id: 'magma',
    num: 4,
    name: 'Magma Wastes',
    style: 'magma_basalt',
    wallType: 'volcanic_ridge',
    floor1: '#450a0a',
    floor2: '#2a0808',
    floorAccent: '#ef4444',
    gridLine: 'rgba(239, 68, 68, 0.32)',
    wallColor: '#180404',
    wallTopColor: '#dc2626',
    portalColor: '#ef4444',
    portalGlow: '#f87171',
    particle: 'ember',
    particleColor: '#f97316',
    ambientSound: 'magma',
    decorations: ['lava_vent', 'fire_totem', 'magma_crack', 'molten_pool'],
    trapRate: 0.16,
    itemRate: 0.11
  },
  tundra: {
    id: 'tundra',
    num: 5,
    name: 'Frozen Tundra',
    style: 'ice_fracture',
    wallType: 'glacial_pillar',
    floor1: '#0284c7',
    floor2: '#0369a1',
    floorAccent: '#7dd3fc',
    gridLine: 'rgba(224, 242, 254, 0.35)',
    wallColor: '#0c4a6e',
    wallTopColor: '#bae6fd',
    portalColor: '#818cf8',
    portalGlow: '#4f46e5',
    particle: 'snowflake',
    particleColor: '#ffffff',
    ambientSound: 'ice',
    decorations: ['ice_shard', 'cracked_ice', 'frost_statue', 'snow_drift'],
    trapRate: 0.13,
    itemRate: 0.10
  },
  desert: {
    id: 'desert',
    num: 6,
    name: 'Sunken Desert',
    style: 'desert_sand',
    wallType: 'sandstone_block',
    floor1: '#d97706',
    floor2: '#b45309',
    floorAccent: '#f59e0b',
    gridLine: 'rgba(254, 240, 138, 0.25)',
    wallColor: '#78350f',
    wallTopColor: '#f59e0b',
    portalColor: '#38bdf8',
    portalGlow: '#0284c7',
    particle: 'sand_dust',
    particleColor: '#fde047',
    ambientSound: 'sand',
    decorations: ['cactus', 'sand_mound', 'ancient_urn', 'sun_tablet'],
    trapRate: 0.10,
    itemRate: 0.10
  }
};



/**
 * ============================================================================
 * PROCEDURAL BIOME GENERATOR (Regional pairings)
 * ============================================================================
 */
class BiomeGenerator {
  static getBiomeForFloor(level) {
    return countryStage(level);
  }
}

const TRAPS = {
  spike: { id: 'spike', name: 'Spike Trap', damage: 20, color: '#cbd5e1', icon: '⚡' },
  poison: { id: 'poison', name: 'Poison Spores', damage: 10, poisonTurns: 2, poisonDmg: 10, color: '#a855f7', icon: '☣️' },
  fire: { id: 'fire', name: 'Magma Vent', damage: 20, color: '#ef4444', icon: '🔥' },
  teleport: { id: 'teleport', name: 'Chaos Rift', damage: 10, isTeleport: true, color: '#06b6d4', icon: '🌀' },
  curse: { id: 'curse', name: 'Shadow Curse', damage: 10, blindTurns: 8, color: '#ec4899', icon: '👁️' }
};

const ITEMS = {
  health: {
    id: 'health',
    name: 'Health Elixir',
    color: '#ef4444',
    shortEffect: '+1 ♥',
    desc: 'Recover up to one heart.',
    key: '1',
    heal: 20
  },
  shield: {
    id: 'shield',
    name: 'Aegis Shield',
    color: '#38bdf8',
    shortEffect: '+2 armor hearts',
    desc: 'Blue hearts absorb two hearts of damage from enemies, traps or poison.',
    key: '2',
    shieldHits: 2
  },
  scanner: {
    id: 'scanner',
    name: 'Trail Compass',
    color: '#fbbf24',
    shortEffect: 'Guide to portal',
    desc: 'Trace a route to this portal around traps, crumbling tiles and guardians. Updates each turn.',
    key: '3',
    
  },
  multiplier: {
    id: 'multiplier',
    name: 'Arcane Gem',
    color: '#c084fc',
    shortEffect: '2x Score (15T)',
    desc: 'Double points earned from attacks and movement for 15 turns.',
    key: '4',
    multiplierBonus: 2.0,
    multiplierTurns: 15
  },
  antidote: {
    id: 'antidote',
    name: 'Purify Vial',
    color: '#10b981',
    shortEffect: 'Cure All +½ ♥',
    desc: 'Stops burning and neutralizes active poison, dispels shadow curse blindness, restores +½ ♥ and guards against curses and poison for three turns.',
    key: '5'
  },
  warp: {
    id: 'warp',
    name: 'Warp Stone',
    color: '#06b6d4',
    shortEffect: 'Escape Warp',
    desc: 'Select a clear landing within four tiles.',
    key: '6'
  },
  repair:{id:'repair',name:'Mending Resin',color:'#97ed89',shortEffect:'Repair a deep crack',desc:'Choose a twice-visited tile here or one step away. Restore one safe return without spending a turn.',key:'8'},
  kit: {
    id:'kit', name:'Trap Kit', color:'#edd782', shortEffect:'Disarm',
    desc:'Spend this kit and one turn to clear the adjacent highlighted trap. Found in chests.', key:'T'
  },
  bomb: {
    id: 'bomb',
    name: 'Burst Bomb',
    color: '#f97316',
    shortEffect: 'Blast enemies',
    desc: 'Deal two hearts of damage on the eight surrounding tiles.',
    key: '7'
  },
  chest: {
    id: 'chest',
    name: 'Relic Chest',
    color: '#fbbf24',
    bonusScore: 350,
    isInstant: true,
    desc: 'Collect for 350 points.'
  }
};
