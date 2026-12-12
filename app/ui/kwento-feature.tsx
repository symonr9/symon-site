import Image from "next/image";
import Link from "next/link";
import amelia from "../assets/kwento-amelia.jpg";
import benjamin from "../assets/kwento-benjamin.jpg";

export const kwentoSummary =
  "A conversation notebook for remembering the little things people tell you. Keep notes, questions, and important dates together for the next time you catch up.";

export function KwentoFeature({ headingLevel }: { headingLevel: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="feature">
      <figure>
        <div className="project-mount">
          <Image
            className="project-screen project-screen-left"
            src={benjamin}
            sizes="(max-width: 37rem) 30vw, 145px"
            alt="Conversation Threads on Benjamin’s notecard"
          />
          <Image
            className="project-screen project-screen-right"
            src={amelia}
            sizes="(max-width: 37rem) 30vw, 145px"
            alt="Conversation Threads on Amelia’s notecard"
          />
        </div>
        <figcaption>Conversation Threads in Kwento Time</figcaption>
      </figure>
      <div className="feature-copy">
        <Heading className="feature-title">Kwento Time</Heading>
        <p>{kwentoSummary}</p>
        <Link className="text-link" href="/projects/kwento-time">
          Explore this project <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
