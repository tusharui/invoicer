"use client";

import { useActionState, useState } from "react";
import { CheckCircle2 } from "lucide-react";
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

  if (state.success && !open) {
    return <span className="text-sm font-medium text-green-600 dark:text-green-400">Marked paid</span>;
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
        className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white disabled:opacity-60 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-white"
      >
        <CheckCircle2 className="size-4" />
        {isPending ? "Marking..." : "Mark paid"}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-20 mt-2 w-72 rounded-2xl border border-black/10 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-zinc-950">
          <p className="text-sm font-semibold text-black dark:text-white">Mark invoice as paid?</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            This will record a full payment of {currency} {balanceDue}.
          </p>
          {state.error && <p className="mt-2 text-sm text-red-500">{state.error}</p>}
          <form action={formAction} className="mt-4 flex items-center justify-end gap-2">
            <input type="hidden" name="invoiceId" value={invoiceId} />
            <input type="hidden" name="amount" value={balanceDue} />
            <input type="hidden" name="method" value="OTHER" />
            <input type="hidden" name="paidAt" value={new Date().toISOString().slice(0, 10)} />
            <input type="hidden" name="note" value="Marked as paid from dashboard" />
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
              {isPending ? "Saving..." : "Confirm"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
