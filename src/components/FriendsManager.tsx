import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Users, UserPlus, Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export const FriendsManager: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [friends, setFriends] = useState<any[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [searchGameId, setSearchGameId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchFriendsData();
    }
  }, [user]);

  const fetchFriendsData = async () => {
    try {
      // Fetch friends
      const { data: friendsData, error: friendsError } = await supabase
        .from('friendships')
        .select(`
          *,
          user1:profiles!friendships_user1_id_fkey(id, username, display_name),
          user2:profiles!friendships_user2_id_fkey(id, username, display_name)
        `)
        .or(`user1_id.eq.${user?.id},user2_id.eq.${user?.id}`);

      if (friendsError) throw friendsError;

      // Fetch friend requests (received)
      const { data: requestsData, error: requestsError } = await supabase
        .from('friend_requests')
        .select(`
          *,
          sender:profiles!friend_requests_sender_id_fkey(id, username, display_name)
        `)
        .eq('receiver_id', user?.id)
        .eq('status', 'pending');

      if (requestsError) throw requestsError;

      setFriends(friendsData || []);
      setFriendRequests(requestsData || []);
    } catch (error) {
      console.error('Error fetching friends data:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = async () => {
    if (!searchGameId.trim()) return;

    try {
      // Find user by game ID (username)
      const { data: targetUser, error: findError } = await supabase
        .from('profiles')
        .select('id, username, display_name')
        .eq('username', searchGameId.trim())
        .single();

      if (findError || !targetUser) {
        toast({
          title: "Player Not Found",
          description: "No player found with that Game ID.",
          variant: "destructive"
        });
        return;
      }

      if (targetUser.id === user?.id) {
        toast({
          title: "Invalid Request",
          description: "You cannot send a friend request to yourself.",
          variant: "destructive"
        });
        return;
      }

      // Check if already friends or request exists
      const { data: existing } = await supabase
        .from('friend_requests')
        .select('id')
        .or(`sender_id.eq.${user?.id}.and.receiver_id.eq.${targetUser.id},sender_id.eq.${targetUser.id}.and.receiver_id.eq.${user?.id}`)
        .single();

      if (existing) {
        toast({
          title: "Request Already Exists",
          description: "A friend request already exists between you and this player.",
          variant: "destructive"
        });
        return;
      }

      const { error } = await supabase
        .from('friend_requests')
        .insert({
          sender_id: user?.id,
          receiver_id: targetUser.id
        });

      if (error) throw error;

      toast({
        title: "Friend Request Sent",
        description: `Friend request sent to ${targetUser.display_name}!`,
      });

      setSearchGameId('');
    } catch (error) {
      console.error('Error sending friend request:', error);
      toast({
        title: "Request Failed",
        description: "Failed to send friend request. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleFriendRequest = async (requestId: string, accept: boolean) => {
    try {
      if (accept) {
        // Get the request details first
        const { data: request } = await supabase
          .from('friend_requests')
          .select('sender_id, receiver_id')
          .eq('id', requestId)
          .single();

        if (request) {
          // Create friendship
          await supabase
            .from('friendships')
            .insert({
              user1_id: request.sender_id,
              user2_id: request.receiver_id
            });
        }
      }

      // Update request status
      await supabase
        .from('friend_requests')
        .update({ status: accept ? 'accepted' : 'declined' })
        .eq('id', requestId);

      toast({
        title: accept ? "Friend Request Accepted" : "Friend Request Declined",
        description: accept ? "You are now friends!" : "Friend request declined.",
      });

      fetchFriendsData();
    } catch (error) {
      console.error('Error handling friend request:', error);
      toast({
        title: "Error",
        description: "Failed to handle friend request.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return <div className="text-white text-center">Loading friends...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Friends</h2>

      {/* Add Friend */}
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30">
        <h3 className="text-xl font-bold text-white mb-4">Add Friend</h3>
        <div className="flex gap-3">
          <Input
            placeholder="Enter Game ID"
            value={searchGameId}
            onChange={(e) => setSearchGameId(e.target.value)}
            className="bg-gray-800/50 border-gray-600 text-white"
            onKeyPress={(e) => e.key === 'Enter' && sendFriendRequest()}
          />
          <Button
            onClick={sendFriendRequest}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <UserPlus className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-gray-400 text-sm mt-2">
          Enter a player's Game ID to send them a friend request
        </p>
      </div>

      {/* Friend Requests */}
      {friendRequests.length > 0 && (
        <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-yellow-500/30">
          <h3 className="text-xl font-bold text-white mb-4">Friend Requests</h3>
          <div className="space-y-3">
            {friendRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3">
                <div>
                  <span className="text-white font-semibold">{request.sender.display_name}</span>
                  <span className="text-gray-400 text-sm ml-2">ID: {request.sender.username}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleFriendRequest(request.id, true)}
                    className="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg transition-colors"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleFriendRequest(request.id, false)}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Friends List */}
      <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-green-500/30">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Your Friends ({friends.length})
        </h3>
        {friends.length === 0 ? (
          <p className="text-gray-400 text-center">No friends yet. Add some friends to start battling!</p>
        ) : (
          <div className="space-y-3">
            {friends.map((friendship) => {
              const friend = friendship.user1_id === user?.id ? friendship.user2 : friendship.user1;
              return (
                <div key={friendship.id} className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3">
                  <div>
                    <span className="text-white font-semibold">{friend.display_name}</span>
                    <span className="text-gray-400 text-sm ml-2">ID: {friend.username}</span>
                  </div>
                  <button className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-4 py-2 rounded-lg font-semibold transition-all duration-300">
                    Challenge
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
