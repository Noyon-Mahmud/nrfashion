import type { Metadata } from "next";
import { RowDataPacket } from "mysql2/promise";
import { ensureDbReady, mapProductRow } from "@/lib/db";
import {
  DEFAULT_STORE_PRODUCTS,
  findProductBySlug,
  getProductSlug,
  resolveProductPricing,
  StoreProduct,
} from "@/lib/storeData";
import StorefrontClient from "@/components/storefront/StorefrontClient";

export const dynamic = "force-dynamic";

const SITE_URL = "https://nrfashion.com.bd";

async function loadAllProducts(): Promise<StoreProduct[]> {
  try {
    const pool = await ensureDbReady();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM products ORDER BY sort_order ASC, id ASC"
    );
    return rows.length > 0 ? rows.map(mapProductRow) : DEFAULT_STORE_PRODUCTS;
  } catch {
    return DEFAULT_STORE_PRODUCTS;
  }
}

function stripHtml(html?: string): string {
  if (!html) return "";
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await loadAllProducts();
  const product = findProductBySlug(products, slug);

  if (!product) {
    return {
      title: "Product Not Found | NR Fashion Bangladesh",
      description: "Explore luxury modest wear, Malaysian hijabs, khimars, abayas & 3-pieces at NR Fashion Bangladesh.",
    };
  }

  const { finalPrice, regularPrice, discountPercent } = resolveProductPricing(
    product,
    product.colors[0]?.name,
    product.sizes[0]
  );
  const canonicalSlug = getProductSlug(product);
  const canonicalUrl = `${SITE_URL}/product/${canonicalSlug}`;
  const cleanDesc = stripHtml(product.description);
  const metaDescription =
    cleanDesc.length > 20
      ? cleanDesc.slice(0, 158)
      : `Buy ${product.name} (SKU: ${product.id}) at ৳${finalPrice.toLocaleString()}${
          regularPrice ? ` (Regular ৳${regularPrice.toLocaleString()}, ${discountPercent}% OFF)` : ""
        }. ${product.fabric} — Express COD across Bangladesh from NR Fashion.`;

  const absImage = product.image.startsWith("http")
    ? product.image
    : `${SITE_URL}${product.image.startsWith("/") ? "" : "/"}${product.image}`;

  return {
    title: `${product.name} (SKU: ${product.id}) | ৳${finalPrice.toLocaleString()} — NR Fashion`,
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${product.name} — ৳${finalPrice.toLocaleString()}${discountPercent > 0 ? ` (${discountPercent}% OFF)` : ""}`,
      description: metaDescription,
      url: canonicalUrl,
      siteName: "NR Fashion Bangladesh",
      type: "website",
      images: [
        {
          url: absImage,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | NR Fashion`,
      description: metaDescription,
      images: [absImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await loadAllProducts();
  const product = findProductBySlug(products, slug);

  const jsonLd = product
    ? (() => {
        const { finalPrice } = resolveProductPricing(
          product,
          product.colors[0]?.name,
          product.sizes[0]
        );
        const absImage = product.image.startsWith("http")
          ? product.image
          : `${SITE_URL}${product.image.startsWith("/") ? "" : "/"}${product.image}`;
        return {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          sku: product.id,
          category: product.category,
          material: product.fabric,
          image: [
            absImage,
            ...(product.images || []).map((img) =>
              img.startsWith("http") ? img : `${SITE_URL}${img.startsWith("/") ? "" : "/"}${img}`
            ),
          ],
          description:
            stripHtml(product.description).slice(0, 300) ||
            `${product.name} crafted from ${product.fabric} by NR Fashion Bangladesh.`,
          brand: {
            "@type": "Brand",
            name: "NR Fashion",
          },
          offers: {
            "@type": "Offer",
            url: `${SITE_URL}/product/${getProductSlug(product)}`,
            priceCurrency: "BDT",
            price: finalPrice,
            availability:
              product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        };
      })()
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <StorefrontClient initialProductSlug={slug} initialProducts={products} />
    </>
  );
}
