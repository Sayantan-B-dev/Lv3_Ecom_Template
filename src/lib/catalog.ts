import { dataFile, readJsonFile } from "@/lib/data/json-file";
import type {
  Announcement,
  CatalogQuery,
  Category,
  Paginated,
  Product,
  SortKey,
} from "@/lib/types";

const productsFile = dataFile("products.json");
const categoriesFile = dataFile("categories.json");
const announcementsFile = dataFile("announcements.json");

export function getCategories(): Category[] {
  return readJsonFile<Category[]>(categoriesFile, []);
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((category) => category.slug === slug);
}

export function getProducts(): Product[] {
  return readJsonFile<Product[]>(productsFile, []);
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((product) => product.slug === slug);
}

export function getFeatured(count = 6): Product[] {
  return getProducts()
    .filter((product) => product.featured)
    .slice(0, count);
}

export function getRelated(product: Product, count = 4): Product[] {
  const products = getProducts();
  return products
    .filter((item) => item.slug !== product.slug && item.categorySlug === product.categorySlug)
    .concat(
      products.filter(
        (item) => item.slug !== product.slug && item.categorySlug !== product.categorySlug,
      ),
    )
    .slice(0, count);
}

export function getAnnouncements(): Announcement[] {
  return readJsonFile<Announcement[]>(announcementsFile, []);
}

function applySort(items: Product[], sort: SortKey): Product[] {
  const copy = [...items];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    case "newest":
      return copy.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    case "name":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

export function queryCatalog(query: CatalogQuery): Paginated<Product> {
  const perPage = query.perPage ?? 9;
  const page = Math.max(1, query.page ?? 1);
  const sort: SortKey = query.sort ?? "featured";
  const products = getProducts();

  let items = [...products];

  if (query.slugs && query.slugs.length > 0) {
    const wanted = new Set(query.slugs);
    items = items.filter((product) => wanted.has(product.slug));
  }
  if (query.category) {
    items = items.filter((product) => product.categorySlug === query.category);
  }
  if (query.q) {
    const needle = query.q.toLowerCase();
    items = items.filter((product) =>
      [product.name, product.shortDescription, product.description, product.categorySlug, ...product.tags]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }
  if (query.minPrice !== undefined) items = items.filter((product) => product.price >= query.minPrice!);
  if (query.maxPrice !== undefined) items = items.filter((product) => product.price <= query.maxPrice!);
  if (query.minRating !== undefined) items = items.filter((product) => product.rating >= query.minRating!);

  items = applySort(items, sort);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;

  return {
    items: items.slice(start, start + perPage),
    total,
    page: safePage,
    perPage,
    totalPages,
  };
}
