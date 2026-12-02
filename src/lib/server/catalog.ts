import "server-only";
import { unstable_cache } from "next/cache";
import type { CatalogItem, Category, ProductCard, ProductDetail, Viewer } from "@/lib/types";
import { canSeePrices } from "./session";
import { db } from "./db";

// Repository for storefront reads. Every function maps rows to DTOs and drops price
// fields unless the viewer may see them, so pages cannot leak rates by accident.
//
// The visible catalogue (a few hundred designs, no image bytes) is loaded once and cached
// on the server under the "catalog" tag. The catalogue page sends it to the browser once and
// filters there. Admin saves call revalidateTag("catalog") so changes show immediately.

export const CATALOG_TAG = "catalog";

interface ProductRow {
  id: string;
  code: string;
  name: string;
  categorySlug: string;
  fabric: string;
  colour: string;
  description: string;
  work: string;
  lengthIn: number | null;
  setIncludes: string;
  washCare: string;
  ratePaise: number;
  moq: number;
  stockPcs: number;
  sizes: string[];
  isTrending: boolean;
  isNew: boolean;
  popularity: number;
  createdAt: string;
  updatedAt: string;
  imageIds: string[];
  colours: string[]; // available colourways, primary first
}

interface CategoryRow {
  slug: string;
  name: string;
  short_name: string;
  description: string;
  show_on_home: boolean;
  cover_image_id: string | null;
}

interface Snapshot {
  products: ProductRow[];
  categories: CategoryRow[];
  fabrics: string[];
  colours: string[];
  colourHex: Record<string, string | null>;
  sizes: string[];
}

async function fetchSnapshot(): Promise<Snapshot> {
  const client = db();
  const [products, categories, fabrics, colours, sizes] = await Promise.all([
    client
      .from("product_catalog")
      .select(
        "id, code, name, description, work, length_in, set_includes, wash_care, rate_paise, moq, stock_pcs, is_trending, is_new, popularity, created_at, updated_at, category_slug, fabric, colour, sizes, image_ids, colours",
      )
      .eq("is_visible", true),
    client
      .from("categories")
      .select("slug, name, short_name, description, show_on_home, cover_image_id")
      .eq("is_visible", true)
      .order("sort_order"),
    client.from("fabrics").select("name").order("sort_order"),
    client.from("colours").select("name, hex").order("sort_order"),
    client.from("sizes").select("label").order("sort_order"),
  ]);
  for (const r of [products, categories, fabrics, colours, sizes]) {
    if (r.error) throw new Error(`catalog load failed: ${r.error.message}`);
  }

  return {
    products: products.data!.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      categorySlug: p.category_slug,
      fabric: p.fabric,
      colour: p.colour,
      description: p.description,
      work: p.work,
      lengthIn: p.length_in,
      setIncludes: p.set_includes,
      washCare: p.wash_care,
      ratePaise: p.rate_paise,
      moq: p.moq,
      stockPcs: p.stock_pcs,
      sizes: p.sizes,
      isTrending: p.is_trending,
      isNew: p.is_new,
      popularity: p.popularity,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
      imageIds: p.image_ids,
      colours: p.colours?.length ? p.colours : [p.colour],
    })),
    categories: categories.data!,
    fabrics: fabrics.data!.map((f) => f.name),
    colours: colours.data!.map((c) => c.name),
    colourHex: Object.fromEntries(colours.data!.map((c) => [c.name, c.hex])),
    sizes: sizes.data!.map((s) => s.label),
  };
}

const snapshot = unstable_cache(fetchSnapshot, ["catalog-snapshot-v3"], {
  revalidate: 300,
  tags: [CATALOG_TAG],
});

// Marked new in admin; stays new until unticked.
const isNew = (p: ProductRow) => p.isNew;

function toCard(p: ProductRow, snap: Snapshot, viewer: Viewer): ProductCard {
  const card: ProductCard = {
    code: p.code,
    name: p.name,
    categorySlug: p.categorySlug,
    categoryName: snap.categories.find((c) => c.slug === p.categorySlug)?.name ?? "",
    fabric: p.fabric,
    colour: p.colour,
    sizes: p.sizes,
    moq: p.moq,
    inStock: p.stockPcs > 0,
    isNew: isNew(p),
    coverImageId: p.imageIds[0] ?? null,
  };
  if (canSeePrices(viewer.role)) card.ratePaise = p.ratePaise;
  return card;
}

// Products in hidden categories are not shown anywhere on the storefront.
const live = (snap: Snapshot) => snap.products.filter((p) => snap.categories.some((c) => c.slug === p.categorySlug));

export async function listCategories(): Promise<Category[]> {
  const snap = await snapshot();
  const products = live(snap);
  return snap.categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    shortName: c.short_name,
    description: c.description,
    showOnHome: c.show_on_home,
    coverImageId: c.cover_image_id,
    designCount: products.filter((p) => p.categorySlug === c.slug).length,
  }));
}

export async function getCategory(slug: string): Promise<Category | null> {
  return (await listCategories()).find((c) => c.slug === slug) ?? null;
}

export async function listFacets() {
  const snap = await snapshot();
  const products = live(snap);
  return {
    fabrics: snap.fabrics.filter((f) => products.some((p) => p.fabric === f)),
    colours: snap.colours.filter((c) => products.some((p) => p.colours.includes(c))),
    sizes: snap.sizes,
    sizesInUse: snap.sizes.filter((s) => products.some((p) => p.sizes.includes(s))),
    totalDesigns: products.length,
    newCount: products.filter(isNew).length,
  };
}

/** Every visible design as a filterable card; the catalogue page filters these in the browser. */
export async function listCatalogItems(viewer: Viewer): Promise<CatalogItem[]> {
  const snap = await snapshot();
  return live(snap).map((p) => ({
    ...toCard(p, snap, viewer),
    colours: p.colours,
    work: p.work,
    popularity: p.popularity,
    createdAt: p.createdAt,
  }));
}

export async function listTrending(viewer: Viewer, limit = 8): Promise<ProductCard[]> {
  const snap = await snapshot();
  return live(snap)
    .filter((p) => p.isTrending)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, limit)
    .map((p) => toCard(p, snap, viewer));
}

export async function getProduct(code: string, viewer: Viewer): Promise<ProductDetail | null> {
  const snap = await snapshot();
  const p = live(snap).find((r) => r.code.toLowerCase() === code.toLowerCase());
  if (!p) return null;
  return {
    ...toCard(p, snap, viewer),
    description: p.description,
    work: p.work,
    lengthIn: p.lengthIn,
    setIncludes: p.setIncludes,
    washCare: p.washCare,
    imageIds: p.imageIds,
    availableColours: p.colours.map((name) => ({ name, hex: snap.colourHex[name] ?? null })),
  };
}

export async function getProductsByCodes(codes: string[], viewer: Viewer): Promise<ProductCard[]> {
  const snap = await snapshot();
  const wanted = new Set(codes.map((c) => c.toUpperCase()));
  return live(snap)
    .filter((p) => wanted.has(p.code))
    .map((p) => toCard(p, snap, viewer));
}

/** Internal: ids and current rates for enquiry snapshots. Never returned to the browser. */
export async function getEnquiryProducts(codes: string[]) {
  const snap = await snapshot();
  const wanted = new Set(codes.map((c) => c.toUpperCase()));
  return live(snap)
    .filter((p) => wanted.has(p.code))
    .map((p) => ({ id: p.id, code: p.code, name: p.name, ratePaise: p.ratePaise, moq: p.moq, sizes: p.sizes }));
}

export async function listRelated(code: string, viewer: Viewer, limit = 4): Promise<ProductCard[]> {
  const snap = await snapshot();
  const products = live(snap);
  const p = products.find((r) => r.code === code);
  if (!p) return [];
  return products
    .filter((r) => r.categorySlug === p.categorySlug && r.code !== code)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, limit)
    .map((r) => toCard(r, snap, viewer));
}

/** Exact product-code match for search: any code as typed ("KT-22", "kt 22"), or SN shorthand ("sn101", "101"). */
export async function findByExactCode(q: string): Promise<string | null> {
  const typed = q.trim().replace(/\s+/g, "-").toUpperCase();
  const m = typed.match(/^(?:SN)?-?(\d{3,})$/);
  const candidates = m ? [typed, `SN-${m[1]}`] : [typed];
  const snap = await snapshot();
  const codes = new Set(live(snap).map((p) => p.code));
  return candidates.find((c) => codes.has(c)) ?? null;
}

export async function listAllProductCodes(): Promise<{ code: string; updatedAt: string }[]> {
  const snap = await snapshot();
  return live(snap).map((p) => ({ code: p.code, updatedAt: p.updatedAt }));
}

/** Internal: every live design with id, rate and stock, for the admin order form. Never sent to retailers. */
export async function listOrderableProducts() {
  const snap = await snapshot();
  return live(snap).map((p) => ({
    id: p.id,
    code: p.code,
    name: p.name,
    categorySlug: p.categorySlug,
    categoryName: snap.categories.find((c) => c.slug === p.categorySlug)?.name ?? "",
    fabric: p.fabric,
    ratePaise: p.ratePaise,
    stockPcs: p.stockPcs,
    sizes: p.sizes,
    coverImageId: p.imageIds[0] ?? null,
    isNew: isNew(p),
    createdAt: p.createdAt,
  }));
}
