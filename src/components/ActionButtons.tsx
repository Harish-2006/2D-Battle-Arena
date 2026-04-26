
import React from 'react';
import { Character, BattleAction } from '@/types/game';
import { Sword, Shield, Zap } from 'lucide-react';

interface ActionButtonsProps {
  character: Character;
  onAction: (action: BattleAction) => void;
  disabled: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ 
  character, 
  onAction, 
  disabled 
}) => {
  return (
    <div className="space-y-3">
      <h4 className="text-white font-semibold text-center mb-4">Choose Your Action</h4>
      
      <button
        onClick={() => onAction({ type: 'attack' })}
        disabled={disabled}
        className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-105 disabled:scale-100"
      >
        <Sword className="w-5 h-5" />
        Attack
      </button>
      
      <button
        onClick={() => onAction({ type: 'defend' })}
        disabled={disabled}
        className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-105 disabled:scale-100"
      >
        <Shield className="w-5 h-5" />
        Defend
      </button>
      
      <button
        onClick={() => onAction({ type: 'special' })}
        disabled={disabled || character.specialCooldown > 0}
        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-105 disabled:scale-100"
      >
        <Zap className="w-5 h-5" />
        {character.specialMove.name}
        {character.specialCooldown > 0 && (
          <span className="text-sm">({character.specialCooldown})</span>
        )}
      </button>
    </div>
  );
};
