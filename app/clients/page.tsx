import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { monoLabelClass } from "@/lib/utils";
import { ClientsTable, type ClientRow } from "@/components/clients/clients-table";

export const instant = false;

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default async function ClientsPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const dbUser = await prisma.user.findUnique({ where: { clerkId } });
  const clients = dbUser
    ? await prisma.client.findMany({
        where: { userId: dbUser.id },
        include: {
          invoices: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { id: true, number: true, createdAt: true, total: true, currency: true, status: true },
          },
          _count: { select: { invoices: true } },
        },
        orderBy: { createdAt: "desc" },
      })
    : [];

  // Deduplicate by email+name+company (simple) to show one card per real client.
  const seen = new Set<string>();
  const unique = clients.filter((c) => {
    const key = [c.email?.toLowerCase().trim() || "", c.name.toLowerCase().trim(), (c.company || "").toLowerCase().trim()].join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const rows: ClientRow[] = unique.map((client) => {
    const last = client.invoices[0];
    return {
      id: client.id,
      name: client.name,
      company: client.company ?? "",
      email: client.email ?? "",
      phone: client.phone ?? "",
      lastInvoice: last
        ? { id: last.id, number: last.number, createdAt: formatDate(last.createdAt), count: client._count.invoices }
        : null,
    };
  });

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={monoLabelClass}>Your workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-black sm:text-4xl dark:text-white">Clients</h1>
          <p className="mt-2 max-w-2xl text-base text-zinc-600 dark:text-zinc-300">
            Select a client to create a new invoice. Their details and last invoice items will be pre-filled so you only change what you need.
          </p>
        </div>
        <Link
          href="/invoices/new"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-black px-6 text-base font-semibold text-white transition-opacity hover:opacity-80 dark:bg-white dark:text-black"
        >
          <Plus className="size-4" /> New invoice
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 px-6 py-20 text-center dark:border-white/15">
          <h2 className="text-xl font-semibold text-black dark:text-white">No clients yet</h2>
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-300">Clients appear here after you create an invoice.</p>
          <Link
            href="/invoices/new"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-black px-6 text-base font-semibold text-white transition-opacity hover:opacity-80 dark:bg-white dark:text-black"
          >
            <Plus className="size-4" /> Create invoice
          </Link>
        </div>
      ) : (
        <ClientsTable clients={rows} />
      )}
    </main>
  );
}
