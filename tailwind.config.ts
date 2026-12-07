import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontWeight: {
        normal: "500",
        medium: "500",
        semibold: "500",
        bold: "600",
      },
      colors: {
        ink: {
          1: "var(--ink-1)",
          2: "var(--ink-2)",
          3: "var(--ink-3)",
          4: "var(--ink-4)",
          5: "var(--ink-5)",
          6: "var(--ink-6)",
          7: "var(--ink-7)",
          8: "var(--ink-8)",
          9: "var(--ink-9)",
          10: "var(--ink-10)",
          11: "var(--ink-11)",
          12: "var(--ink-12)",
        },
        ground: "var(--ground)",
        panel: "var(--panel)",
        raised: "var(--raised)",
        overlay: "var(--overlay)",
        line: "var(--line)",
        "focus-ring": "var(--focus-ring)",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "var(--primary-bg)",
          foreground: "var(--primary-fg)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "var(--red-9)",
          foreground: "var(--red-contrast)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "var(--overlay)",
          foreground: "var(--ink-12)",
        },
        card: {
          DEFAULT: "var(--raised)",
          foreground: "var(--ink-12)",
        },
      },
      borderRadius: {
        control: "var(--radius-control)",
        container: "var(--radius-container)",
        lg: "var(--radius-container)",
        md: "var(--radius-control)",
        sm: "var(--radius-sm)",
      },
    },
  },
  plugins: [],
};
export default config;
