import type { Metadata } from "next";
import { KwentoFeature } from "../ui/kwento-feature";
import { PageIntro } from "../ui/page-intro";
import { SiteShell } from "../ui/site-shell";

export function generateMetadata(): Metadata {
  const title = "Selected work";
  const description = "Personal projects by Symon Ramos, starting with Kwento Time.";
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default function WorkPage() {
  return (
    <SiteShell current="/work">
      <PageIntro title="Selected work">
        <p>Personal projects, starting with Kwento Time.</p>
      </PageIntro>
      <KwentoFeature headingLevel={2} />
    </SiteShell>
  );
}
