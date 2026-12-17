"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUpRight, RotateCcw } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import s from "./Intro.module.css";

gsap.registerPlugin(useGSAP);

export default function Intro() {
  const replay = useRef<() => void>(null);
  const clip = useRef<HTMLVideoElement>(null);

  useGSAP(() => {
    const video = clip.current;
    if (!video) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const options = { signal: events.signal };
    let deadline = 0;
    let playing = false;

    const dismiss = () => {
      if (!video) return;
      clearTimeout(deadline);
      playing = false;
      video.pause();
      gsap.killTweensOf(video);
      video.style.opacity = "0";
      video.style.pointerEvents = "none";
    };

    const start = () => {
      if (!video || motion.matches || document.hidden) return;
      dismiss();
      playing = true;
      const src = matchMedia("(orientation: portrait)").matches
        ? "/impact-mobile.mp4" : "/impact.mp4";
      if (video.getAttribute("src") !== src) video.src = src;
      else video.currentTime = 0;
      video.muted = true;
      deadline = window.setTimeout(dismiss, 1600);
      video.play().catch(() => {
        if (video.paused) dismiss();
      });
    };

    video.addEventListener("playing", () => {
      if (!playing) return;
      clearTimeout(deadline);
      deadline = window.setTimeout(dismiss, 2500);
      video.style.pointerEvents = "auto";
      gsap.to(video, { opacity: 1, duration: 0.12, overwrite: true });
    }, options);
    video.addEventListener("timeupdate", () => {
      if (!playing || video.currentTime < 1.12) return;
      playing = false;
      gsap.to(video, { opacity: 0, duration: 0.48, ease: "power2.inOut", onComplete: dismiss });
    }, options);
    for (const event of ["error", "ended", "stalled"]) video.addEventListener(event, dismiss, options);
    for (const event of ["scroll", "keydown", "pointerdown", "wheel"]) {
      window.addEventListener(event, dismiss, { ...options, passive: true });
    }
    motion.addEventListener("change", dismiss, options);
    document.addEventListener("visibilitychange", dismiss, options);
    replay.current = start;
    if (!window.scrollY && !location.hash) start();
    return () => {
      replay.current = null;
      events.abort();
      dismiss();
    };
  }, []);

  return (
    <section id="top" className={s.stage} aria-label="Introduction">
      <header>
        <a className={s.mark} href="#top" aria-label="Ashish Singh">AS<span>.</span></a>
        <nav aria-label="Portfolio">
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <div className={s.content}>
        <p>Backend Engineer <span>/</span> Bengaluru, India</p>
        <h1>Ashish Singh</h1>
        <div className={s.actions}>
          <a href="#experience">Explore work <ArrowDown size={17} /></a>
          <a href="/Ashish-Singh.pdf" target="_blank" rel="noopener">Résumé <ArrowUpRight size={18} /></a>
        </div>
      </div>
      <video ref={clip} className={s.film} muted playsInline aria-hidden="true" preload="none" />
      <div className={s.bottom}>
        <p>SDE II at Apna</p>
        <button onClick={() => replay.current?.()}
          aria-label="Replay introduction"><RotateCcw size={16} /> Replay intro</button>
      </div>
    </section>
  );
}
