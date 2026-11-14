import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { getCategory } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Edit category - Control Room",
};

export default async function AdminEditCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow="Departments / Edit"
        title={
          <>
            Shape <em>{category.name}.</em>
          </>
        }
        lede="Renaming the slug updates every product in this department."
        actions={
          <>
            <Link href={`/category/${category.slug}`} className="admin-btn admin-btn--ghost">
              View page ↗
            </Link>
            <Link href="/admin/categories" className="admin-btn admin-btn--ghost">
              Back to departments
            </Link>
          </>
        }
      />
      <CategoryForm category={category} />
    </>
  );
}
