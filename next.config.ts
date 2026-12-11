import type { NextConfig } from "next";

const developmentFiles = [
  "./content/drafts/**/*",
  "./content/case-studies/drafts/**/*",
  "./tests/fixtures/**/*",
  "./app/assets/resume-download-sample.pdf",
];

const config: NextConfig = {
  distDir: process.env.PORTFOLIO_TEST_BUILD === "1" ? ".next/portfolio-tests" : ".next",
  devIndicators: false,
  poweredByHeader: false,
  // Blog reads use validated filenames. Trace the approved collection explicitly.
  outputFileTracingIncludes: { "/blog/**": ["./content/posts/**/*"] },
  outputFileTracingExcludes: { "/*": developmentFiles, "next-server": developmentFiles },
};

export default config;
