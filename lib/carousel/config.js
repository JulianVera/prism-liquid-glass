// Everything you'd want to edit lives here: the project list + all tunables.
// All of it can also be tweaked live via the lil-gui panel (see gui.js).

// Extended theme presets for the Liquid Glass lens shader
export const LENS_PRESETS = [
  {
    id: "sapphire",
    name: "Ocean Sapphire",
    blueColor: "#009dff",
    dispersion: 11,
    glow: 2.2,
    whiteGlow: 0.12,
    novaSize: 12,
  },
  {
    id: "emerald",
    name: "Emerald Cyber",
    blueColor: "#00ff9d",
    dispersion: 14,
    glow: 2.5,
    whiteGlow: 0.15,
    novaSize: 14,
  },
  {
    id: "amethyst",
    name: "Amethyst Quartz",
    blueColor: "#b800ff",
    dispersion: 18,
    glow: 2.6,
    whiteGlow: 0.16,
    novaSize: 16,
  },
  {
    id: "gold",
    name: "Liquid Gold",
    blueColor: "#ffaa00",
    dispersion: 10,
    glow: 2.3,
    whiteGlow: 0.18,
    novaSize: 10,
  },
  {
    id: "ruby",
    name: "Crimson Ruby",
    blueColor: "#ff0055",
    dispersion: 15,
    glow: 2.4,
    whiteGlow: 0.16,
    novaSize: 15,
  },
  {
    id: "obsidian",
    name: "Prism Obsidian",
    blueColor: "#ffffff",
    dispersion: 22,
    glow: 2.0,
    whiteGlow: 0.10,
    novaSize: 8,
  },
];

// Rich project catalog with extended details, categories, tech tags & metrics.
export const PROJECTS = [
  {
    id: "nothing-2a",
    src: "/img1.png",
    aspect: null,
    brand: "Nothing",
    title: "Phone (2a) Launch Microsite",
    desc: "Interactive 3D Hardware Configurator",
    category: "Digital Product & WebGL",
    year: "2025",
    fullDesc: "A sleek, transparent 3D interactive hardware showcase created for the Nothing Phone (2a) global launch. Users can manipulate lighting, explore internal components via liquid shaders, and customize Glyph interface patterns in real-time.",
    tags: ["Three.js", "WebGL", "GLSL Shaders", "GSAP Timeline", "React"],
    metrics: "2.4M+ Hits • 98% 60fps Performance Score",
    link: "https://nothing.tech",
  },
  {
    id: "apple-330p4",
    src: "/img2.png",
    aspect: null,
    brand: "Apple",
    title: "330 P4 Experience Concept",
    desc: "Architectural Vision & Spatial Interface",
    category: "Spatial Computing / Web Design",
    year: "2025",
    fullDesc: "An immersive concept site exploring high-precision spatial UI micro-interactions, volumetric typography, and refraction-based glass card dynamics inspired by modern automotive aerodynamics.",
    tags: ["Spatial Web", "Raymarching", "Next.js", "Tailwind CSS"],
    metrics: "FWA Site of the Day Candidate",
    link: "https://apple.com",
  },
  {
    id: "ferrari-499p",
    src: "/img12.jpg",
    aspect: null,
    brand: "Ferrari",
    title: "499P Hypercar Configurator",
    desc: "Le Mans Winner Digital Experience",
    category: "Automotive & Performance",
    year: "2024",
    fullDesc: "Real-time WebGL configurator celebrating Ferrari's historic victory at Le Mans. Features dynamic carbon-fiber refraction shaders, real-time lighting control, and high-fidelity sound synthesis.",
    tags: ["Three.js", "PBR Materials", "Web Audio API", "Post-Processing"],
    metrics: "Featured on Awwwards & Red Dot",
    link: "https://ferrari.com",
  },
  {
    id: "aesop-fragrance",
    src: "/img4.png",
    aspect: null,
    brand: "Aesop",
    title: "Sensorial Fragrance Story",
    desc: "Poetic Olfactory Journey",
    category: "Luxury Editorial",
    year: "2024",
    fullDesc: "An evocative digital publication combining botanical typography, fluid particle physics, and soothing acoustic ambient soundscapes to introduce Aesop's newest fragrance collection.",
    tags: ["Canvas 2D", "Fluid Dynamics", "WebGL", "Custom Typography"],
    metrics: "Average Dwell Time: 4m 12s",
    link: "https://aesop.com",
  },
  {
    id: "polestar-5",
    src: "/img5.png",
    aspect: null,
    brand: "Polestar",
    title: "Polestar 5 Reveal Journey",
    desc: "Electric Performance Architecture",
    category: "Electric Mobility",
    year: "2025",
    fullDesc: "Interactive chassis breakdown and aerodynamic simulator detailing Polestar's bonded aluminum architecture. Built with real-time velocity vector visualization and glass-panel lens distortion.",
    tags: ["WebGL", "Three.js", "Physics Engine", "GSAP ScrollTrigger"],
    metrics: "1.8M Unique Visitors",
    link: "https://polestar.com",
  },
  {
    id: "bang-olufsen",
    src: "/img6.png",
    aspect: null,
    brand: "Bang & Olufsen",
    title: "Beosound Acoustic Lab",
    desc: "Interactive Sound Wave Physics",
    category: "Acoustics & Hardware",
    year: "2024",
    fullDesc: "Visualizing high-fidelity acoustic wave propagation using custom WebGL displacement maps and interactive spectrum visualizers in liquid glass containers.",
    tags: ["Web Audio API", "GLSL Compute Shaders", "React", "GSAP"],
    metrics: "Webby Winner for Technical Achievement",
    link: "https://bang-olufsen.com",
  },
  {
    id: "off-white",
    src: "/img7.png",
    aspect: null,
    brand: "Off-White",
    title: "FW Lookbook Digital Drop",
    desc: "Brutalist Web Fashion Experience",
    category: "Fashion & Commerce",
    year: "2024",
    fullDesc: "High-contrast digital lookbook featuring 3D garment physics, distortion lenses, and instant capsule purchase integration.",
    tags: ["Next.js", "WebGL", "Three.js", "Shopify GraphQL"],
    metrics: "Sold out within 14 minutes",
    link: "https://off---white.com",
  },
  {
    id: "rimowa-archive",
    src: "/img8.png",
    aspect: null,
    brand: "Rimowa",
    title: "Aluminium Heritage Archive",
    desc: "125 Years of Craftsmanship",
    category: "Heritage & Craft",
    year: "2024",
    fullDesc: "Interactive 3D timeline showcasing Rimowa's iconic aluminum suitcases across a century of travel history. Features metallic anisotropic shader materials and liquid glass zooming.",
    tags: ["Three.js", "Anisotropic Shaders", "Timeline Animation"],
    metrics: "Awwwards Site of the Month",
    link: "https://rimowa.com",
  },
  {
    id: "loewe-maison",
    src: "/img9.png",
    aspect: null,
    brand: "Loewe",
    title: "Craft Maison Editorial",
    desc: "Artisanal Leatherwork Portfolio",
    category: "Luxury Craftsmanship",
    year: "2025",
    fullDesc: "Digital exhibition exploring the intricate handcraft behind Loewe's signature leather goods, narrated with micro-animations and tactile lens zoom features.",
    tags: ["WebGL", "Interactivity", "GSAP", "Micro-UX"],
    metrics: "+45% Engagement Rate",
    link: "https://loewe.com",
  },
  {
    id: "hermes-atelier",
    src: "/img10.png",
    aspect: null,
    brand: "Hermès",
    title: "Petit h Atelier Stories",
    desc: "Upcycled Creation Interactive",
    category: "Sustainable Luxury",
    year: "2024",
    fullDesc: "Interactive storytelling platform dedicated to Hermès' upcycling workshop, featuring whimsical physics objects and glass bubble lens distortions.",
    tags: ["Matter.js", "Three.js", "Interactive 3D", "CSS Grid"],
    metrics: "250K+ Shares on Social Media",
    link: "https://hermes.com",
  },
  {
    id: "balenciaga-couture",
    src: "/img11.png",
    aspect: null,
    brand: "Balenciaga",
    title: "Couture Motion Capsule",
    desc: "Virtual Haute Couture Runway",
    category: "Digital Fashion",
    year: "2025",
    fullDesc: "Experimental virtual runway displaying 52nd Couture collection garments under intense liquid lens refractions and brutalist dynamic typography.",
    tags: ["Cloth Simulation", "GLSL Shaders", "Next.js", "WebGL"],
    metrics: "Vogue Innovation Feature",
    link: "https://balenciaga.com",
  },
  {
    id: "teenage-engineering",
    src: "/img3.png",
    aspect: null,
    brand: "Teenage Engineering",
    title: "OP-1 Field Interactive",
    desc: "Synthesizer Architecture Exploration",
    category: "Hardware & Audio",
    year: "2024",
    fullDesc: "Exploded 3D view of the OP-1 Field synthesizer, allowing musicians to play synthesized notes directly through their browser while viewing sound wave refractions in real-time.",
    tags: ["Web Audio API", "Three.js", "SVG Synthesis", "GSAP"],
    metrics: "Hardware Product of the Year",
    link: "https://teenage.engineering",
  },
];

// Layout + scroll feel. Wheel/drag moves a target, the scroll lerps after it.
export const CONFIG = {
  PANEL_H: 450, // px height — same for every panel
  GAP: 12, // px gap between panels
  EASE: 0.075, // lerp toward target (lower = heavier / more glide)
  WHEEL: 1, // wheel sensitivity
  SNAP: true, // settle onto the nearest panel center
  SNAP_DIST: 60, // remaining glide px below which the settle-snap engages
  SNAP_DELAY: 120, // ms of silence required before snapping
  SHRINK_MAX: 60, // scroll speed (px/frame) that = full 25% shrink
  SHRINK_ATTACK: 0.25, // how fast panels shrink when speeding up
  SHRINK_DECAY: 0.06, // how fast they grow back when settling
};

// The liquid-glass lens (fullscreen post-process).
export const LENS = {
  shape: "circle", // 'circle' (ellipse) | 'square' (rectangle)
  squareRound: 0, // corner rounding for rectangle (0 sharp .. 1 very round)
  rotation: 65, // static rotation in degrees
  spin: 0, // auto-spin speed (deg/sec, 0 = off)
  sizeX: 0.565, // half-width (fraction of viewport height)
  sizeY: 1, // half-height (fraction of viewport height)
  posX: 0.5, // center x in screen-UV (0 left .. 1 right)
  posY: 0.5, // center y in screen-UV (0 bottom .. 1 top)
  zoom: 0, // inward pull strength
  dispersion: 11, // chromatic dispersion
  blur: 0.0, // blur amount (px)
  glow: 2.2, // overall glow multiplier
  whiteGlow: 0.12, // central white nova intensity
  novaSize: 12, // nova size
  blueRing: 6, // blue ring intensity
  ringRadius: 0.49, // ring radius (0..0.5)
  ringWidth: 0.014, // ring width
  shimmer: true, // animated ring shimmer
  shimmerFreq: 12, // shimmer wave count around the ring
  shimmerSpeed: 3.5, // shimmer animation speed
  shimmerDepth: 0.12, // shimmer intensity (0 = none .. 0.5 = strong)
  rimStart: 0.578, // where the rim fluid wave begins
  rimTangential: 0.6, // tangential fluid-wave displacement
  rimInward: 0, // extra inward pull at the rim
  rimFreq1: 2, // fluid wave frequency 1
  rimFreq2: 1, // fluid wave frequency 2
  blueColor: "#009dff", // the soul: blue tint / ring color
  rimLine: 1.4, // bright white border line intensity (0 = off)
  rimLinePos: 0.488, // where the white border sits (0..0.5)
  rimLineWidth: 0.003, // sharpness of the white border
  vignette: 0, // overall screen vignette strength (0 = off)
  vignetteSize: 0.3, // how far in the vignette reaches
  samples: 16, // dispersion samples
};

// Focus mode: click an image -> it centers and enlarges, everything else
// sweeps down out of view, the lens distortion fades away.
export const FOCUS = {
  cardDuration: 0.7, // seconds for the OTHER cards to drop
  focusDuration: 0.9, // seconds for the MAIN card to scale into focus
  cardEase: "power4.out",
  focusEase: "power3.out",
  stagger: 0.06, // seconds between successive panels leaving (center-out)
  dropDist: 1.4, // how far panels drop, as a fraction of viewport height
  centerScale: 1.18, // how much the focused image grows when alone
  lensFade: 0.85, // seconds for the lens props to ramp to invisible
};

// Entry animation (auto on load): panels rise from below at a small size,
// hold, then grow to full size while the lens blooms back in.
export const ENTRY = {
  enabled: true,
  delay: 0.5, // seconds before the entry begins
  startH: 80, // px height each panel starts at
  riseDuration: 1.0, // seconds for a panel to rise into place
  stagger: 0.07, // seconds between panels rising
  riseEase: "power3.out",
  fromBelow: 0.9, // start offset below screen, as a fraction of viewport H
  growDelay: 0.25, // seconds to wait after the rise before growing
  growDuration: 2.15, // seconds for each panel to grow to full size
  growEase: "expo.inOut",
  growStagger: 0.085, // seconds between successive panels growing
  growDir: "inward", // "outward" = center grows first, "inward" = edges first
  lensBloom: 1.4, // seconds for the lens effect to fade back in
  lensBloomEase: "power2.inOut",
};

// Overlay text transitions (heading + counter), animated in the React layer.
export const UI_ANIM = {
  duration: 0.4, // seconds (focus transitions)
  ease: "power3.out",
  topShiftVh: -5, // how far the top text moves (vh) when focused
  revealDuration: 1.6, // fade-in once the entry settles
  revealEase: "power2.out",
  revealStagger: 0.18, // counter follows the top text by this delay
};
