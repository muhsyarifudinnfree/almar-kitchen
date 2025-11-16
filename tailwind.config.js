/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Menambahkan warna kustom Anda ke Tailwind
      colors: {
        'primary': '#6F4E37',      // Cokelat Kopi
        'secondary': '#F5E8C7',  // Krem Santan
        'accent': '#A47E3B',       // Emas Kuno
        'text-dark': '#3A2A1A',
        'bg-color': '#FFFBF5',
      },
      // Menambahkan font kustom Anda ke Tailwind
      fontFamily: {
        heading: ['Playfair Display', 'serif'],
        body: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
}