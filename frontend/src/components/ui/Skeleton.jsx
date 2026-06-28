const Skeleton = ({ className = '', variant = 'rect' }) => {
  const base = 'skeleton-shimmer rounded-xl';
  const variants = {
    rect: '',
    circle: 'rounded-full',
    text: 'h-4',
  };

  return <div className={`${base} ${variants[variant]} ${className}`} aria-hidden="true" />;
};

export const TaskCardSkeleton = () => (
  <div className="bg-card rounded-xl border border-border p-5 space-y-4" aria-hidden="true">
    <div className="flex justify-between">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-6 w-16" variant="rect" />
    </div>
    <Skeleton className="h-4 w-full" variant="text" />
    <Skeleton className="h-4 w-3/4" variant="text" />
    <div className="flex gap-2">
      <Skeleton className="h-6 w-20" />
      <Skeleton className="h-6 w-20" />
    </div>
    <div className="flex justify-between pt-2">
      <Skeleton className="h-4 w-24" variant="text" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-8" />
        <Skeleton className="h-8 w-8" />
      </div>
    </div>
  </div>
);

export const StatCardSkeleton = () => (
  <div className="bg-card rounded-xl border border-border p-6 space-y-3" aria-hidden="true">
    <Skeleton className="h-4 w-24" variant="text" />
    <Skeleton className="h-8 w-16" />
  </div>
);

export const ChartSkeleton = () => (
  <div className="bg-card rounded-[20px] border border-border p-6 h-64" aria-hidden="true">
    <Skeleton className="h-4 w-32 mb-4" variant="text" />
    <Skeleton className="h-full w-full rounded-xl" />
  </div>
);

export default Skeleton;
