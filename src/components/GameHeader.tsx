
import React from 'react';
import { Sword, Shield, Zap } from 'lucide-react';

export const GameHeader = () => {
  return (
    <div className="text-center py-8 border-b border-purple-500/20">
      <div className="flex items-center justify-center gap-4 mb-4">
        <Sword className="text-red-400 w-8 h-8" />
        <Shield className="text-blue-400 w-8 h-8" />
        <Zap className="text-yellow-400 w-8 h-8" />
      </div>
      <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent mb-2">
        ⚔️ Battle Arena
      </h1>
      <p className="text-gray-300 text-lg">
        Choose your champion and enter the arena of legends
      </p>
    </div>
  );
};
