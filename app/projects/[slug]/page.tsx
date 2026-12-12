import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "../../ui/page-intro";
import { SiteShell } from "../../ui/site-shell";

const projectSlug = "kwento-time";
const projectTitle = "Kwento Time";
const description = "How one note in Kwento Time stays connected to a conversation and the people involved.";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: projectSlug }];
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  if ((await params).slug !== projectSlug) notFound();
  return { title: projectTitle, description, openGraph: { title: projectTitle, description, type: "website" } };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  if ((await params).slug !== projectSlug) notFound();

  return (
    <SiteShell current="/work" workDetail>
      <PageIntro title={projectTitle}>
        <p>A conversation notebook that helps you pick up where you left off.</p>
        <p className="project-role">Solo creator · Research, design, and engineering</p>
        <a className="text-link" href="https://kwentotime.netlify.app/">
          Visit Kwento Time <span aria-hidden="true">↗</span>
        </a>
      </PageIntro>
      <div className="prose">
        <section aria-labelledby="project-origin">
          <h2 id="project-origin">A conversation can involve several people</h2>
          <p>
            I wanted to save a detail from a group conversation and find it the next time I saw either person.
            Conversation Threads connect the topic, the note, and the people who were there.
          </p>
        </section>
      </div>
      <section className="storyboard" aria-labelledby="storyboard-heading">
        <h2 id="storyboard-heading">One note across two notecards</h2>
        <p className="muted">Illustrated example with fictional names.</p>
        <ol className="story-steps">
          <li><h3>Open Alex’s note</h3><p>Dinner at 6</p></li>
          <li><h3>Save the edit</h3><p>Change the time to 7</p></li>
          <li><h3>Open Sam’s notecard</h3><p>Dinner at 7</p></li>
        </ol>
      </section>
      <Link className="text-link" href="/work">
        <span aria-hidden="true">←</span> Back to selected work
      </Link>
    </SiteShell>
  );
}
