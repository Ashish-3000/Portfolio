"use client";

import { useEffect, useRef } from "react";
import { ArrowDownRight, ArrowUpRight, Play, Github, Linkedin, Mail } from "lucide-react";
import { animate } from "motion/mini";
import ApplyFlow from "./ApplyFlow";
import s from "./Intro.module.css";

export default function Intro() {
  const scene = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const replay = useRef<() => void>(null);

  useEffect(() => {
    const layer = scene.current;
    const copy = title.current;
    if (!layer || !copy || !layer.animate) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    const image = new Image();
    let run = 0;
    let controls: ReturnType<typeof animate>[] = [];

    const stop = () => {
      run++;
      for (const control of controls) control.cancel();
      controls = [];
      layer.hidden = true;
      copy.removeAttribute("style");
    };

    const play = async (automatic = false) => {
      if (reduced.matches || document.hidden) return stop();
      if (!automatic) stop();
      const current = run;
      const start = performance.now();
      if (!image.src) image.src = "/ignition.webp";
      try {
        await image.decode();
      } catch {
        if (current === run) stop();
        return;
      }
      if (current !== run) return;
      if (automatic && performance.now() - start > 850) return stop();
      if (automatic) {
        try { sessionStorage.setItem("intro-played", "1"); } catch { /* Storage is optional. */ }
      }
      layer.hidden = false;
      const light = layer.querySelector("[data-light]")!;
      const sparks = layer.querySelectorAll("i");
      controls = [
        animate(layer, { opacity: [0, 1, 1, 0] }, {
          duration: 2.05, times: [0, .08, .55, 1], ease: "easeInOut",
        }),
        animate(light, {
          opacity: [0, .84, 0],
          transform: ["scale(.15)", "scale(1)", "scale(2.4)"],
        }, { duration: 1.1, times: [0, .18, 1], ease: "easeOut" }),
        animate(copy, { opacity: [0, 1], transform: ["translateY(18px)", "translateY(0px)"] },
          { duration: .9, delay: 1.34, ease: [.22, .72, .18, 1] }),
      ];
      sparks.forEach((spark, i) => {
        const x = (i % 2 ? 1 : -1) * (22 + (i * 17) % 39);
        const y = (i * 29) % 58 - 41;
        controls.push(animate(spark, {
          opacity: [0, 1, 0],
          transform: [`translate(0,0) rotate(${-y}deg)`, `translate(${x}vw,${y}vh) rotate(0deg)`],
        }, { duration: .85 + (i % 7) * .12, delay: .12 + (i % 5) * .04, ease: "easeOut" }));
      });
      await Promise.all(controls.map(control => control.finished));
      if (run === current) stop();
    };

    replay.current = () => void play();
    for (const event of ["scroll", "wheel", "pointerdown", "keydown"]) {
      window.addEventListener(event, stop, options);
    }
    document.addEventListener("visibilitychange", stop, options);
    reduced.addEventListener("change", stop, options);
    if (!location.hash && !window.scrollY && !reduced.matches) {
      try {
        if (!sessionStorage.getItem("intro-played")) {
          void play(true);
        }
      } catch {
        // Keep the portfolio immediately accessible when storage is disabled.
      }
    }
    return () => {
      events.abort();
      replay.current = null;
      stop();
    };
  }, []);

  return (
    <section id="top" className={s.stage} aria-label="Introduction">
      <header>
        <a className={s.mark} href="#top" aria-label="Ashish Singh">as<span>.</span></a>
        <nav aria-label="Portfolio">
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className={s.resume} href="/Ashish-Singh.pdf" target="_blank" rel="noopener">Résumé <ArrowUpRight size={16} /></a>
      </header>
      <div className={s.hero} ref={title}>
        <div className={s.content}>
          <p className={s.location}>Bengaluru, India</p>
          <h1>Ashish Singh<span>.</span></h1>
          <h2>Backend Engineer</h2>
          <p className={s.lead}>I build reliable APIs and event pipelines. At Apna, I designed the write path for <strong>about 340,000 applications a day</strong>.</p>
          <div className={s.actions}>
            <a href="#projects">View projects <ArrowDownRight size={18} /></a>
            <a href="https://github.com/Ashish-3000" aria-label="GitHub"><Github /></a>
            <a href="https://www.linkedin.com/in/ashish-sing/" aria-label="LinkedIn"><Linkedin /></a>
            <a href="mailto:ashish02singh03@gmail.com" aria-label="Email Ashish"><Mail /></a>
          </div>
        </div>
        <ApplyFlow />
      </div>
      <div ref={scene} className={s.scene} aria-hidden="true" hidden>
        <div data-light />
        {Array.from({ length: 28 }, (_, i) => <i key={i} />)}
      </div>
      <div className={s.bottom}>
        <p>Go <span>/</span> Java <span>/</span> PostgreSQL <span>/</span> Kafka</p>
        <button onClick={() => replay.current?.()}
          aria-label="Replay introduction"><Play size={13} /> Play intro</button>
      </div>
    </section>
  );
}
