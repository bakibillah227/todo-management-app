import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', ...props }) => {
  return (
    <div
      className={`animate-pulse bg-neutral-200/70 rounded-xl ${className}`}
      {...props}
    />
  );
};

export const TodoCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white border border-neutral-200/80 rounded-xl p-5 shadow-xs flex items-start gap-4 animate-pulse">
      {/* Circle checkbox skeleton */}
      <div className="w-6 h-6 rounded-full bg-neutral-200/80 flex-shrink-0 mt-0.5" />

      {/* Content lines skeleton */}
      <div className="flex-1 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="h-4 bg-neutral-200/80 rounded-lg w-1/3" />
          <div className="h-4 bg-neutral-200/60 rounded-full w-16" />
        </div>
        <div className="h-3 bg-neutral-200/50 rounded-md w-3/4" />
        <div className="flex items-center gap-3 pt-1">
          <div className="h-3 bg-neutral-200/50 rounded-md w-24" />
          <div className="h-3 bg-neutral-200/40 rounded-md w-20" />
        </div>
      </div>

      {/* Action buttons placeholder */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-neutral-200/60" />
        <div className="w-8 h-8 rounded-lg bg-neutral-200/60" />
      </div>
    </div>
  );
};

export const TodoListSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="space-y-3.5" data-testid="todo-list-skeleton">
      {Array.from({ length: count }).map((_, idx) => (
        <TodoCardSkeleton key={idx} />
      ))}
    </div>
  );
};

export default Skeleton;
