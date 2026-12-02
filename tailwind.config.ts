import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bgOuter: "#050B1F",
        panelBg: "#0F1420",
        cardBg: "#1A1F2E",
        accentBlue: "#3B5BDB",
        accentBlueHover: "#4C6EF5",
        accentRed: "#FF3B3B",
        accentGreen: "#2ECC71",
        textPrimary: "#FFFFFF",
        textSecondary: "#9AA3B5",
      },
      borderRadius: {
        "3xl": "24px",
        "2xl": "16px",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;