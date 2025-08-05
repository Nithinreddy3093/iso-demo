// View Layer - Feed Header Component
import { RefreshCw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FeedHeaderProps {
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function FeedHeader({ onRefresh, isRefreshing }: FeedHeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-foreground">Home</h1>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="text-primary hover:text-primary-foreground hover:bg-primary"
        >
          <RefreshCw 
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} 
          />
        </Button>
      </div>
    </header>
  );
}