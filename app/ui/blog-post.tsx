import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { addHeadingIds, blogImageName, formatPostDate, readBlogImage } from "../../content/blog.mjs";
import type { Post } from "../../content/blog.mjs";
import { SiteShell } from "./site-shell";

function articleHeadingIds() {
  return (tree: Parameters<typeof addHeadingIds>[0]) => {
    addHeadingIds(tree);
  };
}

export function PostPreview({ post, headingLevel }: { post: Post; headingLevel: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="post-preview">
      <time className="muted" dateTime={post.date}>{formatPostDate(post.date)}</time>
      <div>
        <Heading className="post-title"><Link className="text-link" href={`/blog/${post.slug}`}>{post.title}</Link></Heading>
        <p>{post.summary}</p>
      </div>
    </article>
  );
}

export function BlogPost({ post, draft = false }: { post: Post; draft?: boolean }) {
  const collection = draft ? "draft" : "published";
  return (
    <SiteShell current="/blog" sectionDetail>
      <article className="blog-article" aria-labelledby="article-title">
        <header className="page-intro">
          <Link className="text-link article-back" href="/blog"><span aria-hidden="true">←</span> Blog</Link>
          {draft && <p className="draft-notice">Local draft preview</p>}
          <h1 id="article-title">{post.title}</h1>
          {post.summary && <p>{post.summary}</p>}
          <p className="article-byline">
            Symon Ramos
            {post.date && <time dateTime={post.date}>{formatPostDate(post.date)}</time>}
          </p>
        </header>
        <div className="article-body">
          {post.markdown ? (
            <ReactMarkdown
              skipHtml
              remarkPlugins={[articleHeadingIds]}
              components={{
                img({ src, alt }) {
                  const file = blogImageName(typeof src === "string" ? src : "");
                  const image = readBlogImage(collection, file);
                  if (!image) return <span className="muted">Image unavailable{alt ? ` · ${alt}` : ""}</span>;
                  return (
                    <Image src={`/blog/media/${collection}/${file}`} alt={alt ?? ""} width={image.width} height={image.height} unoptimized />
                  );
                },
                p({ node, children }) {
                  const [child, ...rest] = node?.children ?? [];
                  if (child?.type === "element" && child.tagName === "img" && !rest.length) {
                    const caption = child.properties.title;
                    return <figure>{children}{typeof caption === "string" && <figcaption>{caption}</figcaption>}</figure>;
                  }
                  return <p>{children}</p>;
                },
              }}
            >
              {post.markdown}
            </ReactMarkdown>
          ) : <p className="muted">Start writing in your Markdown draft to see it here.</p>}
        </div>
      </article>
    </SiteShell>
  );
}
