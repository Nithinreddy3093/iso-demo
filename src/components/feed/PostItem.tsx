// View Layer - Post Item Component
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle, Repeat2, Share, MoreHorizontal, Verified } from 'lucide-react';
import { Post, PostAction } from '@/models/post.model';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface PostItemProps {
  post: Post;
  onAction: (action: PostAction) => void;
}

export function PostItem({ post, onAction }: PostItemProps) {
  const handleLike = () => {
    onAction({ type: 'like', postId: post.id, userId: 'current-user' });
  };

  const handleRetweet = () => {
    onAction({ type: 'retweet', postId: post.id, userId: 'current-user' });
  };

  const handleView = () => {
    onAction({ type: 'view', postId: post.id, userId: 'current-user' });
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <article 
      className="bg-card border-b border-border p-4 hover:bg-social-hover transition-colors cursor-pointer"
      onClick={handleView}
    >
      <div className="flex space-x-3">
        {/* Avatar */}
        <Avatar className="h-12 w-12 flex-shrink-0">
          <AvatarImage src={post.user.avatar} alt={post.user.displayName} />
          <AvatarFallback>
            {post.user.displayName.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center space-x-2">
            <h3 className="font-semibold text-foreground truncate">
              {post.user.displayName}
            </h3>
            {post.user.verified && (
              <Verified className="h-4 w-4 text-social-verified fill-current" />
            )}
            <span className="text-muted-foreground text-sm">
              @{post.user.username}
            </span>
            <span className="text-muted-foreground">·</span>
            <time className="text-muted-foreground text-sm">
              {formatDistanceToNow(post.createdAt, { addSuffix: true })}
            </time>
            <div className="ml-auto">
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="mt-2">
            <p className="text-foreground whitespace-pre-wrap break-words leading-relaxed">
              {post.content}
            </p>
            
            {/* Media */}
            {post.media && post.media.length > 0 && (
              <div className="mt-3 rounded-lg overflow-hidden border border-border">
                {post.media.map((media) => (
                  <div key={media.id} className="relative">
                    {media.type === 'image' && (
                      <img
                        src={media.url}
                        alt={media.alt || 'Post image'}
                        className="w-full h-auto max-h-80 object-cover"
                        style={{ aspectRatio: media.aspectRatio || 'auto' }}
                      />
                    )}
                    {media.type === 'video' && (
                      <div className="relative">
                        <img
                          src={media.url}
                          alt={media.alt || 'Video thumbnail'}
                          className="w-full h-auto max-h-80 object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
                            <div className="w-0 h-0 border-l-[12px] border-l-black border-y-[8px] border-y-transparent ml-1" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between mt-4 max-w-md">
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center space-x-2 text-muted-foreground hover:text-primary group"
              onClick={(e) => {
                e.stopPropagation();
                // Comment action would go here
              }}
            >
              <MessageCircle className="h-4 w-4 group-hover:scale-110 transition-transform" />
              <span className="text-sm">{formatNumber(post.stats.comments)}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "flex items-center space-x-2 group transition-colors",
                post.stats.retweeted
                  ? "text-social-retweet"
                  : "text-muted-foreground hover:text-social-retweet"
              )}
              onClick={(e) => {
                e.stopPropagation();
                handleRetweet();
              }}
            >
              <Repeat2 className="h-4 w-4 group-hover:scale-110 transition-transform" />
              <span className="text-sm">{formatNumber(post.stats.retweets)}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "flex items-center space-x-2 group transition-colors",
                post.stats.liked
                  ? "text-social-like"
                  : "text-muted-foreground hover:text-social-like"
              )}
              onClick={(e) => {
                e.stopPropagation();
                handleLike();
              }}
            >
              <Heart 
                className={cn(
                  "h-4 w-4 group-hover:scale-110 transition-transform",
                  post.stats.liked && "fill-current"
                )} 
              />
              <span className="text-sm">{formatNumber(post.stats.likes)}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="flex items-center space-x-2 text-muted-foreground hover:text-primary group"
              onClick={(e) => {
                e.stopPropagation();
                // Share action would go here
              }}
            >
              <Share className="h-4 w-4 group-hover:scale-110 transition-transform" />
            </Button>
          </div>

          {/* View count */}
          <div className="mt-2">
            <span className="text-xs text-muted-foreground">
              {formatNumber(post.stats.views)} views
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}