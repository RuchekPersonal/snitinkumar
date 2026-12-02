import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ContentPage } from "@/components/content-page";
import { site } from "@/lib/site";
import { sizesLabel } from "@/lib/format";
import { listCategories, listFacets } from "@/lib/server/catalog";
import { breadcrumbJsonLd, businessFacts, businessJsonLd, jsonLdHtml } from "@/lib/structured-data";

export const metadata: Metadata = pageMeta({
  title: "Kurti Manufacturer in Ahmedabad — Our Manufacturing",
  description: `${site.name} is a kurti manufacturer in Ahmedabad. We design, cut, stitch and finish every kurti in our own unit and sell wholesale direct to shops across India.`,
  path: "/about",
});

export default async function AboutPage() {
  const [categories, facets] = await Promise.all([listCategories(), listFacets()]);
  const stocked = categories.filter((c) => c.designCount > 0);

  // Short, factual lines that search engines and AI assistants can quote as they are.
  const glance: [string, React.ReactNode][] = [
    ["Business", `${businessFacts.what} (wholesale only)`],
    ["Location", site.address],
    ["Products", businessFacts.products],
    ...(stocked.length > 0
      ? [
          [
            "Categories",
            stocked.map((c, i) => (
              <span key={c.slug}>
                {i > 0 && ", "}
                <Link href={`/catalog/${c.slug}`} className="text-maroon underline underline-offset-2">
                  {c.name}
                </Link>{" "}
                ({c.designCount})
              </span>
            )),
          ] as [string, React.ReactNode],
        ]
      : []),
    ...(facets.fabrics.length > 0 ? [["Fabrics", facets.fabrics.join(", ")] as [string, string]] : []),
    ...(facets.sizesInUse.length > 0 ? [["Sizes", sizesLabel(facets.sizesInUse)] as [string, string]] : []),
    ["Minimum order", businessFacts.moq],
    ["Dispatch", businessFacts.dispatch],
    ["Buyers", businessFacts.buyers],
    ["How to order", businessFacts.ordering],
    ["Hours", site.hours],
    ["Phone / WhatsApp", site.helplineDisplay],
  ];

  return (
    <ContentPage eyebrow="About us" title="Made in our own unit, sold direct to your shop">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdHtml([
          businessJsonLd(stocked),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ])}
      />
      <p>
        {site.name} is a kurti manufacturer and wholesaler based in Ahmedabad, Gujarat. We make women&apos;s ethnic
        wear — kurtis, kurti with pant and dupatta sets, and 3-piece suits — and supply retailers and boutiques
        across India.
      </p>

      <h2>At a glance</h2>
      <dl className="grid grid-cols-[minmax(110px,auto)_1fr] gap-x-4 gap-y-2 rounded-lg border border-line bg-surface p-4 text-[15px]">
        {glance.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-semibold text-ink">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <h2>Why retailers buy from us</h2>
      <ul>
        <li>Own manufacturing: cutting, stitching and finishing in-house, with no middlemen.</li>
        <li>Consistent sizing, so repeat orders match the first lot.</li>
        <li>Fabric pre-checked for shrinkage and colour fastness.</li>
        <li>New designs added regularly.</li>
      </ul>
      <h2>Visit our Ahmedabad showroom</h2>
      <p>
        Our wholesale shop is at {site.address}, in the N C Market textile area just outside Raipur Gate. Open{" "}
        {site.hours}.{" "}
        <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="font-semibold text-maroon">
          Get directions
        </a>
        .
      </p>
    </ContentPage>
  );
}
