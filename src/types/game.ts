
export interface Character {
  id: string;
  name: string;
  class: 'warrior' | 'mage' | 'archer';
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  speed: number;
  specialCooldown: number;
  maxSpecialCooldown: number;
  avatar: string;
  description: string;
  specialMove: {
    name: string;
    damage: number;
    description: string;
  };
}

export interface BattleAction {
  type: 'attack' | 'defend' | 'special';
  damage?: number;
  healing?: number;
  effect?: string;
}

export interface BattleLog {
  id: string;
  message: string;
  type: 'player' | 'enemy' | 'system';
  timestamp: number;
}
