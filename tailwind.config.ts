import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Cool whites / surfaces
        cream: {
          50: "#FCFDFD",
          100: "#F7FAFA",
          200: "#F1F7F7",
          300: "#E6EFEF",
          400: "#D5E5E5",
        },
        // Muted slate-grays (secondary text, borders)
        taupe: {
          200: "#D5E5E5",
          300: "#B5C0C0",
          400: "#98A8A8",
          500: "#7B8A8A",
          600: "#5D6B6B",
        },
        // Primary action — deep slate
        clay: {
          300: "#98A8A8",
          400: "#7B8A8A",
          500: "#5D6B6B",
          600: "#4A5757",
          700: "#3B4747",
        },
        // Blush pink accent (FAB, confirmations, listening state)
        sage: {
          200: "#FDEEED",
          300: "#FADCDB",
          400: "#F9D2D1",
          500: "#F7CBCA",
          600: "#E8B3B1",
          700: "#D29A97",
        },
        // Dusty mauve-gray (from 2nd band in palette)
        mauve: {
          200: "#F2ECEC",
          300: "#EAE3E3",
          500: "#DDD3D3",
          700: "#B8ADAD",
        },
        // Primary text — deep slate
        walnut: {
          700: "#4A5757",
          800: "#3B4747",
          900: "#2B3434",
        },
      },
      fontFamily: {
        sans: ["var(--font-bricolage)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
        display: ["var(--font-instrument)", "Georgia", "serif"],
        logo: ["var(--font-caveat)", "cursive"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(59,71,71,0.04), 0 8px 24px -12px rgba(93,107,107,0.18)",
        blush:
          "0 1px 2px rgba(210,154,151,0.15), 0 12px 30px -14px rgba(247,203,202,0.55)",
        glass:
          "0 1px 0 rgba(255,255,255,0.7) inset, 0 1px 2px rgba(59,71,71,0.04), 0 10px 30px -14px rgba(93,107,107,0.22)",
      },
    },
  },
  plugins: [],
};
export default config;
