
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Coins, Lock, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const CharacterShop: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [characters, setCharacters] = useState<any[]>([]);
  const [userCharacters, setUserCharacters] = useState<any[]>([]);
  const [userCoins, setUserCoins] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch all characters
      const { data: allCharacters, error: charactersError } = await supabase
        .from('game_characters')
        .select('*');

      if (charactersError) throw charactersError;

      // Fetch user's characters
      const { data: userChars, error: userCharsError } = await supabase
        .from('user_characters')
        .select('*, game_characters(*)')
        .eq('user_id', user?.id);

      if (userCharsError) throw userCharsError;

      // Fetch user's coins
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('coins')
        .eq('id', user?.id)
        .single();

      if (profileError) throw profileError;

      setCharacters(allCharacters || []);
      setUserCharacters(userChars || []);
      setUserCoins(profile?.coins || 0);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const unlockCharacter = async (characterId: string, cost: number) => {
    if (userCoins < cost) {
      toast({
        title: "Insufficient Coins",
        description: `You need ${cost} coins to unlock this character.`,
        variant: "destructive"
      });
      return;
    }

    try {
      // Start transaction-like operations
      const { error: insertError } = await supabase
        .from('user_characters')
        .insert({
          user_id: user?.id,
          character_id: characterId,
          is_unlocked: true
        });

      if (insertError) throw insertError;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ coins: userCoins - cost })
        .eq('id', user?.id);

      if (updateError) throw updateError;

      toast({
        title: "Character Unlocked!",
        description: "You can now use this character in battles.",
      });

      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error unlocking character:', error);
      toast({
        title: "Unlock Failed",
        description: "Failed to unlock character. Please try again.",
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

  const isCharacterUnlocked = (characterId: string) => {
    return userCharacters.some(uc => uc.character_id === characterId && uc.is_unlocked);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-3xl font-bold text-white">Character Shop</h2>
        <div className="flex items-center gap-2">
          <Coins className="w-6 h-6 text-yellow-400" />
          <span className="text-yellow-400 font-bold text-xl">{userCoins}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {characters.map((character) => {
          const unlocked = isCharacterUnlocked(character.id);
          const canAfford = userCoins >= character.unlock_cost;

          return (
            <div
              key={character.id}
              className={`bg-black/40 backdrop-blur-sm rounded-xl p-6 border ${
                unlocked 
                  ? 'border-green-500/50' 
                  : 'border-purple-500/30'
              } transition-all duration-300`}
            >
              <div className="text-center mb-4">
                <div className="text-6xl mb-2">{character.avatar}</div>
                <h3 className="text-xl font-bold text-white">{character.name}</h3>
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold text-white ${
                  character.class === 'warrior' ? 'bg-red-600' :
                  character.class === 'mage' ? 'bg-purple-600' :
                  character.class === 'archer' ? 'bg-green-600' :
                  character.class === 'assassin' ? 'bg-gray-600' :
                  'bg-yellow-600'
                } mb-2`}>
                  {character.class.charAt(0).toUpperCase() + character.class.slice(1)}
                </div>
              </div>

              <p className="text-gray-300 text-sm mb-4">{character.description}</p>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-red-400">Health</span>
                  <span className="text-white">{character.base_health}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-orange-400">Attack</span>
                  <span className="text-white">{character.base_attack}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-blue-400">Defense</span>
                  <span className="text-white">{character.base_defense}</span>
                </div>
              </div>

              {unlocked ? (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-green-400">
                    <Star className="w-5 h-5" />
                    <span className="font-semibold">Unlocked</span>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Coins className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-semibold">{character.unlock_cost}</span>
                  </div>
                  <button
                    onClick={() => unlockCharacter(character.id, character.unlock_cost)}
                    disabled={!canAfford}
                    className={`w-full py-2 rounded-lg font-semibold transition-all duration-300 ${
                      canAfford
                        ? 'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white'
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Unlock' : (
                      <div className="flex items-center justify-center gap-2">
                        <Lock className="w-4 h-4" />
                        <span>Insufficient Coins</span>
                      </div>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
