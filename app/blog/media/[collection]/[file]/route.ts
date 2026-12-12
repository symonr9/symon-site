import { readBlogImage } from "../../../../../content/blog.mjs";

export async function GET(_request: Request, { params }: { params: Promise<{ collection: string; file: string }> }) {
  const { collection, file } = await params;
  if (collection !== "published" && !(collection === "draft" && process.env.NODE_ENV === "development")) {
    return new Response(null, { status: 404 });
  }
  const image = readBlogImage(collection, file);
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image.bytes), {
    headers: { "Content-Type": image.type, "X-Content-Type-Options": "nosniff", ...(collection === "draft" ? { "Cache-Control": "no-store" } : {}) },
  });
}
