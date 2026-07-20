"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-red-400">
        Something went wrong
      </h2>
      <p className="text-sm text-muted">
        {error.message || "An unexpected error occurred."}
      </p>
      <button type="button" onClick={reset} className="btn-ghost">
        Try again
      </button>
    </div>
  );
}
