import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { getCategories } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "New product - Control Room",
};

export default function AdminNewProductPage() {
  const categories = getCategories();

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalog / New product"
        title={
          <>
            Add a <em>piece.</em>
          </>
        }
        lede="Write the product once. It appears in listings, search, the featured edit and the product page."
        actions={
          <Link href="/admin/products" className="admin-btn admin-btn--ghost">
            Back to products
          </Link>
        }
      />

      {categories.length === 0 ? (
        <div className="admin-notice admin-notice--warn" role="alert">
          <p>
            Add a department first so the product has a home.{" "}
            <Link href="/admin/categories/new" className="admin-link">
              Create a category
            </Link>
            .
          </p>
        </div>
      ) : (
        <ProductForm categories={categories} />
      )}
    </>
  );
}
