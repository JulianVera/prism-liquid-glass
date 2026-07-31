"use client";

// React wrapper around the carousel. All the WebGL/animation logic lives in
// lib/carousel/engine.js — this component owns the DOM overlay: navbar,
// heading, counter, "View" cursor label, bottom focus control bar, modal drawer, and keybindings.
import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { PROJECTS, ENTRY, UI_ANIM } from "@/lib/carousel/config";
import { createCarousel } from "@/lib/carousel/engine";
import { createCarouselGui } from "@/lib/carousel/gui";
import { soundFx } from "@/lib/carousel/audio";
import Navbar from "./Navbar";
import ProjectModal from "./ProjectModal";

const CATEGORIES = ["All", "WebGL", "Spatial", "Automotive", "Fashion", "Hardware"];

const CarouselSection = () => {
  const mountRef = useRef(null);
  const cursorRef = useRef(null);
  const topTextRef = useRef(null);
  const counterRef = useRef(null);
  const engineRef = useRef(null);
  const guiRef = useRef(null);
  const revealPlayedRef = useRef(false);

  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [entryDone, setEntryDone] = useState(false);
  const [currentTheme, setCurrentTheme] = useState("sapphire");
  const [modalOpen, setModalOpen] = useState(false);
  const [showGui, setShowGui] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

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
    };
  }, []);

  // ---- Auto Tour Interval ----
  useEffect(() => {
    if (!autoPlay || focused || modalOpen) return;
    const timer = setInterval(() => {
      if (engineRef.current) {
        const nextIdx = (active + 1) % PROJECTS.length;
        engineRef.current.jumpToIndex(nextIdx);
      }
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, focused, modalOpen, active]);

  // ---- theme switching ----
  const handleSelectTheme = (preset) => {
    setCurrentTheme(preset.id);
    engineRef.current?.setTheme(preset);
  };

  // ---- category filtering ----
  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    if (cat === "All") return;
    const matchIdx = PROJECTS.findIndex(
      (p) => p.category?.toLowerCase().includes(cat.toLowerCase()) || p.tags?.some(t => t.toLowerCase().includes(cat.toLowerCase()))
    );
    if (matchIdx !== -1 && engineRef.current) {
      engineRef.current.jumpToIndex(matchIdx);
    }
  };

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

  // ---- keyboard shortcuts ----
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (modalOpen) {
        if (e.key === "Escape") setModalOpen(false);
        return;
      }

      if (e.key === "ArrowRight") {
        const next = (active + 1) % PROJECTS.length;
        engineRef.current?.jumpToIndex(next);
      } else if (e.key === "ArrowLeft") {
        const prev = active > 0 ? active - 1 : PROJECTS.length - 1;
        engineRef.current?.jumpToIndex(prev);
      } else if (e.key === "Escape" && focused) {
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
  }, [focused, modalOpen, active]);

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

  return (
    <div className="h-[100dvh] h-screen w-screen relative overflow-hidden bg-white select-none touch-none">
      {/* Top Header Navbar */}
      <Navbar
        currentTheme={currentTheme}
        onSelectTheme={handleSelectTheme}
        onToggleGui={handleToggleGui}
        showGui={showGui}
        autoPlay={autoPlay}
        onToggleAutoPlay={() => setAutoPlay(!autoPlay)}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        categories={CATEGORIES}
      />

      {/* WebGL Canvas Mount */}
      <div ref={mountRef} className="h-full w-full relative" />

      {/* Center Top Heading */}
      <div
        ref={topTextRef}
        className="absolute px-4 left-1/2 top-[13%] md:top-[15%] mix-blend-exclusion text-white pointer-events-none transition-all"
        style={ENTRY.enabled ? { opacity: 0, visibility: "hidden" } : undefined}
      >
        <div className="flex flex-col items-center justify-center text-center max-w-lg">
          <p className="text-xs uppercase font-mono tracking-widest text-cyan-300 mb-1">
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
        className="absolute px-4 left-1/2 bottom-[10%] md:bottom-[12%] text-black pointer-events-none"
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
        Inspect ↗
      </div>

      {/* Floating Focus Mode Control Pill (Bottom Center - Zero Collision) */}
      <div
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-neutral-950/90 border border-white/20 backdrop-blur-2xl px-4 py-2 rounded-full shadow-2xl transition-all duration-500"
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
            const prev = active > 0 ? active - 1 : PROJECTS.length - 1;
            engineRef.current?.jumpToIndex(prev);
          }}
          className="px-3 py-1.5 rounded-full border border-white/20 hover:border-white/50 text-white text-xs font-mono transition-all"
          title="Previous Project"
        >
          ← Prev
        </button>

        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            setModalOpen(true);
          }}
          className="px-5 py-1.5 rounded-full bg-cyan-400 text-black font-semibold text-xs font-mono uppercase tracking-wider hover:bg-white transition-all shadow-md flex items-center gap-1.5"
        >
          <span>Inspect Case Study</span>
          <span>↗</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            const next = (active + 1) % PROJECTS.length;
            engineRef.current?.jumpToIndex(next);
          }}
          className="px-3 py-1.5 rounded-full border border-white/20 hover:border-white/50 text-white text-xs font-mono transition-all"
          title="Next Project"
        >
          Next →
        </button>

        <span className="w-px h-4 bg-white/20 mx-1" />

        <button
          type="button"
          onClick={() => engineRef.current?.closeFocus()}
          aria-label="Close focus mode"
          className="px-3 py-1.5 rounded-full border border-red-500/40 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-300 text-xs font-mono transition-all"
        >
          Exit [Esc]
        </button>
      </div>

      {/* Keyboard Helper Footer */}
      <div className="fixed bottom-4 left-6 z-40 hidden md:flex items-center gap-3 text-[10px] font-mono text-black/50 pointer-events-none">
        <span>[← / →] Traverse</span>
        <span>•</span>
        <span>[Click] Focus Card</span>
        <span>•</span>
        <span>[M] Mute Sound</span>
        <span>•</span>
        <span>[G] Shader Studio</span>
      </div>

      {/* Extended Case Study Modal */}
      <ProjectModal
        project={activeProject}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};

export default CarouselSection;
