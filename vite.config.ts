import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Replaces <!-- include: name --> with the contents of src/partials/name.html,
// for blocks that are identical in both CV variants.
// Each partial line gets the marker's indentation.
const include = (html: string) =>
  html.replace(/^( *)<!-- include: ([\w-]+) -->\n/gm, (_, indent, name) =>
    readFileSync(`src/partials/${name}.html`, 'utf8').replace(/^(?=.)/gm, indent));

export default defineConfig({
  plugins: [{
    name: 'html-includes',
    transformIndexHtml: { order: 'pre', handler: include },
    // Reload the page when a partial changes.
    handleHotUpdate({ file, server }) {
      if (file.includes('/src/partials/')) server.ws.send({ type: 'full-reload' });
    },
  }],
  build: {
    rollupOptions: { input: ['index.html', 'index_fs.html'] },
  },
});
