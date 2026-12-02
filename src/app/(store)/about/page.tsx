import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ContentPage } from "@/components/content-page";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Kurti Manufacturer in Ahmedabad — Our Manufacturing",
  description: `${site.name} is a kurti manufacturer in Ahmedabad. We design, cut, stitch and finish every kurti in our own unit and sell wholesale direct to shops across India.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <ContentPage eyebrow="About us" title="Made in our own unit, sold direct to your shop">
      <p>
        {site.name} is a kurti manufacturer and wholesaler based in Ahmedabad, Gujarat. We make women&apos;s ethnic
        wear — kurtis, kurti with pant and dupatta sets, and 3-piece suits — and supply retailers and boutiques
        across India.
      </p>
      <h2>Why retailers buy from us</h2>
      <ul>
        <li>Own manufacturing: cutting, stitching and finishing in-house, with no middlemen.</li>
        <li>Consistent sizing, so repeat orders match the first lot.</li>
        <li>Fabric pre-checked for shrinkage and colour fastness.</li>
        <li>New designs added regularly.</li>
      </ul>
      <h2>Visit our Ahmedabad showroom</h2>
      <p>
        Our wholesale shop is at {site.address}, in the N C Market textile area just outside Raipur Gate. Open {site.hours}.
      </p>
    </ContentPage>
  );
}
