
import { Character, BattleAction } from '@/types/game';

export const createEnemyCharacter = (): Character => {
  const enemyTypes = [
    {
      name: 'Dark Warrior',
      class: 'warrior' as const,
      health: 110,
      attack: 23,
      defense: 18,
      speed: 12,
      avatar: '🖤',
      specialMove: { name: 'Shadow Strike', damage: 38, description: 'A dark energy attack' }
    },
    {
      name: 'Chaos Mage',
      class: 'mage' as const,
      health: 85,
      attack: 32,
      defense: 12,
      speed: 18,
      avatar: '🌙',
      specialMove: { name: 'Void Blast', damage: 48, description: 'A devastating void spell' }
    },
    {
      name: 'Shadow Archer',
      class: 'archer' as const,
      health: 95,
      attack: 28,
      defense: 14,
      speed: 22,
      avatar: '🏴',
      specialMove: { name: 'Phantom Shot', damage: 42, description: 'An ethereal arrow attack' }
    }
  ];

  const randomEnemy = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
  
  return {
    id: 'enemy',
    name: randomEnemy.name,
    class: randomEnemy.class,
    health: randomEnemy.health,
    maxHealth: randomEnemy.health,
    attack: randomEnemy.attack,
    defense: randomEnemy.defense,
    speed: randomEnemy.speed,
    specialCooldown: 0,
    maxSpecialCooldown: 3,
    avatar: randomEnemy.avatar,
    description: 'A fearsome opponent from the dark realm',
    specialMove: randomEnemy.specialMove
  };
};

export const performEnemyAction = (enemy: Character, player: Character): BattleAction => {
  const playerHealthPercent = player.health / player.maxHealth;
  const canUseSpecial = enemy.specialCooldown === 0;
  
  // AI decision making
  if (canUseSpecial && (playerHealthPercent < 0.5 || Math.random() < 0.3)) {
    return { type: 'special' };
  }
  
  // Basic attack most of the time
  return { type: 'attack' };
};
