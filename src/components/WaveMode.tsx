import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Character } from '@/types/game';
import { ActionButtons } from '@/components/ActionButtons';
import { createEnemyCharacter, performEnemyAction } from '@/utils/enemyAI';
import { Coins, Flag, Target, Heart, Sword, Shield, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WaveModeProps {
  playerCharacter: Character;
  onBack: () => void;
}

export const WaveMode: React.FC<WaveModeProps> = ({ playerCharacter, onBack }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [player, setPlayer] = useState<Character>(playerCharacter);
  const [enemies, setEnemies] = useState<Character[]>([]);
  const [currentWave, setCurrentWave] = useState(1);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [battleEnded, setBattleEnded] = useState(false);
  const [currentEnemyIndex, setCurrentEnemyIndex] = useState(0);

  const createWaveEnemies = (wave: number) => {
    const enemies: Character[] = [];
    
    for (let i = 0; i < 5; i++) {
      const baseEnemy = createEnemyCharacter();
      const scalingFactor = Math.pow(1.15, wave - 1);
      const basePlayerStats = 0.01;
      
      const scaledEnemy: Character = {
        ...baseEnemy,
        id: `${baseEnemy.id}-${i}`,
        name: `${baseEnemy.name} ${i + 1}`,
        health: Math.max(1, Math.floor(player.maxHealth * basePlayerStats * scalingFactor)),
        maxHealth: Math.max(1, Math.floor(player.maxHealth * basePlayerStats * scalingFactor)),
        attack: Math.max(1, Math.floor(player.attack * basePlayerStats * scalingFactor)),
        defense: Math.max(1, Math.floor(player.defense * basePlayerStats * scalingFactor)),
        speed: Math.max(1, Math.floor(player.speed * basePlayerStats * scalingFactor)),
      };
      
      enemies.push(scaledEnemy);
    }
    
    return enemies;
  };

  const getCharacterRestorationRate = (character: Character): number => {
    switch (character.class) {
      case 'warrior': return 0.15;
      case 'mage': return 0.25;
      case 'archer': return 0.20;
      default: return 0.15;
    }
  };

  const awardCoins = async (amount: number) => {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('coins')
        .eq('id', user?.id)
        .single();

      const newCoins = (profile?.coins || 0) + amount;

      await supabase
        .from('profiles')
        .update({ coins: newCoins })
        .eq('id', user?.id);

      await supabase
        .from('user_wave_progress')
        .update({
          highest_wave: currentWave,
          total_coins_earned: coinsEarned + amount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user?.id);

      setCoinsEarned(prev => prev + amount);
    } catch (error) {
      console.error('Error awarding coins:', error);
    }
  };

  const nextWave = () => {
    const waveReward = currentWave * 2 * 5;
    awardCoins(waveReward);
    
    const restorationRate = getCharacterRestorationRate(player);
    const healthToRestore = Math.floor(player.maxHealth * restorationRate);
    const newHealth = Math.min(player.maxHealth, player.health + healthToRestore);
    
    toast({
      title: `Wave ${currentWave} Complete!`,
      description: `Earned ${waveReward} coins! Health restored by ${healthToRestore}.`,
    });

    setCurrentWave(prev => prev + 1);
    setPlayer(prev => ({ ...prev, health: newHealth }));
    setBattleEnded(false);
    setIsPlayerTurn(true);
    setCurrentEnemyIndex(0);
    
    setTimeout(() => {
      setEnemies(createWaveEnemies(currentWave + 1));
    }, 1500);
  };

  const performAction = (action: any) => {
    if (!isPlayerTurn || isAnimating || battleEnded || enemies.length === 0) return;
    
    setIsAnimating(true);
    const currentEnemy = enemies[currentEnemyIndex];
    
    if (!currentEnemy || currentEnemy.health <= 0) {
      setIsAnimating(false);
      return;
    }
    
    let damage = 0;
    
    switch (action.type) {
      case 'attack':
        damage = Math.max(1, player.attack - Math.floor(currentEnemy.defense / 2) + Math.floor(Math.random() * 5) - 2);
        setEnemies(prev => prev.map((enemy, index) => 
          index === currentEnemyIndex 
            ? { ...enemy, health: Math.max(0, enemy.health - damage) }
            : enemy
        ));
        
        const aliveEnemiesAfterAttack = enemies.filter((enemy, index) => 
          index === currentEnemyIndex ? enemy.health - damage > 0 : enemy.health > 0
        );
        
        if (aliveEnemiesAfterAttack.length > 0) {
          const coinsForKill = currentEnemy.health - damage <= 0 ? currentWave * 2 : 0;
          if (coinsForKill > 0) {
            awardCoins(coinsForKill);
          }
        }
        break;
        
      case 'defend':
        setPlayer(prev => ({ ...prev, defense: prev.defense + 5 }));
        break;
        
      case 'special':
        if (player.specialCooldown === 0) {
          damage = player.specialMove.damage;
          setEnemies(prev => prev.map((enemy, index) => 
            index === currentEnemyIndex 
              ? { ...enemy, health: Math.max(0, enemy.health - damage) }
              : enemy
          ));
          setPlayer(prev => ({ ...prev, specialCooldown: prev.maxSpecialCooldown }));
          
          const aliveEnemiesAfterSpecial = enemies.filter((enemy, index) => 
            index === currentEnemyIndex ? enemy.health - damage > 0 : enemy.health > 0
          );
          
          if (aliveEnemiesAfterSpecial.length > 0) {
            const coinsForKill = currentEnemy.health - damage <= 0 ? currentWave * 2 : 0;
            if (coinsForKill > 0) {
              awardCoins(coinsForKill);
            }
          }
        }
        break;
    }
    
    setTimeout(() => {
      setIsAnimating(false);
      setIsPlayerTurn(false);
    }, 1000);
  };

  useEffect(() => {
    setEnemies(createWaveEnemies(1));
  }, []);

  useEffect(() => {
    if (!isPlayerTurn && enemies.length > 0 && player.health > 0 && !battleEnded) {
      const aliveEnemies = enemies.filter(enemy => enemy.health > 0);
      if (aliveEnemies.length === 0) return;

      const timer = setTimeout(() => {
        setIsAnimating(true);
        const randomEnemyIndex = Math.floor(Math.random() * aliveEnemies.length);
        const attackingEnemy = aliveEnemies[randomEnemyIndex];
        const enemyAction = performEnemyAction(attackingEnemy, player);
        
        let damage = 0;
        
        switch (enemyAction.type) {
          case 'attack':
            damage = Math.max(1, attackingEnemy.attack - Math.floor(player.defense / 2) + Math.floor(Math.random() * 3) - 1);
            setPlayer(prev => ({ ...prev, health: Math.max(0, prev.health - damage) }));
            break;
            
          case 'special':
            damage = attackingEnemy.specialMove.damage;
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
  }, [isPlayerTurn, enemies, player.health, battleEnded]);

  useEffect(() => {
    if (player.health <= 0) {
      setBattleEnded(true);
      toast({
        title: "Defeated!",
        description: `You reached wave ${currentWave}. Better luck next time!`,
        variant: "destructive"
      });
    } else if (enemies.length > 0 && enemies.every(enemy => enemy.health <= 0) && !battleEnded) {
      setBattleEnded(true);
      setTimeout(() => {
        nextWave();
      }, 2000);
    }
  }, [player.health, enemies, battleEnded]);

  useEffect(() => {
    const aliveEnemies = enemies.filter(enemy => enemy.health > 0);
    if (aliveEnemies.length > 0 && currentEnemyIndex < enemies.length && enemies[currentEnemyIndex]?.health <= 0) {
      const nextAliveIndex = enemies.findIndex((enemy, index) => index > currentEnemyIndex && enemy.health > 0);
      if (nextAliveIndex !== -1) {
        setCurrentEnemyIndex(nextAliveIndex);
      } else {
        const firstAliveIndex = enemies.findIndex(enemy => enemy.health > 0);
        if (firstAliveIndex !== -1) {
          setCurrentEnemyIndex(firstAliveIndex);
        }
      }
    }
  }, [enemies, currentEnemyIndex]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-20 w-40 h-40 bg-purple-600 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-blue-600 rounded-full blur-2xl animate-bounce"></div>
        <div className="absolute top-1/2 left-1/4 w-20 h-20 bg-indigo-600 rounded-full blur-xl animate-ping"></div>
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-6 bg-black/60 backdrop-blur-sm border-b border-purple-500/30">
        <button
          onClick={onBack}
          className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white px-6 py-2 rounded-lg font-bold transition-all duration-300 transform hover:scale-105"
        >
          ← Back
        </button>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-red-900/50 px-4 py-2 rounded-lg backdrop-blur-sm">
            <Flag className="w-5 h-5 text-red-300" />
            <span className="text-white font-bold">Wave {currentWave}</span>
          </div>
          <div className="flex items-center gap-2 bg-yellow-600/50 px-4 py-2 rounded-lg backdrop-blur-sm">
            <Coins className="w-5 h-5 text-yellow-300" />
            <span className="text-yellow-200 font-bold">{coinsEarned}</span>
          </div>
        </div>
      </div>

      {/* Battle Arena - RPG Style Layout */}
      <div className="relative z-10 h-[calc(100vh-88px)] flex flex-col">
        {/* Target Indicator */}
        {enemies.length > 0 && currentEnemyIndex < enemies.length && enemies[currentEnemyIndex]?.health > 0 && (
          <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20">
            <div className="bg-yellow-500 text-black px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 animate-bounce">
              <Target className="w-4 h-4" />
              TARGET: {enemies[currentEnemyIndex]?.name}
            </div>
          </div>
        )}

        {/* Main Battle Area */}
        <div className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="w-full max-w-7xl flex items-center justify-between">
            
            {/* Left Side - Enemies Grid */}
            <div className="flex-1 flex justify-center">
              <div className="grid grid-cols-2 gap-8 max-w-md">
                {enemies.slice(0, 4).map((enemy, index) => {
                  const isCurrentTarget = index === currentEnemyIndex;
                  const isAlive = enemy.health > 0;
                  
                  return (
                    <div
                      key={index}
                      onClick={() => isAlive && setCurrentEnemyIndex(index)}
                      className={`cursor-pointer transition-all duration-300 ${
                        isCurrentTarget && isAlive ? 'scale-110 z-10' : 'hover:scale-105'
                      } ${!isAlive ? 'opacity-50 grayscale' : ''}`}
                    >
                      {/* Enemy Platform */}
                      <div className={`relative w-32 h-40 ${
                        isCurrentTarget && isAlive 
                          ? 'bg-red-900/90 border-yellow-400 shadow-lg shadow-yellow-400/25' 
                          : 'bg-stone-800/90 border-stone-600'
                      } rounded-xl border-2 p-4 text-center transition-all duration-300`}>
                        
                        {/* Enemy Avatar */}
                        <div className="text-6xl mb-2">
                          {isAlive ? enemy.avatar : '💀'}
                        </div>
                        
                        {/* Enemy Name */}
                        <div className={`text-xs font-bold mb-2 ${
                          isAlive ? 'text-white' : 'text-gray-400'
                        }`}>
                          {enemy.name}
                        </div>
                        
                        {/* Health Bar */}
                        {isAlive && (
                          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                            <div 
                              className="bg-gradient-to-r from-red-500 to-red-600 h-full transition-all duration-300 rounded-full"
                              style={{ width: `${(enemy.health / enemy.maxHealth) * 100}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                
                {/* Fifth Enemy - Center Bottom */}
                {enemies[4] && (
                  <div className="col-span-2 flex justify-center">
                    <div
                      onClick={() => enemies[4].health > 0 && setCurrentEnemyIndex(4)}
                      className={`cursor-pointer transition-all duration-300 ${
                        currentEnemyIndex === 4 && enemies[4].health > 0 ? 'scale-110 z-10' : 'hover:scale-105'
                      } ${enemies[4].health <= 0 ? 'opacity-50 grayscale' : ''}`}
                    >
                      <div className={`relative w-32 h-40 ${
                        currentEnemyIndex === 4 && enemies[4].health > 0
                          ? 'bg-red-900/90 border-yellow-400 shadow-lg shadow-yellow-400/25' 
                          : 'bg-stone-800/90 border-stone-600'
                      } rounded-xl border-2 p-4 text-center transition-all duration-300`}>
                        
                        <div className="text-6xl mb-2">
                          {enemies[4].health > 0 ? enemies[4].avatar : '💀'}
                        </div>
                        
                        <div className={`text-xs font-bold mb-2 ${
                          enemies[4].health > 0 ? 'text-white' : 'text-gray-400'
                        }`}>
                          {enemies[4].name}
                        </div>
                        
                        {enemies[4].health > 0 && (
                          <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                            <div 
                              className="bg-gradient-to-r from-red-500 to-red-600 h-full transition-all duration-300 rounded-full"
                              style={{ width: `${(enemies[4].health / enemies[4].maxHealth) * 100}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Side - Player */}
            <div className="flex-1 flex justify-center">
              <div className="relative">
                {/* Player Platform */}
                <div className="bg-blue-900/90 rounded-2xl border-2 border-blue-400 p-6 w-48 backdrop-blur-sm">
                  <div className="text-center mb-4">
                    {/* Player Avatar */}
                    <div className="text-8xl mb-4">{player.avatar}</div>
                    
                    <h3 className="text-white font-bold text-xl mb-2">{player.name}</h3>
                    <div className="bg-blue-600 px-4 py-2 rounded-full text-sm font-bold text-white inline-flex items-center gap-2">
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                      Player
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Heart className="w-3 h-3 text-red-400" />
                      </div>
                      <span className="text-white font-medium">{player.health}/{player.maxHealth}</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Sword className="w-3 h-3 text-orange-400" />
                      </div>
                      <span className="text-white font-medium">{player.attack}</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Shield className="w-3 h-3 text-blue-400" />
                      </div>
                      <span className="text-white font-medium">{player.defense}</span>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Zap className="w-3 h-3 text-purple-400" />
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
          </div>
        </div>

        {/* Action Section - Bottom */}
        <div className="pb-8">
          <div className="text-center mb-6">
            <h4 className="text-white font-semibold text-lg">Choose Your Action</h4>
          </div>
          
          <div className="flex justify-center">
            <ActionButtons 
              character={player}
              onAction={performAction}
              disabled={!isPlayerTurn || isAnimating || battleEnded}
            />
          </div>

          {/* Game Over Button */}
          {battleEnded && player.health <= 0 && (
            <div className="flex justify-center mt-8">
              <button
                onClick={onBack}
                className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white px-8 py-3 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105"
              >
                💀 Return to Menu
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
