import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react'; // JSX-ის მხარდაჭერა
import tailwindcss from '@tailwindcss/vite'; // Tailwind CSS-ის Vite პლაგინი

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:5000' } }, // /api მოთხოვნები გადადის backend-ზე (CORS არ გვჭირდება)
});
