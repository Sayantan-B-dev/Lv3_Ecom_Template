import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { StatusNotice } from "@/components/admin/StatusNotice";
import { deleteProductAction, toggleFeaturedAction } from "@/app/(admin)/admin/actions";
import { getCategories, getProducts } from "@/lib/catalog";
import { currency } from "@/lib/format";
import { getProductImage } from "@/lib/images/getImage";
import { ImageFrame } from "@/ui/shared/components/ImageFrame";

export const metadata: Metadata = {
  title: "Products - Control Room",
};

const LOW_STOCK_THRESHOLD = 12;

interface ProductsSearchParams {
  q?: string;
  category?: string;
  status?: string;
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<ProductsSearchParams>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().toLowerCase();
  const category = params.category ?? "";
  const categories = getCategories();
  const allProducts = getProducts();

  const items = allProducts.filter((product) => {
    if (category && product.categorySlug !== category) return false;
    if (!q) return true;
    return [product.name, product.slug, product.categorySlug, ...product.tags]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  const maxStock = Math.max(1, ...items.map((product) => product.stock));
  const categoryName = new Map(categories.map((entry) => [entry.slug, entry.name]));

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalog / Products"
        title={
          <>
            Every piece, <em>editable.</em>
          </>
        }
        lede="Search the catalog, feature a product on the storefront, adjust stock or open the full editor."
        actions={
          <Link href="/admin/products/new" className="admin-btn admin-btn--accent">
            New product
          </Link>
        }
      />

      <StatusNotice status={params.status} />

      <form method="get" action="/admin/products" className="admin-filterbar">
        <div className="admin-field admin-field--grow">
          <label className="admin-label" htmlFor="q">
            Search
          </label>
          <input
            className="admin-input"
            id="q"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Name, slug or tag"
          />
        </div>
        <div className="admin-field">
          <label className="admin-label" htmlFor="category">
            Department
          </label>
          <select
            className="admin-select"
            id="category"
            name="category"
            defaultValue={category}
          >
            <option value="">All departments</option>
            {categories.map((entry) => (
              <option key={entry.slug} value={entry.slug}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="admin-btn">
          Filter
        </button>
        <Link href="/admin/products" className="admin-btn admin-btn--ghost">
          Reset
        </Link>
      </form>

      <section className="admin-panel" aria-label="Product catalog">
        {items.length === 0 ? (
          <div className="admin-empty">
            <strong>No products match</strong>
            {allProducts.length === 0
              ? "Add your first product to populate the storefront."
              : "Try a different search term or department."}
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <caption className="visually-hidden">
                {items.length} products in the catalog
              </caption>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Department</th>
                  <th scope="col">Price</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Featured</th>
                  <th scope="col">
                    <span className="visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((product) => {
                  const low = product.stock < LOW_STOCK_THRESHOLD;
                  const width = Math.min(
                    100,
                    Math.max(4, Math.round((product.stock / maxStock) * 100)),
                  );
                  return (
                    <tr key={product.slug}>
                      <td>
                        <div className="admin-product-cell">
                          <span className="admin-thumb" aria-hidden="true">
                            <ImageFrame image={getProductImage(product)} decorative />
                          </span>
                          <span>
                            <Link
                              className="admin-product-name"
                              href={`/admin/products/${product.slug}`}
                            >
                              {product.name}
                            </Link>
                            <span className="admin-product-slug">/{product.slug}</span>
                          </span>
                        </div>
                      </td>
                      <td>{categoryName.get(product.categorySlug) ?? product.categorySlug}</td>
                      <td>{currency(product.price)}</td>
                      <td>
                        <span className="admin-stock">
                          <span className="admin-stock-track">
                            <span
                              className={`admin-stock-fill${low ? " is-low" : ""}`}
                              style={{ width: `${width}%` }}
                            />
                          </span>
                          <span className="admin-stock-value">{product.stock}</span>
                        </span>
                      </td>
                      <td>
                        <form action={toggleFeaturedAction} className="admin-inline-form">
                          <input type="hidden" name="slug" value={product.slug} />
                          <button
                            type="submit"
                            className={`admin-chip${product.featured ? " admin-chip--accent" : ""}`}
                            style={{ cursor: "pointer" }}
                          >
                            {product.featured ? "Featured" : "Feature"}
                          </button>
                        </form>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <Link
                            href={`/admin/products/${product.slug}`}
                            className="admin-btn admin-btn--small"
                          >
                            Edit
                          </Link>
                          <form action={deleteProductAction}>
                            <input type="hidden" name="slug" value={product.slug} />
                            <DeleteButton confirmText={`Delete "${product.name}"?`}>
                              Delete
                            </DeleteButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
