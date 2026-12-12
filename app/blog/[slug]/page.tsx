import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedPosts, readPost } from "../../../content/blog.mjs";
import { BlogPost } from "../../ui/blog-post";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = readPost("published", (await params).slug);
  if (!post) notFound();
  return {
    title: post.title,
    description: post.summary,
    authors: [{ name: "Symon Ramos" }],
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      publishedTime: `${post.date}T00:00:00Z`,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const post = readPost("published", (await params).slug);
  if (!post) notFound();
  return <BlogPost post={post} />;
}
