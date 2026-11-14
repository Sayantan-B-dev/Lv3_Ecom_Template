import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ui from "ui";
import { getProduct } from "@/lib/catalog";

const Page = ui.pages.ProductDetail;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default Page;
