/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        nb: {
          bg: "#FFFDF5",
          ink: "#1A1A1A",
          white: "#FFFFFF",
          yellow: "#FFE66D",
          pink: "#FF8FAB",
          purple: "#A78BFA",
          blue: "#7DD3FC",
          green: "#86EFAC",
          orange: "#FDBA74",
          red: "#FCA5A5",
          cream: "#FFF9E6",
          dark: "#121212",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        nb: "4px 4px 0px #1A1A1A",
        "nb-sm": "2px 2px 0px #1A1A1A",
        "nb-lg": "6px 6px 0px #1A1A1A",
        "nb-xl": "8px 8px 0px #1A1A1A",
      },
      borderWidth: {
        3: "3px",
        4: "4px",
      },
      borderRadius: {
        nb: "16px",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0.96)" },
          "70%": { transform: "scale(1.02)" },
          "100%": { transform: "scale(1)" },
        },
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        pop: "pop 220ms cubic-bezier(.2,.8,.2,1)",
        floaty: "floaty 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
