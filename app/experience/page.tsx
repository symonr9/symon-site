import type { Metadata } from "next";
import { PageIntro } from "../ui/page-intro";
import { SiteShell } from "../ui/site-shell";

const earlierRoles = [
  { date: "June 2017 – March 2020", title: "Software Developer / Teaching Assistant", company: "Oregon State University" },
  { date: "June – December 2019", title: "Engineer Intern", company: "Portland General Electric" },
  { date: "April – September 2018", title: "Production Control Intern", company: "ON Semiconductor" },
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
      <ol className="timeline" aria-label="Work history">
        <li>
          <p className="timeline-date">June 2020 – Present</p>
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
        {earlierRoles.map(({ date, title, company }) => (
          <li key={company}>
            <p className="timeline-date">{date}</p>
            <div><h2>{title}</h2><p className="muted">{company}</p></div>
          </li>
        ))}
      </ol>
      <section className="resume-panel" aria-labelledby="resume">
        <h2 id="resume">Résumé</h2>
        <p>The public résumé download is coming soon.</p>
      </section>
    </SiteShell>
  );
}
