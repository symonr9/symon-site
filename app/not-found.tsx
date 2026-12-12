import Link from "next/link";
import { PageIntro } from "./ui/page-intro";
import { SiteShell } from "./ui/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <PageIntro title="Page not found">
        <p>This page may have moved.</p>
        <Link className="text-link" href="/">Return home</Link>
      </PageIntro>
    </SiteShell>
  );
}
