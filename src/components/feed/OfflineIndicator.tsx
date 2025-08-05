// Offline Support Component
import { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowIndicator(true);
      setTimeout(() => setShowIndicator(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowIndicator(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Show indicator initially if offline
    if (!navigator.onLine) {
      setShowIndicator(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showIndicator) return null;

  return (
    <div className={`fixed top-16 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-300 ${
      showIndicator ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    }`}>
      <div className={`flex items-center space-x-2 px-4 py-2 rounded-full shadow-lg ${
        isOnline 
          ? 'bg-green-500 text-white' 
          : 'bg-red-500 text-white'
      }`}>
        {isOnline ? (
          <Wifi className="h-4 w-4" />
        ) : (
          <WifiOff className="h-4 w-4" />
        )}
        <span className="text-sm font-medium">
          {isOnline ? 'Back online' : 'You\'re offline'}
        </span>
      </div>
    </div>
  );
}

// Offline Storage Hook
export function useOfflineStorage() {
  const [offlinePosts, setOfflinePosts] = useState<any[]>([]);

  const savePostForLater = (post: any) => {
    const stored = localStorage.getItem('offline_posts');
    const posts = stored ? JSON.parse(stored) : [];
    posts.push({ ...post, timestamp: Date.now() });
    localStorage.setItem('offline_posts', JSON.stringify(posts));
    setOfflinePosts(posts);
  };

  const getOfflinePosts = () => {
    const stored = localStorage.getItem('offline_posts');
    return stored ? JSON.parse(stored) : [];
  };

  const clearOfflinePosts = () => {
    localStorage.removeItem('offline_posts');
    setOfflinePosts([]);
  };

  useEffect(() => {
    setOfflinePosts(getOfflinePosts());
  }, []);

  return {
    offlinePosts,
    savePostForLater,
    getOfflinePosts,
    clearOfflinePosts
  };
}