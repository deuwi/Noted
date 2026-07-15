import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [
    react(),
    // monacoEditorPlugin({ languageWorkers: ['html', 'css', 'typescript', 'json']})
  ],
  server: {
    proxy: {
        '/api': {
            target: 'http://localhost:3000',
            changeOrigin: true,
        },
    },
  },
  optimizeDeps: {
    include: ['monaco-editor'],
    exclude: ['@types/monaco-editor'],
    needsInterop: ['monaco-editor/esm/vs/editor/standalone/browser/accessibilityHelp/accessibilityHelp.js'],
  },
})
