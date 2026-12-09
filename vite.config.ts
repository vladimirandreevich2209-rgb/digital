import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';
import {buildPrerenderedAppHtml} from './src/utils/prerenderSeoHtml';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({command}) => {
  if (command === 'build') {
    process.env.NODE_ENV = 'production';
  }

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-standalone-helpers',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          const rootSendPhp = path.resolve(rootDir, 'send.php');
          if (fs.existsSync(distDir) && fs.existsSync(rootSendPhp)) {
            fs.copyFileSync(rootSendPhp, path.join(distDir, 'send.php'));
          }
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.join(distDir, '.nojekyll'), '');
            const indexPath = path.join(distDir, 'index.html');
            if (fs.existsSync(indexPath)) {
              let html = fs.readFileSync(indexPath, 'utf-8');
              const removedCssFiles = new Set<string>();
              html = html.replace(
                /<link\s+rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/gi,
                (fullTag, href: string) => {
                  const cleanRel = href.replace(/^\.\//, '').replace(/^\//, '');
                  const cssFile = path.resolve(distDir, cleanRel);
                  if (cssFile.startsWith(distDir) && fs.existsSync(cssFile)) {
                    const cssText = fs.readFileSync(cssFile, 'utf-8');
                    removedCssFiles.add(cssFile);
                    return `<style>${cssText}</style>`;
                  }
                  return fullTag;
                }
              );

              // Replace lightweight shell inside #root with full prerendered SEO/GEO HTML before JS boots
              const prerendered = buildPrerenderedAppHtml();
              html = html.replace(
                /<div id="root">[\s\S]*?<\/div>\s*<\/body>/i,
                `<div id="root">${prerendered}</div>\n  </body>`
              );

              fs.writeFileSync(indexPath, html, 'utf-8');
              for (const cssFile of removedCssFiles) {
                if (fs.existsSync(cssFile)) {
                  fs.unlinkSync(cssFile);
                }
              }
            }
          }
        },
      },
    ],
    build: {
      target: 'es2020',
      minify: true,
      cssMinify: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': rootDir,
      },
      dedupe: ['react', 'react-dom'],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
