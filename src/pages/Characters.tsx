
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { TopNavigation } from '@/components/TopNavigation';
import { BottomNavigation } from '@/components/BottomNavigation';
import { CharacterList } from '@/components/CharacterList';
import { CharacterShop } from '@/components/CharacterShop';

const Characters = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'owned' | 'shop'>('owned');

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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pb-24">
      <TopNavigation />
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Characters</h1>
          
          {/* Tab Navigation */}
          <div className="flex justify-center mb-6">
            <div className="bg-black/40 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('owned')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 ${
                  activeTab === 'owned'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                My Characters
              </button>
              <button
                onClick={() => setActiveTab('shop')}
                className={`px-6 py-2 rounded-lg font-semibold transition-all duration-300 ${
                  activeTab === 'shop'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Shop
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'owned' ? <CharacterList /> : <CharacterShop />}
      </div>
      <BottomNavigation />
    </div>
  );
};

export default Characters;
