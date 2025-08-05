// ViewModel Layer - Business logic and state management
import { useState, useEffect, useCallback } from 'react';
import { BehaviorSubject, Subject, combineLatest, switchMap, catchError, of, tap } from 'rxjs';
import { Post, PostAction, FeedState } from '@/models/post.model';
import { postService } from '@/services/post.service';

export class FeedViewModel {
  // Private subjects for reactive state management (similar to Combine)
  private feedStateSubject = new BehaviorSubject<FeedState>({
    posts: [],
    loading: false,
    error: null,
    hasMore: true,
    refreshing: false
  });

  private actionSubject = new Subject<PostAction>();
  private refreshSubject = new Subject<void>();
  private loadMoreSubject = new Subject<void>();
  private realTimeUpdateSubject = new Subject<void>();

  // Public observables
  public feedState$ = this.feedStateSubject.asObservable();

  private currentPage = 0;
  private readonly pageSize = 10;

  constructor() {
    this.setupReactiveStreams();
  }

  private setupReactiveStreams() {
    // Handle initial load and load more
    this.loadMoreSubject.pipe(
      tap(() => this.updateState({ loading: true, error: null })),
      switchMap(() => postService.getPosts(this.currentPage, this.pageSize)),
      catchError(error => {
        this.updateState({ loading: false, error: error.message });
        return of([]);
      })
    ).subscribe(newPosts => {
      const currentState = this.feedStateSubject.value;
      const allPosts = this.currentPage === 0 ? newPosts : [...currentState.posts, ...newPosts];
      
      this.currentPage++;
      this.updateState({
        posts: allPosts,
        loading: false,
        hasMore: newPosts.length === this.pageSize,
        error: null
      });
    });

    // Handle refresh
    this.refreshSubject.pipe(
      tap(() => this.updateState({ refreshing: true, error: null })),
      switchMap(() => postService.refreshPosts()),
      catchError(error => {
        this.updateState({ refreshing: false, error: error.message });
        return of([]);
      })
    ).subscribe(posts => {
      this.currentPage = 1; // Reset pagination
      this.updateState({
        posts,
        refreshing: false,
        hasMore: true,
        error: null
      });
    });

    // Handle post actions (like, retweet, etc.)
    this.actionSubject.pipe(
      switchMap(action => postService.performAction(action)),
      catchError(error => {
        console.error('Action failed:', error);
        return of(null);
      })
    ).subscribe(updatedPost => {
      if (updatedPost) {
        const currentState = this.feedStateSubject.value;
        const updatedPosts = currentState.posts.map(post =>
          post.id === updatedPost.id ? updatedPost : post
        );
        this.updateState({ posts: updatedPosts });
      }
    });

    // Handle real-time updates
    this.realTimeUpdateSubject.pipe(
      switchMap(() => postService.getLatestPosts()),
      catchError(error => {
        console.error('Real-time update failed:', error);
        return of([]);
      })
    ).subscribe(latestPosts => {
      const currentState = this.feedStateSubject.value;
      const newPosts = latestPosts.filter(
        newPost => !currentState.posts.some(existing => existing.id === newPost.id)
      );
      
      if (newPosts.length > 0) {
        this.updateState({
          posts: [...newPosts, ...currentState.posts]
        });
      }
    });
  }

  private updateState(partialState: Partial<FeedState>) {
    const currentState = this.feedStateSubject.value;
    this.feedStateSubject.next({ ...currentState, ...partialState });
  }

  // Public methods
  public loadInitialPosts() {
    this.currentPage = 0;
    this.loadMoreSubject.next();
  }

  public loadMorePosts() {
    const currentState = this.feedStateSubject.value;
    if (!currentState.loading && currentState.hasMore) {
      this.loadMoreSubject.next();
    }
  }

  public refreshFeed() {
    this.refreshSubject.next();
  }

  public performPostAction(action: PostAction) {
    this.actionSubject.next(action);
  }

  public loadNewPosts() {
    this.realTimeUpdateSubject.next();
  }

  public dispose() {
    this.feedStateSubject.complete();
    this.actionSubject.complete();
    this.refreshSubject.complete();
    this.loadMoreSubject.complete();
    this.realTimeUpdateSubject.complete();
  }
}

// Custom React hook that wraps the ViewModel
export function useFeedViewModel() {
  const [viewModel] = useState(() => new FeedViewModel());
  const [feedState, setFeedState] = useState<FeedState>({
    posts: [],
    loading: false,
    error: null,
    hasMore: true,
    refreshing: false
  });

  useEffect(() => {
    const subscription = viewModel.feedState$.subscribe(setFeedState);
    
    // Load initial posts
    viewModel.loadInitialPosts();

    return () => {
      subscription.unsubscribe();
      viewModel.dispose();
    };
  }, [viewModel]);

  const loadMore = useCallback(() => {
    viewModel.loadMorePosts();
  }, [viewModel]);

  const refresh = useCallback(() => {
    viewModel.refreshFeed();
  }, [viewModel]);

  const performAction = useCallback((action: PostAction) => {
    viewModel.performPostAction(action);
  }, [viewModel]);

  const loadNewPosts = useCallback(() => {
    viewModel.loadNewPosts();
  }, [viewModel]);

  return {
    feedState,
    loadMore,
    refresh,
    performAction,
    loadNewPosts
  };
}