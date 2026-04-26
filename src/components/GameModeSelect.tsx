
import React, { useState, useEffect } from 'react';
import { Users, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const GameModeSelect: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCharacter, setSelectedCharacter] = useState<any>(null);

  useEffect(() => {
    if (user) {
      fetchSelectedCharacter();
    }
  }, [user]);

  const fetchSelectedCharacter = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('selected_character_id')
        .eq('id', user?.id)
        .single();

      if (error) throw error;

      if (profile?.selected_character_id) {
        const { data: character, error: charError } = await supabase
          .from('user_characters')
          .select(`
            *,
            game_characters(*)
          `)
          .eq('user_id', user?.id)
          .eq('character_id', profile.selected_character_id)
          .eq('is_unlocked', true)
          .single();

        if (charError) throw charError;
        setSelectedCharacter(character);
      }
    } catch (error) {
      console.error('Error fetching selected character:', error);
    }
  };

  const handleModeSelect = (mode: 'singleplayer' | 'multiplayer') => {
    if (!selectedCharacter) {
      toast({
        title: "No Character Selected",
        description: "Please select a character from the Characters tab first.",
        variant: "destructive"
      });
      return;
    }

    if (mode === 'singleplayer') {
      navigate('/wave-mode');
    } else {
      navigate('/battle-friends');
    }
  };

  return (
    <div className="text-center">
      {selectedCharacter && (
        <div className="mb-8 bg-black/40 backdrop-blur-sm rounded-xl p-4 border border-green-500/30 max-w-md mx-auto">
          <h3 className="text-white font-bold mb-2">Selected Character</h3>
          <div className="flex items-center justify-center gap-3">
            <span className="text-3xl">{selectedCharacter.game_characters.avatar}</span>
            <div>
              <p className="text-white font-semibold">{selectedCharacter.game_characters.name}</p>
              <p className="text-gray-400 text-sm">Level {selectedCharacter.level}</p>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-3xl font-bold text-white mb-8">Choose Game Mode</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <div 
          className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-purple-500/30 hover:border-purple-400/60 transition-all duration-300 cursor-pointer transform hover:scale-105"
          onClick={() => handleModeSelect('singleplayer')}
        >
          <div className="text-6xl mb-4">⚔️</div>
          <h3 className="text-2xl font-bold text-white mb-4">Wave Mode</h3>
          <div className="flex items-center justify-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-400 font-semibold">Earn Coins</span>
          </div>
          <p className="text-gray-300 mb-6">
            Fight through endless waves of enemies. Earn coins for each wave completed to unlock new characters and upgrades.
          </p>
          <button className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white py-3 rounded-lg font-semibold transition-all duration-300">
            Start Wave Mode
          </button>
        </div>

        <div 
          className="bg-black/40 backdrop-blur-sm rounded-xl p-8 border border-blue-500/30 hover:border-blue-400/60 transition-all duration-300 cursor-pointer transform hover:scale-105"
          onClick={() => handleModeSelect('multiplayer')}
        >
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-2xl font-bold text-white mb-4">Friend Battle</h3>
          <div className="flex items-center justify-center gap-2 mb-4">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="text-blue-400 font-semibold">Friends Only</span>
          </div>
          <p className="text-gray-300 mb-6">
            Challenge your friends to epic battles! Only available to players in your friends list.
          </p>
          <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-lg font-semibold transition-all duration-300">
            Battle Friends
          </button>
        </div>
      </div>
    </div>
  );
};
