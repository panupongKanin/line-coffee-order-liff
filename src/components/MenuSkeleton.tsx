export default function MenuSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-4 pt-1">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton mt-2 h-8 w-56 rounded" />
      </div>
      <div className="mb-4 flex gap-6 border-b border-crumb/80 pb-3">
        {[52, 88, 64].map((w, i) => (
          <div key={i} className="skeleton h-5 flex-none rounded" style={{ width: w }} />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3.5 rounded-[20px] border border-crumb bg-cream-card p-3">
            <div className="skeleton h-[72px] w-[72px] flex-none rounded-2xl" />
            <div className="flex-1">
              <div className="skeleton h-4 w-2/3 rounded" />
              <div className="skeleton mt-2 h-3 w-5/6 rounded" />
              <div className="skeleton mt-2 h-4 w-1/4 rounded" />
            </div>
            <div className="skeleton h-11 w-11 flex-none rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
