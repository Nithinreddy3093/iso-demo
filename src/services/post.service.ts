// Service Layer - Data access and API interactions
import { Observable, delay, of, throwError } from 'rxjs';
import { Post, PostAction, User } from '@/models/post.model';

// Mock data for demonstration
const mockUsers: User[] = [
  {
    id: '1',
    username: 'john_dev',
    displayName: 'John Developer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
    verified: true,
    followerCount: 15420
  },
  {
    id: '2',
    username: 'sarah_design',
    displayName: 'Sarah Designer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    verified: false,
    followerCount: 8930
  },
  {
    id: '3',
    username: 'mike_pm',
    displayName: 'Mike Product',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike',
    verified: true,
    followerCount: 23100
  },
  {
    id: '4',
    username: 'alex_data',
    displayName: 'Alex Analytics',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
    verified: false,
    followerCount: 5670
  }
];

const mockPosts: Post[] = [
  {
    id: '1',
    user: mockUsers[0],
    content: 'Just shipped a new feature using MVVM architecture with reactive programming! The separation of concerns makes testing so much easier. 🚀 #CleanCode #MVVM',
    stats: { likes: 24, retweets: 8, comments: 3, views: 156, liked: false, retweeted: false },
    createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    type: 'text'
  },
  {
    id: '2',
    user: mockUsers[1],
    content: 'Working on a new design system that prioritizes accessibility and user experience. Here\'s a sneak peek at our component library! ✨',
    media: [{
      id: 'm1',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&h=400&fit=crop',
      alt: 'Design system components preview',
      aspectRatio: 1.5
    }],
    stats: { likes: 67, retweets: 23, comments: 12, views: 445, liked: true, retweeted: false },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    type: 'image'
  },
  {
    id: '3',
    user: mockUsers[2],
    content: 'Product discovery session today revealed some fascinating user insights. Sometimes the best features are the ones that remove friction, not add functionality. 🎯',
    stats: { likes: 89, retweets: 34, comments: 19, views: 678, liked: false, retweeted: true },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
    type: 'text'
  },
  {
    id: '4',
    user: mockUsers[3],
    content: 'Data visualization tip: Always start with the question you\'re trying to answer, not the chart type you want to use. The story should drive the visualization! 📊',
    media: [{
      id: 'm2',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop',
      alt: 'Data visualization dashboard',
      aspectRatio: 1.5
    }],
    stats: { likes: 156, retweets: 67, comments: 28, views: 1203, liked: true, retweeted: false },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
    type: 'image'
  },
  {
    id: '5',
    user: mockUsers[0],
    content: 'Loving the new React 18 features! Concurrent rendering is a game-changer for complex UIs. The performance improvements are noticeable immediately.',
    stats: { likes: 43, retweets: 15, comments: 8, views: 267, liked: false, retweeted: false },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
    type: 'text'
  }
];

export class PostService {
  private posts: Post[] = [...mockPosts];

  // Simulate API call to fetch posts
  getPosts(page: number = 0, limit: number = 10): Observable<Post[]> {
    const start = page * limit;
    const end = start + limit;
    const paginatedPosts = this.posts.slice(start, end);
    
    // Simulate network delay
    return of(paginatedPosts).pipe(
      delay(Math.random() * 1000 + 500) // 500-1500ms delay
    );
  }

  // Simulate API call to refresh feed
  refreshPosts(): Observable<Post[]> {
    // Add some new posts at the beginning to simulate real-time updates
    const newPosts = this.generateNewPosts(2);
    this.posts = [...newPosts, ...this.posts];
    
    return of(this.posts.slice(0, 10)).pipe(
      delay(800)
    );
  }

  // Simulate post interactions
  performAction(action: PostAction): Observable<Post> {
    const post = this.posts.find(p => p.id === action.postId);
    
    if (!post) {
      return throwError(() => new Error('Post not found'));
    }

    // Update post stats based on action
    switch (action.type) {
      case 'like':
        post.stats.liked = !post.stats.liked;
        post.stats.likes += post.stats.liked ? 1 : -1;
        break;
      case 'retweet':
        post.stats.retweeted = !post.stats.retweeted;
        post.stats.retweets += post.stats.retweeted ? 1 : -1;
        break;
      case 'view':
        post.stats.views += 1;
        break;
    }

    return of(post).pipe(delay(200));
  }

  // Get latest posts for real-time updates
  getLatestPosts(): Observable<Post[]> {
    const newPosts = this.generateNewPosts(1);
    this.posts = [...newPosts, ...this.posts];
    
    return of(newPosts).pipe(delay(300));
  }

  private generateNewPosts(count: number): Post[] {
    const newPosts: Post[] = [];
    const contents = [
      'Breaking: New architectural patterns in modern web development! 🔥',
      'Just discovered an amazing optimization technique that improved our app performance by 40%! 🚀',
      'Today I learned: the importance of proper error boundaries in React applications.',
      'Exciting news! Our team just reached 1M+ users milestone! 🎉'
    ];

    for (let i = 0; i < count; i++) {
      const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];
      const randomContent = contents[Math.floor(Math.random() * contents.length)];
      
      newPosts.push({
        id: `new-${Date.now()}-${i}`,
        user: randomUser,
        content: randomContent,
        stats: {
          likes: Math.floor(Math.random() * 50),
          retweets: Math.floor(Math.random() * 20),
          comments: Math.floor(Math.random() * 15),
          views: Math.floor(Math.random() * 200),
          liked: false,
          retweeted: false
        },
        createdAt: new Date(),
        type: 'text'
      });
    }

    return newPosts;
  }
}

// Singleton instance
export const postService = new PostService();