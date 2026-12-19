// Bundles the payment server (server/*.ts) into api/*.js, which Vercel runs as functions.
// The api folder is generated and committed: Vercel looks for it before it runs the build.
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  plugins: [{
    name: 'catalogue-prices-only',
    enforce: 'pre',
    // The server needs names, options, prices and store links, not photos and descriptions.
    transform(code, id) {
      if (!/src[\\/]data[\\/]\w+\.json$/.test(id)) return;
      const trim = (key: string, value: unknown) => ['image', 'description', 'logo', 'sizeGuide'].includes(key) ? '' : value;
      return { code: JSON.stringify(JSON.parse(code), trim), map: null };
    },
  }],
  build: {
    ssr: true,
    outDir: 'api',
    emptyOutDir: true,
    target: 'node22',
    minify: false,
    rollupOptions: {
      input: { checkout: 'server/checkout.ts', account: 'server/account.ts', stock: 'server/stock.ts', print: 'server/print.ts', quote: 'server/quote.ts' },
      // Files starting with "_" are not turned into functions.
      output: { entryFileNames: '[name].js', chunkFileNames: '_[name].js' },
    },
  },
});
