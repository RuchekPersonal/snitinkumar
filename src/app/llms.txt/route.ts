import { site, siteUrl } from "@/lib/site";
import { sizesLabel } from "@/lib/format";
import { listCategories, listFacets } from "@/lib/server/catalog";
import { businessFacts, siteFaqs } from "@/lib/structured-data";

// A plain-text summary of the business for AI assistants (the llms.txt convention).
// Built on request (data is cached), like the sitemap.
export const dynamic = "force-dynamic";

export async function GET() {
  const base = siteUrl().origin;
  const [categories, facets] = await Promise.all([listCategories(), listFacets()]);
  const stocked = categories.filter((c) => c.designCount > 0);

  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.name} is a ${businessFacts.what.toLowerCase()} in ${businessFacts.where}. It makes kurtis, kurti sets and 3-piece suit sets in its own unit and sells them wholesale to retailers and boutiques across India.`,
    "",
    "## Key facts",
    "",
    `- Business: ${businessFacts.what} (wholesale only, not retail)`,
    `- Address: ${site.address}`,
    `- Area: N C Market textile area, just outside Raipur Gate, Ahmedabad`,
    `- Hours: ${site.hours}`,
    `- Phone / WhatsApp: ${site.helplineDisplay}`,
    `- Email: ${site.email}`,
    `- Products: ${businessFacts.products}`,
    ...(facets.fabrics.length ? [`- Fabrics: ${facets.fabrics.join(", ")}`] : []),
    ...(facets.sizesInUse.length ? [`- Sizes: ${sizesLabel(facets.sizesInUse)}`] : []),
    `- Designs in the catalogue: ${facets.totalDesigns}`,
    `- Minimum order: ${businessFacts.moq}`,
    `- Dispatch: ${businessFacts.dispatch}`,
    `- How to order: ${businessFacts.ordering}`,
    `- Wholesale rates: sent on WhatsApp on request`,
    "",
    "## Catalogue",
    "",
    `- [All designs](${base}/catalog): the full wholesale kurti catalogue`,
    ...stocked.map((c) => `- [${c.name}](${base}/catalog/${c.slug}): ${c.designCount} designs${c.description ? `. ${c.description}` : ""}`),
    `- [New arrivals](${base}/new-arrivals): the latest designs`,
    "",
    "## Frequently asked questions",
    "",
    ...siteFaqs.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Pages",
    "",
    `- [Home](${base}/)`,
    `- [About ${site.name}](${base}/about): manufacturing and business facts`,
    `- [Contact](${base}/contact): address, phone and WhatsApp`,
    `- [Terms](${base}/terms)`,
    `- [Map](${site.mapsUrl})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
