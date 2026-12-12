"use client";

import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { recordPayment, type PaymentActionState } from "@/app/invoices/payment-actions";

export function MarkPaidAction({
  invoiceId,
  balanceDue,
  currency,
}: {
  invoiceId: string;
  balanceDue: string;
  currency: string;
}) {
  const [state, formAction, isPending] = useActionState<PaymentActionState, FormData>(
    recordPayment,
    {},
  );
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"full" | "partial">("full");
  const [amount, setAmount] = useState(balanceDue);

  useEffect(() => {
    if (state.success) setOpen(false);
  }, [state.success]);

  if (state.success && !open) {
    return <span className="text-sm font-medium text-green-600 dark:text-green-400">Payment saved</span>;
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setMode("full");
          setAmount(balanceDue);
        }}
        disabled={isPending}
        className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white disabled:opacity-60 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-white"
      >
        <CheckCircle2 className="size-4" />
        {isPending ? "Saving..." : "Record payment"}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-black/10 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-zinc-950">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-black dark:text-white">Record payment</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                Balance due: {currency} {balanceDue}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="inline-flex size-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-black dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("full");
                setAmount(balanceDue);
              }}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                mode === "full"
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200"
              }`}
            >
              Paid in full
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("partial");
                setAmount("");
              }}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                mode === "partial"
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-200"
              }`}
            >
              Partially paid
            </button>
          </div>

          <form action={formAction} className="mt-4 space-y-3">
            <input type="hidden" name="invoiceId" value={invoiceId} />
            <input type="hidden" name="method" value="OTHER" />
            <input type="hidden" name="paidAt" value={new Date().toISOString().slice(0, 10)} />
            <input
              type="hidden"
              name="note"
              value={mode === "full" ? "Marked as paid from dashboard" : "Partial payment recorded from dashboard"}
            />

            {mode === "partial" ? (
              <div>
                <label htmlFor={`amount-${invoiceId}`} className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
                  Amount paid ({currency})
                </label>
                <input
                  id={`amount-${invoiceId}`}
                  name="amount"
                  type="number"
                  min="0.01"
                  max={balanceDue}
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Up to ${balanceDue}`}
                  className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black outline-none focus:border-black dark:border-white/15 dark:bg-black dark:text-white dark:focus:border-white"
                />
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Remaining will be calculated automatically.
                </p>
              </div>
            ) : (
              <input type="hidden" name="amount" value={balanceDue} />
            )}

            {state.error && <p className="text-sm text-red-500">{state.error}</p>}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-9 rounded-full px-3 text-sm text-zinc-600 hover:text-black dark:text-zinc-300 dark:hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex h-9 items-center rounded-full bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {isPending ? "Saving..." : mode === "full" ? "Confirm paid" : "Save payment"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
