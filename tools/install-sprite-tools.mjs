import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const manifest = JSON.parse(await readFile(new URL('./sprite-tools.json', import.meta.url)));
const platform = process.platform + '-' + process.arch;
const tools = manifest[platform];
if (!tools) throw new Error('No pinned sprite tools for ' + platform + '. Run process_sprite_sheets.sh with PNGQUANT and OXIPNG set.');

const directory = process.argv[2];
await mkdir(directory, { recursive: true });
for (const { url, sha256 } of Object.values(tools)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch ' + url + ' (HTTP ' + response.status + ')');
  const bytes = Buffer.from(await response.arrayBuffer());
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) throw new Error('Checksum mismatch for ' + url);
  await writeFile(join(directory, basename(url)), bytes, { mode: 0o755 });
}
