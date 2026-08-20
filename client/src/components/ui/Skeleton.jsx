import React from 'react';

export const Skeleton = ({ className = '', ...props }) => {
  return (
    <div
      className={`animate-pulse bg-slate-200/70 rounded-2xl ${className}`}
      {...props}
    />
  );
};

export const TodoCardSkeleton = () => {
  return (
    <div className="bg-white border border-[#E8ECEF] rounded-3xl p-5 shadow-xs flex items-start gap-4 animate-pulse">
      <div className="w-6 h-6 rounded-full bg-slate-200/80 flex-shrink-0 mt-0.5" />
      <div className="flex-1 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="h-4 bg-slate-200/80 rounded-lg w-1/3" />
          <div className="h-4 bg-slate-200/60 rounded-full w-16" />
        </div>
        <div className="h-3 bg-slate-200/50 rounded-md w-3/4" />
        <div className="flex items-center gap-3 pt-1">
          <div className="h-3 bg-slate-200/50 rounded-md w-24" />
          <div className="h-3 bg-slate-200/40 rounded-md w-20" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-slate-200/60" />
        <div className="w-8 h-8 rounded-xl bg-slate-200/60" />
      </div>
    </div>
  );
};

export const TodoListSkeleton = ({ count = 4 }) => {
  return (
    <div className="space-y-3.5" data-testid="todo-list-skeleton">
      {Array.from({ length: count }).map((_, idx) => (
        <TodoCardSkeleton key={idx} />
      ))}
    </div>
  );
};

export default Skeleton;
