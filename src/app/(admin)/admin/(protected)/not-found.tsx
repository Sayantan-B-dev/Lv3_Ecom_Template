import Link from "next/link";

export default function AdminNotFound() {
  return (
    <section className="admin-panel">
      <div className="admin-empty">
        <strong>Not in the catalog</strong>
        That record has moved or was deleted.
        <div className="admin-actions-row" style={{ justifyContent: "center", marginTop: 18 }}>
          <Link href="/admin/products" className="admin-btn admin-btn--accent">
            All products
          </Link>
          <Link href="/admin" className="admin-btn admin-btn--ghost">
            Overview
          </Link>
        </div>
      </div>
    </section>
  );
}
