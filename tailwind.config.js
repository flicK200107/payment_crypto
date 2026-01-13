/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./popup/**/*.{ts,tsx}",
        "./contents/**/*.{ts,tsx}",
        "./components/**/*.{ts,tsx}"
    ],
    theme: {
        extend: {
            colors: {
                crypto: {
                    primary: "#6366f1",
                    secondary: "#8b5cf6",
                    accent: "#10b981",
                    dark: "#0f0f23",
                    darker: "#0a0a1a",
                    card: "#1a1a2e",
                    border: "#2a2a4a"
                },
                btc: "#f7931a",
                eth: "#627eea",
                sol: "#9945ff",
                usdt: "#26a17b"
            }
        }
    },
    plugins: []
}
