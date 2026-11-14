"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import {
  announcementInputSchema,
  categoryInputSchema,
  productInputSchema,
} from "@/lib/admin/schemas";
import {
  listAnnouncements,
  listCategories,
  listProducts,
  saveAnnouncements,
  saveCategories,
  saveProducts,
  slugify,
  splitList,
} from "@/lib/admin/store";
import type { Announcement, Category, Product } from "@/lib/types";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
} | null;

function fieldErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function saveProductAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = productInputSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  const input = parsed.data;
  const products = listProducts();
  const originalSlug = String(formData.get("originalSlug") ?? "").trim();
  const existing = originalSlug
    ? products.find((product) => product.slug === originalSlug)
    : undefined;

  if (originalSlug && !existing) {
    return { error: "That product no longer exists. Reload the page and try again." };
  }

  const slug = slugify(input.slug || input.name);
  if (!slug) {
    return { error: "Add a product name or slug.", fieldErrors: { slug: "Required." } };
  }

  const collision = products.find(
    (product) => product.slug === slug && product.slug !== originalSlug,
  );
  if (collision) {
    return {
      error: `The slug "${slug}" is already used by another product.`,
      fieldErrors: { slug: "Already in use." },
    };
  }

  const product: Product = {
    slug,
    name: input.name,
    categorySlug: input.categorySlug,
    price: input.price,
    compareAtPrice: input.compareAtPrice,
    rating: input.rating ?? 0,
    reviews: input.reviews ?? 0,
    shortDescription: input.shortDescription,
    description: input.description,
    details: splitList(input.details),
    colors: splitList(input.colors),
    sizes: splitList(input.sizes),
    stock: input.stock,
    tags: splitList(input.tags),
    featured: input.featured,
    createdAt: input.createdAt || existing?.createdAt || today(),
    glyph: existing?.glyph ?? "",
  };

  saveProducts(
    existing
      ? products.map((item) => (item.slug === originalSlug ? product : item))
      : [product, ...products],
  );
  revalidatePath("/", "layout");
  redirect(`/admin/products?status=${existing ? "updated" : "created"}`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (slug) {
    saveProducts(listProducts().filter((product) => product.slug !== slug));
    revalidatePath("/", "layout");
  }
  redirect("/admin/products?status=deleted");
}

export async function toggleFeaturedAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (slug) {
    saveProducts(
      listProducts().map((product) =>
        product.slug === slug ? { ...product, featured: !product.featured } : product,
      ),
    );
    revalidatePath("/", "layout");
  }
  redirect("/admin/products?status=featured");
}

export async function saveCategoryAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = categoryInputSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  const input = parsed.data;
  const categories = listCategories();
  const originalSlug = String(formData.get("originalSlug") ?? "").trim();
  const existing = originalSlug
    ? categories.find((category) => category.slug === originalSlug)
    : undefined;

  if (originalSlug && !existing) {
    return { error: "That category no longer exists. Reload the page and try again." };
  }

  const slug = slugify(input.slug || input.name);
  if (!slug) {
    return { error: "Add a category name or slug.", fieldErrors: { slug: "Required." } };
  }

  const collision = categories.find(
    (category) => category.slug === slug && category.slug !== originalSlug,
  );
  if (collision) {
    return {
      error: `The slug "${slug}" is already used by another category.`,
      fieldErrors: { slug: "Already in use." },
    };
  }

  const category: Category = {
    slug,
    name: input.name,
    tagline: input.tagline,
    description: input.description,
    glyph: existing?.glyph ?? "",
  };

  if (existing && originalSlug !== slug) {
    saveProducts(
      listProducts().map((product) =>
        product.categorySlug === originalSlug
          ? { ...product, categorySlug: slug }
          : product,
      ),
    );
  }

  saveCategories(
    existing
      ? categories.map((item) => (item.slug === originalSlug ? category : item))
      : [...categories, category],
  );
  revalidatePath("/", "layout");
  redirect(`/admin/categories?status=${existing ? "updated" : "created"}`);
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (slug) {
    const inUse = listProducts().filter((product) => product.categorySlug === slug).length;
    if (inUse > 0) {
      redirect(`/admin/categories?status=in-use&count=${inUse}`);
    }
    saveCategories(listCategories().filter((category) => category.slug !== slug));
    revalidatePath("/", "layout");
  }
  redirect("/admin/categories?status=deleted");
}

export async function createAnnouncementAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = announcementInputSchema.safeParse({
    text: formData.get("text"),
    active: formData.get("active") ?? true,
  });
  if (!parsed.success) {
    redirect("/admin/announcements?status=invalid");
  }
  const announcements = listAnnouncements();
  const announcement: Announcement = {
    id: `ann-${Date.now().toString(36)}`,
    text: parsed.data.text,
    active: parsed.data.active,
    createdAt: today(),
  };
  saveAnnouncements([announcement, ...announcements]);
  revalidatePath("/", "layout");
  redirect("/admin/announcements?status=created");
}

export async function updateAnnouncementAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const parsed = announcementInputSchema.safeParse({
    text: formData.get("text"),
    active: formData.get("active") ?? false,
  });
  if (!id || !parsed.success) {
    redirect("/admin/announcements?status=invalid");
  }
  saveAnnouncements(
    listAnnouncements().map((announcement) =>
      announcement.id === id
        ? {
            ...announcement,
            text: parsed.data.text,
            active: parsed.data.active,
          }
        : announcement,
    ),
  );
  revalidatePath("/", "layout");
  redirect("/admin/announcements?status=updated");
}

export async function toggleAnnouncementAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (id) {
    saveAnnouncements(
      listAnnouncements().map((announcement) =>
        announcement.id === id
          ? { ...announcement, active: !announcement.active }
          : announcement,
      ),
    );
    revalidatePath("/", "layout");
  }
  redirect("/admin/announcements?status=toggled");
}

export async function deleteAnnouncementAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (id) {
    saveAnnouncements(listAnnouncements().filter((announcement) => announcement.id !== id));
    revalidatePath("/", "layout");
  }
  redirect("/admin/announcements?status=deleted");
}
