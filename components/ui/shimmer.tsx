import { cn } from '@/lib/utils';

interface ShimmerProps {
  className?: string;
}

export function Shimmer({ className }: ShimmerProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%]',
        'dark:from-gray-700 dark:via-gray-600 dark:to-gray-700',
        className
      )}
      style={{
        animation: 'shimmer 1.5s ease-in-out infinite',
      }}
    >
      <style jsx>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}

export function ProjectSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <Shimmer className="h-5 w-3/4 mb-2 rounded" />
          <Shimmer className="h-4 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}

export function FolderSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
          <Shimmer className="h-4 w-4 rounded" />
          <Shimmer className="h-4 flex-1 rounded" />
        </div>
      ))}
    </div>
  );
}

export function TestCaseSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <Shimmer className="h-5 w-2/3 mb-2 rounded" />
          <Shimmer className="h-4 w-1/3 mb-2 rounded" />
          <Shimmer className="h-4 w-full rounded" />
        </div>
      ))}
    </div>
  );
}

export function TestStepSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-start space-x-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <Shimmer className="h-5 w-5 rounded mt-1" />
          <div className="flex-1 space-y-2">
            <Shimmer className="h-4 w-full rounded" />
            <Shimmer className="h-4 w-3/4 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}