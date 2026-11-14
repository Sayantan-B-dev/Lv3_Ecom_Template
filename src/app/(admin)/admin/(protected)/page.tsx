import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getAnnouncements, getCategories, getProducts } from "@/lib/catalog";
import { currency, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Overview - Control Room",
};

const LOW_STOCK_THRESHOLD = 12;
const PANEL_LIMIT = 5;

export default function AdminOverviewPage() {
  const products = getProducts();
  const categories = getCategories();
  const announcements = getAnnouncements();

  const featured = products.filter((product) => product.featured).length;
  const units = products.reduce((sum, product) => sum + product.stock, 0);
  const lowStock = [...products]
    .filter((product) => product.stock < LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.stock - b.stock);
  const lowStockPreview = lowStock.slice(0, PANEL_LIMIT);
  const recent = [...products]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, PANEL_LIMIT);
  const recentAnnouncements = announcements.slice(0, 3);

  const byCategory = categories.map((category) => ({
    ...category,
    count: products.filter((product) => product.categorySlug === category.slug).length,
  }));
  const maxCount = Math.max(1, ...byCategory.map((category) => category.count));
  const activeAnnouncements = announcements.filter((announcement) => announcement.active).length;

  return (
    <>
      <AdminPageHeader
        eyebrow="Operations / Overview"
        title={
          <>
            The catalog <em>at a glance.</em>
          </>
        }
        lede="Add products and departments, adjust stock and write the ticker. Every change refreshes the storefront immediately."
        actions={
          <>
            <Link href="/admin/products/new" className="admin-btn admin-btn--accent">
              New product
            </Link>
            <Link href="/" className="admin-btn admin-btn--ghost">
              Storefront ↗
            </Link>
          </>
        }
      />

      <section className="admin-stats" aria-label="Catalog statistics">
        <div className="admin-stat">
          <span className="admin-stat-value">{products.length}</span>
          <span className="admin-stat-label">Products</span>
          <span className="admin-stat-foot">{featured} featured on the storefront</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat-value">{categories.length}</span>
          <span className="admin-stat-label">Departments</span>
          <span className="admin-stat-foot">Every product belongs to one</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat-value">{units}</span>
          <span className="admin-stat-label">Units in stock</span>
          <span className="admin-stat-foot">Across all products</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat-value">{lowStock.length}</span>
          <span className="admin-stat-label">Low stock</span>
          <span className="admin-stat-foot">Below {LOW_STOCK_THRESHOLD} units</span>
        </div>
      </section>

      <div className="admin-grid admin-grid--2">
        <section className="admin-panel" aria-labelledby="admin-inventory-title">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title" id="admin-inventory-title">
                Inventory by department
              </h2>
              <p className="admin-panel-note">Product count per department.</p>
            </div>
            <Link href="/admin/categories" className="admin-btn admin-btn--small admin-btn--ghost">
              Manage
            </Link>
          </div>
          <div className="admin-panel-body">
            {byCategory.length === 0 ? (
              <p className="admin-quiet">No departments yet.</p>
            ) : (
              <div className="admin-bars">
                {byCategory.map((category) => (
                  <div className="admin-bar-row" key={category.slug}>
                    <span className="admin-bar-label">{category.name}</span>
                    <span className="admin-bar-track">
                      <span
                        className="admin-bar-fill"
                        style={{ width: `${Math.round((category.count / maxCount) * 100)}%` }}
                      />
                    </span>
                    <span className="admin-bar-value">{category.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="admin-panel" aria-labelledby="admin-low-stock-title">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title" id="admin-low-stock-title">
                Low stock
              </h2>
              <p className="admin-panel-note">Restock before the next drop.</p>
            </div>
            <Link href="/admin/products" className="admin-btn admin-btn--small admin-btn--ghost">
              All products
            </Link>
          </div>
          <div className="admin-panel-body">
            {lowStockPreview.length === 0 ? (
              <p className="admin-quiet">Every product is above {LOW_STOCK_THRESHOLD} units.</p>
            ) : (
              <div className="admin-bars">
                {lowStockPreview.map((product) => (
                  <div className="admin-bar-row" key={product.slug}>
                    <Link className="admin-bar-label admin-link" href={`/admin/products/${product.slug}`}>
                      {product.name}
                    </Link>
                    <span className="admin-bar-track">
                      <span
                        className="admin-bar-fill"
                        style={{
                          width: `${Math.max(6, Math.round((product.stock / LOW_STOCK_THRESHOLD) * 100))}%`,
                          background: "var(--admin-danger)",
                        }}
                      />
                    </span>
                    <span className="admin-bar-value">{product.stock}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="admin-grid admin-grid--2">
        <section className="admin-panel" aria-labelledby="admin-recent-title">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title" id="admin-recent-title">
                Recent additions
              </h2>
              <p className="admin-panel-note">Latest products by created date.</p>
            </div>
            <Link href="/admin/products" className="admin-btn admin-btn--small admin-btn--ghost">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="admin-empty">
              <strong>No products yet</strong>
              Add the first one to light up the storefront.
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <caption className="visually-hidden">Recently added products</caption>
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((product) => (
                    <tr key={product.slug}>
                      <td>
                        <Link className="admin-product-name" href={`/admin/products/${product.slug}`}>
                          {product.name}
                        </Link>
                      </td>
                      <td>{currency(product.price)}</td>
                      <td>{formatDate(product.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-panel" aria-labelledby="admin-announcements-title">
          <div className="admin-panel-head">
            <div>
              <h2 className="admin-panel-title" id="admin-announcements-title">
                Ticker
              </h2>
              <p className="admin-panel-note">
                {activeAnnouncements} live of {announcements.length} announcements.
              </p>
            </div>
            <Link
              href="/admin/announcements"
              className="admin-btn admin-btn--small admin-btn--ghost"
            >
              Write
            </Link>
          </div>
          <div className="admin-panel-body">
            {recentAnnouncements.length === 0 ? (
              <p className="admin-quiet">No announcements. Add one to fill the ticker.</p>
            ) : (
              <div className="admin-announcements">
                {recentAnnouncements.map((announcement) => (
                  <div className="admin-announcement" key={announcement.id}>
                    <span>{announcement.text}</span>
                    <span
                      className={`admin-chip${announcement.active ? " admin-chip--accent" : ""}`}
                    >
                      {announcement.active ? "Live" : "Hidden"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
