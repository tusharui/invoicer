"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type RevenuePoint = {
  label: string;
  invoiced: number;
  paid: number;
};

type View = "invoiced" | "paid";

function formatCompact(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const [view, setView] = useState<View>("invoiced");

  const total = useMemo(
    () => data.reduce((sum, point) => sum + (view === "paid" ? point.paid : point.invoiced), 0),
    [data, view],
  );

  const activeColor = view === "paid" ? "#10b981" : "currentColor";
  const activeFill = view === "paid" ? "url(#paidFill)" : "url(#invoicedFill)";
  const activeLabel = view === "paid" ? "Paid" : "Invoiced";

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView("invoiced")}
            aria-pressed={view === "invoiced"}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              view === "invoiced"
                ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                : "border-black/10 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/15 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/5"
            }`}
          >
            <span className={`size-2.5 rounded-full ${view === "invoiced" ? "bg-white dark:bg-black" : "bg-zinc-400 dark:bg-zinc-400"}`} />
            Invoiced
          </button>
          <button
            type="button"
            onClick={() => setView("paid")}
            aria-pressed={view === "paid"}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              view === "paid"
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-black/10 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-white/15 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-white/5"
            }`}
          >
            <span className={`size-2.5 rounded-full ${view === "paid" ? "bg-white" : "bg-emerald-500"}`} />
            Paid
          </button>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          {activeLabel} total (6 months): <span className="font-semibold text-black dark:text-white">{formatMoney(total)}</span>
        </p>
      </div>

      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="invoicedFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="paidFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.08} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 13, fill: "currentColor", opacity: 0.6 }}
              dy={10}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 13, fill: "currentColor", opacity: 0.6 }}
              tickFormatter={formatCompact}
              width={72}
            />
            <Tooltip
              cursor={{ stroke: "currentColor", strokeOpacity: 0.1 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const value = Number(payload[0]?.value ?? 0);
                return (
                  <div className="rounded-xl border border-black/10 bg-white px-4 py-3 text-base shadow-lg dark:border-white/10 dark:bg-zinc-950">
                    <p className="mb-1 font-medium text-black dark:text-white">{label}</p>
                    <p className={view === "paid" ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-700 dark:text-zinc-200"}>
                      {activeLabel} {formatMoney(value)}
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey={view}
              stroke={activeColor}
              strokeWidth={2}
              fill={activeFill}
              name={activeLabel}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
