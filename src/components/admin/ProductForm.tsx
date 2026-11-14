"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveProductAction, type FormState } from "@/app/(admin)/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { currency } from "@/lib/format";
import { getProductImage } from "@/lib/images/getImage";
import type { Category, Product } from "@/lib/types";
import { ImageFrame } from "@/ui/shared/components/ImageFrame";

interface Draft {
  name: string;
  slug: string;
  categorySlug: string;
  price: string;
  compareAtPrice: string;
  rating: string;
  reviews: string;
  shortDescription: string;
  description: string;
  details: string;
  colors: string;
  sizes: string;
  tags: string;
  stock: string;
  featured: boolean;
  createdAt: string;
}

function toDraft(product: Product | undefined, categories: Category[]): Draft {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    categorySlug: product?.categorySlug ?? categories[0]?.slug ?? "",
    price: product ? String(product.price) : "",
    compareAtPrice:
      product?.compareAtPrice !== undefined ? String(product.compareAtPrice) : "",
    rating: product ? String(product.rating) : "4.5",
    reviews: product ? String(product.reviews) : "0",
    shortDescription: product?.shortDescription ?? "",
    description: product?.description ?? "",
    details: product?.details.join("\n") ?? "",
    colors: product?.colors.join(", ") ?? "",
    sizes: product?.sizes.join(", ") ?? "",
    tags: product?.tags.join(", ") ?? "",
    stock: product ? String(product.stock) : "0",
    featured: product?.featured ?? false,
    createdAt: product?.createdAt ?? new Date().toISOString().slice(0, 10),
  };
}

export function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: Category[];
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(product, categories));
  const [state, formAction] = useActionState<FormState, FormData>(saveProductAction, null);

  const update = <Key extends keyof Draft>(key: Key, value: Draft[Key]) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
  };

  const categoryName =
    categories.find((category) => category.slug === draft.categorySlug)?.name ??
    draft.categorySlug;
  const price = Number(draft.price) || 0;
  const stock = Number(draft.stock) || 0;

  return (
    <form action={formAction} className="admin-editor">
      <input type="hidden" name="originalSlug" value={product?.slug ?? ""} />

      <div className="admin-form">
        {state?.error && (
          <div className="admin-notice admin-notice--error" role="alert">
            <p>{state.error}</p>
          </div>
        )}

        <fieldset className="admin-form-section">
          <legend className="admin-form-legend">Identity</legend>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label" htmlFor="name">
                Product name
              </label>
              <input
                className="admin-input"
                id="name"
                name="name"
                value={draft.name}
                onChange={(event) => update("name", event.target.value)}
                required
                minLength={2}
                maxLength={120}
              />
              {state?.fieldErrors?.name && (
                <p className="admin-field-error" role="alert">{state.fieldErrors.name}</p>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="slug">
                Slug
              </label>
              <input
                className="admin-input"
                id="slug"
                name="slug"
                value={draft.slug}
                onChange={(event) => update("slug", event.target.value)}
                placeholder="auto-from-name"
                maxLength={120}
                aria-describedby="slug-hint"
              />
              <p className="admin-quiet" id="slug-hint">
                Leave blank to generate from the name.
              </p>
              {state?.fieldErrors?.slug && (
                <p className="admin-field-error" role="alert">{state.fieldErrors.slug}</p>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="categorySlug">
                Category
              </label>
              <select
                className="admin-select"
                id="categorySlug"
                name="categorySlug"
                value={draft.categorySlug}
                onChange={(event) => update("categorySlug", event.target.value)}
                required
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
              {state?.fieldErrors?.categorySlug && (
                <p className="admin-field-error" role="alert">
                  {state.fieldErrors.categorySlug}
                </p>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="createdAt">
                Created
              </label>
              <input
                className="admin-input"
                id="createdAt"
                name="createdAt"
                type="date"
                value={draft.createdAt}
                onChange={(event) => update("createdAt", event.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="admin-form-section">
          <legend className="admin-form-legend">Pricing and stock</legend>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label" htmlFor="price">
                Price
              </label>
              <input
                className="admin-input"
                id="price"
                name="price"
                type="number"
                min={0}
                step="0.01"
                value={draft.price}
                onChange={(event) => update("price", event.target.value)}
                required
              />
              {state?.fieldErrors?.price && (
                <p className="admin-field-error" role="alert">{state.fieldErrors.price}</p>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="compareAtPrice">
                Compare-at price
              </label>
              <input
                className="admin-input"
                id="compareAtPrice"
                name="compareAtPrice"
                type="number"
                min={0}
                step="0.01"
                value={draft.compareAtPrice}
                onChange={(event) => update("compareAtPrice", event.target.value)}
                placeholder="Optional"
              />
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="stock">
                Units in stock
              </label>
              <input
                className="admin-input"
                id="stock"
                name="stock"
                type="number"
                min={0}
                step="1"
                value={draft.stock}
                onChange={(event) => update("stock", event.target.value)}
                required
              />
              {state?.fieldErrors?.stock && (
                <p className="admin-field-error" role="alert">{state.fieldErrors.stock}</p>
              )}
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="rating">
                Rating
              </label>
              <input
                className="admin-input"
                id="rating"
                name="rating"
                type="number"
                min={0}
                max={5}
                step="0.1"
                value={draft.rating}
                onChange={(event) => update("rating", event.target.value)}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label" htmlFor="reviews">
                Review count
              </label>
              <input
                className="admin-input"
                id="reviews"
                name="reviews"
                type="number"
                min={0}
                step="1"
                value={draft.reviews}
                onChange={(event) => update("reviews", event.target.value)}
              />
            </div>

            <div className="admin-field">
              <span className="admin-label">Visibility</span>
              <label className="admin-check">
                <input
                  type="checkbox"
                  name="featured"
                  checked={draft.featured}
                  onChange={(event) => update("featured", event.target.checked)}
                />
                Feature on the storefront
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset className="admin-form-section">
          <legend className="admin-form-legend">Copy</legend>
          <div className="admin-field">
            <label className="admin-label" htmlFor="shortDescription">
              Short description
            </label>
            <textarea
              className="admin-textarea"
              id="shortDescription"
              name="shortDescription"
              rows={2}
              value={draft.shortDescription}
              onChange={(event) => update("shortDescription", event.target.value)}
              required
              minLength={4}
              maxLength={220}
            />
            {state?.fieldErrors?.shortDescription && (
              <p className="admin-field-error" role="alert">
                {state.fieldErrors.shortDescription}
              </p>
            )}
          </div>

          <div className="admin-field" style={{ marginTop: 14 }}>
            <label className="admin-label" htmlFor="description">
              Full description
            </label>
            <textarea
              className="admin-textarea"
              id="description"
              name="description"
              rows={4}
              value={draft.description}
              onChange={(event) => update("description", event.target.value)}
              required
              minLength={10}
              maxLength={5000}
            />
            {state?.fieldErrors?.description && (
              <p className="admin-field-error" role="alert">
                {state.fieldErrors.description}
              </p>
            )}
          </div>
        </fieldset>

        <fieldset className="admin-form-section">
          <legend className="admin-form-legend">Variants</legend>
          <div className="admin-field">
            <label className="admin-label" htmlFor="details">
              Details (one per line)
            </label>
            <textarea
              className="admin-textarea"
              id="details"
              name="details"
              rows={3}
              value={draft.details}
              onChange={(event) => update("details", event.target.value)}
              placeholder="100% organic cotton&#10;Pre-shrunk"
            />
          </div>

          <div className="admin-form-grid" style={{ marginTop: 14 }}>
            <div className="admin-field">
              <label className="admin-label" htmlFor="colors">
                Colors (comma separated)
              </label>
              <input
                className="admin-input"
                id="colors"
                name="colors"
                value={draft.colors}
                onChange={(event) => update("colors", event.target.value)}
                placeholder="White, Charcoal"
              />
            </div>
            <div className="admin-field">
              <label className="admin-label" htmlFor="sizes">
                Sizes (comma separated)
              </label>
              <input
                className="admin-input"
                id="sizes"
                name="sizes"
                value={draft.sizes}
                onChange={(event) => update("sizes", event.target.value)}
                placeholder="S, M, L"
              />
            </div>
          </div>

          <div className="admin-field" style={{ marginTop: 14 }}>
            <label className="admin-label" htmlFor="tags">
              Tags (comma separated)
            </label>
            <input
              className="admin-input"
              id="tags"
              name="tags"
              value={draft.tags}
              onChange={(event) => update("tags", event.target.value)}
              placeholder="new, best-seller"
            />
          </div>
        </fieldset>

        <div className="admin-actions-row">
          <SubmitButton pendingLabel="Saving product…">
            {product ? "Save changes" : "Create product"}
          </SubmitButton>
          <Link href="/admin/products" className="admin-btn admin-btn--ghost">
            Cancel
          </Link>
        </div>
      </div>

      <aside className="admin-editor-preview" aria-label="Live storefront preview">
        <div className="admin-preview">
          <div className="admin-preview-media">
            <ImageFrame
              image={getProductImage({ name: draft.name || "Untitled product" })}
              decorative
            />
          </div>
          <div className="admin-preview-body">
            <p className="admin-preview-cat">{categoryName || "Uncategorised"}</p>
            <h2 className="admin-preview-name">{draft.name || "Untitled product"}</h2>
            <p className="admin-preview-desc">
              {draft.shortDescription || "Your short description appears here as you type."}
            </p>
            <div className="admin-preview-row">
              <span className="admin-preview-price">{currency(price)}</span>
              <span className="admin-quiet">{stock} in stock</span>
            </div>
            <div className="admin-preview-tags">
              {draft.featured && <span className="admin-chip admin-chip--accent">Featured</span>}
              {draft.compareAtPrice && <span className="admin-chip">Sale</span>}
              {draft.tags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean)
                .slice(0, 3)
                .map((tag) => (
                  <span key={tag} className="admin-chip">
                    {tag}
                  </span>
                ))}
            </div>
          </div>
        </div>
        <p className="admin-quiet">
          This preview mirrors the product card. Images are supplied by the central image helper.
        </p>
      </aside>
    </form>
  );
}
