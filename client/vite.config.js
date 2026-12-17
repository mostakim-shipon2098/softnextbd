import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], build: { assetsDir: 'portal-assets' }, server: { proxy: { '/api': 'http://localhost:5000' } } });
