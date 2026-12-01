import { faqs } from "@/lib/faqs";

// Private env var (no NEXT_PUBLIC_ prefix) — only server code reads this.
// Falls back to the production domain if SITE_URL is not set.
const resolvedSiteUrl =
  process.env.SITE_URL ??
  "https://invoicer-ashy-gamma.vercel.app";

export const siteUrl = resolvedSiteUrl.replace(/\/$/, "");

export const siteName = "Invoicer";

export const siteDescription =
  "Invoicer is a free online invoicing tool for freelancers and small businesses. Create professional invoices in minutes, download them as PNG or email them as PDF, add payment links, and track payments in one place.";

/**
 * JSON-LD structured data for the landing page.
 * Grouping WebSite, Organization, SoftwareApplication and FAQPage under one
 * @graph gives both search crawlers and LLM retrievers explicit, typed facts.
 */
export function getStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: siteName,
        description: siteDescription,
        inLanguage: "en",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: siteName,
        url: siteUrl,
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#software`,
        name: siteName,
        url: siteUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description: siteDescription,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          description: "Create, download, and email invoices for free.",
        },
        featureList: [
          "Free invoice generator",
          "PNG and PDF invoices",
          "Live tax and discount totals",
          "Payment links",
          "Payment and balance tracking",
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
