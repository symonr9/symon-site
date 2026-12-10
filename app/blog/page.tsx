import type { Metadata } from "next";
import { PageIntro } from "../ui/page-intro";
import { SiteShell } from "../ui/site-shell";

export function generateMetadata(): Metadata {
  const title = "Blog";
  const description = "Writing about software and personal projects by Symon Ramos.";
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default function BlogPage() {
  return (
    <SiteShell current="/blog">
      <PageIntro title="Blog">
        <p>Notes on building software and the decisions behind my projects.</p>
      </PageIntro>
      <p className="empty-state">No posts yet.</p>
    </SiteShell>
  );
}
