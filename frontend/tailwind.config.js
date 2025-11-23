/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class', // Enable class-based dark mode
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#2563eb', // Blue 600
                'primary-dark': '#1d4ed8', // Blue 700
                secondary: '#e0f2fe', // Sky 100
                dark: '#0f172a', // Slate 900
                light: '#ffffff', // White
                surface: '#ffffff',
                'surface-dark': '#1e293b', // Slate 800
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
