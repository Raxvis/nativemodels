// nextra-theme-docs 4.6.1 throws "expected nonoptional ... at children" on every
// page with zod >= 4.4: <Layout> removes `children` from its props before it
// validates them against a schema where `children` is required. The fix is
// merged upstream (shuding/nextra#4990) but not released. Until it is, mark
// `children` optional in the compiled schema, which matches zod < 4.4.
// Remove this script once a nextra-theme-docs release includes the fix.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docsDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const pkgPath = path.join(docsDir, 'node_modules', 'nextra-theme-docs', 'package.json');
const { version } = JSON.parse(readFileSync(pkgPath, 'utf8'));

if (version !== '4.6.1') {
  console.log(`patch-nextra-theme: nextra-theme-docs ${version}, no patch applied`);
  process.exit(0);
}

const file = path.join(path.dirname(pkgPath), 'dist', 'schemas.js');
const source = readFileSync(file, 'utf8');
const before =
  'const LayoutPropsSchema = z.strictObject({\n  banner: reactNode.optional().meta({\n    description: "Rendered [`<Banner>` component](/docs/built-ins/banner). E.g. `<Banner {...bannerProps} />`"\n  }),\n  children: reactNode,\n';
const after = before.replace('  children: reactNode,\n', '  children: reactNode.optional(),\n');

if (source.includes(after)) {
  console.log('patch-nextra-theme: already applied');
} else if (source.includes(before)) {
  writeFileSync(file, source.replace(before, after));
  console.log('patch-nextra-theme: applied');
} else {
  console.error('patch-nextra-theme: expected code not found in nextra-theme-docs/dist/schemas.js');
  process.exit(1);
}
