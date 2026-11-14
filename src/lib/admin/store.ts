import { dataFile, readJsonFile, writeJsonFile } from "@/lib/data/json-file";
import type { Announcement, Category, Product } from "@/lib/types";

const productsFile = dataFile("products.json");
const categoriesFile = dataFile("categories.json");
const announcementsFile = dataFile("announcements.json");

export function listProducts(): Product[] {
  return readJsonFile<Product[]>(productsFile, []);
}

export function saveProducts(items: Product[]): void {
  writeJsonFile(productsFile, items);
}

export function listCategories(): Category[] {
  return readJsonFile<Category[]>(categoriesFile, []);
}

export function saveCategories(items: Category[]): void {
  writeJsonFile(categoriesFile, items);
}

export function listAnnouncements(): Announcement[] {
  return readJsonFile<Announcement[]>(announcementsFile, []);
}

export function saveAnnouncements(items: Announcement[]): void {
  writeJsonFile(announcementsFile, items);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function splitList(value: string | undefined): string[] {
  return (value ?? "")
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}
