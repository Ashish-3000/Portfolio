import { ArrowRight, Globe, Pencil } from "lucide-react";
import s from "./Event.module.css";

export default function Trace({ step }: { step: number }) {
  const limit = step === 0 ? 10 : 25;
  return (
    <div className={s.scene} aria-hidden="true">
      <div className={s.query}><Globe /><strong>GET</strong><code>/jobs?limit=<mark>{limit}</mark></code></div>
      <div className={s.network}>
        <span><Pencil />Inspector</span>
        <div data-sent={step >= 2}><i /><ArrowRight /></div>
        <span><Globe />Original tab</span>
      </div>
      <div key={step} className={s.result}>
        <span>{["Captured", "Edited locally", "Replaying…", "Response"][step]}</span>
        <strong>{["200 OK · 10 jobs", "limit = 25", "GET /jobs", "200 OK · 25 jobs"][step]}</strong>
      </div>
    </div>
  );
}
