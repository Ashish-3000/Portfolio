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
  const [portraitReady, setPortraitReady] = useState(false);
  const [blastReady, setBlastReady] = useState(false);
  const loaded = portraitReady && blastReady;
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
        .to("[data-flash]", { opacity: 1, duration: 0.09, ease: "power2.in" }, 0.23)
        .to("[data-flash]", { opacity: 0, duration: 0.72 }, 0.32)
        .fromTo("[data-burst]", { scale: 0.06, opacity: 0 }, {
          opacity: 1, scale: 1, duration: 0.56, stagger: 0.105, ease: "expo.out",
        }, 0.25)
        .to("[data-burst]", {
          scale: 1.32, yPercent: -8, duration: 1.85, stagger: 0.105, ease: "sine.out",
        }, 0.81)
        .to("[data-burst]", { opacity: 0, duration: 1.34, stagger: 0.08, ease: "sine.inOut" }, 0.9)
        .to("[data-valley]", {
          keyframes: [{ x: -6, y: 4 }, { x: 5, y: -3 }, { x: -2, y: 2 }, { x: 0, y: 0 }],
          duration: 0.32, ease: "none",
        }, 0.34)
        .from("h1 span", { yPercent: 32, opacity: 0, stagger: 0.09, duration: 1.1 }, 1.44)
        .from("[data-role]", { y: 12, opacity: 0, duration: 0.8 }, 1.78);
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
      <div className={s.blast} aria-hidden="true">
        <div data-burst>
          <Image src="/blast.webp" alt="" fill unoptimized priority
            onLoad={() => setBlastReady(true)} onError={() => setBlastReady(true)} />
        </div>
        <div data-burst />
        <div data-burst />
      </div>
      <div className={s.flash} data-flash />
      {loaded && <Smoke key={take} />}
      <h1><span>John</span> <span>Doe</span></h1>
      <div className={s.figure} data-camera>
        <Image src="/black-suit.webp" alt="Illustrated portrait in a black suit with outstretched arms"
          className={s.body} fill priority unoptimized onLoad={() => setPortraitReady(true)} />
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
