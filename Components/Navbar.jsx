"use client";

import React, { useState } from "react";
import { LENS_PRESETS } from "@/lib/carousel/config";
import { soundFx } from "@/lib/carousel/audio";

const Navbar = ({
  currentTheme,
  onSelectTheme,
  onToggleGui,
  showGui,
  autoPlay,
  onToggleAutoPlay,
  selectedCategory,
  onSelectCategory,
  categories,
}) => {
  const [muted, setMuted] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);

  const handleAudioToggle = () => {
    const isMuted = soundFx.toggleMute();
    setMuted(isMuted);
    soundFx.playClick();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 md:px-8 py-4 flex items-center justify-between pointer-events-none mix-blend-exclusion text-white">
      {/* Brand Identity */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <div className="w-8 h-8 rounded-full border border-white/40 flex items-center justify-center bg-white/10 backdrop-blur-md">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sm tracking-wider uppercase font-mono">
            PRISM // GLASS
          </span>
          <span className="text-[9px] text-white/60 tracking-widest uppercase font-mono">
            Next-Gen WebGL Showcase
          </span>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="hidden lg:flex items-center gap-1.5 pointer-events-auto bg-black/40 p-1.5 rounded-full border border-white/15 backdrop-blur-md">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              soundFx.playClick();
              onSelectCategory(cat);
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-mono transition-all ${
              selectedCategory === cat
                ? "bg-white text-black font-semibold shadow-md"
                : "text-white/70 hover:text-white hover:bg-white/10"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2 md:gap-3 pointer-events-auto">
        {/* Auto Tour Mode */}
        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            onToggleAutoPlay();
          }}
          className={`px-3 py-1.5 rounded-full border text-xs font-mono tracking-wider transition-all flex items-center gap-1.5 ${
            autoPlay
              ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 animate-pulse"
              : "border-white/30 bg-white/5 text-white hover:border-white/70"
          }`}
          title="Auto Tour Gallery Presentation"
        >
          <span>{autoPlay ? "▶ Auto Tour On" : "▷ Auto Tour"}</span>
        </button>

        {/* Lens Preset Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setPresetsOpen(!presetsOpen);
            }}
            className="px-3 py-1.5 rounded-full border border-white/30 bg-white/5 backdrop-blur-md text-xs font-mono tracking-wider hover:border-white/70 transition-all flex items-center gap-2"
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor:
                  LENS_PRESETS.find((p) => p.id === currentTheme)?.blueColor ||
                  "#009dff",
              }}
            />
            <span className="hidden sm:inline">
              {LENS_PRESETS.find((p) => p.id === currentTheme)?.name || "Sapphire"}
            </span>
            <span className="text-[9px] opacity-60">▼</span>
          </button>

          {presetsOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/20 bg-black/90 backdrop-blur-xl p-2 shadow-2xl flex flex-col gap-1 z-50 animate-fade-in">
              {LENS_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onSelectTheme(preset);
                    setPresetsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-all flex items-center gap-2 ${
                    currentTheme === preset.id
                      ? "bg-white/20 text-white font-bold"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: preset.blueColor }}
                  />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Audio Toggle */}
        <button
          type="button"
          onClick={handleAudioToggle}
          aria-label="Toggle Sound"
          className="p-2 rounded-full border border-white/30 bg-white/5 backdrop-blur-md hover:border-white/70 transition-all text-xs font-mono"
          title="Toggle Audio Feedback (Key: M)"
        >
          {muted ? "🔇" : "🔊"}
        </button>

        {/* Dev Studio Toggle */}
        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            onToggleGui();
          }}
          className={`px-3 py-1.5 rounded-full border text-xs font-mono transition-all hidden md:block ${
            showGui
              ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
              : "border-white/30 bg-white/5 text-white hover:border-white/70"
          }`}
          title="Toggle Shader Studio (Key: G)"
        >
          {showGui ? "Studio On" : "Studio"}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
