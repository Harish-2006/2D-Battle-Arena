
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Coins, User, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const TopNavigation: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [userCoins, setUserCoins] = useState(0);
  const [gameId, setGameId] = useState('');

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('coins, username')
        .eq('id', user?.id)
        .single();

      if (error) throw error;
      
      setUserCoins(profile?.coins || 0);
      setGameId(profile?.username || '');
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  return (
    <div className="bg-black/20 backdrop-blur-sm border-b border-purple-500/30">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {location.pathname !== '/' && (
            <Link
              to="/"
              className="flex items-center gap-2 bg-black/40 rounded-lg px-3 py-2 hover:bg-black/60 transition-colors"
            >
              <Home className="w-5 h-5 text-white" />
              <span className="text-white">Home</span>
            </Link>
          )}
          <div className="flex items-center gap-2 bg-black/40 rounded-lg px-3 py-2">
            <Coins className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-400 font-bold text-lg">{userCoins}</span>
          </div>
          <div className="text-gray-400 text-sm">
            ID: {gameId}
          </div>
        </div>
        
        <Link
          to="/profile"
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg transition-all duration-300"
        >
          <User className="w-4 h-4" />
          <span>Profile</span>
        </Link>
      </div>
    </div>
  );
};
