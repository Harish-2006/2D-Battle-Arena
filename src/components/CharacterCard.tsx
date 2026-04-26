
import React from 'react';
import { Character } from '@/types/game';
import { Heart, Sword, Shield, Zap } from 'lucide-react';

interface CharacterCardProps {
  character: Character;
  onSelect: (character: Character) => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({ character, onSelect }) => {
  const getClassColor = (characterClass: string) => {
    switch (characterClass) {
      case 'warrior': return 'from-red-600 to-orange-600';
      case 'mage': return 'from-purple-600 to-blue-600';
      case 'archer': return 'from-green-600 to-teal-600';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  return (
    <div 
      className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30 hover:border-purple-400/60 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-2xl"
      onClick={() => onSelect(character)}
    >
      <div className="text-6xl mb-4">{character.avatar}</div>
      <h3 className="text-2xl font-bold text-white mb-2">{character.name}</h3>
      <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold text-white bg-gradient-to-r ${getClassColor(character.class)} mb-4`}>
        {character.class.charAt(0).toUpperCase() + character.class.slice(1)}
      </div>
      
      <p className="text-gray-300 text-sm mb-4">{character.description}</p>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-red-400">
            <Heart className="w-4 h-4" />
            Health
          </span>
          <span className="text-white font-semibold">{character.health}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-orange-400">
            <Sword className="w-4 h-4" />
            Attack
          </span>
          <span className="text-white font-semibold">{character.attack}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-blue-400">
            <Shield className="w-4 h-4" />
            Defense
          </span>
          <span className="text-white font-semibold">{character.defense}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-yellow-400">
            <Zap className="w-4 h-4" />
            Speed
          </span>
          <span className="text-white font-semibold">{character.speed}</span>
        </div>
      </div>
      
      <div className="border-t border-gray-600 pt-3">
        <h4 className="text-purple-400 font-semibold text-sm mb-1">{character.specialMove.name}</h4>
        <p className="text-gray-400 text-xs">{character.specialMove.description}</p>
      </div>
      
      <button className={`w-full mt-4 py-2 rounded-lg font-semibold text-white bg-gradient-to-r ${getClassColor(character.class)} hover:shadow-lg transition-all duration-300`}>
        Choose {character.name}
      </button>
    </div>
  );
};
