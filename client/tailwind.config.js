/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#FF6B00',    // Ese naranja vibrante de tus botones
          brown: {
            DEFAULT: '#2A1B12', // Café medio (Fondos de tarjetas)
            dark: '#1E120B',    // Café muy oscuro (Fondo general)
            light: '#3D281B'    // Café claro (Bordes o hovers)
          },
          white: '#F3F4F6',     // Texto principal (no es blanco puro)
          gray: '#9CA3AF',      // Textos secundarios
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Oswald', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

