"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveCategoryAction, type FormState } from "@/app/(admin)/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import type { Category } from "@/lib/types";

export function CategoryForm({ category }: { category?: Category }) {
  const [state, formAction] = useActionState<FormState, FormData>(saveCategoryAction, null);
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [tagline, setTagline] = useState(category?.tagline ?? "");
  const [description, setDescription] = useState(category?.description ?? "");

  return (
    <form action={formAction} className="admin-editor">
      <input type="hidden" name="originalSlug" value={category?.slug ?? ""} />

      <div className="admin-form">
        {state?.error && (
          <div className="admin-notice admin-notice--error" role="alert">
            <p>{state.error}</p>
          </div>
        )}

        <fieldset className="admin-form-section">
          <legend className="admin-form-legend">Department</legend>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label" htmlFor="name">
                Name
              </label>
              <input
                className="admin-input"
                id="name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                minLength={2}
                maxLength={80}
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
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="auto-from-name"
                maxLength={80}
              />
              <p className="admin-quiet">Leave blank to generate from the name.</p>
              {state?.fieldErrors?.slug && (
                <p className="admin-field-error" role="alert">{state.fieldErrors.slug}</p>
              )}
            </div>
          </div>

          <div className="admin-field" style={{ marginTop: 14 }}>
            <label className="admin-label" htmlFor="tagline">
              Tagline
            </label>
            <input
              className="admin-input"
              id="tagline"
              name="tagline"
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
              required
              minLength={3}
              maxLength={140}
            />
            {state?.fieldErrors?.tagline && (
              <p className="admin-field-error" role="alert">{state.fieldErrors.tagline}</p>
            )}
          </div>

          <div className="admin-field" style={{ marginTop: 14 }}>
            <label className="admin-label" htmlFor="description">
              Description
            </label>
            <textarea
              className="admin-textarea"
              id="description"
              name="description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              minLength={6}
              maxLength={600}
            />
            {state?.fieldErrors?.description && (
              <p className="admin-field-error" role="alert">{state.fieldErrors.description}</p>
            )}
          </div>
        </fieldset>

        <div className="admin-actions-row">
          <SubmitButton pendingLabel="Saving category…">
            {category ? "Save changes" : "Create category"}
          </SubmitButton>
          <Link href="/admin/categories" className="admin-btn admin-btn--ghost">
            Cancel
          </Link>
        </div>
      </div>

      <aside className="admin-editor-preview" aria-label="Category preview">
        <div className="admin-category-card">
          <div className="admin-category-head">
            <h2 className="admin-category-name">{name || "Untitled department"}</h2>
            <span className="admin-category-count">Preview</span>
          </div>
          <p className="admin-category-tagline">
            {tagline || "A short tagline appears here."}
          </p>
          <p className="admin-quiet">
            {description || "The category description appears on the department page."}
          </p>
        </div>
        <p className="admin-quiet">
          Renaming a slug moves every product in this department to the new URL.
        </p>
      </aside>
    </form>
  );
}
