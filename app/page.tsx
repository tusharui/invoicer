import { GetStartedButton } from "@/components/get-started-button";
import { InvoicePreview } from "@/components/invoice-preview";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Features } from "@/components/landing/features";
import { SampleInvoice } from "@/components/landing/sample-invoice";
import { Faq } from "@/components/landing/faq";
import { SiteFooter } from "@/components/landing/site-footer";
import { getStructuredData } from "@/lib/seo";

export default function Home() {
  return (
    <div className="bg-white text-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getStructuredData()) }}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-5 pt-20 pb-16 sm:px-8 sm:pt-28 lg:pt-32">
        <div className="grid w-full items-start gap-14 lg:grid-cols-2 lg:gap-16">
          {/* Copy */}
          <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <h1
              className="hero-reveal text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.045em] text-black sm:text-5xl lg:text-6xl"
              style={{ animationDelay: "50ms" }}
            >
              Create and Send Professional Invoices in Minutes
            </h1>

            <p
              className="hero-reveal mt-6 max-w-xl text-pretty text-base leading-7 text-zinc-600 sm:text-xl sm:leading-8"
              style={{ animationDelay: "100ms" }}
            >
              Invoicer is a free online invoicing tool for freelancers and small
              businesses. Create a professional invoice in minutes, download it
              as a PNG or email it as a PDF, and track payments in one place. No
              credit card or sign-up is needed to try it.
            </p>

            <div
              className="hero-reveal mt-10 flex w-full max-w-[280px] flex-col items-center justify-center gap-3 sm:w-auto sm:max-w-none sm:flex-row lg:items-start"
              style={{ animationDelay: "150ms" }}
            >
              <GetStartedButton />
            </div>
          </section>

          {/* Product visual */}
          <div
            className="hero-reveal w-full"
            style={{ animationDelay: "200ms" }}
          >
            <InvoicePreview />
          </div>
        </div>
      </main>

      <HowItWorks />
      <Features />
      <SampleInvoice />
      <Faq />
      <SiteFooter />
    </div>
  );
}
