
import React from 'react';
import { Character } from '@/types/game';
import { Heart, Shield, Zap, Clock, Sword } from 'lucide-react';

interface CharacterStatusProps {
  character: Character;
  isPlayer: boolean;
  isAnimating?: boolean;
}

export const CharacterStatus: React.FC<CharacterStatusProps> = ({ 
  character, 
  isPlayer, 
  isAnimating 
}) => {
  const healthPercentage = (character.health / character.maxHealth) * 100;
  
  const getHealthColor = () => {
    if (healthPercentage > 60) return 'bg-green-500';
    if (healthPercentage > 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className={`bg-black/40 backdrop-blur-sm rounded-xl p-6 border ${
      isPlayer ? 'border-blue-500/50' : 'border-red-500/50'
    } ${isAnimating ? 'animate-pulse' : ''}`}>
      <div className="text-center mb-4">
        <div className={`text-6xl mb-2 ${isAnimating ? 'animate-bounce' : ''}`}>
          {character.avatar}
        </div>
        <h3 className="text-xl font-bold text-white">{character.name}</h3>
        <div className={`inline-block px-2 py-1 rounded-full text-xs font-semibold text-white ${
          isPlayer ? 'bg-blue-600' : 'bg-red-600'
        }`}>
          {isPlayer ? 'Player' : 'Enemy'}
        </div>
      </div>
      
      {/* Health Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="flex items-center gap-1 text-red-400 text-sm">
            <Heart className="w-4 h-4" />
            Health
          </span>
          <span className="text-white text-sm font-semibold">
            {character.health}/{character.maxHealth}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
          <div 
            className={`h-full transition-all duration-500 ${getHealthColor()}`}
            style={{ width: `${healthPercentage}%` }}
          />
        </div>
      </div>
      
      {/* Stats */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-orange-400">
            <Sword className="w-4 h-4" />
            Attack
          </span>
          <span className="text-white">{character.attack}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-blue-400">
            <Shield className="w-4 h-4" />
            Defense
          </span>
          <span className="text-white">{character.defense}</span>
        </div>
      </div>
      
      {/* Special Move Cooldown */}
      <div className="border-t border-gray-600 pt-3">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="flex items-center gap-1 text-purple-400">
            <Zap className="w-4 h-4" />
            {character.specialMove.name}
          </span>
          {character.specialCooldown > 0 && (
            <span className="flex items-center gap-1 text-yellow-400">
              <Clock className="w-3 h-3" />
              {character.specialCooldown}
            </span>
          )}
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className={`h-full transition-all duration-300 ${
              character.specialCooldown === 0 ? 'bg-purple-500' : 'bg-gray-500'
            }`}
            style={{ 
              width: `${((character.maxSpecialCooldown - character.specialCooldown) / character.maxSpecialCooldown) * 100}%` 
            }}
          />
        </div>
      </div>
    </div>
  );
};
