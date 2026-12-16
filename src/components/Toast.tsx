export default function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="view-enter fixed left-1/2 top-[72px] z-50 max-w-[90vw] -translate-x-1/2 rounded-full bg-espresso px-5 py-2.5 text-sm font-medium text-cream-card shadow-lift"
    >
      {message}
    </div>
  );
}
