
import React from 'react';
import { Users, Gamepad2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BottomNavigation: React.FC = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-sm border-t border-purple-500/30">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-center gap-8">
          <Link
            to="/characters"
            className="flex flex-col items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 px-6 rounded-lg font-semibold transition-all duration-300"
          >
            <Gamepad2 className="w-6 h-6" />
            <span>Characters</span>
          </Link>
          
          <Link
            to="/friends"
            className="flex flex-col items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-3 px-6 rounded-lg font-semibold transition-all duration-300"
          >
            <Users className="w-6 h-6" />
            <span>Friends</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
