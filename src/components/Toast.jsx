export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2 animate-fade-up"
    >
      <div className="rounded-full border border-slate-700/80 bg-slate-900/95 px-4 py-2 text-xs font-semibold tracking-wide text-slate-100 shadow-xl shadow-black/40 backdrop-blur-md sm:text-sm">
        {message}
      </div>
    </div>
  );
}
