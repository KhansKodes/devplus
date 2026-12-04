import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const pages = new Map([
  ['', 'landing'],
  ['register/', 'register'],
  ['login/', 'login'],
  ['reset-password/', 'resetPassword'],
  ['dashboard/', 'dashboard'],
  ['explore/', 'explore'],
  ['stacks/', 'stacks'],
  ['stacks/detail/', 'stackDetail'],
  ['settings/', 'settings'],
]);

test('every page has an independent HTML document and entry point', () => {
  for (const [directory, entry] of pages) {
    const html = `${directory}index.html`;
    assert.equal(existsSync(html), true, `Missing ${html}`);
    assert.match(readFileSync(html, 'utf8'), new RegExp(`/src/entries/${entry}\\.jsx`));
    assert.equal(existsSync(`src/entries/${entry}.jsx`), true, `Missing ${entry} entry`);
  }
});

test('private routes use a session gate and there is no service worker', () => {
  for (const [entry] of [...pages].filter(([p]) =>
    ['dashboard/', 'explore/', 'stacks/', 'stacks/detail/', 'settings/'].includes(p),
  )) {
    const name = pages.get(entry);
    assert.match(readFileSync(`src/entries/${name}.jsx`, 'utf8'), /protectedPage:\s*true/);
  }
  assert.equal(existsSync('public/sw.js'), false);
  assert.equal(existsSync('src/service-worker.js'), false);
});

test('registration includes four required fields and validates matching passwords', () => {
  const form = readFileSync('src/pages/RegisterPage.jsx', 'utf8');
  for (const field of ['name', 'email', 'password', 'confirm']) assert.ok(form.includes(field));
  assert.match(form, /form\.password !== form\.confirm/);
  assert.match(form, /full_name: fullName/);
});
