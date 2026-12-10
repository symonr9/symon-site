# Design and photography concepts

## Current direction

Use **Symon Ramos** as the site title and **“Hi, I’m Symon”** as the homepage greeting. Combine the Studio index’s simple navigation and clear type hierarchy with the editorial layout’s photographic introduction, split flagship feature, and writing below it.

- Use pure white (`#FFFFFF`) for the page, navy (`#182C41`) for text, and light blue (`#B9DEFA`) for the portrait backing and résumé link. Use a softer wash (`#EDF7FF`) for the project image mount and a deep blue (`#244D71`) for text links and focus outlines.
- Set the hero greeting in upright Garamond, matching the project heading style at a larger size. The mockup uses Trebuchet MS for the header wordmark and Bahnschrift for navigation and small labels. These are local preview fonts with fallbacks. Final web fonts are open.
- Put a Polaroid-style portrait on the left with a square crop, a thin white frame, a deeper caption margin below the image, and light-blue backing. Let the greeting wrap at word boundaries as needed. A short introduction wraps alongside the portrait and longer copy flows below it.
- On phones, keep the portrait compact, allow the navigation to wrap, and stack the project image, description, writing, and experience in reading order. On tablets and desktops, use the two-column project spread and keep the portrait and greeting side by side. Check phone and tablet widths, including portrait and landscape, plus keyboard and touch use in the local build.
- Feature Kwento Time with the two Conversation Threads screenshots from its public homepage beside a short explanation of the app. Link to the product now and plan the case study around a firsthand design or engineering decision. Use the studio-style index for supporting projects, followed by one blog entry and compact experience. [Kwento Time product site](https://kwentotime.netlify.app/) · [App Store listing](https://apps.apple.com/us/app/kwento-time/id6792349585)

## Interior pages

- **Selected work.** Start with the Kwento Time art and short summary, then list supporting projects in compact editorial rows. The Kwento Time detail demonstrates a shared note edit with three annotated app screenshots. See the [case study storyboard](portfolio-design-and-engineering-brief.md#kwento-time-case-study).
- **Blog.** Use a chronological list and a narrow reading column for articles. When Symon publishes a post about a project, link between the case study and the article where it helps readers. See the [blog plan](blog-plan.md).
- **Experience.** Set dates beside roles and companies on wider screens and above them on phones. Use short bullets with specific contributions and outcomes. The mockup uses placeholders for employers, dates, and achievements.

## Ideas to try with real content

- **Annotate one project artifact.** Pick a screenshot, sketch, or diagram and point to a decision you can explain in a sentence. Use the blue accent to frame that specific detail.
- **Link a build note to its project.** Put the overview and outcome on the case study. Use the blog for a closer look at a tradeoff, something you tried, or what you’d change. Link the two so a visitor can follow either path.
- **Add one real personal detail.** A short caption under the portrait or an About line can mention something you’re making, learning, or doing outside work. Write it in Symon’s own words once the detail is chosen.

## Personal details to gather

- A short first-person introduction that uses Symon’s own phrasing. Start with what you enjoy working on and one concrete example from a project you chose to build.
- An approved portrait or photo from a real workspace. Keep its setting or caption if it tells visitors something specific about you.
- A flagship project image, diagram, or early sketch with an annotation only someone who worked on it could write. Reuse that annotation style in case studies and blog posts.
- An article preview once Symon chooses to publish a post. See the [blog plan](blog-plan.md).

## Photography brief

- **Primary portrait.** Take a current, natural shoulder-up or chest-up photo in soft window light or open shade. Start with a plain, matte background and everyday professional clothing. Include enough room for a 4:5 crop and a square crop, and keep the face away from the edges. Take a few frames looking at the camera and a few with a relaxed, off-camera glance.
- **Optional About photo.** Use a wider workbench, desk, or other real setting if it adds something to the bio. Check screens, badges, documents, mirrors, and the background for private details. Keep originals private and remove location metadata from public exports.
- **Project imagery.** Pick an actual screenshot, before-and-after comparison, or annotated architecture diagram. For infrastructure work, a readable system diagram can explain more than a stock photo or terminal screenshot. Redact customer details and use approved figures or sample data.
- **Web exports.** Reserve image dimensions, provide responsive crops, write meaningful alt text for informative images, and use empty alt text for decorative images. Use modern compressed formats. Measure which image sets Largest Contentful Paint on each viewport before adjusting fetch priority. Lazy-load below-the-fold imagery. [Google guidance on optimizing LCP](https://web.dev/articles/optimize-lcp) · [web.dev responsive images](https://web.dev/learn/images/descriptive)

## Motion and accessibility

- Limit motion to the portrait print. Try a single 460 ms gesture where the print lifts about 5 px, tilts about 2°, and settles back into place. The local mockup has a replay control to test the motion. For the site, consider playing it once when the portrait is first visible, with the image and the rest of the page already in place. Skip it for people who prefer reduced motion. A simple transform can use CSS or the browser’s animation API. Revisit Motion for React if the design calls for coordinated animation later.
- Use dark navy text on baby-blue fills and a deeper blue for standalone links or focus outlines. Keep the headline, key links, and flagship project visible when the page first paints.
- Use WCAG 2.2 AA as the design target. Check text and control contrast, visible focus, heading order, touch target spacing, and reflow on small screens. Build the content and navigation with ordinary links and headings so they work without scripts. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Use Google's good field thresholds as targets at the 75th percentile, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Before launch, use a production build and lab tools to catch regressions. Field data depends on real traffic and may be unavailable for a new portfolio. [Google Web Vitals](https://web.dev/articles/vitals)
