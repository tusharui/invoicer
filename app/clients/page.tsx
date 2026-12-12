import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Plus, UserRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { monoLabelClass } from "@/lib/utils";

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

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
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

      {unique.length === 0 ? (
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
        <div className="overflow-x-auto rounded-2xl border border-black/10 dark:border-white/10">
          <table className="w-full min-w-[720px] text-left text-base">
            <thead className="bg-black font-mono text-xs tracking-wide text-white dark:bg-white dark:text-black">
              <tr>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Contact</th>
                <th className="px-5 py-3 font-semibold">Last invoice</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {unique.map((client) => {
                const last = client.invoices[0];
                const displayName = client.company ? `${client.company}` : client.name;
                const subtitle = client.company ? client.name : (client.email || "");
                return (
                  <tr key={client.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
                          <UserRound className="size-4" />
                        </span>
                        <div>
                          <p className="font-medium text-black dark:text-white">{displayName}</p>
                          {subtitle && <p className="text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-zinc-600 dark:text-zinc-300">
                      <div>{client.email || "—"}</div>
                      {client.phone && <div className="text-sm text-zinc-500 dark:text-zinc-400">{client.phone}</div>}
                    </td>
                    <td className="px-5 py-4 text-zinc-600 dark:text-zinc-300">
                      {last ? (
                        <div>
                          <Link href={`/invoices/${last.id}`} className="font-medium text-black underline-offset-4 hover:underline dark:text-white">
                            {last.number}
                          </Link>
                          <div className="text-sm text-zinc-500 dark:text-zinc-400">{formatDate(last.createdAt)} · {client._count.invoices} invoice{client._count.invoices === 1 ? "" : "s"}</div>
                        </div>
                      ) : (
                        <span className="text-zinc-500 dark:text-zinc-400">No invoices</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/invoices/new?clientId=${client.id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/15 px-4 text-sm font-semibold text-black transition-colors hover:bg-black hover:text-white dark:border-white/20 dark:text-white dark:hover:bg-white dark:hover:text-black"
                      >
                        <Plus className="size-3.5" /> Create invoice
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
