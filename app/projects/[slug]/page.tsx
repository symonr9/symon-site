import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { kwentoTime } from "../../kwento-time";
import { SiteShell } from "../../ui/site-shell";

const description =
  "How Symon Ramos designed Kwento Time so one shared note can be found and edited from multiple people’s notecards.";

const sharedNoteSteps = [
  {
    title: "Open Alex’s note",
    screen: "Alex’s notecard",
    noteLabel: "Shared note",
    note: "Dinner at 6",
    annotation: "Find the note in the thread",
    caption: "On Alex’s notecard, the Friday dinner thread shows “Dinner at 6.”",
  },
  {
    title: "Save the edit",
    screen: "Note editor",
    noteLabel: "Editing note",
    note: "Dinner at 7",
    annotation: "Save the new time",
    caption: "Change “Dinner at 6” to “Dinner at 7” from Alex’s notecard and save.",
  },
  {
    title: "Open Sam’s notecard",
    screen: "Sam’s notecard",
    noteLabel: "Shared note",
    note: "Dinner at 7",
    annotation: "The same note shows the update",
    caption: "Open Sam’s notecard to find “Dinner at 7” in the same Friday dinner thread.",
  },
] as const;

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ slug: kwentoTime.slug }];
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  if ((await params).slug !== kwentoTime.slug) notFound();
  const { title } = kwentoTime;
  return { title, description, openGraph: { title, description, type: "article" } };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  if ((await params).slug !== kwentoTime.slug) notFound();

  return (
    <SiteShell current="/work" sectionDetail>
      <article className="case-study" aria-labelledby="kwento-heading">
        <header className="case-header">
          <Link className="text-link" href="/work">
            <span aria-hidden="true">←</span> Selected work
          </Link>
          <div className="case-header-grid">
            <div>
              <h1 id="kwento-heading">{kwentoTime.title}</h1>
              <p className="case-deck">A notebook for picking up where a conversation left off.</p>
            </div>
            <div className="case-credit">
              <p>
                <strong>Solo creator</strong>
                I researched, designed, and built Kwento Time and made its product and engineering decisions.
              </p>
              <a className="text-link" href={kwentoTime.url}>
                Visit Kwento Time <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </header>

        <section className="case-section case-text" aria-labelledby="project-origin">
          <h2 id="project-origin">Finding a note from a group conversation</h2>
          <div className="case-prose">
            <p>
              Many of my notes about people start with something we did together. If Alex, Sam, and I make dinner
              plans, I might look up the time the next time I talk to either of them. I wanted to save that detail once
              and be able to find it through either person.
            </p>
          </div>
        </section>

        <section className="case-section storyboard" aria-labelledby="storyboard-heading">
          <h2 id="storyboard-heading">One note across two notecards</h2>
          <p className="muted">Illustrated screens with fictional names.</p>
          <ol className="story-steps" role="list" aria-labelledby="storyboard-heading">
            {sharedNoteSteps.map(({ title, screen, noteLabel, note, annotation, caption }, index) => (
              <li key={title}>
                <figure className="story-frame">
                  <div className="story-art" aria-hidden="true">
                    <div className="story-panel">
                      <div className="story-panel-title">{screen}</div>
                      <p className="story-thread">Friday dinner</p>
                      <div className="story-note">
                        <span>{noteLabel}</span>
                        <strong>{note}</strong>
                      </div>
                    </div>
                    <p className="story-annotation">{annotation}</p>
                  </div>
                  <figcaption className="story-caption">
                    <h3>
                      <span aria-hidden="true">0{index + 1}</span>
                      {title}
                    </h3>
                    <p>{caption}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ol>
        </section>

        <section className="case-section case-text" aria-labelledby="shared-notes">
          <h2 id="shared-notes">How shared notes work</h2>
          <div className="case-prose">
            <p>
              A Conversation Thread keeps the note with its topic. I can open that same note from each participant’s
              notecard. That’s why an edit made from Alex’s notecard also shows up on Sam’s.
            </p>
            <p>
              Kwento Time also lets you describe how two other people know each other. The same idea guided both
              features. I wanted the notebook to reflect how people in my life are connected.
            </p>
          </div>
        </section>

        <footer className="case-footer">
          <Link className="text-link" href="/work">
            <span aria-hidden="true">←</span> Back to selected work
          </Link>
        </footer>
      </article>
    </SiteShell>
  );
}
