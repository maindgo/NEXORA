import { AchievementDef, DailyChallengeDef, GameId, GameMeta } from '../types/platform';

export const HERO_ARTWORK_URL = '/src/assets/images/hero_nexora_arcade_1796832388982.jpg';

export const GAMES_CATALOG: GameMeta[] = [
  {
    id: 'brick-breaker',
    title: 'Brick Breaker',
    subtitle: 'Shatter multi-layered neon brick formations with powerups and precision rebounds.',
    category: 'arcade',
    totalLevels: 6,
    accentColor: '#06B6D4',
    thumbnailImage: '/src/assets/images/thumb_brick_breaker_1796832386635.jpg',
    controlsDesktop: 'Move mouse or use Left / Right Arrow keys. Press Space to launch ball.',
    controlsMobile: 'Drag anywhere on the arena to glide the paddle. Tap to launch.',
    instructions: [
      'Bounce the energy orb off your paddle to shatter all destructible bricks.',
      'Armored silver bricks require multiple hits; gold bricks are indestructible obstacles.',
      'Catch falling power-up capsules for Wide Paddle, Multi-Ball, or Slow Motion.',
      'Clear every breakable brick before losing all 3 lives to unlock the next stage.'
    ],
    estimatedTime: '2–4 min'
  },
  {
    id: 'hidden-object',
    title: 'Hidden Object Finder',
    subtitle: 'Inspect rich twilight workshops, observatories, and vaults to spot elusive relics.',
    category: 'visual',
    totalLevels: 5,
    accentColor: '#F59E0B',
    thumbnailImage: '/src/assets/images/thumb_hidden_object_1796832387823.jpg',
    controlsDesktop: 'Click directly on hidden items inside the illustrated scene. Use Hint if stuck.',
    controlsMobile: 'Tap on hidden objects in the scene. Pinch or pan if zoomed on small screens.',
    instructions: [
      'Check the target list below the scene to see which relics you need to locate.',
      'Find items quickly to build a combo multiplier and earn bonus points.',
      'Avoid rapid misclicks—inaccurate taps subtract 5 seconds from your clock.',
      'Use the Hint button to pulse a subtle locator ring around a remaining object.'
    ],
    estimatedTime: '2–3 min'
  },
  {
    id: 'match-3',
    title: 'Match 3 Puzzle',
    subtitle: 'Swap faceted jewels to trigger cascading combos and hit target scores within move limits.',
    category: 'puzzle',
    totalLevels: 6,
    accentColor: '#EC4899',
    thumbnailImage: '/src/assets/images/thumb_match3_1796832389485.jpg',
    controlsDesktop: 'Click two adjacent gems or drag one gem toward a neighbor to swap.',
    controlsMobile: 'Swipe a gem toward an adjacent tile or tap two neighboring gems to swap.',
    instructions: [
      'Align 3 or more matching gems horizontally or vertically to clear them.',
      'Matching 4 or more creates a Prism Burst that blasts surrounding tiles for bonus points.',
      'Reach the level target score before you run out of moves.',
      'Leftover moves convert into bonus coin points at the end of each stage.'
    ],
    estimatedTime: '2–4 min'
  },
  {
    id: 'number-merge-2048',
    title: 'Number Merge 2048',
    subtitle: 'Slide numbered tiles across shifting grids and obstacle boards to forge higher powers.',
    category: 'logic',
    totalLevels: 5,
    accentColor: '#8B5CF6',
    controlsDesktop: 'Use Arrow keys or WASD to slide all tiles. Press Z to undo last move.',
    controlsMobile: 'Swipe in any direction on the board or tap the directional pad.',
    instructions: [
      'Every slide pushes all tiles in one direction; matching numbers merge into their sum.',
      'Higher levels expand to 5x5 grids or introduce locked stone pillars to route around.',
      'Reach the level goal tile (512, 1024, 2048, or 4096) to complete the stage.',
      'Use Undo strategically when you corner your highest-value tile.'
    ],
    estimatedTime: '3–5 min'
  },
  {
    id: 'water-sort',
    title: 'Water Sort Puzzle',
    subtitle: 'Pour vibrant layered liquids between glass vials until every flask holds one pure color.',
    category: 'logic',
    totalLevels: 8,
    accentColor: '#3B82F6',
    controlsDesktop: 'Click a source vial, then click a destination vial to pour the top liquid layer.',
    controlsMobile: 'Tap a tube to lift it, then tap a matching or empty tube to pour.',
    instructions: [
      'You can only pour liquid onto the same color or into a completely empty vial.',
      'A vial cannot receive more liquid once it reaches its 4-layer capacity.',
      'Use Undo to reverse mistakes or Extra Vial once per level if you get deadlocked.',
      'Solve levels in fewer pours to earn a full 3-star mastery rating.'
    ],
    estimatedTime: '2–4 min'
  },
  {
    id: 'bubble-shooter',
    title: 'Bubble Shooter',
    subtitle: 'Bank shots off arena walls to pop chromatic clusters and drop hanging orb chains.',
    category: 'arcade',
    totalLevels: 6,
    accentColor: '#10B981',
    thumbnailImage: '/src/assets/images/thumb_bubble_shooter_1796832389672.jpg',
    controlsDesktop: 'Aim with your mouse pointer and Left-Click to fire. Press Space to swap colors.',
    controlsMobile: 'Drag across the arena to aim the dotted trajectory, release to shoot. Tap Swap button to switch orbs.',
    instructions: [
      'Match 3 or more bubbles of the same color to burst the connected cluster.',
      'Any bubbles disconnected from the ceiling anchor fall immediately for huge bonus points.',
      'Bank shots off the left and right walls to reach tight upper pockets.',
      'Clear the board before the ceiling drops or bubbles cross the warning line.'
    ],
    estimatedTime: '2–4 min'
  },
  {
    id: 'spot-the-difference',
    title: 'Spot the Difference',
    subtitle: 'Compare twin hand-crafted illustrations side-by-side and pinpoint subtle alterations.',
    category: 'visual',
    totalLevels: 5,
    accentColor: '#F97316',
    controlsDesktop: 'Click on any detail that differs in either the left or right artwork.',
    controlsMobile: 'Tap on differences in either scene. Toggle stacked view automatically on narrow screens.',
    instructions: [
      'Examine shapes, colors, missing items, and shifted positions between both scenes.',
      'Found differences are circled simultaneously on both panels.',
      'Incorrect clicks deduct 10 seconds from the level timer, so look closely.',
      'Use the Hint button to highlight an unfound zone if one last detail eludes you.'
    ],
    estimatedTime: '2–3 min'
  },
  {
    id: 'maze-escape',
    title: 'Maze Escape',
    subtitle: 'Navigate winding labyrinths, unlock color-coded gates, and beat the clock to the portal.',
    category: 'logic',
    totalLevels: 6,
    accentColor: '#14B8A6',
    controlsDesktop: 'Use Arrow keys or WASD to move. Click adjacent tiles to step quickly.',
    controlsMobile: 'Swipe in any direction or use the on-screen D-pad controls.',
    instructions: [
      'Guide your explorer orb from the start pad to the glowing exit portal.',
      'Collect matching energy keys before passing through locked barrier gates.',
      'Later levels introduce darker fog-of-war corridors and twin teleporter pads.',
      'Finish before par time with minimal backtracking to earn 3 stars.'
    ],
    estimatedTime: '1–3 min'
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    subtitle: 'Flip sleek cosmic emblem cards, chain consecutive pairs, and beat progressive grids.',
    category: 'puzzle',
    totalLevels: 6,
    accentColor: '#A855F7',
    controlsDesktop: 'Click cards to flip them two at a time. Match identical emblems.',
    controlsMobile: 'Tap any two face-down cards to reveal and pair them.',
    instructions: [
      'Memorize card positions as you flip pairs across increasingly larger grids.',
      'Consecutive matches raise your streak multiplier for massive score gains.',
      'Activate Peek once per level to briefly reveal all remaining cards for 1.5 seconds.',
      'Complete the board in fewer total flips to secure 3 stars.'
    ],
    estimatedTime: '1–3 min'
  },
  {
    id: 'physics-puzzle',
    title: 'Physics Puzzle',
    subtitle: 'Position bounce ramps and kinetic bumpers to guide the steel marble into the goal.',
    category: 'puzzle',
    totalLevels: 6,
    accentColor: '#0EA5E9',
    thumbnailImage: '/src/assets/images/thumb_physics_puzzle_1796832389268.jpg',
    controlsDesktop: 'Drag ramps/bumpers into position, click Rotate to angle them, then press Drop Marble.',
    controlsMobile: 'Drag pieces with your finger, tap a piece to select & rotate, then tap Drop Marble.',
    instructions: [
      'Place and angle your available wood ramps and elastic bumpers in the blueprint arena.',
      'Press Drop Marble to simulate gravity, momentum, and ricochet physics in real time.',
      'Collect floating golden stars along the path before landing inside the target basket.',
      'Hit Reset anytime to tweak angles and try a sharper trajectory.'
    ],
    estimatedTime: '2–4 min'
  }
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_victory',
    title: 'First Spark',
    description: 'Complete your very first level in any NEXORA PLAY game.',
    rewardCoins: 50,
    iconName: 'Sparkles'
  },
  {
    id: 'triple_crown',
    title: 'Three-Star Perfectionist',
    description: 'Earn a 3-star mastery rating on any level.',
    rewardCoins: 75,
    iconName: 'Star'
  },
  {
    id: 'explorer_5',
    title: 'Arcade Sampler',
    description: 'Play at least 5 different games from the library.',
    rewardCoins: 100,
    iconName: 'Compass'
  },
  {
    id: 'explorer_10',
    title: 'Grand Tour',
    description: 'Play all 10 games in NEXORA PLAY.',
    rewardCoins: 250,
    iconName: 'Trophy'
  },
  {
    id: 'coin_collector',
    title: 'Vault Builder',
    description: 'Accumulate 500 coins in your player treasury.',
    rewardCoins: 100,
    iconName: 'Coins'
  },
  {
    id: 'brick_master',
    title: 'Neon Demolition',
    description: 'Score 1,500+ points in a single Brick Breaker run.',
    rewardCoins: 90,
    iconName: 'Zap',
    gameId: 'brick-breaker'
  },
  {
    id: 'eagle_eye',
    title: 'Curator’s Eye',
    description: 'Complete a Hidden Object Finder scene without using hints.',
    rewardCoins: 90,
    iconName: 'Search',
    gameId: 'hidden-object'
  },
  {
    id: 'gem_cascade',
    title: 'Prism Alchemist',
    description: 'Score 1,200+ points in Match 3 Puzzle.',
    rewardCoins: 90,
    iconName: 'Gem',
    gameId: 'match-3'
  },
  {
    id: 'tile_1024',
    title: 'Power of Two',
    description: 'Merge tiles up to 512 or higher in Number Merge 2048.',
    rewardCoins: 110,
    iconName: 'Grid',
    gameId: 'number-merge-2048'
  },
  {
    id: 'pure_chemist',
    title: 'Alchemical Balance',
    description: 'Clear Level 3 or higher in Water Sort Puzzle.',
    rewardCoins: 95,
    iconName: 'FlaskConical',
    gameId: 'water-sort'
  },
  {
    id: 'bubble_drop',
    title: 'Chain Reaction',
    description: 'Score 1,000+ points in Bubble Shooter.',
    rewardCoins: 90,
    iconName: 'CircleDot',
    gameId: 'bubble-shooter'
  },
  {
    id: 'sharp_observer',
    title: 'Detail Detective',
    description: 'Spot every difference in a Spot the Difference level with 3 stars.',
    rewardCoins: 90,
    iconName: 'Eye',
    gameId: 'spot-the-difference'
  },
  {
    id: 'maze_runner',
    title: 'Labyrinth Sprinter',
    description: 'Escape Level 3 or higher in Maze Escape.',
    rewardCoins: 95,
    iconName: 'Route',
    gameId: 'maze-escape'
  },
  {
    id: 'gravity_architect',
    title: 'Kinetic Architect',
    description: 'Collect all 3 stars in a Physics Puzzle stage.',
    rewardCoins: 100,
    iconName: 'Orbit',
    gameId: 'physics-puzzle'
  }
];

const DAILY_POOL: Omit<DailyChallengeDef, 'id'>[] = [
  {
    gameId: 'brick-breaker',
    title: 'Shatter the Wall',
    description: 'Score 800+ points in Brick Breaker today.',
    targetType: 'score',
    targetValue: 800,
    rewardCoins: 120
  },
  {
    gameId: 'match-3',
    title: 'Jewel Cascade',
    description: 'Score 900+ points in Match 3 Puzzle.',
    targetType: 'score',
    targetValue: 900,
    rewardCoins: 120
  },
  {
    gameId: 'water-sort',
    title: 'Crystal Clarity',
    description: 'Complete any level in Water Sort Puzzle.',
    targetType: 'level',
    targetValue: 1,
    rewardCoins: 110
  },
  {
    gameId: 'number-merge-2048',
    title: 'Binary Surge',
    description: 'Score 600+ points in Number Merge 2048.',
    targetType: 'score',
    targetValue: 600,
    rewardCoins: 130
  },
  {
    gameId: 'hidden-object',
    title: 'Midnight Inspector',
    description: 'Complete a Hidden Object Finder scene.',
    targetType: 'level',
    targetValue: 1,
    rewardCoins: 120
  },
  {
    gameId: 'bubble-shooter',
    title: 'Chromatic Volley',
    description: 'Score 750+ points in Bubble Shooter.',
    targetType: 'score',
    targetValue: 750,
    rewardCoins: 115
  },
  {
    gameId: 'maze-escape',
    title: 'Portal Dash',
    description: 'Complete Level 1 or higher in Maze Escape.',
    targetType: 'level',
    targetValue: 1,
    rewardCoins: 100
  },
  {
    gameId: 'memory-match',
    title: 'Photographic Recall',
    description: 'Complete any Memory Match stage.',
    targetType: 'level',
    targetValue: 1,
    rewardCoins: 105
  },
  {
    gameId: 'spot-the-difference',
    title: 'Twin Lens',
    description: 'Complete a Spot the Difference puzzle.',
    targetType: 'level',
    targetValue: 1,
    rewardCoins: 115
  },
  {
    gameId: 'physics-puzzle',
    title: 'Trajectory Master',
    description: 'Complete any Physics Puzzle stage.',
    targetType: 'level',
    targetValue: 1,
    rewardCoins: 125
  }
];

export function getTodayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDailyChallenges(dateKey = getTodayDateKey()): DailyChallengeDef[] {
  // Deterministic 3 daily challenges from dateKey
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const picked: DailyChallengeDef[] = [];
  const used = new Set<number>();
  for (let k = 0; k < 3; k++) {
    let idx = (hash + k * 3 + k) % DAILY_POOL.length;
    while (used.has(idx)) {
      idx = (idx + 1) % DAILY_POOL.length;
    }
    used.add(idx);
    const item = DAILY_POOL[idx];
    picked.push({
      ...item,
      id: `daily_${dateKey}_${item.gameId}`
    });
  }
  return picked;
}

export function getGameById(id: GameId): GameMeta {
  return GAMES_CATALOG.find((g) => g.id === id) || GAMES_CATALOG[0];
}
