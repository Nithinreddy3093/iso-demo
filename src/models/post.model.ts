// Model Layer - Data structures and business entities

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  verified: boolean;
  followerCount: number;
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  alt?: string;
  aspectRatio?: number;
}

export interface PostStats {
  likes: number;
  retweets: number;
  comments: number;
  views: number;
  liked: boolean;
  retweeted: boolean;
}

export interface Post {
  id: string;
  user: User;
  content: string;
  media?: MediaItem[];
  stats: PostStats;
  createdAt: Date;
  type: PostType;
  retweetedBy?: User;
  replyTo?: string;
}

export type PostType = 'text' | 'image' | 'video' | 'retweet' | 'reply' | 'poll' | 'thread';

export interface FeedState {
  posts: Post[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  refreshing: boolean;
}

export interface PostAction {
  type: 'like' | 'retweet' | 'comment' | 'view';
  postId: string;
  userId: string;
}