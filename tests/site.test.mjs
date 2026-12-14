import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const css = readFileSync(join(root, 'style.css'), 'utf8');
const attr = (re) => (html.match(re) || [])[1];

test('one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths', () => {
  const title = attr(/<title>([^<]*)<\/title>/);
  const desc = attr(/<meta name="description" content="([^"]*)"/);
  assert.ok(title && title.length >= 30 && title.length <= 60, `title length ${title && title.length}`);
  assert.ok(desc && desc.length >= 120 && desc.length <= 160, `description length ${desc && desc.length}`);
});

test('canonical matches og:url', () => {
  const canon = attr(/<link rel="canonical" href="([^"]*)"/);
  const og = attr(/<meta property="og:url" content="([^"]*)"/);
  assert.ok(canon);
  assert.equal(canon, og);
});

test('every img has alt, width and height', () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length > 5);
  for (const tag of imgs) {
    assert.match(tag, /\balt="[^"]+"/, tag);
    assert.match(tag, /\bwidth="\d+"/, tag);
    assert.match(tag, /\bheight="\d+"/, tag);
  }
});

test('local asset paths exist', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:?]+)(?:\?[^"]*)?"/g)].map((m) => m[1]).filter((p) => !p.startsWith('//'));
  const cssRefs = [...css.matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]).filter((p) => !/^(data:|https?:)/.test(p));
  for (const p of [...refs, ...cssRefs]) assert.ok(existsSync(join(root, p)), `missing ${p}`);
  assert.ok(existsSync(join(root, 'assets/vendor/three-lite.min.js')));
  assert.ok(existsSync(join(root, 'assets/og.jpg')));
});

test('no placeholders or invented contacts', () => {
  for (const src of [html, js]) {
    assert.doesNotMatch(src, /\bTODO\b|lorem ipsum|\[X\]/i);
  }
  const phones = [...html.matchAll(/wa\.me\/(\d+)/g)].map((m) => m[1]);
  assert.ok(phones.length > 0);
  for (const p of phones) assert.equal(p, '94763651998');
  const mails = [...html.matchAll(/mailto:([^"?]+)/g)].map((m) => m[1]);
  for (const m of mails) assert.equal(m, 'info@compassdigital.space');
  assert.match(js, /whatsapp: '94763651998'/);
  assert.match(js, /email: 'info@compassdigital\.space'/);
});

test('JSON-LD parses and says it is a concept', () => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(blocks.length >= 1);
  for (const b of blocks) {
    const data = JSON.parse(b);
    assert.match(JSON.stringify(data), /concept/i);
  }
});

test('3D starts at the end of script.js, after every top-level const', () => {
  const start = js.lastIndexOf('startScene()');
  assert.ok(start > 0);
  const lastConst = [...js.matchAll(/^const /gm)].map((m) => m.index).filter((i) => i < js.length).pop();
  const bootLine = js.indexOf('const boot =');
  assert.ok(bootLine > 0 && lastConst === bootLine, 'boot is the last top-level const');
  assert.ok(start > bootLine);
  assert.match(js.trim().split('\n').pop(), /boot/);
});

test('form posts nowhere and needs name, phone and date', () => {
  assert.match(html, /<form[^>]*id="planner"[^>]*novalidate/);
  assert.doesNotMatch(html, /<form[^>]*action=/);
  for (const id of ['name', 'phone', 'date']) assert.match(html, new RegExp(`id="${id}"[^>]*required`));
});
