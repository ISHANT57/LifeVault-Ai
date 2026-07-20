import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        // Micro design system (light marketing theme — landing page)
        ink: "#221f1c",
        paper: "#f5f5f5",
        stone: "#797267",
        pebble: "#8c8a88",
        azure: "#518bdb",
        teal: "#36bab8",
        mint: "#cbfbf1",
        peach: "#f8ebd8",
        lavender: "#ede9fe",
        "teal-mist": "#cff2ef",
        coral: "#ed6d68",
        amber: "#e5a057",
        orchid: "#bf89cd",
        "forest-edge": "#1a3a12",

        background: "hsl(var(--background) / <alpha-value>)",
        surface: {
          DEFAULT: "hsl(var(--surface) / <alpha-value>)",
          hover: "hsl(var(--surface-hover) / <alpha-value>)",
        },
        border: "hsl(var(--border) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        muted: "hsl(var(--muted) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        ring: "hsl(var(--ring) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};
export default config;
