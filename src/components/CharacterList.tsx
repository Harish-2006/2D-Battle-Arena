
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Star, ArrowUp, Coins, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CHARACTER_UPGRADE_CONFIG, getUpgradeCost, getCharacterStats } from '@/config/characterUpgrades';

export const CharacterList: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [characters, setCharacters] = useState<any[]>([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [userCoins, setUserCoins] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch user's characters
      const { data: userChars, error: userCharsError } = await supabase
        .from('user_characters')
        .select(`
          *,
          game_characters(*)
        `)
        .eq('user_id', user?.id)
        .eq('is_unlocked', true);

      if (userCharsError) throw userCharsError;

      // Fetch user's profile for coins and selected character
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('coins, selected_character_id')
        .eq('id', user?.id)
        .single();

      if (profileError) throw profileError;

      setCharacters(userChars || []);
      setSelectedCharacterId(profile?.selected_character_id || null);
      setUserCoins(profile?.coins || 0);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectCharacter = async (characterId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ selected_character_id: characterId })
        .eq('id', user?.id);

      if (error) throw error;

      setSelectedCharacterId(characterId);
      toast({
        title: "Character Selected",
        description: "You can now use this character in battles!",
      });
    } catch (error) {
      console.error('Error selecting character:', error);
      toast({
        title: "Selection Failed",
        description: "Failed to select character. Please try again.",
        variant: "destructive"
      });
    }
  };

  const upgradeCharacter = async (characterId: string, currentLevel: number) => {
    const upgradeCost = getUpgradeCost(currentLevel);

    if (userCoins < upgradeCost) {
      toast({
        title: "Insufficient Coins",
        description: `You need ${upgradeCost} coins to upgrade this character.`,
        variant: "destructive"
      });
      return;
    }

    if (currentLevel >= CHARACTER_UPGRADE_CONFIG.MAX_LEVEL) {
      toast({
        title: "Max Level Reached",
        description: "This character is already at maximum level.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Update character level
      const { error: upgradeError } = await supabase
        .from('user_characters')
        .update({ level: currentLevel + 1 })
        .eq('user_id', user?.id)
        .eq('character_id', characterId);

      if (upgradeError) throw upgradeError;

      // Deduct coins
      const { error: coinsError } = await supabase
        .from('profiles')
        .update({ coins: userCoins - upgradeCost })
        .eq('id', user?.id);

      if (coinsError) throw coinsError;

      toast({
        title: "Character Upgraded!",
        description: `Character upgraded to level ${currentLevel + 1}!`,
      });

      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error upgrading character:', error);
      toast({
        title: "Upgrade Failed",
        description: "Failed to upgrade character. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="text-center text-white">
        <div className="animate-pulse">Loading characters...</div>
      </div>
    );
  }

  if (characters.length === 0) {
    return (
      <div className="text-center text-white">
        <p className="text-gray-400">No characters unlocked yet. Visit the shop to unlock characters!</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {characters.map((userChar) => {
          const character = userChar.game_characters;
          const isSelected = selectedCharacterId === character.id;
          const upgradeCost = getUpgradeCost(userChar.level);
          const canUpgrade = userCoins >= upgradeCost && userChar.level < CHARACTER_UPGRADE_CONFIG.MAX_LEVEL;
          const stats = getCharacterStats(character, userChar.level);

          return (
            <div
              key={userChar.id}
              className={`bg-black/40 backdrop-blur-sm rounded-xl p-6 border transition-all duration-300 ${
                isSelected 
                  ? 'border-green-500/70 ring-2 ring-green-500/30' 
                  : 'border-purple-500/30'
              }`}
            >
              <div className="text-center mb-4">
                <div className="text-6xl mb-2">{character.avatar}</div>
                <h3 className="text-xl font-bold text-white">{character.name}</h3>
                <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold text-white ${
                  character.class === 'warrior' ? 'bg-red-600' :
                  character.class === 'mage' ? 'bg-purple-600' :
                  character.class === 'archer' ? 'bg-green-600' :
                  character.class === 'assassin' ? 'bg-gray-600' :
                  'bg-yellow-600'
                } mb-2`}>
                  <Star className="w-4 h-4" />
                  Level {userChar.level}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-red-400">Health</span>
                  <span className="text-white">{stats.health}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-orange-400">Attack</span>
                  <span className="text-white">{stats.attack}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-blue-400">Defense</span>
                  <span className="text-white">{character.base_defense + (userChar.level - 1) * CHARACTER_UPGRADE_CONFIG.DEFENSE_PER_LEVEL}</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => selectCharacter(character.id)}
                  disabled={isSelected}
                  className={`w-full py-2 rounded-lg font-semibold transition-all duration-300 ${
                    isSelected
                      ? 'bg-green-600 text-white cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                  }`}
                >
                  {isSelected ? (
                    <div className="flex items-center justify-center gap-2">
                      <Check className="w-4 h-4" />
                      <span>Selected</span>
                    </div>
                  ) : (
                    'Select Character'
                  )}
                </button>

                {userChar.level < CHARACTER_UPGRADE_CONFIG.MAX_LEVEL && (
                  <button
                    onClick={() => upgradeCharacter(character.id, userChar.level)}
                    disabled={!canUpgrade}
                    className={`w-full py-2 rounded-lg font-semibold transition-all duration-300 ${
                      canUpgrade
                        ? 'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white'
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <ArrowUp className="w-4 h-4" />
                      <Coins className="w-4 h-4" />
                      <span>{upgradeCost}</span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
