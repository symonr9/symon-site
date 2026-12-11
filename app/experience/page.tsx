import type { Metadata } from "next";
import { PageIntro } from "../ui/page-intro";
import { SiteShell } from "../ui/site-shell";

const earlierRoles = [
  { start: "2017-06", end: "2020-03", since: "June 2017", until: "March 2020", title: "Software Developer / Teaching Assistant", company: "Oregon State University" },
  { start: "2019-06", end: "2019-12", since: "June 2019", until: "December 2019", title: "Engineer Intern", company: "Portland General Electric" },
  { start: "2018-04", end: "2018-09", since: "April 2018", until: "September 2018", title: "Production Control Intern", company: "ON Semiconductor" },
];

export function generateMetadata(): Metadata {
  const title = "Experience";
  const description = "Work history and selected engineering contributions from Symon Ramos.";
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default function ExperiencePage() {
  return (
    <SiteShell current="/experience">
      <PageIntro title="Experience">
        <p>Senior software engineer with 7+ years of experience building software.</p>
      </PageIntro>
      <ol className="timeline" role="list" aria-label="Work history">
        <li>
          <p className="timeline-date"><time dateTime="2020-06">June 2020</time> – Present</p>
          <div>
            <h2>Senior Software Engineer</h2>
            <p className="muted">CyberLock, Inc.</p>
            <section className="role-highlight" aria-labelledby="dynamic-audit-events">
              <h3 id="dynamic-audit-events">Dynamic Audit Events</h3>
              <p>Co-developed the feature to help operators find footage tied to audit events.</p>
              <a className="text-link" href="https://esxweb.com/esx-announces-2026-innovation-awards-winners/">
                2026 ESX Innovation Awards <span aria-hidden="true">↗</span>
              </a>
            </section>
          </div>
        </li>
        {earlierRoles.map(({ start, end, since, until, title, company }) => (
          <li key={company}>
            <p className="timeline-date"><time dateTime={start}>{since}</time> – <time dateTime={end}>{until}</time></p>
            <div><h2>{title}</h2><p className="muted">{company}</p></div>
          </li>
        ))}
      </ol>
      <section className="resume-panel" aria-labelledby="resume">
        <h2 id="resume">Résumé</h2>
        {process.env.NODE_ENV === "development" ? (
          <>
            <p>This sample is available in local development to test the download.</p>
            <a className="text-link resume-download" href="/resume.pdf" download>Download sample résumé (PDF)</a>
          </>
        ) : <p>The public résumé download is coming soon.</p>}
      </section>
    </SiteShell>
  );
}
