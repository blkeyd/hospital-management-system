"use client"

import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <div className="card w-full max-w-md bg-base-100 shadow">
        <div className="card-body items-center text-center">
          <h2 className="card-title text-error">Something went wrong</h2>
          <p className="opacity-70">{error.message}</p>
          <div className="card-actions mt-4">
            <button onClick={reset} className="btn btn-primary btn-sm">Try again</button>
            <Link href="/" className="btn btn-ghost btn-sm">Go home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}