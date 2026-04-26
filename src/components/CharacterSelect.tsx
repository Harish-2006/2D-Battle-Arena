import React from 'react';
import { Character } from '@/types/game';
import { CharacterCard } from '@/components/CharacterCard';

interface CharacterSelectProps {
  onCharacterSelect: (character: Character) => void;
}

export const CharacterSelect: React.FC<CharacterSelectProps> = ({ onCharacterSelect }) => {
  const characters: Character[] = [
    {
      id: 'warrior',
      name: 'Sir Aldric',
      class: 'warrior',
      health: 120,
      maxHealth: 120,
      attack: 25,
      defense: 20,
      speed: 10,
      specialCooldown: 0,
      maxSpecialCooldown: 3,
      avatar: '🛡️',
      description: 'A mighty knight with unbreakable defense and devastating sword strikes.',
      specialMove: {
        name: 'Berserker Rage',
        damage: 40,
        description: 'Unleashes a fury of attacks dealing massive damage'
      }
    },
    {
      id: 'mage',
      name: 'Lyra Starweaver',
      class: 'mage',
      health: 80,
      maxHealth: 80,
      attack: 35,
      defense: 10,
      speed: 20,
      specialCooldown: 0,
      maxSpecialCooldown: 2,
      avatar: '🔮',
      description: 'A powerful sorceress who commands the elements with devastating spells.',
      specialMove: {
        name: 'Meteor Strike',
        damage: 50,
        description: 'Calls down a meteor dealing massive magical damage'
      }
    },
    {
      id: 'archer',
      name: 'Kael Swiftarrow',
      class: 'archer',
      health: 100,
      maxHealth: 100,
      attack: 30,
      defense: 15,
      speed: 25,
      specialCooldown: 0,
      maxSpecialCooldown: 2,
      avatar: '🏹',
      description: 'A nimble ranger with precise aim and lightning-fast reflexes.',
      specialMove: {
        name: 'Arrow Volley',
        damage: 45,
        description: 'Fires multiple arrows in rapid succession'
      }
    }
  ];

  return (
    <div className="text-center">
      <h2 className="text-3xl font-bold text-white mb-8">Choose Your Champion</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {characters.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            onSelect={onCharacterSelect}
          />
        ))}
      </div>
    </div>
  );
};
