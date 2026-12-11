import type { Metadata } from "next";
import { publishedPosts } from "../../content/blog.mjs";
import { PostPreview } from "../ui/blog-post";
import { PageIntro } from "../ui/page-intro";
import { SiteShell } from "../ui/site-shell";

export function generateMetadata(): Metadata {
  const title = "Blog";
  const description = "Writing about software and personal projects by Symon Ramos.";
  return { title, description, openGraph: { title, description, type: "website" } };
}

export default function BlogPage() {
  const posts = publishedPosts();
  return (
    <SiteShell current="/blog">
      <PageIntro title="Blog">
        <p>Notes on building software and the decisions behind my projects.</p>
      </PageIntro>
      {posts.length ? (
        <ol className="post-index" role="list" aria-label="Published posts">
          {posts.map((post) => <li key={post.slug}><PostPreview post={post} headingLevel={2} /></li>)}
        </ol>
      ) : <p className="empty-state">No posts yet.</p>}
    </SiteShell>
  );
}
