"use client";

import { useProductsBySlug } from "@/lib/use-products";
import { useStore } from "@/lib/store-context";
import { ProductGrid } from "@/ui/shared/components/ProductCard";
import { EmptyState, ErrorState, LoadingGrid } from "@/ui/shared/components/States";

export function WishlistPage() {
  const { wishlist } = useStore();
  const { products, loading, error } = useProductsBySlug(wishlist);

  return (
    <div className="container" style={{ paddingTop: "1rem" }}>
      <h1>Wishlist</h1>
      <p style={{ color: "var(--color-text-secondary)" }}>Mock wishlist stored in your browser.</p>
      {loading ? (
        <LoadingGrid count={Math.min(wishlist.length, 4)} />
      ) : error ? (
        <ErrorState title="Could not load saved items" detail={error} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No saved items"
          detail="Tap the heart on any product to save it here."
          actionLabel="Browse products"
          actionHref="/products"
        />
      ) : (
        <ProductGrid items={products} />
      )}
    </div>
  );
}
