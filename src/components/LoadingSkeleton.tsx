import React from "react";

export default function LoadingSkeleton() {
  return (
    <div className="space-y-6 w-full animate-pulse">
      {/* Metric Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-5 rounded-2xl bg-slate-900 border border-slate-800/40 h-28 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="h-3 w-2/3 bg-slate-800 rounded" />
              <div className="h-6 w-1/2 bg-slate-800 rounded" />
            </div>
            <div className="h-2 w-3/4 bg-slate-800 rounded" />
          </div>
        ))}
      </div>

      {/* Main Charts Row Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800/40 h-80 space-y-4">
          <div className="flex justify-between items-center">
            <div className="space-y-1.5 w-1/3">
              <div className="h-4 bg-slate-800 rounded" />
              <div className="h-3 w-2/3 bg-slate-800 rounded" />
            </div>
            <div className="h-7 w-20 bg-slate-800 rounded-lg" />
          </div>
          <div className="space-y-3 pt-4">
            {[1, 2, 3].map((j) => (
              <div key={j} className="space-y-1.5">
                <div className="h-3 w-1/4 bg-slate-800 rounded" />
                <div className="h-6 bg-slate-950 rounded-lg border border-slate-800/20" />
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800/40 h-80 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="h-4 w-1/2 bg-slate-800 rounded" />
            <div className="h-3 w-1/3 bg-slate-800 rounded" />
            <div className="space-y-2 pt-4">
              {[1, 2, 3].map((k) => (
                <div key={k} className="h-8 bg-slate-950 rounded border border-slate-800/10" />
              ))}
            </div>
          </div>
          <div className="h-10 bg-slate-800 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
