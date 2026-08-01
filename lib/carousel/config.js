// Everything you'd want to edit lives here: the project list + all tunables.
// All of it can also be tweaked live via the lil-gui panel (see gui.js).

// Extended theme presets for the Liquid Glass lens shader
export const LENS_PRESETS = [
  {
    id: "sapphire",
    name: "Silver Glass",
    blueColor: "#ffffff",
    dispersion: 11,
    glow: 2.2,
    whiteGlow: 0.12,
    novaSize: 12,
  },
  {
    id: "emerald",
    name: "Pearl Mist",
    blueColor: "#e8e8e8",
    dispersion: 14,
    glow: 2.5,
    whiteGlow: 0.15,
    novaSize: 14,
  },
  {
    id: "amethyst",
    name: "Graphite",
    blueColor: "#b0b0b0",
    dispersion: 18,
    glow: 2.6,
    whiteGlow: 0.16,
    novaSize: 16,
  },
  {
    id: "gold",
    name: "Ash Light",
    blueColor: "#d4d4d4",
    dispersion: 10,
    glow: 2.3,
    whiteGlow: 0.18,
    novaSize: 10,
  },
  {
    id: "ruby",
    name: "Charcoal",
    blueColor: "#888888",
    dispersion: 15,
    glow: 2.4,
    whiteGlow: 0.16,
    novaSize: 15,
  },
  {
    id: "obsidian",
    name: "Prism Mono",
    blueColor: "#ffffff",
    dispersion: 22,
    glow: 2.0,
    whiteGlow: 0.10,
    novaSize: 8,
  },
];

// Catalog of Latin American designers (placeholders — swap names, bios, links).
export const PROJECTS = [
  {
    id: "camila-rojas",
    src: "/logo-tc.png",
    aspect: null,
    brand: "Camila Rojas",
    title: "Tipografía",
    desc: "Santiago, Chile",
    category: "Chile",
    year: "2024",
    fullDesc:
      "Diseñadora tipográfica centrada en alfabetos latinos contemporáneos. Explora la tensión entre herencia tipográfica colonial y formas digitales nativas de la región.",
    tags: ["Tipografía", "Type Design", "Editorial"],
    metrics: "Foundry independiente · 8 families publicadas",
    link: "#",
  },
  {
    id: "mateo-silva",
    src: "/logo-01.png",
    aspect: null,
    brand: "Mateo Silva",
    title: "Producto digital",
    desc: "Buenos Aires, Argentina",
    category: "Argentina",
    year: "2025",
    fullDesc:
      "Diseñador de producto que construye interfaces para fintech y cultura. Combina sistemas de diseño rigurosos con una sensibilidad editorial porteña.",
    tags: ["Producto", "UI", "Design Systems"],
    metrics: "Lead Product Design · startups LATAM",
    link: "#",
  },
  {
    id: "lucia-mendieta",
    src: "/logo-tr.png",
    aspect: null,
    brand: "Lucía Mendieta",
    title: "Identidad visual",
    desc: "Ciudad de México, México",
    category: "México",
    year: "2024",
    fullDesc:
      "Directora creativa especializada en identidades para marcas culturales y gastronomía. Su trabajo cruza tipografía display, color y fotografía documental.",
    tags: ["Branding", "Identidad", "Dirección de arte"],
    metrics: "Estudio independiente · CDMX",
    link: "#",
  },
  {
    id: "diego-alencar",
    src: "/logo-st.png",
    aspect: null,
    brand: "Diego Alencar",
    title: "Motion & 3D",
    desc: "São Paulo, Brasil",
    category: "Brasil",
    year: "2025",
    fullDesc:
      "Artista de motion y 3D que traduce texturas urbanas de São Paulo a piezas abstractas para moda y tecnología. Trabaja en tiempo real y postproducción.",
    tags: ["Motion", "3D", "Dirección creativa"],
    metrics: "Festival Circuito · premios nacionales",
    link: "#",
  },
  {
    id: "valentina-quiroga",
    src: "/logo-02.png",
    aspect: null,
    brand: "Valentina Quiroga",
    title: "Editorial",
    desc: "Bogotá, Colombia",
    category: "Colombia",
    year: "2024",
    fullDesc:
      "Diseñadora editorial enfocada en publicaciones independientes y archivos visuales andinos. Une tipografía experimental con investigación histórica.",
    tags: ["Editorial", "Publicaciones", "Archivo"],
    metrics: "Premio Latinoamericano de Diseño",
    link: "#",
  },
  {
    id: "andres-vega",
    src: "/logo-en.png",
    aspect: null,
    brand: "Andrés Vega",
    title: "Diseño industrial",
    desc: "Lima, Perú",
    category: "Perú",
    year: "2023",
    fullDesc:
      "Diseñador industrial que trabaja con materiales locales y procesos artesanales contemporáneos. Piezas entre objeto cotidiano y escultura.",
    tags: ["Industrial", "Objeto", "Materiales"],
    metrics: "Exposiciones en Lima y Barcelona",
    link: "#",
  },
  {
    id: "sofia-herrera",
    src: "/logo-em.png",
    aspect: null,
    brand: "Sofía Herrera",
    title: "Experiencia digital",
    desc: "Montevideo, Uruguay",
    category: "Uruguay",
    year: "2025",
    fullDesc:
      "Diseñadora de experiencias digitales para cultura y educación. Explora narrativas interactivas y accesibilidad como parte del lenguaje visual.",
    tags: ["UX", "Interactivo", "Cultura"],
    metrics: "Estudios y museos · Río de la Plata",
    link: "#",
  },
  {
    id: "renato-paz",
    src: "/logo-03.png",
    aspect: null,
    brand: "Renato Paz",
    title: "Gráfico & cartel",
    desc: "La Paz, Bolivia",
    category: "Bolivia",
    year: "2024",
    fullDesc:
      "Cartelista y diseñador gráfico. Su trabajo mezcla tipografía bold, color andino y mensajes políticos con una estética de calle contemporánea.",
    tags: ["Gráfico", "Cartel", "Cultura visual"],
    metrics: "Bienales de cartel · LATAM",
    link: "#",
  },
  {
    id: "isabella-cruz",
    src: "/logo-a.png",
    aspect: null,
    brand: "Isabella Cruz",
    title: "Moda & textil",
    desc: "Medellín, Colombia",
    category: "Colombia",
    year: "2025",
    fullDesc:
      "Diseñadora de moda y textil que investiga técnicas indígenas contemporáneas. Colecciones entre craft y silueta urbana.",
    tags: ["Moda", "Textil", "Craft"],
    metrics: "Fashion weeks regionales",
    link: "#",
  },
  {
    id: "gabriel-nunez",
    src: "/logo-ae2.png",
    aspect: null,
    brand: "Gabriel Núñez",
    title: "Arquitectura de información",
    desc: "Quito, Ecuador",
    category: "Ecuador",
    year: "2024",
    fullDesc:
      "Diseñador de sistemas de información para plataformas públicas y editoriales digitales. Prioriza claridad, tipografía y mapas conceptuales.",
    tags: ["Info design", "Sistemas", "Editorial digital"],
    metrics: "Proyectos de gobierno abierto",
    link: "#",
  },
  {
    id: "marina-torres",
    src: "/logo-ae.png",
    aspect: null,
    brand: "Marina Torres",
    title: "Ilustración",
    desc: "Asunción, Paraguay",
    category: "Paraguay",
    year: "2023",
    fullDesc:
      "Ilustradora y autora visual. Narrativas de memoria familiar y paisaje subtropical en libros, murales y piezas digitales.",
    tags: ["Ilustración", "Narrativa", "Editorial"],
    metrics: "Libros ilustrados · ferias LATAM",
    link: "#",
  },
  {
    id: "theo-ramirez",
    src: "/logo-te.png",
    aspect: null,
    brand: "Theo Ramírez",
    title: "Sound & visual",
    desc: "Caracas, Venezuela",
    category: "Venezuela",
    year: "2025",
    fullDesc:
      "Artista audiovisual entre diseño sonoro e imagen generativa. Performances e instalaciones que dialogan con la diáspora y la ciudad.",
    tags: ["Sound design", "Audiovisual", "Generativo"],
    metrics: "Festivales electrónicos · residencias",
    link: "#",
  },
];

// Layout + scroll feel. Wheel/drag moves a target, the scroll lerps after it.
export const CONFIG = {
  PANEL_H: 450, // px height — same for every panel
  GAP: 120, // px gap between panels
  EASE: 0.075, // lerp toward target (lower = heavier / more glide)
  WHEEL: 2.2, // wheel sensitivity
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
  squareRound: 0.2, // corner rounding for rectangle (0 sharp .. 1 very round)
  rotation: -86, // static rotation in degrees
  spin: -3, // auto-spin speed (deg/sec, 0 = off)
  sizeX: 0.6, // half-width (fraction of viewport height)
  sizeY: 0.6, // half-height (fraction of viewport height)
  posX: 0.5, // center x in screen-UV (0 left .. 1 right)
  posY: 0.5, // center y in screen-UV (0 bottom .. 1 top)
  zoom: 1.01, // inward pull strength
  dispersion: 53, // chromatic dispersion
  blur: 13.4, // blur amount (px)
  glow: 1.6, // overall glow multiplier
  whiteGlow: 0, // central white nova intensity
  novaSize: 0.1, // nova size
  blueRing: 0, // blue ring intensity
  ringRadius: 0.49, // ring radius (0..0.5)
  ringWidth: 0.219, // ring width
  shimmer: true, // animated ring shimmer
  shimmerFreq: 1, // shimmer wave count around the ring
  shimmerSpeed: 8.9, // shimmer animation speed
  shimmerDepth: 0.18, // shimmer intensity (0 = none .. 0.5 = strong)
  rimStart: 0.063, // where the rim fluid wave begins
  rimTangential: 0, // tangential fluid-wave displacement
  rimInward: 0.661, // extra inward pull at the rim
  rimFreq1: 1, // fluid wave frequency 1
  rimFreq2: 7, // fluid wave frequency 2
  blueColor: "#ffffff", // monochrome ring / tint color
  rimLine: 0, // bright white border line intensity (0 = off)
  rimLinePos: 0.1, // where the white border sits (0..0.5)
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
  delay: 1.55, // seconds before the entry begins
  startH: 239, // px height each panel starts at
  riseDuration: 2.4, // seconds for a panel to rise into place
  stagger: 0.235, // seconds between panels rising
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

// Auto-tour: advances the strip on an interval with a live progress bar.
export const AUTO_TOUR = {
  intervalMs: 4500,
  enabledByDefault: true,
};
