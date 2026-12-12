"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";

function SiteHeaderInner() {
  const pathname = usePathname();
  const isAppRoute =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/invoices" ||
    pathname.startsWith("/invoices/") ||
    pathname === "/clients" ||
    pathname.startsWith("/clients/");

  if (isAppRoute) return null;

  return (
    <header className="sticky top-3 z-20 w-full px-4 sm:px-6">
      <div className="mx-auto flex h-14 w-full max-w-[calc(100%-0.5rem)] items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-3 dark:border-white/10 dark:bg-zinc-950 sm:max-w-md sm:px-4">
        <Link href="/" className="text-xl font-semibold tracking-tight text-black dark:text-white">
          Invoicer
        </Link>

        <div className="flex items-center gap-1">
          <Suspense fallback={<div className="h-9 w-20" />}>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="inline-flex h-9 items-center rounded-full px-2.5 text-sm font-medium text-black transition-colors hover:bg-black/5 dark:text-white dark:hover:bg-white/10 sm:px-4"
                >
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="inline-flex h-9 items-center rounded-full bg-black px-4 text-sm font-semibold text-white transition-opacity hover:opacity-85 dark:bg-white dark:text-black"
                >
                  Sign up
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <Link
                href="/dashboard"
                className="hidden h-9 items-center rounded-full px-4 text-sm font-medium text-black transition-colors hover:bg-black/5 sm:inline-flex dark:text-white dark:hover:bg-white/10"
              >
                Dashboard
              </Link>
              <UserButton />
            </Show>
          </Suspense>
        </div>
      </div>
    </header>
  );
}

export function SiteHeader() {
  return (
    <Suspense fallback={null}>
      <SiteHeaderInner />
    </Suspense>
  );
}
