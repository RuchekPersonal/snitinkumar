import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// AI search and assistant crawlers, named so they are welcomed explicitly. A crawler that matches
// a named group ignores the "*" group, so each one gets the same allow/disallow lists.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  // /api/img and /api/site-img stay crawlable so link previews (WhatsApp, Facebook) can fetch product images.
  const allow = ["/", "/api/img/", "/api/site-img/"];
  const disallow = ["/api/", "/admin", "/account", "/enquiry"];
  return {
    rules: [{ userAgent: "*", allow, disallow }, { userAgent: AI_CRAWLERS, allow, disallow }],
    sitemap: `${siteUrl().origin}/sitemap.xml`,
  };
}
