#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { TOOLS, SERVER_VERSION } from './mindmap-desktop-mcp.mjs';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function toDosDateTime() {
  const year = 2024;
  const month = 1;
  const day = 1;
  const dosTime = (0 << 11) | (0 << 5) | 0;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

export function createZipBuffer(files) {
  const sorted = [...files].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const { dosTime, dosDate } = toDosDateTime();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const f of sorted) {
    if (!f.name || f.name.startsWith('/') || f.name.includes('\\') || f.name.split('/').includes('..')) {
      throw new Error(`Unsafe zip member name: ${f.name}`);
    }
    const nameBuf = Buffer.from(f.name, 'utf8');
    const data = Buffer.isBuffer(f.data) ? f.data : Buffer.from(f.data);
    const compressed = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const mode = f.executable ? 0o100755 : 0o100644;

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(dosTime, 10);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, nameBuf, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(0x0314, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(dosTime, 12);
    central.writeUInt16LE(dosDate, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE((mode << 16) >>> 0, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, nameBuf);

    offset += local.length + nameBuf.length + compressed.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(sorted.length, 8);
  eocd.writeUInt16LE(sorted.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...localParts, centralBuf, eocd]);
}

export function buildManifest({ platform = 'win32', serverName = 'mindmap-desktop-mcp', displayName = 'Mindmap Desktop', homepage = 'https://github.com/peterfulco/mindmap-desktop', workerRelPath } = {}) {
  const workerRel = workerRelPath || `engine-worker/${platform === 'win32' ? 'mindmap-engine.exe' : 'mindmap-engine'}`;
  return {
    manifest_version: '0.3',
    name: serverName,
    display_name: displayName,
    version: SERVER_VERSION,
    description: 'Exact local text and PDF/DOCX line search, verified REQUIREMENT_CODE answers, and SHA-256 freshness using the Mindmap engine.',
    long_description:
      'Connects Claude Desktop to the local Mindmap engine worker. Source documents are never modified. Supports text-layer PDF and DOCX text extraction with page/line locators, case-insensitive exact text search verified by live SHA-256, SHA-256 freshness checks, and verified REQUIREMENT_CODE lookups that abstain on ambiguous or missing evidence. Does not perform OCR on scanned PDFs or image/drawing text. The MCP wrapper and bundled mindmap-engine worker are Apache-2.0 (see LICENSE, engine/LICENSE, and engine/NOTICE). The proprietary Mindmap Desktop GUI application is not included and is not required.',
    author: { name: 'peterfulco', url: homepage },
    repository: { type: 'git', url: `${homepage}.git` },
    homepage,
    support: `${homepage}/issues`,
    icon: 'icon.png',
    license: 'Apache-2.0',
    privacy_policies: [`${homepage}/blob/main/PRIVACY.md`],
    compatibility: {
      platforms: [platform],
      runtimes: { node: '>=18.0.0' },
    },
    server: {
      type: 'node',
      entry_point: 'server/index.mjs',
      mcp_config: {
        command: 'node',
        args: ['${__dirname}/server/index.mjs'],
        env: {
          MINDMAP_ENGINE_WORKER: `\${__dirname}/${workerRel}`,
        },
      },
    },
    tools: Object.entries(TOOLS).map(([name, spec]) => ({ name, description: spec.description })),
    tools_generated: false,
    keywords: ['mindmap', 'local-search', 'pdf', 'docx', 'exact-search', 'document-index', 'sha256'],
  };
}

export function buildMcpb({ workerPath, iconPath, outPath, platform = 'win32', licensePath, noticePath, thirdPartyPath, homepage, serverName, displayName }) {
  if (!workerPath || !outPath) throw new Error('workerPath and outPath are required');
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const firstExisting = (cands) => cands.find((p) => p && fs.existsSync(p)) || null;
  const resolvedIcon = iconPath || firstExisting([
    path.resolve(scriptDir, '../../assets/mindmap-icon.png'),
    path.join(scriptDir, 'icon.png'),
  ]);
  const resolvedLicense = licensePath || firstExisting([
    path.join(scriptDir, 'LICENSE-APACHE-2.0.txt'),
    path.resolve(scriptDir, '../../integrations/mcp/LICENSE-APACHE-2.0.txt'),
  ]);
  const resolvedNotice = noticePath || path.join(scriptDir, 'NOTICE');
  const resolvedThirdParty = thirdPartyPath || firstExisting([
    path.resolve(scriptDir, '../../THIRD-PARTY-LICENSES.txt'),
    path.join(scriptDir, 'THIRD-PARTY-LICENSES.txt'),
  ]);
  for (const [label, p] of [['icon', resolvedIcon], ['Apache-2.0 LICENSE', resolvedLicense], ['engine NOTICE', resolvedNotice], ['THIRD-PARTY-LICENSES.txt', resolvedThirdParty]]) {
    if (!p || !fs.existsSync(p)) throw new Error(`Required ${label} file not found (${p || 'none'})`);
  }
  const workerRel = `engine-worker/${platform === 'win32' ? 'mindmap-engine.exe' : 'mindmap-engine'}`;
  const manifest = buildManifest({ platform, serverName, displayName, workerRelPath: workerRel, homepage });
  const scriptPath = path.join(scriptDir, 'mindmap-desktop-mcp.mjs');
  const apacheBytes = fs.readFileSync(resolvedLicense);
  const files = [
    { name: 'manifest.json', data: JSON.stringify(manifest, null, 2) + '\n' },
    { name: 'server/index.mjs', data: fs.readFileSync(scriptPath) },
    { name: workerRel, data: fs.readFileSync(workerPath), executable: platform !== 'win32' },
    { name: 'engine/LICENSE', data: apacheBytes },
    { name: 'engine/NOTICE', data: fs.readFileSync(resolvedNotice) },
    { name: 'THIRD-PARTY-LICENSES.txt', data: fs.readFileSync(resolvedThirdParty) },
    { name: 'LICENSE', data: apacheBytes },
    { name: 'icon.png', data: fs.readFileSync(resolvedIcon) },
  ];
  const buf = createZipBuffer(files);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, buf);
  return { outPath: path.resolve(outPath), bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex'), manifest };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const getFlag = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : null;
  };
  const workerPath = getFlag('--worker');
  const iconPath = getFlag('--icon') || undefined;
  const licensePath = getFlag('--license') || undefined;
  const noticePath = getFlag('--notice') || undefined;
  const thirdPartyPath = getFlag('--third-party') || undefined;
  const serverName = getFlag('--name') || undefined;
  const displayName = getFlag('--display-name') || undefined;
  const outPath = getFlag('--out');
  const platform = getFlag('--platform') || 'win32';
  if (!workerPath || !outPath) {
    console.error('Usage: node build-mcpb.mjs --worker <path-to-worker-binary> --out <output.mcpb> [--platform win32|darwin|linux] [--name <manifest-name>] [--display-name <label>] [--icon <icon.png>] [--license <apache-2.0.txt>] [--notice <NOTICE>] [--third-party <THIRD-PARTY-LICENSES.txt>]');
    process.exit(2);
  }
  const result = buildMcpb({ workerPath, iconPath, licensePath, noticePath, thirdPartyPath, outPath, platform, serverName, displayName });
  console.log(JSON.stringify({ ok: true, out: result.outPath, bytes: result.bytes, sha256: result.sha256 }, null, 2));
}
