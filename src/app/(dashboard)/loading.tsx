import { Skeleton } from '@/components/ui/skeleton';

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-gray-50 pl-64">
      <div className="p-8 space-y-8">
        {/* Header Skeleton */}
        <div className="bg-gradient-to-r from-accent-primary to-pink-500 rounded-2xl p-8">
          <Skeleton className="h-10 w-64 mb-4 bg-white/30" />
          <Skeleton className="h-6 w-96 mb-2 bg-white/20" />
          <Skeleton className="h-4 w-80 bg-white/20" />
        </div>

        {/* Navigation Grid Skeleton */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-lg border border-gray-200">
                <Skeleton className="w-12 h-12 rounded-lg flex-shrink-0" />
                <div className="flex-1">
                  <Skeleton className="h-5 w-32 mb-2" />
                  <Skeleton className="h-4 w-full mb-1" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs Skeleton */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <Skeleton className="h-8 w-40 mb-6" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Loading indicator */}
      <div className="fixed bottom-8 right-8 bg-white rounded-full p-4 shadow-lg">
        <div className="w-6 h-6 border-3 border-accent-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    </div>
  );
}
