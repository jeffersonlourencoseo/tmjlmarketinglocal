// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// lastmod só nos artigos, com a data real do frontmatter (updatedDate ou pubDate).
// Nas outras páginas fica sem lastmod: o Google prefere ausente a data inexata.
const blogDir = new URL('./src/content/blog/', import.meta.url);
const lastmodPorSlug = Object.fromEntries(
  readdirSync(blogDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const fm = readFileSync(new URL(f, blogDir), 'utf8').split('---')[1] ?? '';
      const data = (fm.match(/^updatedDate:\s*(\S+)/m) ?? fm.match(/^pubDate:\s*(\S+)/m))?.[1];
      return [f.replace(/\.md$/, ''), data];
    })
    .filter(([, d]) => d)
);

export default defineConfig({
  site: 'https://www.jeffersonlourenco.com.br',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (p) => !p.includes('/404'),
      serialize(item) {
        const slug = item.url.match(/\/blog\/([^/]+)\/$/)?.[1];
        if (slug && lastmodPorSlug[slug]) item.lastmod = new Date(lastmodPorSlug[slug]).toISOString();
        return item;
      },
    }),
  ],
  server: { port: 4321, host: true },
});
