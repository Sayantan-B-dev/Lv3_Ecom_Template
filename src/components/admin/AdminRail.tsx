"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/(admin)/admin/session-actions";

const links = [
  { href: "/admin", label: "Overview", index: "01", exact: true },
  { href: "/admin/products", label: "Products", index: "02", exact: false },
  { href: "/admin/categories", label: "Categories", index: "03", exact: false },
  { href: "/admin/announcements", label: "Announcements", index: "04", exact: false },
];

export function AdminRail() {
  const pathname = usePathname();

  return (
    <aside className="admin-rail">
      <Link href="/admin" className="admin-brand" aria-label="Control Room home">
        <span className="admin-brand-mark" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M2 2h5v5H2zM11 2h5v5h-5zM2 11h5v5H2zM11 11h5v5h-5z" stroke="currentColor" />
          </svg>
        </span>
        <span className="admin-brand-text">
          <span className="admin-brand-name">Meridian</span>
          <span className="admin-brand-sub">Control Room</span>
        </span>
      </Link>

      <p className="admin-rail-label">Workspace</p>
      <nav className="admin-nav" aria-label="Admin sections">
        {links.map((link) => {
          const active = link.exact
            ? pathname === link.href
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`admin-nav-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <span className="admin-nav-index" aria-hidden="true">
                {link.index}
              </span>
              <span className="admin-nav-text">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="admin-rail-meta" aria-label="Environment">
        <div className="admin-meta-row">
          <span>Status</span>
          <span className="admin-led">Live</span>
        </div>
        <div className="admin-meta-row">
          <span>Data</span>
          <strong>JSON files</strong>
        </div>
        <div className="admin-meta-row">
          <span>Env</span>
          <strong>.env.local</strong>
        </div>
        <div className="admin-meta-row">
          <span>Session</span>
          <strong>8 hours</strong>
        </div>
      </div>

      <div className="admin-rail-footer">
        <Link href="/" className="admin-link-out">
          <span>View storefront</span>
          <span aria-hidden="true">↗</span>
        </Link>
        <form action={logoutAction}>
          <button type="submit" className="admin-signout">
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
