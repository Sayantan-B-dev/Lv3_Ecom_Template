import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CategoryForm } from "@/components/admin/CategoryForm";

export const metadata: Metadata = {
  title: "New category - Control Room",
};

export default function AdminNewCategoryPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Departments / New"
        title={
          <>
            Name a <em>department.</em>
          </>
        }
        lede="Departments power the homepage index, filters and category pages."
        actions={
          <Link href="/admin/categories" className="admin-btn admin-btn--ghost">
            Back to departments
          </Link>
        }
      />
      <CategoryForm />
    </>
  );
}
