import Project from "./Project";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import styles from "./Resume.module.css";

const experience = [
  {
    role: "SDE II",
    company: "Apna",
    period: "Nov 2025 — Present",
    points: [
      "Built a write path for roughly 340,000 job applications a day. An outbox, background worker and idempotent request IDs protect against lost or duplicate applications during outages.",
      "Cut average PostgreSQL read latency from about 4 seconds to 15–30 ms by caching frequent reads, tuning the connection pool and removing retries that amplified load.",
      "Migrated five job endpoints from Django to Go, gradually moving all 100,000 daily requests from Android and web clients to the new service.",
      "Moved 600,000 daily job emails to SendGrid using Kafka, signed application links and a phased rollout.",
      "Shipped AI mock interviews for over 2,000 candidates a day, including language scoring and asynchronous WhatsApp reports.",
    ],
  },
  {
    role: "Software Developer",
    company: "project44",
    period: "Aug 2023 — May 2025",
    points: [
      "Built the webhook ingestion path for over 60,000 proof-of-delivery files a day using Kinesis, Lambda and Java. Streamed large files and filtered duplicates.",
      "Created a reusable framework for 20+ logistics integrations across REST, SOAP and webhooks. The team adopted my CloudWatch monitoring setup across its services.",
      "Built a Gemini assistant that explained JSON mappings to support staff, cutting the need for engineering help by about half.",
    ],
  },
  {
    role: "Software Development Engineer",
    company: "Amazon",
    period: "Jul 2022 — Mar 2023",
    points: [
      "Built the REST APIs and web interface for on-demand CSV exports so business teams could download reports without asking engineering.",
    ],
  },
];

const projects = [
  {
    no: "01",
    title: "Recallio",
    stack: "TypeScript · Next.js · React Native · PostgreSQL · pgvector",
    summary: "Save links from the web, phone or Chrome and ask questions about your collection.",
    detail: "I combined keyword and vector search using reciprocal rank fusion. The model cites numbered results, and the server maps them back to saved links, discarding invalid or duplicate references.",
    url: "https://www.recallio.app/",
    link: "Visit Recallio",
  },
  {
    no: "02",
    title: "True Watch Time",
    stack: "JavaScript · Chrome extension",
    summary: "See when a YouTube video will finish at your current playback speed.",
    detail: "The extension recalculates the remaining time and estimated finish time as you seek or change speed, directly inside the YouTube player.",
    url: "https://chromewebstore.google.com/detail/true-watch-time/ipilpgmkckmlbkecadjdbdhlhkipdnip",
    link: "Chrome Web Store",
  },
  {
    no: "03",
    title: "TraceFlow",
    stack: "Chrome extension · Fetch · XMLHttpRequest",
    summary: "Inspect and replay HTTP requests in the tab that made them.",
    detail: "You choose which tabs to capture. The extension skips streaming, binary and large response bodies so debugging a page doesn’t interrupt media playback.",
  },
  {
    no: "04",
    title: "SubWise",
    stack: "Go · PostgreSQL · React Native",
    summary: "Track recurring payments and upcoming renewals. Currently offline.",
    detail: "The app looks for recurring charges in bank messages on the device. Users confirm suggested subscriptions without uploading the raw SMS messages. A Go worker schedules billing reminders.",
  },
];

export default function Resume() {
  return (
    <section id="resume" className={styles.resume} aria-label="Résumé">
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Bengaluru, India</p>
          <h2 className={styles.name}>Backend<br />Engineer</h2>
        </div>
        <p className={styles.summary}>
          I’m Ashish. At Apna, I work on what happens after someone taps Apply, from keeping applications safe during outages to delivering interview feedback.
        </p>
      </header>

      <section id="experience" className={styles.section} aria-labelledby="experience-title">
        <h3 id="experience-title" className={styles.sectionTitle}>
          Experience
        </h3>
        <ol className={styles.jobs}>
          {experience.map((job) => (
            <li key={job.company} className={styles.job}>
              <div className={styles.jobHead}>
                <h4 className={styles.jobRole}>
                  {job.role} <span className={styles.company}>{job.company}</span>
                </h4>
                <p className={styles.meta}>
                  {job.period}
                </p>
              </div>
              <ul className={styles.points}>
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section id="projects" className={styles.section} aria-labelledby="projects-title">
        <h3 id="projects-title" className={styles.sectionTitle}>
          Projects
        </h3>
        <div className={styles.projects}>
          {projects.map((project) => (
            <Project key={project.title} {...project} />
          ))}
        </div>
      </section>

      <section className={styles.section} aria-label="Skills and education">
        <div className={styles.job}>
          <h3 className={styles.sectionTitle}>Skills</h3>
          <div className={styles.skills}>
            <p>Go, Java, TypeScript, JavaScript, Dropwizard, Node.js, React and Next.js</p>
            <p>PostgreSQL, Redis, Kafka, Elasticsearch, AWS Lambda, Kinesis and CloudWatch</p>
            <p>Distributed systems, API design, observability, retrieval and LLM evaluation</p>
          </div>
        </div>
        <div className={styles.job}>
          <h3 className={styles.sectionTitle}>Education</h3>
          <div>
            <p className={styles.jobRole}>Army Institute of Technology, Pune</p>
            <p className={styles.company}>B.E. in Information Technology</p>
            <p className={styles.meta}>July 2022 · 9.28 CGPA</p>
          </div>
        </div>
      </section>

      <footer id="contact" className={styles.footer}>
        <h3 className={styles.sectionTitle}>Contact</h3>
        <p>
          <a href="mailto:ashish02singh03@gmail.com" className={styles.email}>
            ashish02singh03@gmail.com <ArrowUpRight aria-hidden="true" />
          </a>
        </p>
        <div className={styles.socials}>
          <a href="https://github.com/Ashish-3000">GitHub</a>
          <a href="https://www.linkedin.com/in/ashish-sing/">LinkedIn</a>
          <a href="/Ashish-Singh.pdf">Résumé PDF</a>
        </div>
        <a href="#top" className={styles.backToTop}>
          Back to top <ArrowUp size={16} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
