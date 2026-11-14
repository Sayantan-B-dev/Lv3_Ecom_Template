import Link from "next/link";

export function AdminLockLink() {
  return (
    <Link href="/admin" className="admin-lock-link" aria-label="Store admin" title="Store admin">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <path d="M12 14v3" />
      </svg>
    </Link>
  );
}
