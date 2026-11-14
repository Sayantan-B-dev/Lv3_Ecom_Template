"use client";

import Link from "next/link";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <p className="admin-eyebrow">Error</p>
          <h1 className="admin-panel-title">The control room hit a snag.</h1>
          <p className="admin-panel-note">
            {error.message || "Something went wrong while reading the catalog."}
          </p>
        </div>
      </div>
      <div className="admin-panel-body admin-actions-row">
        <button type="button" className="admin-btn admin-btn--accent" onClick={reset}>
          Retry
        </button>
        <Link href="/admin" className="admin-btn admin-btn--ghost">
          Back to overview
        </Link>
      </div>
    </section>
  );
}
