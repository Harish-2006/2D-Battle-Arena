
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { WaveMode as WaveModeComponent } from '@/components/WaveMode';
import { Character } from '@/types/game';
import { useToast } from '@/hooks/use-toast';

const WaveMode = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [playerCharacter, setPlayerCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchPlayerCharacter();
    }
  }, [user]);

  const fetchPlayerCharacter = async () => {
    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('selected_character_id')
        .eq('id', user?.id)
        .single();

      if (profileError) throw profileError;

      if (!profile?.selected_character_id) {
        toast({
          title: "No Character Selected",
          description: "Please select a character from the Characters tab first.",
          variant: "destructive"
        });
        navigate('/characters');
        return;
      }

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

      const gameChar = character.game_characters;
      const playerChar: Character = {
        id: gameChar.id,
        name: gameChar.name,
        class: gameChar.class as 'warrior' | 'mage' | 'archer',
        health: gameChar.base_health + (character.level - 1) * 10,
        maxHealth: gameChar.base_health + (character.level - 1) * 10,
        attack: gameChar.base_attack + (character.level - 1) * 2,
        defense: gameChar.base_defense + (character.level - 1) * 1,
        speed: gameChar.base_speed,
        specialCooldown: 0,
        maxSpecialCooldown: 3, // Default cooldown since it's not in the database
        avatar: gameChar.avatar,
        description: gameChar.description,
        specialMove: {
          name: gameChar.special_move_name,
          damage: gameChar.special_move_damage,
          description: gameChar.special_move_description
        }
      };

      setPlayerCharacter(playerChar);
    } catch (error) {
      console.error('Error fetching player character:', error);
      toast({
        title: "Error",
        description: "Failed to load character data.",
        variant: "destructive"
      });
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!playerCharacter) {
    return <Navigate to="/characters" replace />;
  }

  return (
    <WaveModeComponent 
      playerCharacter={playerCharacter} 
      onBack={() => navigate('/')} 
    />
  );
};

export default WaveMode;
