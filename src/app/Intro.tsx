"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowDown, RotateCcw } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Smoke from "./Smoke";
import s from "./Intro.module.css";

gsap.registerPlugin(useGSAP);

export default function Intro() {
  const stage = useRef<HTMLElement>(null);
  const [take, replay] = useState(0);
  const [loaded, ready] = useState(false);
  const interacted = useRef(false);

  useGSAP(() => {
    const listeners = new AbortController();
    let entrance: gsap.core.Tween | undefined;
    const interrupt = () => {
      interacted.current = true;
      entrance?.kill();
    };
    for (const event of ["pointerdown", "keydown", "wheel", "touchstart", "hashchange"]) {
      window.addEventListener(event, interrupt, { passive: true, signal: listeners.signal });
    }
    document.addEventListener("visibilitychange", interrupt, { signal: listeners.signal });

    const media = gsap.matchMedia();
    if (loaded) media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline
        .from("[data-valley]", { scale: 1.18, duration: 3.3 }, 0)
        .from("[data-camera]", { scale: 1.78, transformOrigin: "50% 24%", duration: 2.6 }, 0)
        .from("[data-arm]", {
          rotation: (index) => index === 0 ? -49 : 49,
          duration: 1.32, ease: "sine.inOut", stagger: 0.045,
        }, 0.08)
        .to("[data-flash]", { opacity: 0.72, duration: 0.27, ease: "power2.in" }, 0.51)
        .to("[data-flash]", { opacity: 0, duration: 1.38 }, 0.78)
        .from("h1 span", { yPercent: 32, opacity: 0, stagger: 0.09, duration: 1.24 }, 0.86)
        .from("[data-role]", { y: 12, opacity: 0, duration: 0.8 }, 1.45);
      const resume = document.getElementById("resume");
      if (!take && resume) {
        const position = { y: 0 };
        entrance = gsap.to(position, {
          y: () => resume.offsetTop,
          duration: 1.35,
          ease: "power3.inOut",
          paused: true,
          onUpdate: () => window.scrollTo({ top: position.y, behavior: "instant" }),
        });
        timeline.call(() => {
          if (!interacted.current && !location.hash && !window.scrollY && !document.hidden) {
            entrance?.play();
          }
        }, [], 4.6);
      }
    });
    return () => {
      listeners.abort();
      media.revert();
    };
  }, { scope: stage, dependencies: [loaded, take], revertOnUpdate: true });

  return (
    <section id="top" ref={stage} className={s.stage} data-ready={loaded} aria-label="Introduction">
      <div className={s.valley} data-valley />
      <div className={s.flash} data-flash />
      {loaded && <Smoke key={take} />}
      <h1><span>John</span> <span>Doe</span></h1>
      <div className={s.figure} data-camera>
        <Image src="/black-suit.webp" alt="Illustrated portrait in a black suit with outstretched arms"
          className={s.body} fill priority unoptimized onLoad={() => ready(true)} />
        <div data-arm className={s.leftArm} aria-hidden="true" />
        <div data-arm className={s.rightArm} aria-hidden="true" />
      </div>
      <header>
        <a href="#top" aria-label="John Doe" className={s.mark}>JD<span>.</span></a>
        <nav aria-label="Portfolio"><a href="#experience">Experience</a><a href="#projects">Projects</a><a href="#contact">Contact</a></nav>
      </header>
      <div className={s.controls}>
        <p data-role>Backend Engineer</p>
        <a href="#resume">View résumé <ArrowDown size={17} /></a>
        <button onClick={() => replay(take + 1)} aria-label="Replay introduction"><RotateCcw size={18} /></button>
      </div>
    </section>
  );
}
