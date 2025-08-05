// Real-Time Updates Component
import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RealTimeUpdatesProps {
  onLoadNewPosts: () => void;
}

export function RealTimeUpdates({ onLoadNewPosts }: RealTimeUpdatesProps) {
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance every 5 seconds
        setNewPostsCount(prev => prev + Math.floor(Math.random() * 3) + 1);
        setShowIndicator(true);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleLoadNewPosts = () => {
    onLoadNewPosts();
    setNewPostsCount(0);
    setShowIndicator(false);
  };

  if (!showIndicator || newPostsCount === 0) return null;

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-40 animate-in slide-in-from-top duration-300">
      <Button
        onClick={handleLoadNewPosts}
        className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg rounded-full px-4 py-2 flex items-center space-x-2"
      >
        <ArrowUp className="h-4 w-4" />
        <span className="font-medium">
          {newPostsCount} new post{newPostsCount > 1 ? 's' : ''}
        </span>
      </Button>
    </div>
  );
}

// Real-time connection hook
export function useRealTimeConnection() {
  const [isConnected, setIsConnected] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    // Simulate connection status changes
    const interval = setInterval(() => {
      setIsConnected(Math.random() > 0.1); // 90% uptime
      setLastUpdate(new Date());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return {
    isConnected,
    lastUpdate
  };
}