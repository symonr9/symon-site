import { readFileSync } from "node:fs";
import { join } from "node:path";

export function GET() {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const sample = readFileSync(join(process.cwd(), "app", "assets", "resume-download-sample.pdf"));
  return new Response(new Uint8Array(sample), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="resume-download-sample.pdf"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
