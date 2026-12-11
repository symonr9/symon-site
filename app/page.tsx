import type { Metadata } from "next";
import Link from "next/link";
import { publishedPosts } from "../content/blog.mjs";
import { PostPreview } from "./ui/blog-post";
import { KwentoFeature } from "./ui/kwento-feature";
import { SiteShell } from "./ui/site-shell";

export function generateMetadata(): Metadata {
  const description = "Symon Ramos, senior software engineer. Explore selected projects, writing, and work experience.";
  return { description, openGraph: { title: "Symon Ramos", description, type: "website" } };
}

export default function HomePage() {
  const [latestPost] = publishedPosts();
  return (
    <SiteShell current="/">
      <section className="hero" aria-labelledby="greeting">
        <figure className="portrait-print">
          <div className="portrait-image" aria-hidden="true" />
          <figcaption>Portrait placeholder</figcaption>
        </figure>
        <div className="hero-copy">
          <h1 id="greeting">
            Hi, I’m <span>Symon</span>
          </h1>
          <p>I&apos;m a senior software engineer with 7+ years of experience of enjoying building software.</p>
          <Link className="text-link" href="/work">
            Explore my work <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="home-work" aria-labelledby="selected-work">
        <h2 className="section-label" id="selected-work">
          Flagship project
        </h2>
        <KwentoFeature headingLevel={3} />
      </section>

      {latestPost && (
        <section className="home-index" aria-labelledby="latest-post">
          <h2 className="section-label" id="latest-post">From the blog</h2>
          <PostPreview post={latestPost} headingLevel={3} />
        </section>
      )}

      <section className="home-index" aria-labelledby="experience-preview">
        <h2 className="section-label" id="experience-preview">
          Experience
        </h2>
        <p>Senior Software Engineer at CyberLock, Inc.</p>
        <Link className="text-link" href="/experience">
          See my work experience <span aria-hidden="true">→</span>
        </Link>
      </section>
    </SiteShell>
  );
}
