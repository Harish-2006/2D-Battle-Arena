
// Character upgrade configuration - easily modifiable
export const CHARACTER_UPGRADE_CONFIG = {
  // Maximum level a character can reach
  MAX_LEVEL: 50,
  
  // Experience required per level (base amount, scales with level)
  EXPERIENCE_PER_LEVEL: 100,
  
  // Stat increases per level
  HEALTH_PER_LEVEL: 10,
  ATTACK_PER_LEVEL: 2,
  DEFENSE_PER_LEVEL: 1,
  SPECIAL_DAMAGE_PER_LEVEL: 3,
  
  // Upgrade costs (coins required per level)
  UPGRADE_COST_PER_LEVEL: 50,
  
  // Experience scaling factor (increases experience needed for higher levels)
  EXPERIENCE_SCALING_FACTOR: 1.2,
  
  // Cost scaling factor (increases cost for higher levels)
  COST_SCALING_FACTOR: 1.15
};

// Calculate experience needed for a specific level
export const getExperienceForLevel = (level: number): number => {
  return Math.floor(CHARACTER_UPGRADE_CONFIG.EXPERIENCE_PER_LEVEL * Math.pow(CHARACTER_UPGRADE_CONFIG.EXPERIENCE_SCALING_FACTOR, level - 1));
};

// Calculate upgrade cost for a specific level
export const getUpgradeCost = (currentLevel: number): number => {
  return Math.floor(CHARACTER_UPGRADE_CONFIG.UPGRADE_COST_PER_LEVEL * Math.pow(CHARACTER_UPGRADE_CONFIG.COST_SCALING_FACTOR, currentLevel - 1));
};

// Calculate total stats for a character at a given level
export const getCharacterStats = (baseStats: any, level: number) => {
  return {
    health: baseStats.base_health + (level - 1) * CHARACTER_UPGRADE_CONFIG.HEALTH_PER_LEVEL,
    maxHealth: baseStats.base_health + (level - 1) * CHARACTER_UPGRADE_CONFIG.HEALTH_PER_LEVEL,
    attack: baseStats.base_attack + (level - 1) * CHARACTER_UPGRADE_CONFIG.ATTACK_PER_LEVEL,
    defense: baseStats.base_defense + (level - 1) * CHARACTER_UPGRADE_CONFIG.DEFENSE_PER_LEVEL,
    specialDamage: baseStats.special_move_damage + (level - 1) * CHARACTER_UPGRADE_CONFIG.SPECIAL_DAMAGE_PER_LEVEL
  };
};
