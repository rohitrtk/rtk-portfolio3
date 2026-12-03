import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      enforce: 'pre',
      ...mdx(),
    },
    react(),
    tailwindcss(),
    {
      name: 'inline-entry-css',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler(html, { bundle }) {
          // Ship the small entry stylesheet with the HTML to avoid a blocking
          // request without a flash of unstyled content. Dev keeps Vite's HMR.
          return html.replace(
            /<link\b[^>]*rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g,
            (tag: string, fileName: string) => {
              const asset = bundle?.[fileName];
              if (asset?.type !== 'asset') return tag;

              const css =
                typeof asset.source === 'string'
                  ? asset.source
                  : new TextDecoder().decode(asset.source);
              return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`;
            },
          );
        },
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    open: true,
  },
});
