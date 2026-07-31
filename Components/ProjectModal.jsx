"use client";

import React from "react";
import { soundFx } from "@/lib/carousel/audio";

const ProjectModal = ({ project, isOpen, onClose }) => {
  if (!isOpen || !project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/70 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full max-w-3xl rounded-3xl border border-white/20 bg-neutral-950/90 text-white p-6 md:p-10 shadow-2xl overflow-hidden flex flex-col gap-6">
        {/* Ambient Top Glow */}
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            soundFx.playClick();
            onClose();
          }}
          className="absolute top-6 right-6 p-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/20 text-white/80 hover:text-white transition-all font-mono text-sm"
          aria-label="Close modal"
        >
          ✕
        </button>

        {/* Header Metadata */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-mono tracking-widest uppercase bg-white/10 border border-white/20 text-cyan-300">
              {project.category || "WebGL Showcase"}
            </span>
            <span className="text-xs font-mono text-white/50">{project.year || "2025"}</span>
          </div>

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mt-2">
            {project.brand}
          </h2>
          <p className="text-lg md:text-xl text-white/80 font-light">
            {project.title}
          </p>
        </div>

        {/* Main Image Preview */}
        <div className="relative w-full h-48 md:h-64 rounded-2xl overflow-hidden border border-white/10 shadow-inner group">
          <img
            src={project.src}
            alt={project.title}
            className="w-full h-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent opacity-60" />
        </div>

        {/* Extended Description */}
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-mono tracking-widest uppercase text-white/50">
            About the Project
          </h3>
          <p className="text-sm md:text-base text-white/80 leading-relaxed font-light">
            {project.fullDesc || project.desc}
          </p>
        </div>

        {/* Tech Stack Pills & Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/10">
          <div>
            <h4 className="text-xs font-mono tracking-widest uppercase text-white/50 mb-2">
              Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {(project.tags || ["Three.js", "WebGL", "GSAP"]).map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono bg-white/5 border border-white/10 text-white/90"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono tracking-widest uppercase text-white/50 mb-2">
              Performance Impact
            </h4>
            <p className="text-sm font-mono text-cyan-300">
              {project.metrics || "Industry Standard High Performance"}
            </p>
          </div>
        </div>

        {/* Action Link */}
        <div className="flex items-center justify-end gap-4 pt-2">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="px-5 py-2.5 rounded-full border border-white/30 text-xs font-mono uppercase tracking-wider text-white hover:bg-white/10 transition-all"
          >
            Return to Carousel
          </button>
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundFx.playClick()}
              className="px-6 py-2.5 rounded-full bg-white text-black font-semibold text-xs font-mono uppercase tracking-wider hover:bg-cyan-300 transition-all flex items-center gap-2"
            >
              <span>Visit Live Experience</span>
              <span>↗</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;
