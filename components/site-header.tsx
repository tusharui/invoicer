import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 w-full border-b border-black/10 bg-[#fdfdfc]/85 backdrop-blur-md dark:border-white/10 dark:bg-black/85">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="text-xl font-semibold tracking-tight text-black dark:text-white">
          Invoicer
        </Link>
      </div>
    </header>
  );
}
