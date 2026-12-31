import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Puts the title from game.json into index.html
const title = () => ({
  name: 'game-title',
  transformIndexHtml: html => html.replaceAll('{{title}}', JSON.parse(readFileSync(new URL('./game.json', import.meta.url), 'utf8')).title.replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`)),
});

// Output: one self-contained dist/index.html. In dev, /api goes to `npm start` on port 8080.
export default defineConfig({
  base: './',
  plugins: [title(), viteSingleFile()],
  build: { chunkSizeWarningLimit: 4000 },
  server: { proxy: { '/api': 'http://127.0.0.1:8080' } },
});
