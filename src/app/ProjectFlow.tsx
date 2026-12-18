"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import Recallio from "./flows/Recallio";
import WatchTime from "./flows/WatchTime";
import Trace from "./flows/Trace";
import SubWise from "./flows/SubWise";
import s from "./ProjectFlow.module.css";

const stories = {
  recallio: {
    name: "Citation validation", Frame: Recallio,
    steps: [
      "A search finds three saved documents. Each gets a number the model can cite.",
      "The model cites four references. One appears twice and one doesn’t exist.",
      "The server drops the repeated [2] and rejects [4] because only three documents were retrieved.",
      "The answer links to two sources. The server looks up their original URLs using the saved records.",
    ],
  },
  "true-watch-time": {
    name: "Playback speed", Frame: WatchTime,
    steps: [
      "At 6 PM you’re 15 minutes into a 45-minute video. At normal speed it finishes at 6:30.",
      "You switch to 1.5×. The video timeline still has 30 minutes left.",
      "The extension divides 30 minutes by 1.5. That’s 20 minutes of viewing time.",
      "The finish time moves to 6:20 PM. You’ve saved 10 minutes.",
    ],
  },
  traceflow: {
    name: "Request replay", Frame: Trace,
    steps: [
      "With capture enabled, the inspector records a request for 10 jobs in the selected tab.",
      "Change the limit to 25 in the inspector. The original request stays untouched.",
      "TraceFlow replays the edited request from the same tab, using the page’s session.",
      "The sample API returns 25 jobs. You can inspect the new response without changing the app.",
    ],
  },
  subwise: {
    name: "Renewal detection", Frame: SubWise,
    steps: [
      "The phone scans bank messages locally. The raw text stays on the device.",
      "Three ₹199 charges from the same merchant fall on the third of consecutive months.",
      "The user confirms the monthly subscription before it goes on the calendar.",
      "The next renewal is April 3. A background worker can now send a reminder.",
    ],
  },
};

function Walkthrough({ story, open }: { story: typeof stories[keyof typeof stories]; open: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const { name, steps, Frame } = story;
  const finished = step === steps.length - 1;
  const running = open && visible && !paused && !reduced && !finished;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    let inView = false;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.5;
      syncVisibility();
    }, { threshold: 0.5 });
    document.addEventListener("visibilitychange", syncVisibility);
    observer.observe(element);
    return () => {
      motion.removeEventListener("change", sync);
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  const advance = () => {
    setStep(current => Math.min(current + 1, steps.length - 1));
  };
  const reset = () => { setStep(0); setPaused(false); };

  return (
    <section className={s.flow} aria-label={name + " simulation"} ref={ref} data-running={running} data-suspended={!open || !visible} data-paused={paused && !finished}>
      <header className={s.head}>
        <span>{name}</span><small>Simulation</small>
      </header>
      <div className={s.display} data-step={step}><Frame step={step} /></div>
      <div className={s.caption} aria-live="polite" aria-atomic="true">
        <span>{String(step + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</span>
        <p key={step}>{steps[step]}</p>
      </div>
      <footer className={s.controls}>
        {finished ? (
          <button onClick={reset}><RotateCcw /> Replay</button>
        ) : reduced ? (
          <button onClick={advance}>Next <ChevronRight /></button>
        ) : (
          <button onClick={() => setPaused(!paused)}>
            {paused ? <><Play /> Resume</> : <><Pause /> Pause</>}
          </button>
        )}
        <div className={s.progress} aria-hidden="true">
          {steps.map((text, i) => (
            <span key={text} data-done={i < step || finished || (reduced && step === i)}>
              {i === step && !finished && !reduced && <i onAnimationEnd={running ? advance : undefined} />}
            </span>
          ))}
        </div>
        {!finished && !reduced && <button aria-label="Next step" onClick={advance}><SkipForward /></button>}
      </footer>
    </section>
  );
}

export default function ProjectFlow({ slug, open }: { slug: string; open: boolean }) {
  if (!Object.hasOwn(stories, slug)) return null;
  return <Walkthrough story={stories[slug as keyof typeof stories]} open={open} />;
}
