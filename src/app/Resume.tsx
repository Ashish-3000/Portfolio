import Project from "./Project";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import styles from "./Resume.module.css";

const experience = [
  {
    role: "Senior Backend Engineer",
    company: "Northwind Labs",
    period: "2022 — Present",
    place: "Remote",
    points: [
      "Maintained 99.95% uptime for the payments API over 18 months.",
      "Cut p95 latency on the ledger service from 480 ms to 120 ms.",
    ],
  },
  {
    role: "Backend Engineer",
    company: "Harbor Systems",
    period: "2019 — 2022",
    place: "Austin, TX",
    points: [
      "Built the event pipeline that feeds analytics from 40+ services.",
      "Led the move from a monolith to four independently deployed services.",
    ],
  },
];

const projects = [
  {
    no: "01",
    title: "Ledgerline",
    stack: "TypeScript · Postgres · Kafka",
    summary: "Event-sourced billing ledger with idempotent writes.",
    detail:
      "Append-only event store with snapshots every 500 events. Consumers replay from offsets, so reports can be rebuilt without touching production tables.",
  },
  {
    no: "02",
    title: "Quayside",
    stack: "Go · Redis · SQS",
    summary: "Webhook delivery with signed payloads and backoff.",
    detail:
      "Per-endpoint queues, exponential retry capped at 24 hours, and a dead-letter view. Stable delivery IDs let receivers recognize retries.",
  },
  {
    no: "03",
    title: "Tidewater",
    stack: "Python · Airflow · BigQuery",
    summary: "Nightly pipeline that syncs CRM data into the warehouse.",
    detail:
      "Incremental loads keyed on updated_at, schema checks before each run, and alerts on row-count drift larger than 2%.",
  },
];

export default function Resume() {
  return (
    <section id="resume" className={styles.resume} aria-labelledby="resume-name">
      <header className={styles.header}>
        <p className={styles.kicker}>Résumé</p>
        <h2 id="resume-name" className={styles.name}>
          John Doe
        </h2>
        <p className={styles.role}>Backend Engineer</p>
        <p className={styles.summary}>
          I build payment APIs and event pipelines. For the past seven years, I’ve worked with Go, Python and TypeScript.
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
                  <time>{job.period}</time>
                  <span aria-hidden="true"> / </span>
                  <span>{job.place}</span>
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

      <footer id="contact" className={styles.footer}>
        <h3 className={styles.sectionTitle}>Contact</h3>
        <p>
          <a href="mailto:john.doe@example.com" className={styles.email}>
            john.doe@example.com <ArrowUpRight aria-hidden="true" />
          </a>
        </p>
        <a href="#top" className={styles.backToTop}>
          Back to top <ArrowUp size={16} aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}
