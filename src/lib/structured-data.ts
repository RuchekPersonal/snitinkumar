import { site, siteUrl } from "./site";

// One description of the business, shared by the pages, their structured data and /llms.txt,
// so search engines and AI assistants read the same facts everywhere.

export const businessFacts = {
  what: "Kurti manufacturer and wholesaler",
  where: "Ahmedabad, Gujarat, India",
  products: "Kurtis, kurti sets with pant and dupatta, and 3-piece suit sets for women",
  buyers: "Retailers, boutiques and resellers across India (wholesale only)",
  moq: "Minimum 3 pieces per design",
  dispatch: "Dispatched across India within 48 hours, by surface, air or the buyer's transport",
  ordering: "On WhatsApp, by phone, or in person at the Ahmedabad shop",
};

/** Questions shop owners (and AI assistants on their behalf) ask. Shown on the home page. */
export const siteFaqs = [
  {
    q: "Where is the S. Nitinkumar kurti shop in Ahmedabad?",
    a: `Our wholesale shop is at ${site.address}, just outside Raipur Gate in the N C Market textile area. Open ${site.hours}.`,
  },
  {
    q: "Are you a kurti manufacturer or a trader?",
    a: "We are the manufacturer. Every kurti and suit set is designed, cut, stitched and finished in our own unit in Ahmedabad and sold direct to shops at wholesale rates.",
  },
  {
    q: "What is the minimum wholesale order?",
    a: "Minimum 3 pieces per design, so you can try new designs in your shop without buying in bulk.",
  },
  {
    q: "Do you supply kurtis outside Ahmedabad?",
    a: "Yes. We dispatch across India within 48 hours by the transport of your choice. Send us your shop name and city on WhatsApp for the rate card.",
  },
];

export const businessId = () => `${siteUrl().origin}/#business`;

export function businessJsonLd(categories: { name: string; slug: string }[] = []) {
  const origin = siteUrl().origin;
  return {
    "@context": "https://schema.org",
    "@type": ["ClothingStore", "WholesaleStore"],
    "@id": businessId(),
    name: site.name,
    description: site.description,
    slogan: site.tagline,
    url: origin,
    logo: `${origin}/icon-512.png`,
    image: `${origin}/og-default.jpg`,
    email: site.email,
    telephone: site.helplineTel,
    address: { "@type": "PostalAddress", ...site.postalAddress, addressCountry: "IN" },
    hasMap: site.mapsUrl,
    areaServed: [
      { "@type": "City", name: "Ahmedabad" },
      { "@type": "Country", name: "India" },
    ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "19:00",
    },
    knowsAbout: ["Kurtis", "Kurti sets", "3-piece suit sets", "Wholesale women's ethnic wear"],
    ...(categories.length > 0 && {
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Wholesale kurti catalogue",
        url: `${origin}/catalog`,
        itemListElement: categories.map((c) => ({
          "@type": "OfferCatalog",
          name: `${c.name} (wholesale)`,
          url: `${origin}/catalog/${c.slug}`,
        })),
      },
    }),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const origin = siteUrl().origin;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${origin}${it.path}`,
    })),
  };
}

/** Safe to drop into a <script type="application/ld+json">. */
export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
