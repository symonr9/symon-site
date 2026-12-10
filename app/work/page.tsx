import type { Metadata } from "next";
import { KwentoFeature } from "../ui/kwento-feature";
import { PageIntro } from "../ui/page-intro";
import { SiteShell } from "../ui/site-shell";

export function generateMetadata(): Metadata {
  const title = "Selected work";
  const description = "Explore Kwento Time, Symon Ramos’s conversation notebook, and the design behind its shared notes.";
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default function WorkPage() {
  return (
    <SiteShell current="/work">
      <PageIntro title="Selected work">
        <p>Personal projects I’ve taken from an idea to a working product.</p>
      </PageIntro>
      <KwentoFeature headingLevel={2} />
    </SiteShell>
  );
}
