import type { MetadataRoute } from "next";
import { publishedPosts } from "../content/blog.mjs";
import { kwentoTime } from "./kwento-time";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.PORTFOLIO_SITE_URL ?? "http://127.0.0.1:3000";
  const pages = ["/", "/work", `/projects/${kwentoTime.slug}`, "/experience", "/blog"];
  return [
    ...pages.map((page) => ({ url: new URL(page, origin).href })),
    ...publishedPosts().map((post) => ({ url: new URL(`/blog/${post.slug}`, origin).href })),
  ];
}
