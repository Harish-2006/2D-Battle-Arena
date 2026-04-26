
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { TopNavigation } from '@/components/TopNavigation';
import { BottomNavigation } from '@/components/BottomNavigation';
import { FriendsManager } from '@/components/FriendsManager';

const Friends = () => {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 pb-24">
      <TopNavigation />
      <div className="container mx-auto px-4 py-8">
        <FriendsManager />
      </div>
      <BottomNavigation />
    </div>
  );
};

export default Friends;
