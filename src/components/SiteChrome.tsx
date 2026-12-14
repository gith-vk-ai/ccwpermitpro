import Link from "next/link";
import { Logo } from "./Logo";

/** Thin red / white / blue strip that tops every page. */
export function TopStripe() {
  return (
    <div aria-hidden="true" className="flex h-1 w-full">
      <span className="flex-[3] bg-accent" />
      <span className="flex-1 bg-white" />
      <span className="flex-[3] bg-royal" />
    </div>
  );
}

export function SiteHeader({ tone = "light", width = "max-w-6xl" }: { tone?: "light" | "dark"; width?: string }) {
  const dark = tone === "dark";
  return (
    <>
      {!dark && <TopStripe />}
      <header className={dark ? "relative z-10 on-dark" : "border-b border-line bg-surface"}>
        <div className={`mx-auto flex w-full ${width} items-center justify-between px-4 py-4 sm:px-6`}>
          <Logo tone={tone} />
        </div>
      </header>
    </>
  );
}

const footerLinks = [
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
  { href: "/privacy/", label: "Privacy Policy" },
  { href: "/cookies/", label: "Cookie Policy" },
  { href: "/affiliate-disclosure/", label: "Affiliate Disclosure" },
];

export function SiteFooter() {
  return (
    <footer className="on-dark mt-auto bg-navy text-white/65">
      <TopStripe />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <Logo tone="dark" />
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:text-right">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="rounded transition hover:text-white hover:underline underline-offset-2">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-8 border-t border-white/10 pt-6 text-sm">
          © {new Date().getFullYear()} CCWPermitPro. Independent educational website. Not legal advice.
        </p>
      </div>
    </footer>
  );
}
