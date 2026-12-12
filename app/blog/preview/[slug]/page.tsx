import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readPost } from "../../../../content/blog.mjs";
import { BlogPost } from "../../../ui/blog-post";

export const metadata: Metadata = {
  title: "Draft preview",
  robots: { index: false, follow: false },
};

export default async function DraftPreview({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const post = readPost("draft", (await params).slug);
  if (!post) notFound();
  return <BlogPost post={post} draft />;
}
