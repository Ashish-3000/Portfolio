import s from "./WatchTime.module.css";

// Decorative mini player. The parent owns the step, controls and captions.
export default function WatchTime({ step }: { step: number }) {
  const fast = step >= 1;
  const shrunk = step >= 2;
  const done = step >= 3;
  const pending = step === 1;
  const watch = pending ? "…" : shrunk ? "20 min" : "30 min";

  return (
    <div className={s.wt} data-step={step} aria-hidden="true">
      <div className={s.screen}>
        <div className={s.head}>
          <span className={s.play}>
            <svg viewBox="0 0 10 12"><path d="M0 0 10 6 0 12Z" /></svg>
            <span>15:00 / 45:00</span>
          </span>
          <span key={fast ? "fast" : "normal"} className={s.speed}>{fast ? "1.5×" : "1×"}</span>
        </div>
        <div className={s.track}><i /></div>
      </div>

      <div className={s.rows}>
        <div>
          <span>Video left</span>
          <span className={s.bar}><i /></span>
          <b>30 min</b>
        </div>
        <div className={s.watch} data-pending={pending || undefined} data-shrink={shrunk || undefined}>
          <span>Watch time</span>
          <span className={s.bar}><i /></span>
          <b key={watch}>{watch}</b>
        </div>
      </div>

      <div className={s.clock}>
        <span className={s.now}>6:00 PM</span>
        <span key={done ? "late" : "early"} className={s.end}>{done ? "Ends 6:20 PM" : shrunk ? "+ 20 min" : fast ? "30 ÷ 1.5" : "Ends 6:30 PM"}</span>
      </div>
    </div>
  );
}
