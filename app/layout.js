import "./globals.css";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata = {
  title: "PRISM // Liquid Glass WebGL Portfolio Carousel",
  description:
    "Infinite scroll-driven luxury WebGL portfolio carousel with an interactive liquid-glass lens shader — built with Three.js, GSAP, and Next.js.",
  keywords: ["WebGL", "Three.js", "GSAP", "Liquid Shader", "Glassmorphism", "Interactive Portfolio"],
  authors: [{ name: "Prism WebGL Design Studio" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="min-h-full flex flex-col font-sans bg-black text-white antialiased selection:bg-cyan-500 selection:text-black">
        {children}
      </body>
    </html>
  );
}
