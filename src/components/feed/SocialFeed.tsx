// View Layer - Main Feed Component
import { useFeedViewModel } from '@/viewmodels/feed.viewmodel';
import { FeedHeader } from './FeedHeader';
import { PostItem } from './PostItem';
import { LoadingState } from './LoadingState';
import { ErrorState } from './ErrorState';
import { InfiniteScrollLoader } from './InfiniteScrollLoader';
import { PullToRefresh } from './PullToRefresh';
import { OfflineIndicator } from './OfflineIndicator';
import { RealTimeUpdates } from './RealTimeUpdates';
import { PluginFeedItem, feedPluginRegistry, pollPlugin, threadPlugin } from './PluginSystem';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useEffect } from 'react';

export function SocialFeed() {
  const { feedState, loadMore, refresh, performAction, loadNewPosts } = useFeedViewModel();

  // Register plugins on component mount
  useEffect(() => {
    feedPluginRegistry.register(pollPlugin);
    feedPluginRegistry.register(threadPlugin);
  }, []);

  if (feedState.loading && feedState.posts.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <FeedHeader onRefresh={refresh} isRefreshing={feedState.refreshing} />
        <LoadingState />
      </div>
    );
  }

  if (feedState.error && feedState.posts.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <FeedHeader onRefresh={refresh} isRefreshing={feedState.refreshing} />
        <ErrorState error={feedState.error} onRetry={refresh} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background max-w-2xl mx-auto border-x border-border relative">
      <OfflineIndicator />
      <RealTimeUpdates onLoadNewPosts={loadNewPosts} />
      <FeedHeader onRefresh={refresh} isRefreshing={feedState.refreshing} />
      
      <PullToRefresh onRefresh={refresh} isRefreshing={feedState.refreshing}>
        <main>
          {feedState.posts.map((post) => (
            <PluginFeedItem
              key={post.id}
              post={post}
              onAction={performAction}
              fallbackComponent={PostItem}
            />
          ))}
          
          <InfiniteScrollLoader
            isLoading={feedState.loading}
            hasMore={feedState.hasMore}
            onLoadMore={loadMore}
          />
        </main>
      </PullToRefresh>
    </div>
  );
}