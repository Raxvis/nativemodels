import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nextra from 'nextra';

const withNextra = nextra({
  // Serve content/ from the site root, as the old site did.
  contentDirBasePath: '/',
  defaultShowCopyCode: true,
  search: { codeblocks: true },
});

export default withNextra({
  // Static files for GitHub Pages (gh-pages branch).
  output: 'export',
  // Keep the old URLs: /getting-started/ -> getting-started/index.html
  trailingSlash: true,
  images: { unoptimized: true },
  // docs/ has its own lockfile; do not use the package root.
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
});
