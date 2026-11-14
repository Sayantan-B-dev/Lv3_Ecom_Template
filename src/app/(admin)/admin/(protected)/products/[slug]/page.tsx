import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { getCategories, getProduct } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Edit product - Control Room",
};

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const categories = getCategories();

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalog / Edit product"
        title={
          <>
            Shape <em>{product.name}.</em>
          </>
        }
        lede="Changes save to the JSON catalog and refresh every storefront surface."
        actions={
          <>
            <Link href={`/products/${product.slug}`} className="admin-btn admin-btn--ghost">
              View page ↗
            </Link>
            <Link href="/admin/products" className="admin-btn admin-btn--ghost">
              Back to products
            </Link>
          </>
        }
      />
      <ProductForm product={product} categories={categories} />
    </>
  );
}
