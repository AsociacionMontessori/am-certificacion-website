import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { verifyPortal } from '../scripts/check-hosting.mjs';

test('Hosting solo admite una compilación configurada, privada y completa', t => {
  const dir = mkdtempSync(join(tmpdir(), 'portal-check-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const marker = '<meta name="ammac-release" content="portal">';
  const privacy = '<meta name="robots" content="noindex, nofollow, noarchive">';
  const assets = '<script src="/assets/page.js"></script><link href="/assets/page.css">';
  const serve = content => writeFileSync(join(dir, 'index.html'), content);
  serve(privacy + assets);
  assert.throws(() => verifyPortal(dir), /configuración/);
  serve(marker + assets);
  assert.throws(() => verifyPortal(dir), /buscadores/);
  serve(marker + privacy + assets);
  assert.throws(() => verifyPortal(dir), /Falta un archivo/);
  for (const folder of ['assets', 'images']) mkdirSync(join(dir, folder));
  for (const name of ['offline.html', 'sw.js', 'manifest.webmanifest', 'images/lasc.png', 'assets/page.js', 'assets/page.css']) {
    writeFileSync(join(dir, name), 'test');
  }
  assert.doesNotThrow(() => verifyPortal(dir));
});
