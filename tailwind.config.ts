import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17202A",
        line: "#D9DEE7",
        paper: "#F7F8FA",
        accent: "#0F766E"
      },
      boxShadow: {
        soft: "0 1px 2px rgba(23, 32, 42, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
