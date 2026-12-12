import Link from "next/link";
import type { ReactNode } from "react";

const navigation = [
  { label: "Work", href: "/work" },
  { label: "Blog", href: "/blog" },
  { label: "Experience", href: "/experience" },
] as const;

type Section = "/" | (typeof navigation)[number]["href"];

export function SiteShell({
  children,
  current,
  sectionDetail = false,
}: {
  children: ReactNode;
  current?: Section;
  sectionDetail?: boolean;
}) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="shell header-row">
          <Link className="wordmark" href="/" aria-current={current === "/" ? "page" : undefined}>
            Symon Ramos
          </Link>
          <nav aria-label="Main navigation">
            <ul className="nav-list">
              {navigation.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} aria-current={current === href ? (sectionDetail ? "location" : "page") : undefined}>
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <Link className="resume-link" href="/experience#resume">
                  Résumé
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main className="shell" id="main-content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
