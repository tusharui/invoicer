import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CreateInvoiceForm, type InvoiceTemplateValues } from "@/components/invoice/create-invoice-form";
import { prisma } from "@/lib/prisma";

// Reads the Clerk session (cookies) on every request.
export const instant = false;

function str(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function snapshot(value: unknown): Record<string, string> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, str(v)]));
  }
  return {};
}

function decimalToString(value: unknown, fallback = "0"): string {
  if (value == null) return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : fallback;
  if (typeof value === "object" && "toString" in value && typeof (value as { toString: () => string }).toString === "function") {
    const s = (value as { toString: () => string }).toString();
    return s || fallback;
  }
  return fallback;
}

function dateInputValue(value: Date | null | undefined): string {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

type NewInvoicePageProps = {
  searchParams?: Promise<{ from?: string; clientId?: string }>;
};

export default async function NewInvoicePage({ searchParams }: NewInvoicePageProps) {
  // Middleware already guards this route; check again on the server.
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // Opt out of prerendering before reading the current time.
  await connection();

  const resolved = (await searchParams) ?? {};
  const from = typeof resolved.from === "string" ? resolved.from : undefined;
  const clientId = typeof resolved.clientId === "string" ? resolved.clientId : (typeof (resolved as any).client === "string" ? (resolved as any).client : undefined);

  const dbUser = await prisma.user.findUnique({
    where: { clerkId: userId },
    select: {
      id: true,
      business: {
        select: {
          name: true, email: true, phone: true, taxId: true, website: true,
          addressLine1: true, addressLine2: true, defaultNotes: true, defaultTerms: true,
        },
      },
    },
  });

  let initialValues: InvoiceTemplateValues | undefined;
  let templateSourceNumber: string | undefined;
  let templateSourceLabel: string | undefined;

  // Prefill from a selected client (latest invoice for that client/person, or just client details).
  if (dbUser && clientId && !from) {
    try {
      const client = await prisma.client.findFirst({
        where: { id: clientId, userId: dbUser.id },
      });
      if (client) {
        // This app stores a client row per invoice, so the most reliable source is the
        // latest invoice for this exact client record; then fall back to same-person matching.
        let source = await prisma.invoice.findFirst({
          where: { userId: dbUser.id, clientId: client.id },
          orderBy: { createdAt: "desc" },
          include: { items: { orderBy: { position: "asc" } } },
        });

        if (!source) {
          const identityOr: Array<any> = [];
          if (client.email?.trim()) {
            identityOr.push({ client: { email: { equals: client.email.trim(), mode: "insensitive" } } });
          }
          identityOr.push({
            client: {
              name: { equals: client.name, mode: "insensitive" },
              ...(client.company?.trim()
                ? { company: { equals: client.company.trim(), mode: "insensitive" } }
                : {}),
            },
          });

          source = await prisma.invoice.findFirst({
            where: { userId: dbUser.id, OR: identityOr },
            orderBy: { createdAt: "desc" },
            include: { items: { orderBy: { position: "asc" } } },
          });
        }

        const biz = dbUser.business;
        const fromSnap = source ? snapshot(source.fromSnapshot) : {};
        const toSnap = source ? snapshot(source.toSnapshot) : {};
        templateSourceNumber = source?.number;
        templateSourceLabel = client.company || client.name || toSnap.company || toSnap.name;

        const subtotalN = source ? (parseFloat(decimalToString(source.subtotal, "0")) || 0) : 0;
        const itemDiscountN = source ? source.items.reduce((sum, it) => sum + (parseFloat(decimalToString(it.discountAmount, "0")) || 0), 0) : 0;
        const taxN = source ? (parseFloat(decimalToString(source.taxAmount, "0")) || 0) : 0;
        const discountAmountN = source ? (parseFloat(decimalToString(source.discountAmount, "0")) || 0) : 0;
        const taxableBase = subtotalN - itemDiscountN + taxN;
        const discountPercent = taxableBase > 0 ? (discountAmountN / taxableBase) * 100 : 0;
        const discountPercentStr = Number.isFinite(discountPercent) && discountPercent > 0 ? String(Math.round(discountPercent * 100) / 100) : "0";

        const clientName = toSnap.name || client.name || "";
        const clientCompany = toSnap.company || client.company || "";

        initialValues = {
          fromName: fromSnap.name || biz?.name || "",
          fromEmail: fromSnap.email || biz?.email || "",
          fromPhone: fromSnap.phone || biz?.phone || "",
          fromTaxId: fromSnap.taxId || biz?.taxId || "",
          fromWebsite: fromSnap.website || biz?.website || "",
          fromAddress: fromSnap.addressLine1 || biz?.addressLine1 || "",
          fromAddressLine2: fromSnap.addressLine2 || biz?.addressLine2 || "",
          clientName,
          clientCompany,
          clientEmail: toSnap.email || client.email || "",
          clientPhone: toSnap.phone || client.phone || "",
          clientTaxId: toSnap.taxId || client.taxId || "",
          clientAddress: toSnap.addressLine1 || client.addressLine1 || "",
          clientType: clientCompany ? "company" : "individual",
          currency: source?.currency || "USD",
          discount: discountPercentStr,
          shippingAmount: source ? decimalToString(source.shippingAmount, "0") : "0",
          depositAmount: source ? decimalToString(source.depositAmount, "0") : "0",
          taxLabel: source?.taxLabel ?? "",
          referenceNumber: source?.referenceNumber ?? "",
          notes: source?.notes ?? biz?.defaultNotes ?? "",
          terms: source?.terms ?? biz?.defaultTerms ?? "",
          internalNote: source?.internalNote ?? "",
          paymentInstructions: source?.paymentInstructions ?? "",
          paymentUrl: source?.paymentUrl ?? "",
          paymentLabel: source?.paymentLabel ?? "",
          isRecurring: Boolean(source?.isRecurring),
          recurrenceInterval: source?.recurrenceInterval ?? "MONTHLY",
          recurrenceEndsAt: source?.recurrenceEndsAt ? dateInputValue(source.recurrenceEndsAt) : "",
          items: source?.items?.length
            ? source.items.map((item) => ({
                id: Math.random().toString(36).slice(2),
                description: item.description ?? "",
                unit: item.unit ?? "",
                quantity: decimalToString(item.quantity, "1"),
                unitPrice: decimalToString(item.unitPrice, "0"),
                discount: decimalToString(item.discountAmount, "0"),
                taxRate: decimalToString(item.taxRate, "0"),
                taxName: item.taxName ?? "",
              }))
            : [{ id: Math.random().toString(36).slice(2), description: "", unit: "", quantity: "1", unitPrice: "0", discount: "0", taxRate: "0", taxName: "" }],
        };
      }
    } catch (error) {
      console.error("Failed to load client template source", error);
    }
  }

  if (dbUser && from) {
    try {
      const source = await prisma.invoice.findFirst({
        where: { id: from, userId: dbUser.id },
        include: { items: { orderBy: { position: "asc" } } },
      });
      if (source) {
        templateSourceNumber = source.number;
        const fromSnap = snapshot(source.fromSnapshot);
        const toSnap = snapshot(source.toSnapshot);
        const biz = dbUser.business;
        const fromName = fromSnap.name || biz?.name || "";
        const fromEmail = fromSnap.email || biz?.email || "";
        const fromPhone = fromSnap.phone || biz?.phone || "";
        const fromTaxId = fromSnap.taxId || biz?.taxId || "";
        const fromWebsite = fromSnap.website || biz?.website || "";
        const fromAddress = fromSnap.addressLine1 || biz?.addressLine1 || "";
        const fromAddressLine2 = fromSnap.addressLine2 || biz?.addressLine2 || "";
        const clientName = toSnap.name || "";
        const clientCompany = toSnap.company || "";

        // The create form expects global discount as a percent, but the DB stores a money amount.
        // Reverse-calculate the percent so the template reproduces the same discount.
        const subtotalN = parseFloat(decimalToString(source.subtotal, "0")) || 0;
        const itemDiscountN = source.items.reduce((sum, it) => sum + (parseFloat(decimalToString(it.discountAmount, "0")) || 0), 0);
        const taxN = parseFloat(decimalToString(source.taxAmount, "0")) || 0;
        const discountAmountN = parseFloat(decimalToString(source.discountAmount, "0")) || 0;
        const taxableBase = subtotalN - itemDiscountN + taxN;
        const discountPercent = taxableBase > 0 ? (discountAmountN / taxableBase) * 100 : 0;
        const discountPercentStr = Number.isFinite(discountPercent) && discountPercent > 0
          ? String(Math.round(discountPercent * 100) / 100)
          : "0";

        initialValues = {
          fromName,
          fromEmail,
          fromPhone,
          fromTaxId,
          fromWebsite,
          fromAddress,
          fromAddressLine2,
          clientName,
          clientCompany,
          clientEmail: toSnap.email || "",
          clientPhone: toSnap.phone || "",
          clientTaxId: toSnap.taxId || "",
          clientAddress: toSnap.addressLine1 || "",
          clientType: clientCompany ? "company" : "individual",
          currency: source.currency || "USD",
          discount: discountPercentStr,
          shippingAmount: decimalToString(source.shippingAmount, "0"),
          depositAmount: decimalToString(source.depositAmount, "0"),
          taxLabel: source.taxLabel ?? "",
          referenceNumber: source.referenceNumber ?? "",
          notes: source.notes ?? biz?.defaultNotes ?? "",
          terms: source.terms ?? biz?.defaultTerms ?? "",
          internalNote: source.internalNote ?? "",
          paymentInstructions: source.paymentInstructions ?? "",
          paymentUrl: source.paymentUrl ?? "",
          paymentLabel: source.paymentLabel ?? "",
          isRecurring: Boolean(source.isRecurring),
          recurrenceInterval: source.recurrenceInterval ?? "MONTHLY",
          recurrenceEndsAt: dateInputValue(source.recurrenceEndsAt),
          items: source.items.length
            ? source.items.map((item) => ({
                id: Math.random().toString(36).slice(2),
                description: item.description ?? "",
                unit: item.unit ?? "",
                quantity: decimalToString(item.quantity, "1"),
                unitPrice: decimalToString(item.unitPrice, "0"),
                discount: decimalToString(item.discountAmount, "0"),
                taxRate: decimalToString(item.taxRate, "0"),
                taxName: item.taxName ?? "",
              }))
            : [{ id: Math.random().toString(36).slice(2), description: "", unit: "", quantity: "1", unitPrice: "0", discount: "0", taxRate: "0", taxName: "" }],
        };
      }
    } catch (error) {
      console.error("Failed to load invoice template source", error);
      // Fall back to a blank create form instead of crashing the page.
    }
  }

  // Default prefill: always load sender (business) details so the owner doesn't retype them.
  if (dbUser && !initialValues) {
    const biz = dbUser.business;
    if (biz) {
      initialValues = {
        fromName: biz.name || "",
        fromEmail: biz.email || "",
        fromPhone: biz.phone || "",
        fromTaxId: biz.taxId || "",
        fromWebsite: biz.website || "",
        fromAddress: biz.addressLine1 || "",
        fromAddressLine2: biz.addressLine2 || "",
        clientName: "",
        clientCompany: "",
        clientEmail: "",
        clientPhone: "",
        clientTaxId: "",
        clientAddress: "",
        clientType: "individual",
        currency: "USD",
        discount: "0",
        shippingAmount: "0",
        depositAmount: "0",
        taxLabel: "",
        referenceNumber: "",
        notes: biz.defaultNotes ?? "",
        terms: biz.defaultTerms ?? "",
        internalNote: "",
        paymentInstructions: "",
        paymentUrl: "",
        paymentLabel: "",
        isRecurring: false,
        recurrenceInterval: "MONTHLY",
        recurrenceEndsAt: "",
        items: [{ id: Math.random().toString(36).slice(2), description: "", unit: "", quantity: "1", unitPrice: "0", discount: "0", taxRate: "0", taxName: "" }],
      };
    }
  }

  const today = new Date();
  const due = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-black sm:text-3xl dark:text-white">
            {templateSourceNumber || templateSourceLabel ? "Create invoice from template" : "Create invoice"}
          </h1>
          {(templateSourceNumber || templateSourceLabel) && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
              {templateSourceLabel
                ? `Prefilled for ${templateSourceLabel}${templateSourceNumber ? ` (from last invoice ${templateSourceNumber})` : ""}. Change anything you need before creating.`
                : `Prefilled from invoice ${templateSourceNumber}. Change anything you need before creating.`}
            </p>
          )}
        </div>
        <Link
          href="/invoices"
          className="inline-flex items-center rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white dark:border-white/15 dark:text-white dark:hover:bg-white dark:hover:text-black"
        >
          All invoices
        </Link>
      </div>

      <CreateInvoiceForm
        key={from ?? clientId ?? "new"}
        defaultIssueDate={today.toISOString().slice(0, 10)}
        defaultDueDate={due.toISOString().slice(0, 10)}
        initialValues={initialValues}
        templateSourceNumber={templateSourceNumber}
        templateSourceLabel={templateSourceLabel}
      />
    </main>
  );
}