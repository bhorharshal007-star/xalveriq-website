// Static release allowlist. The repository also holds a separate website.
import { cpSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
const pages = ['index.html', 'agencies/index.html', 'workflows/index.html',
  'india/index.html', 'privacy/index.html', 'terms/index.html', 'industries/pharmacy/index.html',
  'demos/pharmacy/index.html', 'demos/pharmacy/dashboard/index.html'];
const data = ['inventory', 'tenant'].map(name => 'demos/pharmacy/data/' + name + '.json');
for (const file of [...pages, ...data, 'sitemap.xml']) cpSync(file, 'dist/' + file);
cpSync('assets', 'dist/assets', {
  recursive: true,
  filter: path => !/(^|[\\/])\./.test(path) && !/\.(?:md|map)$/i.test(path)
});
