/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./src/**/*.{js,ts,jsx,tsx}"],
    prefix: "ui-",
    corePlugins: {
        preflight: false,
    },
    theme: {
    extend: {
        colors: {
            "tahuna-sands": {
                50: "#fdf9f2",
                100: "#faf0dd",
                200: "#f2d9ae",
                300: "#e7bb70",
                400: "#d79a3a",
                800: "#6b4a12",
                900: "#4f350d",
                950: "#3b280a"
            }
        }
    },
  },
  plugins: [],
}
