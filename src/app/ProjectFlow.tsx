"use client";

import { useState } from "react";
import { Workflow } from "lucide-react";
import s from "./ProjectFlow.module.css";

type Tone = "ok" | "warn" | "off";
type Node = { label: string; value: string; tone: Tone };
type Scenario = { label: string; say: string; nodes: Node[]; outputs: [string, string][] };

// Recallio: citation validation against the retrieved saves.
const recallSaves = ["Postgres indexing notes", "Vector search primer", "Query tuning guide"];

function checkCitations(cites: number[]) {
  const kept: number[] = [];
  const duplicate: number[] = [];
  const invalid: number[] = [];
  for (const n of cites) {
    if (!Number.isInteger(n) || n < 1 || n > recallSaves.length) invalid.push(n);
    else if (kept.includes(n)) duplicate.push(n);
    else kept.push(n);
  }
  return { kept, duplicate, invalid };
}

function recallScenario(label: string, cites: number[], say: string): Scenario {
  const { kept, duplicate, invalid } = checkCitations(cites);
  const refs = (list: number[]) => list.map((n) => `[${n}]`).join(" ") || "none";
  const flagged = duplicate.length + invalid.length > 0;
  return {
    label,
    say,
    nodes: [
      { label: "Citations", value: refs(cites), tone: "ok" },
      { label: "Retrieved", value: `${recallSaves.length} results`, tone: "ok" },
      { label: "Validate", value: `${kept.length} valid`, tone: flagged ? "warn" : "ok" },
      { label: "Response", value: `${kept.length} ${kept.length === 1 ? "link" : "links"}`, tone: "ok" },
    ],
    outputs: [
      ["Kept", kept.map((n) => `[${n}] ${recallSaves[n - 1]}`).join("; ") || "none"],
      ["Discarded", refs([...duplicate, ...invalid])],
    ],
  };
}

// True Watch Time: remaining wall-clock minutes = video minutes ÷ playback rate.
const minutesLeft = 30;

function speedScenario(rate: number, say: string): Scenario {
  const shown = Math.round(minutesLeft / rate);
  return {
    label: `${rate}×`,
    say,
    nodes: [
      { label: "Video left", value: `${minutesLeft} min`, tone: "ok" },
      { label: "Playback", value: `${rate}×`, tone: "ok" },
      { label: "Shown", value: `${shown} min`, tone: "ok" },
    ],
    outputs: [
      ["Formula", `${minutesLeft} ÷ ${rate} = ${minutesLeft / rate} min`],
      ["Time saved", `${minutesLeft - shown} min`],
    ],
  };
}

// TraceFlow: bodies over 5 MB or streaming responses are skipped; metadata is always recorded.
const BODY_LIMIT = 5 * 1024 * 1024;

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function traceScenario(label: string, contentType: string, bytes: number | null, say: string): Scenario {
  const skip = contentType === "text/event-stream" ? "streaming" : bytes !== null && bytes > BODY_LIMIT ? "over 5 MB" : null;
  const size = bytes === null ? "unknown" : formatBytes(bytes);
  return {
    label,
    say,
    nodes: [
      { label: "Request", value: "GET /jobs", tone: "ok" },
      { label: "Response", value: contentType === "text/event-stream" ? "SSE" : "JSON", tone: "ok" },
      { label: "Body check", value: skip ? "Skip" : "Capture", tone: skip ? "warn" : "ok" },
      { label: "Record", value: skip ? "Metadata" : "With body", tone: "ok" },
    ],
    outputs: [
      ["Content type", contentType],
      ["Body", skip ? `skipped (${skip})` : `captured (${size})`],
    ],
  };
}

// SubWise: on-device SMS detection. Raw SMS never leaves the device.
const detected = "StreamBox · ₹199/month";

const flows: Record<string, { title: string; scenarios: Scenario[] }> = {
  recallio: {
    title: "Citation validation",
    scenarios: [
      recallScenario("Valid", [1, 3], "Both numbers point to retrieved sources. The server returns the original links."),
      recallScenario("Duplicate", [2, 2], "[2] is cited twice. The first reference is kept and the repeat is dropped."),
      recallScenario("Invalid", [1, 4], "[4] is outside the three retrieved results. The server returns only [1]."),
    ],
  },
  "true-watch-time": {
    title: "Playback speed",
    scenarios: [
      speedScenario(1, "At normal speed, the video finishes in 30 minutes."),
      speedScenario(1.5, "At 1.5× speed, you finish 10 minutes sooner."),
      speedScenario(2, "At double speed, you finish 15 minutes sooner."),
    ],
  },
  traceflow: {
    title: "Response capture",
    scenarios: [
      traceScenario("JSON", "application/json", 2150, "This small JSON response can be inspected alongside the request."),
      traceScenario("Streaming", "text/event-stream", null, "Streaming responses have no fixed end, so the body is skipped. Only metadata is recorded."),
      traceScenario("Over 5 MB", "application/json", 7_400_000, "The 7.1 MB response exceeds the 5 MB limit. TraceFlow keeps its metadata."),
    ],
  },
  subwise: {
    title: "Subscription detection",
    scenarios: [
      {
        label: "Confirm",
        say: "The phone detects a charge. After you confirm the suggestion, the server creates a subscription.",
        nodes: [
          { label: "SMS", value: "Local", tone: "ok" },
          { label: "Charge", value: "₹199", tone: "ok" },
          { label: "Review", value: "Confirm", tone: "ok" },
          { label: "Calendar", value: "Added", tone: "ok" },
        ],
        outputs: [["Suggestion", detected], ["Raw SMS sent", "No"]],
      },
      {
        label: "Dismiss",
        say: "The app sends the suggestion ID to mark it dismissed. No subscription is created.",
        nodes: [
          { label: "SMS", value: "Local", tone: "ok" },
          { label: "Charge", value: "₹199", tone: "ok" },
          { label: "Review", value: "Dismiss", tone: "warn" },
          { label: "Calendar", value: "No change", tone: "off" },
        ],
        outputs: [["Suggestion", detected], ["Raw SMS sent", "No"]],
      },
      {
        label: "Manual",
        say: "You enter the subscription details directly. This path bypasses SMS detection.",
        nodes: [
          { label: "Input", value: "Manual", tone: "ok" },
          { label: "Amount", value: "₹199", tone: "ok" },
          { label: "Cycle", value: "Monthly", tone: "ok" },
          { label: "Calendar", value: "Added", tone: "ok" },
        ],
        outputs: [["Entry", detected], ["Raw SMS sent", "No"]],
      },
    ],
  },
};

export default function ProjectFlow({ slug }: { slug: string }) {
  const [index, setIndex] = useState(0);
  const flow = flows[slug];
  if (!flow) return null;
  const scenario = flow.scenarios[index] ?? flow.scenarios[0];

  return (
    <section className={s.flow} aria-label={`${flow.title} simulation`}>
      <header className={s.head}>
        <span className={s.title}><Workflow size={17} aria-hidden="true" />{flow.title}</span>
        <small className={s.tag}>Simulation</small>
      </header>

      <div className={s.modes} role="group" aria-label={`${flow.title} scenario`}>
        {flow.scenarios.map((sc, i) => (
          <button
            key={sc.label}
            type="button"
            className={s.mode}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <ol key={scenario.label} className={s.diagram} aria-label="Flow steps">
        {scenario.nodes.map((node) => (
          <li key={node.label} className={s.node} data-tone={node.tone}>
            <span className={s.nodeLabel}>{node.label}</span>
            <span className={s.nodeValue}>{node.value}</span>
          </li>
        ))}
      </ol>

      <dl className={s.outputs}>
        {scenario.outputs.map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <p className={s.say} aria-live="polite">
        {scenario.say}
      </p>
    </section>
  );
}
