import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (pathname) => readFileSync(pathname, 'utf8');

test('the GameTracker illustration includes dashboard features and labels the data as illustrative', () => {
  const graphic = read('dist/gametracker-dashboard.svg');
  assert.match(read('dist/index.html'), /href="\/gametracker-dashboard\.svg"/);
  for (const label of ['Illustrative data', 'Player activity', 'Match activity', 'Players online', 'Matches completed', 'Version', 'Game mode', 'Regions']) {
    assert.ok(graphic.includes(label), `Missing dashboard label: ${label}`);
  }
});

test('the hero delivers original traversal art with a visible illustration credit', () => {
  const home = read('dist/index.html');
  assert.match(home, /<img[^>]+src="\/traversal-outpost\.svg"[^>]+alt="[^"]+"/);
  assert.match(home, /Original concept illustration/);
  assert.match(read('dist/traversal-outpost.svg'), /<svg\b/);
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
