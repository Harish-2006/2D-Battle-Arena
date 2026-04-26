
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { GameModeSelect } from '@/components/GameModeSelect';
import { TopNavigation } from '@/components/TopNavigation';
import { BottomNavigation } from '@/components/BottomNavigation';

const Index = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <TopNavigation />
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Battle Arena</h1>
          <p className="text-gray-300">Choose your game mode and start your adventure!</p>
        </div>
        <GameModeSelect />
      </div>
      <BottomNavigation />
    </div>
  );
};

export default Index;
