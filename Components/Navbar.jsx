"use client";

import React from "react";
import { soundFx } from "@/lib/carousel/audio";

const Navbar = ({ onToggleGui, showGui }) => {
  return (
    <header className="fixed top-0 right-0 z-40 px-4 md:px-8 py-4 pointer-events-none mix-blend-exclusion text-white">
      <button
        type="button"
        onClick={() => {
          soundFx.playClick();
          onToggleGui();
        }}
        className={`pointer-events-auto px-3 py-1.5 rounded-full border text-xs font-mono transition-all hidden md:block ${
          showGui
            ? "border-white bg-white/20 text-white"
            : "border-white/30 bg-white/5 text-white hover:border-white/70"
        }`}
        title="Toggle Shader Studio (Key: G)"
      >
        {showGui ? "Studio On" : "Studio"}
      </button>
    </header>
  );
};

export default Navbar;
