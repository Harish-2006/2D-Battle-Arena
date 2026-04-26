
import React, { useState, useEffect } from 'react';
import { Character } from '@/types/game';
import { ActionButtons } from '@/components/ActionButtons';
import { createEnemyCharacter, performEnemyAction } from '@/utils/enemyAI';
import { useToast } from '@/hooks/use-toast';
import { Sword, Shield, Zap, Crown, Heart } from 'lucide-react';

interface FriendBattleProps {
  playerCharacter: Character;
  onBack: () => void;
}

export const FriendBattle: React.FC<FriendBattleProps> = ({ playerCharacter, onBack }) => {
  const { toast } = useToast();
  const [player, setPlayer] = useState<Character>(playerCharacter);
  const [opponent, setOpponent] = useState<Character | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [battleEnded, setBattleEnded] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    const enemyChar = createEnemyCharacter();
    const opponentChar: Character = {
      ...enemyChar,
      name: 'Friend Opponent',
      health: playerCharacter.maxHealth,
      maxHealth: playerCharacter.maxHealth,
      attack: playerCharacter.attack,
      defense: playerCharacter.defense,
      speed: playerCharacter.speed,
    };
    
    setOpponent(opponentChar);
    
    const randomTurn = Math.random() < 0.5;
    setIsPlayerTurn(randomTurn);
    
    toast({
      title: "Battle Start!",
      description: randomTurn ? "You go first!" : "Your opponent goes first!",
    });
  }, []);

  const performAction = (action: any) => {
    if (!isPlayerTurn || isAnimating || battleEnded || !opponent) return;
    
    setIsAnimating(true);
    let damage = 0;
    
    switch (action.type) {
      case 'attack':
        damage = Math.max(1, player.attack - Math.floor(opponent.defense / 2) + Math.floor(Math.random() * 10) - 5);
        setOpponent(prev => prev ? { ...prev, health: Math.max(0, prev.health - damage) } : null);
        break;
        
      case 'defend':
        setPlayer(prev => ({ ...prev, defense: prev.defense + 5 }));
        break;
        
      case 'special':
        if (player.specialCooldown === 0) {
          damage = player.specialMove.damage;
          setOpponent(prev => prev ? { ...prev, health: Math.max(0, prev.health - damage) } : null);
          setPlayer(prev => ({ ...prev, specialCooldown: prev.maxSpecialCooldown }));
        }
        break;
    }
    
    setTimeout(() => {
      setIsAnimating(false);
      setIsPlayerTurn(false);
    }, 1000);
  };

  useEffect(() => {
    if (!isPlayerTurn && opponent && player.health > 0 && opponent.health > 0 && !battleEnded) {
      const timer = setTimeout(() => {
        setIsAnimating(true);
        const enemyAction = performEnemyAction(opponent, player);
        
        let damage = 0;
        
        switch (enemyAction.type) {
          case 'attack':
            damage = Math.max(1, opponent.attack - Math.floor(player.defense / 2) + Math.floor(Math.random() * 10) - 5);
            setPlayer(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
            break;
            
          case 'special':
            damage = opponent.specialMove.damage;
            setPlayer(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
            break;
        }
        
        setTimeout(() => {
          setIsAnimating(false);
          setIsPlayerTurn(true);
          
          setPlayer(prev => ({ 
            ...prev, 
            specialCooldown: Math.max(0, prev.specialCooldown - 1),
            defense: prev.defense > playerCharacter.defense ? prev.defense - 5 : prev.defense
          }));
        }, 1000);
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, opponent, player.health, battleEnded]);

  useEffect(() => {
    if (player.health <= 0) {
      setBattleEnded(true);
      setWinner('opponent');
      toast({
        title: "Defeat!",
        description: "Your opponent won this round!",
        variant: "destructive"
      });
    } else if (opponent && opponent.health <= 0) {
      setBattleEnded(true);
      setWinner('player');
      toast({
        title: "Victory!",
        description: "You won this battle!",
      });
    }
  }, [player.health, opponent?.health]);

  if (!opponent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Loading battle arena...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 relative overflow-hidden">
      {/* Arena Background Effects */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-40 h-40 bg-emerald-500 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-24 right-32 w-32 h-32 bg-cyan-500 rounded-full blur-2xl animate-bounce"></div>
        <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-teal-500 rounded-full blur-xl animate-ping"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-6 bg-black/60 backdrop-blur-sm border-b border-teal-500/30">
        <button
          onClick={onBack}
          className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white px-6 py-2 rounded-lg font-bold transition-all duration-300 transform hover:scale-105"
        >
          ← Back
        </button>
        
        <div className="flex items-center gap-4 bg-teal-800/50 px-6 py-3 rounded-lg backdrop-blur-sm">
          <Sword className="w-5 h-5 text-teal-300" />
          <span className="text-white font-bold text-lg">Friend Battle</span>
          <div className={`px-4 py-2 rounded-full text-sm font-bold ${
            isPlayerTurn ? 'bg-blue-600 text-white' : 'bg-red-600 text-white'
          }`}>
            {isPlayerTurn ? 'Your Turn' : "Opponent's Turn"}
          </div>
        </div>
        
        <div className="w-24"></div>
      </div>

      <div className="relative z-10 min-h-[calc(100vh-88px)] flex flex-col">
        {/* Player Section - Top */}
        <div className="flex justify-center pt-12 pb-8">
          <div className="relative">
            {/* Player Crown Icon */}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
              <Crown className="w-8 h-8 text-blue-400" />
            </div>
            
            {/* Player Card */}
            <div className="bg-blue-900/90 rounded-2xl border-2 border-blue-400 p-6 min-w-80 backdrop-blur-sm">
              <div className="text-center mb-4">
                <h3 className="text-white font-bold text-xl mb-2">{player.name}</h3>
                <div className="bg-blue-600 px-4 py-2 rounded-full text-sm font-bold text-white inline-flex items-center gap-2">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                  Player
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Heart className="w-4 h-4 text-red-400" />
                  </div>
                  <span className="text-white font-medium">{player.health}/{player.maxHealth}</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Sword className="w-4 h-4 text-orange-400" />
                  </div>
                  <span className="text-white font-medium">{player.attack}</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Shield className="w-4 h-4 text-blue-400" />
                  </div>
                  <span className="text-white font-medium">{player.defense}</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Zap className="w-4 h-4 text-purple-400" />
                  </div>
                  <span className="text-white font-medium">{player.specialCooldown === 0 ? 'Ready' : player.specialCooldown}</span>
                </div>
              </div>
              
              <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-red-500 to-red-600 h-full transition-all duration-500 rounded-full"
                  style={{ width: `${(player.health / player.maxHealth) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* VS Indicator */}
        <div className="flex justify-center py-8">
          <div className="text-6xl font-bold text-white/80">VS</div>
        </div>

        {/* Opponent Section */}
        <div className="flex justify-center pb-8">
          <div className="relative">
            {/* Opponent Sword Icon */}
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
              <Sword className="w-8 h-8 text-red-400" />
            </div>
            
            {/* Opponent Card */}
            <div className="bg-red-900/90 rounded-2xl border-2 border-red-400 p-6 min-w-80 backdrop-blur-sm">
              <div className="text-center mb-4">
                <h3 className="text-white font-bold text-xl mb-2">{opponent.name}</h3>
                <div className="bg-red-600 px-4 py-2 rounded-full text-sm font-bold text-white inline-flex items-center gap-2">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                  Opponent
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-4 mb-4 text-sm">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Heart className="w-4 h-4 text-red-400" />
                  </div>
                  <span className="text-white font-medium">{opponent.health}/{opponent.maxHealth}</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Sword className="w-4 h-4 text-orange-400" />
                  </div>
                  <span className="text-white font-medium">{opponent.attack}</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Shield className="w-4 h-4 text-blue-400" />
                  </div>
                  <span className="text-white font-medium">{opponent.defense}</span>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Zap className="w-4 h-4 text-purple-400" />
                  </div>
                  <span className="text-white font-medium">Ready</span>
                </div>
              </div>
              
              <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-red-500 to-red-600 h-full transition-all duration-500 rounded-full"
                  style={{ width: `${(opponent.health / opponent.maxHealth) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Section - Bottom */}
        <div className="flex-1 flex flex-col justify-end pb-12">
          <div className="text-center mb-6">
            <h4 className="text-white font-semibold text-lg">Choose Your Action</h4>
          </div>
          
          <div className="flex justify-center mb-8">
            <ActionButtons 
              character={player}
              onAction={performAction}
              disabled={!isPlayerTurn || isAnimating || battleEnded}
            />
          </div>

          {/* Battle Result */}
          {battleEnded && (
            <div className="flex justify-center">
              <button
                onClick={onBack}
                className={`px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 ${
                  winner === 'player' 
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white' 
                    : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white'
                }`}
              >
                {winner === 'player' ? '🏆 Victory! Return to Menu' : '💀 Defeat! Return to Menu'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
