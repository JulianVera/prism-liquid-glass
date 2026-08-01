"use client";

// React wrapper around the carousel. All the WebGL/animation logic lives in
// lib/carousel/engine.js — this component owns the DOM overlay: studio toggle,
// heading, counter, cursor label, focus control bar, modal drawer, and keybindings.
import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { PROJECTS, ENTRY, UI_ANIM, AUTO_TOUR } from "@/lib/carousel/config";
import { createCarousel } from "@/lib/carousel/engine";
import { createCarouselGui } from "@/lib/carousel/gui";
import { soundFx } from "@/lib/carousel/audio";
import Navbar from "./Navbar";
import ProjectModal from "./ProjectModal";

const ChevronIcon = ({ dir }) => {
  const rotate =
    dir === "up"
      ? "rotate-180"
      : dir === "left"
        ? "rotate-90"
        : dir === "right"
          ? "-rotate-90"
          : "";
  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-4 h-4 ${rotate}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
};

const CarouselSection = () => {
  const mountRef = useRef(null);
  const cursorRef = useRef(null);
  const topTextRef = useRef(null);
  const counterRef = useRef(null);
  const engineRef = useRef(null);
  const guiRef = useRef(null);
  const revealPlayedRef = useRef(false);
  const litTimerRef = useRef(null);
  const focusedRef = useRef(false);
  const modalOpenRef = useRef(false);
  const tourStartRef = useRef(0);
  const progressBarRef = useRef(null);

  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [entryDone, setEntryDone] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [showGui, setShowGui] = useState(false);
  const [litDir, setLitDir] = useState(null);
  const [autoPlay, setAutoPlay] = useState(AUTO_TOUR.enabledByDefault);

  focusedRef.current = focused;
  modalOpenRef.current = modalOpen;

  // ---- engine lifecycle ----
  useEffect(() => {
    if (!mountRef.current) return;
    const engine = createCarousel(mountRef.current, {
      cursorElement: cursorRef.current,
      onActiveChange: setActive,
      onFocusChange: setFocused,
      onEntryDone: setEntryDone,
    });
    engineRef.current = engine;
    const gui = createCarouselGui(engine);
    guiRef.current = gui;

    return () => {
      gui.destroy();
      engine.destroy();
      engineRef.current = null;
      guiRef.current = null;
      if (litTimerRef.current) clearTimeout(litTimerRef.current);
    };
  }, []);

  // ---- GUI toggle ----
  const handleToggleGui = () => {
    setShowGui((prev) => {
      const next = !prev;
      if (guiRef.current) {
        if (next) guiRef.current.show();
        else guiRef.current.hide();
      }
      return next;
    });
  };

  const flashDir = (dir) => {
    setLitDir(dir);
    if (litTimerRef.current) clearTimeout(litTimerRef.current);
    litTimerRef.current = setTimeout(() => setLitDir(null), 280);
  };

  const resetTourClock = () => {
    tourStartRef.current = performance.now();
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(0)";
    }
  };

  const setBarProgress = (p) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${p})`;
    }
  };

  const handleNav = (dir) => {
    if (modalOpenRef.current) return;
    flashDir(dir);
    const engine = engineRef.current;
    if (!engine) return;

    if (dir === "left") {
      engine.stepBy(-1);
      resetTourClock();
    } else if (dir === "right") {
      engine.stepBy(1);
      resetTourClock();
    } else if (dir === "up" || dir === "down") {
      if (focusedRef.current) engine.closeFocus();
      else engine.openFocus?.();
    }
  };

  // ---- Auto Tour + live progress bar ----
  useEffect(() => {
    resetTourClock();
  }, [active]);

  useEffect(() => {
    if (!autoPlay || (!entryDone && ENTRY.enabled)) {
      setBarProgress(0);
      return;
    }

    tourStartRef.current = performance.now();
    let pausedAccum = 0;
    let pauseStarted = null;
    let advanced = false;
    let raf;

    const tick = (now) => {
      const isPaused = focusedRef.current || modalOpenRef.current;

      if (isPaused) {
        if (pauseStarted == null) pauseStarted = now;
        raf = requestAnimationFrame(tick);
        return;
      }

      if (pauseStarted != null) {
        pausedAccum += now - pauseStarted;
        pauseStarted = null;
      }

      const elapsed = now - tourStartRef.current - pausedAccum;
      const p = Math.min(1, elapsed / AUTO_TOUR.intervalMs);
      setBarProgress(p);

      if (p >= 1 && !advanced) {
        advanced = true;
        flashDir("right");
        engineRef.current?.stepBy(1);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoPlay, entryDone, active]);

  // ---- keyboard shortcuts ----
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (modalOpenRef.current) {
        if (e.key === "Escape") setModalOpen(false);
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNav("right");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleNav("left");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handleNav("up");
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        handleNav("down");
      } else if (e.key === "Escape" && focusedRef.current) {
        flashDir("down");
        engineRef.current?.closeFocus();
      } else if (e.key === "m" || e.key === "M") {
        soundFx.toggleMute();
        soundFx.playClick();
      } else if (e.key === "g" || e.key === "G") {
        handleToggleGui();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ---- overlay text transitions ----
  useEffect(() => {
    if (!topTextRef.current || !counterRef.current) return;
    if (!entryDone && ENTRY.enabled) {
      gsap.set([topTextRef.current, counterRef.current], { autoAlpha: 0 });
      revealPlayedRef.current = false;
      return;
    }
    gsap.set(topTextRef.current, { xPercent: -50 });
    gsap.set(counterRef.current, { xPercent: -50 });
    const y = focused ? (UI_ANIM.topShiftVh / 100) * window.innerHeight : 0;

    if (entryDone && !focused && !revealPlayedRef.current) {
      revealPlayedRef.current = true;
      gsap.fromTo(
        topTextRef.current,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: UI_ANIM.revealDuration,
          ease: UI_ANIM.revealEase,
        },
      );
      gsap.fromTo(
        counterRef.current,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: UI_ANIM.revealDuration,
          ease: UI_ANIM.revealEase,
          delay: UI_ANIM.revealStagger,
        },
      );
      return;
    }

    gsap.to(topTextRef.current, {
      y,
      autoAlpha: 1,
      duration: UI_ANIM.duration,
      ease: UI_ANIM.ease,
    });
    gsap.to(counterRef.current, {
      autoAlpha: focused ? 0 : 1,
      duration: UI_ANIM.duration,
      ease: UI_ANIM.ease,
    });
  }, [focused, entryDone]);

  const activeProject = PROJECTS[active] || PROJECTS[0];

  const chevronBtn = (dir, label) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        soundFx.playClick();
        handleNav(dir);
      }}
      className={`w-10 h-10 flex items-center justify-center rounded-full border border-white/25 bg-white/5 text-white/40 backdrop-blur-md transition-colors duration-150 hover:text-white/70 hover:border-white/40 ${
        litDir === dir ? "chevron-lit" : ""
      }`}
    >
      <ChevronIcon dir={dir} />
    </button>
  );

  return (
    <div
      className={`h-[100dvh] h-screen w-screen relative overflow-hidden prism-square-grid select-none touch-none${
        focused ? " is-focused" : ""
      }`}
    >
      <Navbar onToggleGui={handleToggleGui} showGui={showGui} />

      {/* WebGL Canvas Mount */}
      <div ref={mountRef} className="h-full w-full relative" />

      {/* Center Top Heading */}
      <div
        ref={topTextRef}
        className="absolute px-4 left-1/2 top-[13%] md:top-[15%] mix-blend-exclusion text-white pointer-events-none transition-all"
        style={ENTRY.enabled ? { opacity: 0, visibility: "hidden" } : undefined}
      >
        <div className="flex flex-col items-center justify-center text-center max-w-lg">
          <p className="text-xs uppercase font-mono tracking-widest text-white/60 mb-1">
            {activeProject.brand}
          </p>
          <h1 className="text-2xl md:text-4xl font-bold tracking-tight text-white mb-2">
            {activeProject.title}
          </h1>
          <p className="text-xs md:text-sm text-white/80 font-light max-w-sm">
            {activeProject.desc}
          </p>
        </div>
      </div>

      {/* Counter Overlay */}
      <div
        ref={counterRef}
        className="absolute px-4 left-1/2 bottom-[18%] md:bottom-[16%] text-black pointer-events-none"
        style={ENTRY.enabled ? { opacity: 0, visibility: "hidden" } : undefined}
      >
        <p className="text-center text-sm md:text-base font-mono font-medium tracking-wider">
          {String(active + 1).padStart(2, "0")}/
          {String(PROJECTS.length).padStart(2, "0")}
        </p>
      </div>

      {/* Trailing Cursor View Label */}
      <div
        ref={cursorRef}
        className="fixed top-4 left-4 z-50 pointer-events-none text-white text-xs font-mono uppercase tracking-widest whitespace-nowrap mix-blend-exclusion bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/30"
        style={{ willChange: "transform" }}
      >
        Ver ↗
      </div>

      {/* Direction pad — tour progress + chevrons */}
      {!modalOpen && (
        <div
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
          style={{
            opacity: entryDone || !ENTRY.enabled ? 1 : 0,
            transition: "opacity 0.4s ease",
          }}
        >
          <div className="flex flex-col gap-2 p-2 rounded-2xl bg-neutral-950/70 border border-white/15 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setAutoPlay((v) => {
                  const next = !v;
                  if (next) resetTourClock();
                  else setBarProgress(0);
                  return next;
                });
              }}
              className="group w-full px-1 pt-1 pb-0.5 text-left"
              title={autoPlay ? "Pausar auto-tour" : "Reanudar auto-tour"}
              aria-pressed={autoPlay}
              aria-label={autoPlay ? "Pausar auto-tour" : "Reanudar auto-tour"}
            >
              <div className="flex items-center justify-between mb-1.5 px-0.5">
                <span
                  className={`text-[10px] font-mono uppercase tracking-widest transition-colors ${
                    autoPlay ? "text-white/55" : "text-white/25"
                  }`}
                >
                  Tour
                </span>
                <span
                  className={`text-[10px] font-mono uppercase tracking-widest transition-colors ${
                    autoPlay
                      ? focused
                        ? "text-white/35"
                        : "text-white/40"
                      : "text-white/20"
                  }`}
                >
                  {autoPlay ? (focused ? "Paused" : "On") : "Off"}
                </span>
              </div>
              <div className="h-[3px] w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  ref={progressBarRef}
                  className={`h-full w-full rounded-full origin-left ${
                    autoPlay ? "bg-white/80" : "bg-white/20"
                  }`}
                  style={{ transform: "scaleX(0)", willChange: "transform" }}
                />
              </div>
            </button>

            <div className="grid grid-cols-3 gap-1.5">
              <span />
              {chevronBtn("up", "Abrir / cerrar focus (↑)")}
              <span />
              {chevronBtn("left", "Anterior (←)")}
              {chevronBtn("down", "Abrir / cerrar focus (↓)")}
              {chevronBtn("right", "Siguiente (→)")}
            </div>
          </div>
        </div>
      )}

      {/* Floating Focus Mode Control Pill */}
      <div
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-neutral-950/90 border border-white/20 backdrop-blur-2xl px-4 py-2 rounded-full shadow-2xl transition-all duration-500"
        style={{
          transform: focused ? "translate(-50%, 0)" : "translate(-50%, 150%)",
          opacity: focused ? 1 : 0,
          pointerEvents: focused ? "auto" : "none",
        }}
      >
        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            setModalOpen(true);
          }}
          className="px-5 py-1.5 rounded-full bg-white text-black font-semibold text-xs font-mono uppercase tracking-wider hover:bg-neutral-200 transition-all shadow-md flex items-center gap-1.5"
        >
          <span>Ver perfil</span>
          <span>↗</span>
        </button>

        <span className="w-px h-4 bg-white/20 mx-1" />

        <button
          type="button"
          onClick={() => {
            flashDir("down");
            engineRef.current?.closeFocus();
          }}
          aria-label="Cerrar modo focus"
          className="px-3 py-1.5 rounded-full border border-white/40 bg-white/10 hover:bg-white hover:text-black text-white/80 text-xs font-mono transition-all"
        >
          Exit [Esc]
        </button>
      </div>

      <ProjectModal
        project={activeProject}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default CarouselSection;
