import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#F2F7F4",
          100: "#E1EFE7",
          200: "#C3DFCF",
          300: "#97C7B0",
          400: "#62A98C",
          500: "#3D8C6D",
          600: "#2D7055",
          700: "#235843",
          800: "#1D4636",
          900: "#183A2D",
          950: "#0D221A",
        },
        ivory: {
          50: "#FDFCF9",
          100: "#FAF8F2",
          200: "#F3EFE6",
          300: "#EAE4D6",
          400: "#D8CEBC",
          500: "#C2B49D",
          600: "#A6957C",
          700: "#8A7962",
          800: "#6E5F4C",
          900: "#544839",
        },
        charcoal: {
          50: "#F6F6F5",
          100: "#E7E7E5",
          200: "#D0D1CD",
          300: "#B2B4AD",
          400: "#878A81",
          500: "#676A62",
          600: "#4E514A",
          700: "#393C36",
          800: "#262823",
          900: "#1A1C18",
          950: "#11120F",
        },
        brass: {
          50: "#FAF6EC",
          100: "#F4ECCF",
          200: "#E8D8A0",
          300: "#DABF6F",
          400: "#CCA646",
          500: "#B88D2D",
          600: "#9C7221",
          700: "#7A561C",
          800: "#5E411B",
          900: "#463118",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-plus-jakarta)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 1px 3px 0 rgba(26, 28, 24, 0.04), 0 1px 2px -1px rgba(26, 28, 24, 0.04)",
        card: "0 4px 16px -2px rgba(26, 28, 24, 0.06), 0 2px 6px -2px rgba(26, 28, 24, 0.04)",
        hover: "0 12px 28px -4px rgba(26, 28, 24, 0.10), 0 4px 12px -2px rgba(26, 28, 24, 0.06)",
        dropdown: "0 10px 30px -5px rgba(26, 28, 24, 0.12), 0 4px 12px -2px rgba(26, 28, 24, 0.08)",
        modal: "0 24px 48px -12px rgba(13, 34, 26, 0.25)",
      },
      borderRadius: {
        editorial: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
