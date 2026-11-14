"use client";

import { useEffect, useMemo, useSyncExternalStore, useState } from "react";
import type { Product } from "@/lib/types";

const productCache = new Map<string, Product>();
const listeners = new Set<() => void>();
let cacheVersion = 0;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getVersion() {
  return cacheVersion;
}

function getServerVersion() {
  return 0;
}

function storeProducts(products: Product[]) {
  for (const product of products) {
    productCache.set(product.slug, product);
  }
  cacheVersion += 1;
  for (const listener of listeners) listener();
}

function readCached(slugs: string[]): Product[] {
  return slugs
    .map((slug) => productCache.get(slug))
    .filter((product): product is Product => Boolean(product));
}

interface ProductsState {
  products: Product[];
  loading: boolean;
  error: string | null;
}

interface LoadFailure {
  key: string;
  message: string;
}

export function useProductsBySlug(slugs: string[]): ProductsState {
  const key = useMemo(
    () => Array.from(new Set(slugs.filter(Boolean))).sort().join(","),
    [slugs],
  );
  const requested = useMemo(() => (key ? key.split(",") : []), [key]);
  const [failure, setFailure] = useState<LoadFailure | null>(null);

  useSyncExternalStore(subscribe, getVersion, getServerVersion);

  const products = readCached(requested);
  const missing = requested.filter((slug) => !productCache.has(slug));
  const error =
    missing.length > 0 && failure?.key === key ? failure.message : null;

  useEffect(() => {
    const unresolved = requested.filter((slug) => !productCache.has(slug));
    if (unresolved.length === 0) return;

    const controller = new AbortController();

    fetch(`/api/products?slugs=${encodeURIComponent(unresolved.join(","))}&perPage=200`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Could not load products.");
        }
        const data = (await response.json()) as { items?: Product[] };
        storeProducts(data.items ?? []);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFailure({
          key,
          message: error instanceof Error ? error.message : "Could not load products.",
        });
      });

    return () => controller.abort();
  }, [requested, key]);

  return {
    products,
    loading: missing.length > 0 && !error,
    error,
  };
}
