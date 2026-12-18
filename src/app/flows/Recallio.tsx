import type { CSSProperties } from "react";
import { Check, ExternalLink, Search, X } from "lucide-react";
import s from "./Recallio.module.css";

const docs = ["Postgres indexing notes", "Query tuning guide", "Pricing draft"];
const citations = [1, 2, 2, 4];
const accepted = [...new Set(citations)].filter(n => n <= docs.length);
const labels = ["3 saved documents", "Model citations", "Server check", "Sources returned"];
const values = ["[1] [2] [3]", "4 returned", "[2] repeat · [4] invalid", "2 linked"];

function citeState(n: number, i: number, step: number) {
  if (step < 2) return undefined;
  if (n > docs.length) return "bad";
  if (citations.indexOf(n) !== i) return "dup";
  return "ok";
}

export default function Recallio({ step }: { step: number }) {
  return (
    <div className={s.recallio} data-step={step} role="img" aria-label={`${labels[step]}: ${values[step]}`}>
      <div className={s.stage}>
        <div className={s.query}>
          <Search /> How can I speed up reads?<i className={s.caret} />
        </div>

        <ol className={s.hits}>
          {docs.map((doc, i) => {
            const linked = step === 3 && accepted.includes(i + 1);
            const dim = step === 3 && !linked;
            return (
              <li
                key={doc}
                className={s.hit}
                style={{ "--i": i } as CSSProperties}
                data-state={linked ? "linked" : dim ? "dim" : undefined}
              >
                <div className={s.top}>
                  <span className={s.num}>{i + 1}</span>
                  <span>{doc}</span>
                </div>
                <div className={s.link}><ExternalLink /> linked</div>
              </li>
            );
          })}
        </ol>

        <div className={s.cites} aria-hidden="true">
          {citations.map((n, i) => {
            const state = citeState(n, i, step);
            if (step === 3 && state !== "ok") return null;
            return (
              <b key={i} data-state={state} style={{ "--i": i } as CSSProperties}>
                {state === "ok" && <Check />}
                {(state === "bad" || state === "dup") && <X />}
                [{n}]
              </b>
            );
          })}
        </div>

        <div key={step} className={s.result}>
          <span>{labels[step]}</span>
          <strong>{values[step]}</strong>
        </div>
      </div>
    </div>
  );
}
