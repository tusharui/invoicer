"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Search, UserRound } from "lucide-react";

export type ClientRow = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  lastInvoice: { id: string; number: string; createdAt: string; count: number } | null;
};

export function ClientsTable({ clients }: { clients: ClientRow[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) => {
      const hay = [c.name, c.company, c.email, c.phone, c.lastInvoice?.number ?? ""]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [clients, query]);

  const suggestions = useMemo(() => (query.trim() ? filtered.slice(0, 6) : []), [filtered, query]);

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  function selectSuggestion(client: ClientRow) {
    const value = client.company || client.name || client.email || "";
    setQuery(value);
    setOpen(false);
    setActiveIndex(-1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!open || suggestions.length === 0) {
      if (e.key === "ArrowDown" && query.trim() && filtered.length > 0) {
        setOpen(true);
        setActiveIndex(0);
        e.preventDefault();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        selectSuggestion(suggestions[activeIndex]);
      } else if (suggestions[0]) {
        // Pick the top suggestion on Enter for quick selection.
        selectSuggestion(suggestions[0]);
      } else {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div ref={rootRef} className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActiveIndex(-1);
            }}
            onFocus={() => {
              if (query.trim()) setOpen(true);
            }}
            onKeyDown={onKeyDown}
            placeholder="Search clients by name, email, or phone..."
            className="h-11 w-full rounded-full border border-black/10 bg-white py-2 pl-10 pr-4 text-sm text-black outline-none transition placeholder:text-zinc-400 focus:border-black focus:ring-2 focus:ring-black/5 sm:text-base dark:border-white/10 dark:bg-zinc-950 dark:text-white dark:placeholder:text-zinc-500 dark:focus:border-white"
            aria-label="Search clients"
            role="combobox"
            aria-expanded={open && suggestions.length > 0}
            aria-autocomplete="list"
            aria-controls="client-search-suggestions"
            aria-activedescendant={activeIndex >= 0 ? `client-suggestion-${suggestions[activeIndex]?.id}` : undefined}
          />

          {open && suggestions.length > 0 && (
            <div
              id="client-search-suggestions"
              role="listbox"
              className="absolute z-20 mt-2 max-h-80 w-full overflow-auto rounded-2xl border border-black/10 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-950"
            >
              {suggestions.map((client, index) => {
                const primary = client.company || client.name;
                const secondary = client.company ? client.name : client.email;
                const meta = client.email && client.company ? client.email : client.phone;
                const active = index === activeIndex;
                return (
                  <button
                    key={client.id}
                    id={`client-suggestion-${client.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => selectSuggestion(client)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                      active ? "bg-zinc-100 dark:bg-white/10" : "hover:bg-zinc-50 dark:hover:bg-white/5"
                    }`}
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                      <UserRound className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-black dark:text-white">{primary}</span>
                      <span className="block truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {[secondary, meta].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {filtered.length} client{filtered.length === 1 ? "" : "s"}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/15">
          <h2 className="text-xl font-semibold text-black dark:text-white">No clients found</h2>
          <p className="mt-2 text-base text-zinc-600 dark:text-zinc-300">
            Try a different name, email, or phone number.
          </p>
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOpen(false);
                setActiveIndex(-1);
              }}
              className="mt-4 inline-flex h-10 items-center rounded-full border border-black/15 px-5 text-sm font-semibold text-black transition-colors hover:bg-black hover:text-white dark:border-white/20 dark:text-white dark:hover:bg-white dark:hover:text-black"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-black/10 dark:border-white/10">
          <table className="w-full min-w-[680px] table-fixed text-left sm:min-w-[860px]">
            <thead className="bg-black text-lg font-semibold tracking-wide text-white dark:bg-white dark:text-black">
              <tr>
                <th className="w-[28%] px-6 py-4 font-semibold">Client</th>
                <th className="w-[32%] px-6 py-4 font-semibold">Contact</th>
                <th className="w-[20%] px-6 py-4 font-semibold">Last invoice</th>
                <th className="w-[20%] px-6 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {filtered.map((client) => {
                const last = client.lastInvoice;
                const displayName = client.company ? client.company : client.name;
                const subtitle = client.company ? client.name : "";
                return (
                  <tr key={client.id}>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <span className="flex size-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
                          <UserRound className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-lg font-medium text-black dark:text-white">{displayName}</p>
                          {subtitle && <p className="mt-0.5 truncate text-base text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-base text-zinc-600 dark:text-zinc-300">
                      <div className="break-words">{client.email || "-"}</div>
                      {client.phone && <div className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{client.phone}</div>}
                    </td>
                    <td className="px-6 py-5 text-base text-zinc-600 dark:text-zinc-300">
                      {last ? (
                        <div>
                          <Link href={`/invoices/${last.id}`} className="font-medium text-black underline-offset-4 hover:underline dark:text-white">
                            {last.number}
                          </Link>
                          <div className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{last.createdAt} · {last.count} invoice{last.count === 1 ? "" : "s"}</div>
                        </div>
                      ) : (
                        <span className="text-zinc-500 dark:text-zinc-400">No invoices</span>
                      )}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Link
                        href={`/invoices/new?clientId=${client.id}`}
                        className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-black px-4 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-px hover:shadow-md hover:opacity-90 dark:bg-white dark:text-black"
                      >
                        <Plus className="size-4" />
                        Create invoice
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
