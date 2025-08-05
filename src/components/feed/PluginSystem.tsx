// Plugin System for Feed Items
import { Post, PostAction } from '@/models/post.model';
import { ReactNode } from 'react';

export interface FeedItemPlugin {
  id: string;
  name: string;
  type: string;
  component: React.ComponentType<FeedItemPluginProps>;
  canHandle: (post: Post) => boolean;
  priority: number;
}

export interface FeedItemPluginProps {
  post: Post;
  onAction: (action: PostAction) => void;
}

class FeedPluginRegistry {
  private plugins: FeedItemPlugin[] = [];

  register(plugin: FeedItemPlugin) {
    this.plugins.push(plugin);
    this.plugins.sort((a, b) => b.priority - a.priority);
  }

  unregister(pluginId: string) {
    this.plugins = this.plugins.filter(p => p.id !== pluginId);
  }

  getPluginForPost(post: Post): FeedItemPlugin | null {
    return this.plugins.find(plugin => plugin.canHandle(post)) || null;
  }

  getAllPlugins(): FeedItemPlugin[] {
    return [...this.plugins];
  }
}

export const feedPluginRegistry = new FeedPluginRegistry();

// Plugin-aware Feed Item Renderer
interface PluginFeedItemProps {
  post: Post;
  onAction: (action: PostAction) => void;
  fallbackComponent: React.ComponentType<FeedItemPluginProps>;
}

export function PluginFeedItem({ post, onAction, fallbackComponent: FallbackComponent }: PluginFeedItemProps) {
  const plugin = feedPluginRegistry.getPluginForPost(post);
  
  if (plugin) {
    const PluginComponent = plugin.component;
    return <PluginComponent post={post} onAction={onAction} />;
  }
  
  return <FallbackComponent post={post} onAction={onAction} />;
}

// Example specialized plugins
export const pollPlugin: FeedItemPlugin = {
  id: 'poll-plugin',
  name: 'Poll Posts',
  type: 'poll',
  component: ({ post, onAction }) => (
    <div className="bg-card border-b border-border p-4">
      <div className="text-foreground mb-3">{post.content}</div>
      <div className="space-y-2">
        <div className="bg-muted rounded-lg p-3 hover:bg-muted/80 cursor-pointer">
          <div className="flex justify-between">
            <span>Option A</span>
            <span className="text-primary font-semibold">65%</span>
          </div>
          <div className="w-full bg-border rounded-full h-2 mt-1">
            <div className="bg-primary h-2 rounded-full" style={{ width: '65%' }}></div>
          </div>
        </div>
        <div className="bg-muted rounded-lg p-3 hover:bg-muted/80 cursor-pointer">
          <div className="flex justify-between">
            <span>Option B</span>
            <span className="text-primary font-semibold">35%</span>
          </div>
          <div className="w-full bg-border rounded-full h-2 mt-1">
            <div className="bg-primary h-2 rounded-full" style={{ width: '35%' }}></div>
          </div>
        </div>
      </div>
    </div>
  ),
  canHandle: (post) => post.type === 'poll',
  priority: 10
};

export const threadPlugin: FeedItemPlugin = {
  id: 'thread-plugin',
  name: 'Thread Posts',
  type: 'thread',
  component: ({ post, onAction }) => (
    <div className="bg-card border-b border-border p-4">
      <div className="text-foreground mb-3">{post.content}</div>
      <div className="border-l-2 border-primary pl-4 ml-6">
        <div className="text-muted-foreground text-sm">Show this thread</div>
      </div>
    </div>
  ),
  canHandle: (post) => post.type === 'thread',
  priority: 8
};