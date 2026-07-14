import React from 'react';

export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="w-full animate-pulse border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
      <div className="bg-slate-100 dark:bg-slate-800 h-10 w-full mb-1"></div>
      {[...Array(rows)].map((_, r) => (
        <div key={r} className="flex space-x-4 p-4 border-b border-slate-100 dark:border-slate-800">
          {[...Array(cols)].map((_, c) => (
            <div key={c} className="h-4 bg-slate-200 dark:bg-slate-700 rounded flex-1"></div>
          ))}
        </div>
      ))}
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="animate-pulse p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
      <div className="flex justify-between items-center">
        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
        <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
      </div>
      <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
    </div>
  );
};

export const ListSkeleton = ({ items = 3 }) => {
  return (
    <div className="animate-pulse space-y-4">
      {[...Array(items)].map((_, i) => (
        <div key={i} className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
          </div>
        </div>
      ))}
    </div>
  );
};
