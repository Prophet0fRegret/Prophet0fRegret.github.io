import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (pathname) => readFileSync(pathname, 'utf8');

test('shareable pages include canonical URLs and a public JPEG preview', () => {
  const origin = 'https://prophet0fregret.github.io';
  for (const path of ['/', '/work/rails-and-ziplines/']) {
    const html = read(`dist${path}index.html`);
    assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`));
    assert.ok(html.includes(`property="og:url" content="${origin}${path}"`));
    assert.ok(html.includes(`property="og:image" content="${origin}/social-preview.jpg"`));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  }
  assert.equal(readFileSync('dist/social-preview.jpg').subarray(0, 3).toString('hex'), 'ffd8ff');
});

test('the throwable showcase links to a case study with three loops and the extended clip', () => {
  const home = read('dist/index.html');
  const highlight = home.match(/<article[^>]*id="grenades"[^>]*>([^]*?)<\/article>/)?.[1] ?? '';
  assert.deepEqual([...highlight.matchAll(/<source src="(\/[^\"]+\.mp4)"/g)].map(match => match[1]), ['/impulse-preview.mp4', '/incendiary-preview.mp4']);
  assert.match(home, /href="\/work\/impulse-and-incendiary\/"/);
  const page = read('dist/work/impulse-and-incendiary/index.html');
  assert.match(page, /href="\/#grenades"/);
  assert.equal((page.match(/<video\b[^>]*\bdata-preview-loop\b[^>]*>/g) ?? []).length, 3);
  for (const name of ['impulse-preview', 'impulse-alt', 'incendiary-preview', 'incendiary-showcase']) {
    assert.ok(page.includes(`src="/${name}.mp4"`));
    assert.ok(page.includes(`poster="/${name}.webp"`));
    assert.equal(readFileSync(`dist/${name}.mp4`).toString('ascii', 4, 8), 'ftyp');
  }
});

test('Control Point links its looping capture preview to the match-flow case study', () => {
  const home = read('dist/index.html');
  assert.match(home, /srcset="\/domination-capture-preview\.gif"/);
  assert.match(home, /href="\/work\/control-point-domination\/"/);
  const page = read('dist/work/control-point-domination/index.html');
  assert.match(page, /href="\/#domination"/);
  assert.match(page, /<source src="\/domination-match-flow\.mp4" type="video\/mp4"/);
  assert.ok(readFileSync('dist/domination-capture-preview.gif').includes(Buffer.from('NETSCAPE2.0\x03\x01\x00\x00\x00')));
  assert.equal(readFileSync('dist/domination-match-flow.mp4').toString('ascii', 4, 8), 'ftyp');
  for (const still of ['capture', 'contest', 'victory']) {
    assert.ok(page.includes(`/domination-${still}.webp`));
    assert.equal(readFileSync(`dist/domination-${still}.webp`).toString('ascii', 8, 12), 'WEBP');
  }
});

test('featured gameplay and BSV work are present in the published build', () => {
  const home = read('dist/index.html');
  for (const label of ['Control Point Domination', 'Impulse &amp; Incendiary Nades', 'Out of Bounds', 'RenderDoc on Android']) {
    assert.ok(home.includes(label), `Missing portfolio entry: ${label}`);
  }
  assert.match(home, /href="#bsv"/);
  assert.match(home, /href="\/bsv-study\.svg"/);
  assert.match(read('dist/bsv-study.svg'), /BUILD &amp; SERVICE MATRIX/);
});

test('Selected Work and the project index use the same five-project order', () => {
  const home = read('dist/index.html');
  const order = ['rails', 'domination', 'grenades', 'gametracker', 'bsv'];
  const features = [...home.matchAll(/<article class="feature [^"]+" id="([^"]+)"/g)].map(match => match[1]);
  const index = home.match(/<aside class="opening-index[\s\S]*?<\/aside>/)?.[0] ?? '';
  assert.deepEqual(features, order);
  assert.deepEqual([...index.matchAll(/href="#([^"]+)"/g)].map(match => match[1]), order);
  assert.doesNotMatch(home, /gameplay-studies/);
});

test('the Rails showcase defaults to muted and keeps playback controls', () => {
  const page = read('dist/work/rails-and-ziplines/index.html');
  assert.match(page, /<video\b[^>]*\bcontrols\b[^>]*preload="none"/);
  assert.match(page, /<video\b[^>]*\bmuted\b[^>]*\bdata-rails-showcase\b/);
  assert.match(page, /<source src="\/rails-and-ziplines-showcase\.mp4" type="video\/mp4"/);
  assert.equal(readFileSync('dist/rails-and-ziplines-showcase.mp4').toString('ascii', 4, 8), 'ftyp');
});

test('the Rails feature uses a GIF with a still for reduced motion', () => {
  const home = read('dist/index.html');
  assert.match(home, /<source media="\(prefers-reduced-motion: no-preference\)" srcset="\/rail-pitch-preview\.gif"/);
  assert.match(home, /<img src="\/rail-pitch-still\.webp"/);
  const preview = readFileSync('dist/rail-pitch-preview.gif');
  assert.match(preview.toString('ascii', 0, 6), /^GIF8[79]a$/);
  assert.ok(preview.includes(Buffer.from('NETSCAPE2.0\x03\x01\x00\x00\x00')), 'GIF must loop indefinitely');
  assert.match(home, /data-preview-toggle/);
});

test('each Rails case-study section gets its own looping clip and still', () => {
  const page = read('dist/work/rails-and-ziplines/index.html');
  for (const [section, stem] of [['player-experience', 'rail-player-experience'], ['authoring-workflow', 'rail-authoring-workflow']]) {
    const markup = page.match(new RegExp(`<section aria-labelledby="${section}"[^>]*>([^]*?)</section>`))?.[1] ?? '';
    assert.ok(markup.indexOf('</p>') >= 0 && markup.indexOf(`srcset="/${stem}.gif"`) > markup.indexOf('</p>'));
    assert.ok(markup.includes(`src="/${stem}.webp"`) && markup.includes('data-clip-toggle'));
    assert.ok(readFileSync(`dist/${stem}.gif`).includes(Buffer.from('NETSCAPE2.0\x03\x01\x00\x00\x00')));
  }
});

test('GameTracker links to a standalone illustration with a shared chart and three supporting views', () => {
  assert.match(read('dist/index.html'), /href="\/gametracker-study\.svg"/);
  const graphic = read('dist/gametracker-study.svg');
  for (const label of ['ILLUSTRATIVE DATA', 'Concurrent players', 'Active matches', 'PEAK HISTORY', 'REGIONS &amp; MODES', 'LIVE SERVERS']) {
    assert.ok(graphic.includes(label), `Missing illustration label: ${label}`);
  }
});

test('the hero delivers original traversal art with a visible illustration credit', () => {
  const home = read('dist/index.html');
  assert.match(home, /<img[^>]+src="\/traversal-outpost\.svg"[^>]+alt=""/);
  assert.match(home, /Original concept illustration/);
  assert.match(read('dist/traversal-outpost.svg'), /<svg\b/);
});

test('the opening links to both featured projects and exposes the skills strip', () => {
  const home = read('dist/index.html');
  for (const id of ['rails', 'gametracker', 'skills']) {
    assert.match(home, new RegExp(`href="#${id}"`));
    assert.match(home, new RegExp(`id="${id}"`));
  }
});

test('the static build links to a real Rails case-study page and back', () => {
  assert.ok(existsSync('dist/index.html'), 'the static portfolio has not been built');
  const home = read('dist/index.html');
  assert.match(home, /href="\/work\/rails-and-ziplines\/"/);
  assert.match(read('dist/work/rails-and-ziplines/index.html'), /href="\/#work"/);
});

test('the homepage gives each employer a named, reachable panel', () => {
  assert.ok(existsSync('dist/index.html'), 'the homepage has not been built');
  const home = read('dist/index.html');
  for (const employer of ['supergaming', 'xoriant']) {
    assert.match(home, new RegExp(`aria-controls="role-${employer}"`));
    assert.match(home, new RegExp(`id="role-${employer}"`));
  }
});

test('the site includes real links for contact without publishing private source material', () => {
  assert.ok(existsSync('dist/index.html'), 'the homepage has not been built');
  const home = read('dist/index.html');
  assert.match(home, /https:\/\/www\.linkedin\.com\/in\/yash-kalwani-b1b2a38a\//);
  assert.doesNotMatch(home, /slack\.com|JuneSoftware\//);
});
