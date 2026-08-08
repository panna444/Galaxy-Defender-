import { PlayerStats, ShipConfig, ShipType } from '../types/game';

const STORAGE_KEY = 'space_shooter_player_stats_v1';

export const SHIPS_CONFIG: Record<ShipType, ShipConfig> = {
  ALPHA: {
    id: 'ALPHA',
    name: 'Vanguard Alpha',
    price: 0,
    speed: 6,
    fireRate: 220,
    health: 100,
    color: '#3b82f6', // blue
    weaponType: 'SINGLE',
    unlocked: true,
    description: 'Agile starter space fighter with reliable single plasma canons.'
  },
  PHOENIX: {
    id: 'PHOENIX',
    name: 'Solar Phoenix',
    price: 500,
    speed: 7,
    fireRate: 160,
    health: 120,
    color: '#ec4899', // magenta laser
    weaponType: 'LASER',
    unlocked: false,
    description: 'High-tech stealth starfighter equipped with high-voltage laser cannons.'
  },
  SPECTRE: {
    id: 'SPECTRE',
    name: 'Void Spectre',
    price: 1200,
    speed: 8.5,
    fireRate: 150,
    health: 110,
    color: '#a855f7', // purple
    weaponType: 'SPREAD',
    unlocked: false,
    description: 'Stealth shuttle equipped with a 3-way spread shot.'
  },
  TITAN: {
    id: 'TITAN',
    name: 'Hyper Titan',
    price: 2500,
    speed: 5.5,
    fireRate: 200,
    health: 200,
    color: '#e11d48', // red/rose
    weaponType: 'TRIPLE',
    unlocked: false,
    description: 'Heavy armored flagship boasting triple plasma cannons.'
  }
};

const DEFAULT_STATS: PlayerStats = {
  coins: 100,
  highScore: 0,
  unlockedShips: ['ALPHA'],
  selectedShip: 'ALPHA',
  maxHealthUpgrade: 0,
  firePowerUpgrade: 0,
  speedUpgrade: 0,
  maxLevelUnlocked: 1,
  levelStars: {},
  currentLevel: 1,
  totalMissionsCompleted: 0,
  totalStars: 0
};

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATS,
      ...parsed,
      unlockedShips: parsed.unlockedShips || ['ALPHA'],
      maxLevelUnlocked: parsed.maxLevelUnlocked || 1,
      levelStars: parsed.levelStars || {},
      currentLevel: parsed.currentLevel || 1,
      totalMissionsCompleted: parsed.totalMissionsCompleted || 0,
      totalStars: parsed.totalStars || 0
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function savePlayerStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats', e);
  }
}

export function addCoinsAndScore(coinsToAdd: number, score: number): PlayerStats {
  const current = loadPlayerStats();
  const updated: PlayerStats = {
    ...current,
    coins: current.coins + coinsToAdd,
    highScore: Math.max(current.highScore, score)
  };
  savePlayerStats(updated);
  return updated;
}

export function completeLevel(level: number, stars: number, coinsEarned: number, score: number): PlayerStats {
  const current = loadPlayerStats();
  const updatedStars = { ...current.levelStars };
  const prevStars = updatedStars[level] || 0;
  if (stars > prevStars) {
    updatedStars[level] = stars;
  }

  const nextUnlocked = Math.min(100, Math.max(current.maxLevelUnlocked, level + 1));

  const updated: PlayerStats = {
    ...current,
    coins: current.coins + coinsEarned,
    highScore: Math.max(current.highScore, score),
    maxLevelUnlocked: nextUnlocked,
    levelStars: updatedStars,
    totalMissionsCompleted: Math.max(current.totalMissionsCompleted || 0, Object.keys(updatedStars).length),
    totalStars: Object.values(updatedStars).reduce((sum, value) => sum + Number(value || 0), 0)
  };

  savePlayerStats(updated);
  return updated;
}

export function resetPlayerStats(): PlayerStats {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('galaxy_claimed_achievements');
  } catch (e) {
    console.error('Failed to reset stats', e);
  }
  return DEFAULT_STATS;
}
