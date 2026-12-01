import { siteDescription, siteName, siteUrl } from "@/lib/seo";

export const dynamic = "force-static";


export function GET() {
  const content = `# ${siteName}

> ${siteDescription}

${siteName} is a web-based invoicing app for freelancers and small businesses. Users can add business and client details, line items, tax, discount, currency, notes, and payment links. Invoices can be downloaded as PNG images or emailed as PDF files. Signed-in users can save invoices, record payments, track balances, and issue corrections.

## Key pages

- [Home](${siteUrl}/): Create and send professional invoices in minutes. Covers how it works, features, a sample invoice, and pricing.
- [Free invoice demo](${siteUrl}/demo): Create one invoice without signing in.

## Common questions

- Is ${siteName} free? Yes. Creating, downloading, and emailing invoices is free, and no credit card is required.
- Can invoices be customized? Yes. Business details, client details, line items, tax, discount, currency, notes, and terms are editable.
- Can invoices be sent by email? Yes. Open a saved invoice and choose Email as PDF, or download a PNG and share it manually.
- Can payments be tracked? Yes. Record full or partial payments and see the remaining balance.

## Documentation

- [GitHub repository](https://github.com/tusharui/invoicer)
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
