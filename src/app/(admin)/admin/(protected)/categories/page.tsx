import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { StatusNotice } from "@/components/admin/StatusNotice";
import { deleteCategoryAction } from "@/app/(admin)/admin/actions";
import { getCategories, getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Categories - Control Room",
};

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; count?: string }>;
}) {
  const params = await searchParams;
  const categories = getCategories();
  const products = getProducts();

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalog / Departments"
        title={
          <>
            Departments <em>and their gravity.</em>
          </>
        }
        lede="Rename a department, refine its tagline or retire it. A department with products must be emptied first."
        actions={
          <Link href="/admin/categories/new" className="admin-btn admin-btn--accent">
            New category
          </Link>
        }
      />

      <StatusNotice status={params.status} count={params.count} />

      {categories.length === 0 ? (
        <section className="admin-panel">
          <div className="admin-empty">
            <strong>No departments yet</strong>
            Create the first department so products have a home.
          </div>
        </section>
      ) : (
        <section className="admin-category-grid" aria-label="Departments">
          {categories.map((category) => {
            const count = products.filter(
              (product) => product.categorySlug === category.slug,
            ).length;
            return (
              <article className="admin-category-card" key={category.slug}>
                <div className="admin-category-head">
                  <h2 className="admin-category-name">{category.name}</h2>
                  <span className="admin-category-count">{count} items</span>
                </div>
                <p className="admin-category-tagline">{category.tagline}</p>
                <p className="admin-quiet">{category.description}</p>
                <div className="admin-category-actions">
                  <Link
                    href={`/admin/categories/${category.slug}`}
                    className="admin-btn admin-btn--small"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/category/${category.slug}`}
                    className="admin-btn admin-btn--small admin-btn--ghost"
                  >
                    View
                  </Link>
                  <form action={deleteCategoryAction} style={{ marginLeft: "auto" }}>
                    <input type="hidden" name="slug" value={category.slug} />
                    <DeleteButton confirmText={`Delete "${category.name}"?`}>
                      Delete
                    </DeleteButton>
                  </form>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
