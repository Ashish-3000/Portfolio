"use client";

import { useState } from "react";
import { Activity, Database, Server, Workflow, Send, ArrowRight } from "lucide-react";
import s from "./Intro.module.css";

const states = [
  {
    label: "Normal",
    copy: "The API saves the application and an outbox entry together. A worker delivers the event independently.",
  },
  {
    label: "Outage",
    copy: "The circuit breaker pauses delivery. The application stays saved and the pending event remains in the outbox.",
  },
  {
    label: "Recovery",
    copy: "The worker retries pending events with the original request ID so a retry can’t create a second application.",
  },
];

export default function ApplyFlow() {
  const [mode, setMode] = useState(0);
  const outage = mode === 1;
  return (
    <section className={s.flow} aria-label="Simplified job application flow">
      <div className={s.flowTitle}>
        <span><Workflow size={17} /> Application pipeline</span>
        <small>Simulation</small>
      </div>
      <div className={s.diagram} data-outage={outage}>
        <svg viewBox="0 0 400 184" preserveAspectRatio="none" aria-hidden="true">
          <path d="M84 43H316V141H84" />
          <path className={s.route} d={outage ? "M84 43H316V141" : "M84 43H316V141H84"} />
          <path className={s.route} d="M238 39l5 4-5 4M312 112l4 5 4-5" />
          {!outage && <path className={s.route} d="M162 137l-5 4 5 4" />}
          <path className={s.pulse} d={outage ? "M84 43H316V141" : "M84 43H316V141H84"} />
        </svg>
        <div><Server />Apply API</div>
        <div><Database />Outbox</div>
        <div><Activity />Worker</div>
        <div><Send />Downstream</div>
        <span className={s.delivery}>{["Send", "Paused", "Retry"][mode]}</span>
      </div>
      <div className={s.modes} role="group" aria-label="Simulate delivery conditions">
        {states.map(({ label }, index) => (
          <button key={label} aria-pressed={mode === index} onClick={() => setMode(index)}>
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite"><ArrowRight size={16} />{states[mode].copy}</p>
    </section>
  );
}
