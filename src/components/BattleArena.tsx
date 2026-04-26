
import React, { useState, useEffect } from 'react';
import { Character, BattleAction, BattleLog } from '@/types/game';
import { CharacterStatus } from '@/components/CharacterStatus';
import { ActionButtons } from '@/components/ActionButtons';
import { BattleLogger } from '@/components/BattleLogger';
import { createEnemyCharacter, performEnemyAction } from '@/utils/enemyAI';

interface BattleArenaProps {
  playerCharacter: Character;
  onBattleEnd: (winner: string) => void;
}

export const BattleArena: React.FC<BattleArenaProps> = ({ 
  playerCharacter, 
  onBattleEnd 
}) => {
  const [player, setPlayer] = useState<Character>(playerCharacter);
  const [enemy, setEnemy] = useState<Character>(createEnemyCharacter());
  const [battleLog, setBattleLog] = useState<BattleLog[]>([]);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  const addLogEntry = (message: string, type: 'player' | 'enemy' | 'system') => {
    const logEntry: BattleLog = {
      id: Date.now().toString(),
      message,
      type,
      timestamp: Date.now()
    };
    setBattleLog(prev => [...prev, logEntry]);
  };

  const performAction = (action: BattleAction) => {
    if (!isPlayerTurn || isAnimating) return;
    
    setIsAnimating(true);
    
    let damage = 0;
    let message = '';
    
    switch (action.type) {
      case 'attack':
        damage = Math.max(1, player.attack - Math.floor(enemy.defense / 2) + Math.floor(Math.random() * 10) - 5);
        message = `${player.name} attacks ${enemy.name} for ${damage} damage!`;
        setEnemy(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
        break;
        
      case 'defend':
        message = `${player.name} takes a defensive stance!`;
        setPlayer(prev => ({ ...prev, defense: prev.defense + 5 }));
        break;
        
      case 'special':
        if (player.specialCooldown === 0) {
          damage = player.specialMove.damage;
          message = `${player.name} uses ${player.specialMove.name} for ${damage} damage!`;
          setEnemy(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
          setPlayer(prev => ({ ...prev, specialCooldown: prev.maxSpecialCooldown }));
        }
        break;
    }
    
    addLogEntry(message, 'player');
    
    setTimeout(() => {
      setIsAnimating(false);
      setIsPlayerTurn(false);
    }, 1000);
  };

  // Enemy turn
  useEffect(() => {
    if (!isPlayerTurn && enemy.health > 0 && player.health > 0) {
      const timer = setTimeout(() => {
        setIsAnimating(true);
        const enemyAction = performEnemyAction(enemy, player);
        
        let damage = 0;
        let message = '';
        
        switch (enemyAction.type) {
          case 'attack':
            damage = Math.max(1, enemy.attack - Math.floor(player.defense / 2) + Math.floor(Math.random() * 10) - 5);
            message = `${enemy.name} attacks ${player.name} for ${damage} damage!`;
            setPlayer(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
            break;
            
          case 'special':
            damage = enemy.specialMove.damage;
            message = `${enemy.name} uses ${enemy.specialMove.name} for ${damage} damage!`;
            setPlayer(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
            setEnemy(prev => ({ ...prev, specialCooldown: prev.maxSpecialCooldown }));
            break;
        }
        
        addLogEntry(message, 'enemy');
        
        setTimeout(() => {
          setIsAnimating(false);
          setIsPlayerTurn(true);
          
          // Reduce cooldowns
          setPlayer(prev => ({ 
            ...prev, 
            specialCooldown: Math.max(0, prev.specialCooldown - 1),
            defense: prev.defense > playerCharacter.defense ? prev.defense - 5 : prev.defense
          }));
          setEnemy(prev => ({ 
            ...prev, 
            specialCooldown: Math.max(0, prev.specialCooldown - 1)
          }));
        }, 1000);
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, enemy.health, player.health]);

  // Check for battle end
  useEffect(() => {
    if (player.health <= 0) {
      addLogEntry(`${enemy.name} is victorious!`, 'system');
      setTimeout(() => onBattleEnd('Enemy'), 2000);
    } else if (enemy.health <= 0) {
      addLogEntry(`${player.name} is victorious!`, 'system');
      setTimeout(() => onBattleEnd('Player'), 2000);
    }
  }, [player.health, enemy.health]);

  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold text-center text-white mb-8">Battle Arena</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Player Character */}
        <div className="space-y-4">
          <CharacterStatus character={player} isPlayer={true} isAnimating={isAnimating && isPlayerTurn} />
          <ActionButtons 
            character={player}
            onAction={performAction}
            disabled={!isPlayerTurn || isAnimating}
          />
        </div>
        
        {/* Battle Log */}
        <div className="lg:col-span-1">
          <BattleLogger logs={battleLog} />
        </div>
        
        {/* Enemy Character */}
        <div className="space-y-4">
          <CharacterStatus character={enemy} isPlayer={false} isAnimating={isAnimating && !isPlayerTurn} />
        </div>
      </div>
    </div>
  );
};
