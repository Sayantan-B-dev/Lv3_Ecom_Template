import { z } from "zod";

function toNumber(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : Number(trimmed);
}

function toOptionalNumber(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : Number(trimmed);
}

function toBoolean(value: unknown): boolean {
  return value === true || value === "true" || value === "on" || value === "1";
}

const textList = z.string().optional().default("");

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Product name needs at least 2 characters.").max(120),
  slug: z.string().trim().max(120).optional().default(""),
  categorySlug: z.string().trim().min(1, "Choose a category."),
  price: z.preprocess(toNumber, z.number().min(0, "Price cannot be negative.").max(1_000_000)),
  compareAtPrice: z.preprocess(
    toOptionalNumber,
    z.number().min(0, "Compare-at price cannot be negative.").max(1_000_000).optional(),
  ),
  rating: z.preprocess(toOptionalNumber, z.number().min(0).max(5).optional()),
  reviews: z.preprocess(toOptionalNumber, z.number().int().min(0).max(1_000_000).optional()),
  shortDescription: z.string().trim().min(4, "Add a short description.").max(220),
  description: z.string().trim().min(10, "Add a longer description.").max(5000),
  details: textList,
  colors: textList,
  sizes: textList,
  tags: textList,
  stock: z.preprocess(toNumber, z.number().int().min(0, "Stock cannot be negative.").max(1_000_000)),
  featured: z.preprocess(toBoolean, z.boolean()),
  createdAt: z.string().trim().optional().default(""),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Category name needs at least 2 characters.").max(80),
  slug: z.string().trim().max(80).optional().default(""),
  tagline: z.string().trim().min(3, "Add a short tagline.").max(140),
  description: z.string().trim().min(6, "Add a description.").max(600),
});

export const announcementInputSchema = z.object({
  text: z.string().trim().min(3, "Announcement needs at least 3 characters.").max(160),
  active: z.preprocess(toBoolean, z.boolean()),
});

export type ProductInput = z.infer<typeof productInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type AnnouncementInput = z.infer<typeof announcementInputSchema>;
