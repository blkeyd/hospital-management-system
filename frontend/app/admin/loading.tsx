export default function AdminLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <span className="loading loading-dots loading-lg text-primary"></span>
      <p className="opacity-70">Loading admin data…</p>
    </div>
  );
}