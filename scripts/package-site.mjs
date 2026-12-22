// Builds the real website and zips it, ready to upload to a normal web host
// (e.g. cPanel > File Manager > public_html). Run: npm run package:site
//
// Uses the settings in .env.local, which must point at Firebase.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { loadEnv } from 'vite';

// ── Minimal zip writer (no dependencies). Includes hidden files like .htaccess. ──
function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full) : [full];
  });
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function makeZip(root) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const file of files(root)) {
    const name = Buffer.from(relative(root, file).split(sep).join('/'));
    const data = readFileSync(file);
    const packed = deflateRawSync(data);
    const crc = crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(0x0800, 6); // UTF-8 names
    head.writeUInt16LE(8, 8); // deflate
    head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(packed.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(name.length, 26);
    local.push(head, name, packed);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(0x0314, 4); // made by Unix, so the permissions below are used
    entry.writeUInt16LE(20, 6);
    entry.writeUInt16LE(0x0800, 8);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt32LE(crc, 16);
    entry.writeUInt32LE(packed.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE((0o100644 << 16) >>> 0, 38); // rw-r--r--, readable by the web server
    entry.writeUInt32LE(offset, 42);
    central.push(entry, name);
    offset += head.length + name.length + packed.length;
  }
  const dir = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(central.length / 2, 8);
  end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, dir, end]);
}

// ── Main ──
const env = loadEnv('production', process.cwd(), 'VITE_');
const problems = [];
if (env.VITE_DATA_MODE !== 'firebase') problems.push('VITE_DATA_MODE=firebase is not set in .env.local (the site would run on fake demo data).');
if (!env.VITE_FIREBASE_API_KEY && !env.VITE_FIREBASE_CONFIG) problems.push('The Firebase config is missing from .env.local.');
if (env.VITE_ALLOW_DEV_LOGIN === 'true') problems.push('VITE_ALLOW_DEV_LOGIN=true must not be used for the live site.');
if (env.VITE_LIVE_CONTENT === 'true') problems.push('VITE_LIVE_CONTENT is for the portfolio demo only; remove it from .env.local.');
if (problems.length) {
  console.error('\nNot packaging the site:\n- ' + problems.join('\n- ') + '\n');
  process.exit(1);
}

execSync('npx vite build', { stdio: 'inherit' });
if (!existsSync('dist/.htaccess')) {
  console.error('dist/.htaccess is missing; links like /pricing would break on refresh.');
  process.exit(1);
}

mkdirSync('release', { recursive: true });
const zip = 'release/areta-website.zip';
writeFileSync(zip, makeZip('dist'));

console.log(`
Ready: ${zip}

Upload it to the web host:
  1. Back up the current website first (cPanel > File Manager > public_html > select all > Compress).
  2. Upload ${zip} into public_html, then right-click it > Extract, and delete the zip.
     (Turn on "Show hidden files" in File Manager settings so you can see .htaccess.)
  3. In Firebase > Authentication > Settings > Authorized domains, add your domain
     (and its www. version), or Google sign-in won't work there.
See docs/HOSTING.md for the full steps.
`);
