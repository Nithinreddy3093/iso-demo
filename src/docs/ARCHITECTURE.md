# Social Media Feed Architecture Documentation

## MVVM Architecture with Reactive Programming

This project implements a complete MVVM (Model-View-ViewModel) architecture for a Twitter-like social media feed using reactive programming principles with RxJS (equivalent to Combine).

### Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│      View       │◄───│    ViewModel     │◄───│     Model       │
│   (React UI)    │    │ (Business Logic) │    │ (Data & State)  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
    Components              RxJS Subjects           Service Layer
```

## Key Features Implemented

### ✅ MVVM Architecture
- **Model Layer**: `src/models/post.model.ts` - Data structures and business entities
- **ViewModel Layer**: `src/viewmodels/feed.viewmodel.ts` - Business logic and state management
- **View Layer**: `src/components/feed/` - React UI components

### ✅ Reactive Programming (RxJS as Combine)
- BehaviorSubject for state management
- Subject for actions and events
- Reactive streams for data flow
- Error handling with catchError
- Async operations with switchMap

### ✅ Pull-to-Refresh
- Touch gesture support for mobile
- Visual feedback with animation
- Prevents multiple simultaneous refreshes

### ✅ Infinite Scrolling
- Intersection Observer API
- Automatic loading when near bottom
- Loading states and error handling

### ✅ Video Preview Posts
- Support for video post types
- Thumbnail display with play button
- Video metadata handling

### ✅ Plugin System for Feed Items
- Extensible architecture for custom post types
- Plugin registry for managing components
- Priority-based plugin selection
- Example plugins: Poll, Thread

### ✅ Dynamic Height Calculation
- Automatic height adjustment based on content
- Support for variable text lengths
- Media content responsive sizing

### ✅ Offline Support
- Network status detection
- Offline indicator UI
- Local storage for offline actions
- Sync when back online

### ✅ Real-Time Updates
- Simulated WebSocket-like updates
- "New posts available" notifications
- Non-intrusive update loading

### ✅ Testable ViewModels
- Pure business logic without UI dependencies
- Comprehensive unit test coverage
- Mockable service dependencies
- Observable state testing

## Code Organization

### Models (`src/models/`)
```typescript
interface Post {
  id: string;
  user: User;
  content: string;
  media?: MediaItem[];
  stats: PostStats;
  type: PostType;
  // ...
}
```

### Services (`src/services/`)
```typescript
class PostService {
  async getPosts(page: number, pageSize: number): Promise<Post[]>
  async refreshPosts(): Promise<Post[]>
  async performAction(action: PostAction): Promise<Post | null>
  async getLatestPosts(): Promise<Post[]>
}
```

### ViewModels (`src/viewmodels/`)
```typescript
export class FeedViewModel {
  private feedStateSubject = new BehaviorSubject<FeedState>(initialState);
  public feedState$ = this.feedStateSubject.asObservable();
  
  // Reactive streams setup
  private setupReactiveStreams() {
    // Handle load more, refresh, actions, real-time updates
  }
}
```

### Views (`src/components/feed/`)
- `SocialFeed.tsx` - Main feed container
- `PostItem.tsx` - Individual post display
- `PullToRefresh.tsx` - Pull-to-refresh functionality
- `InfiniteScrollLoader.tsx` - Infinite scroll handling
- `PluginSystem.tsx` - Extensible post types
- `OfflineIndicator.tsx` - Network status
- `RealTimeUpdates.tsx` - Live update notifications

## Plugin System

The plugin system allows for extensible post types:

```typescript
interface FeedItemPlugin {
  id: string;
  name: string;
  type: string;
  component: React.ComponentType<FeedItemPluginProps>;
  canHandle: (post: Post) => boolean;
  priority: number;
}
```

### Example Plugins:
- **Poll Plugin**: Interactive voting posts
- **Thread Plugin**: Connected post conversations

## Reactive Data Flow

1. **User Actions** → Subjects (actionSubject, refreshSubject, etc.)
2. **Subjects** → Reactive Streams (switchMap, catchError, tap)
3. **Streams** → Service Calls (API requests)
4. **Service Results** → State Updates (BehaviorSubject.next())
5. **State Changes** → UI Updates (React subscription)

## Testing Strategy

### ViewModel Testing
- Unit tests for all business logic
- Mocked service dependencies
- Observable state verification
- Error handling validation

### Integration Testing
- Component interaction testing
- Service integration testing
- User workflow testing

## Performance Optimizations

- **Virtualization**: Only render visible posts
- **Memoization**: React.memo for post components
- **Lazy Loading**: Images and media load on demand
- **Debouncing**: Search and scroll events
- **Caching**: Local storage for offline support

## Scalability Considerations

- **Modular Architecture**: Easy to add new features
- **Plugin System**: Extensible post types
- **State Management**: Centralized reactive state
- **Service Layer**: API abstraction for easy backend changes
- **Type Safety**: Full TypeScript coverage

This architecture ensures maintainability, testability, and scalability while providing a smooth user experience similar to modern social media platforms.