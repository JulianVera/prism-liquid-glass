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
  title: "Diseñadores Latinoamericanos — Liquid Glass Carousel",
  description:
    "Showcase interactivo de diseñadores latinoamericanos en un carrusel WebGL con lente liquid glass — Three.js, GSAP y Next.js.",
  keywords: [
    "Diseño latinoamericano",
    "Diseñadores LATAM",
    "WebGL",
    "Three.js",
    "Liquid Glass",
    "Carrusel interactivo",
  ],
  authors: [{ name: "Prism" }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${sans.variable} ${mono.variable}`}>
      <body className="min-h-full flex flex-col font-sans bg-black text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
