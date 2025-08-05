// Pull-to-Refresh Component
import { useState, useRef, useEffect, ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => void;
  isRefreshing: boolean;
  children: ReactNode;
}

export function PullToRefresh({ onRefresh, isRefreshing, children }: PullToRefreshProps) {
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [startY, setStartY] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const threshold = 80;

  const handleTouchStart = (e: TouchEvent) => {
    if (containerRef.current?.scrollTop === 0) {
      setStartY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (startY === 0 || containerRef.current?.scrollTop !== 0) return;

    const currentY = e.touches[0].clientY;
    const diff = currentY - startY;

    if (diff > 0) {
      e.preventDefault();
      setIsPulling(true);
      setPullDistance(Math.min(diff, threshold * 1.5));
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance > threshold && !isRefreshing) {
      onRefresh();
    }
    setIsPulling(false);
    setPullDistance(0);
    setStartY(0);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [pullDistance, threshold, isRefreshing, startY]);

  const pullProgress = Math.min(pullDistance / threshold, 1);
  const shouldTrigger = pullDistance > threshold;

  return (
    <div ref={containerRef} className="relative overflow-auto h-full">
      {/* Pull indicator */}
      <div 
        className="absolute top-0 left-0 right-0 flex justify-center items-center transition-all duration-200 ease-out z-50"
        style={{
          transform: `translateY(${Math.max(pullDistance - threshold, 0)}px)`,
          opacity: isPulling ? 1 : 0
        }}
      >
        <div className="bg-background/90 backdrop-blur-sm rounded-full p-3 border border-border shadow-lg">
          <RefreshCw 
            className={`h-5 w-5 text-primary transition-all duration-200 ${
              isRefreshing ? 'animate-spin' : ''
            } ${shouldTrigger ? 'scale-110' : ''}`}
            style={{
              transform: `rotate(${pullProgress * 180}deg)`
            }}
          />
        </div>
      </div>

      {/* Content */}
      <div 
        className="transition-transform duration-200 ease-out"
        style={{
          transform: `translateY(${isPulling ? pullDistance * 0.5 : 0}px)`
        }}
      >
        {children}
      </div>
    </div>
  );
}