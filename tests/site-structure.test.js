import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const privateRoutes = ['/dashboard', '/explore', '/stacks', '/stacks/detail', '/settings'];

test('SPA entry HTML, main script, Vercel rewrite, and PWA manifest/service worker are present', () => {
  assert.equal(existsSync('index.html'), true, 'Missing root index.html');
  assert.equal(existsSync('src/main.jsx'), true, 'Missing src/main.jsx');
  assert.equal(existsSync('src/App.jsx'), true, 'Missing src/App.jsx');
  assert.equal(existsSync('vercel.json'), true, 'Missing vercel.json');
  assert.equal(existsSync('public/sw.js'), true, 'Missing public/sw.js');
  assert.equal(
    existsSync('public/manifest.webmanifest'),
    true,
    'Missing public/manifest.webmanifest',
  );

  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /\/src\/main\.jsx/);
  assert.match(html, /\/manifest\.webmanifest/);
});

test('App configures React Router, lazy route splitting, and AuthGate on private routes', () => {
  const app = readFileSync('src/App.jsx', 'utf8');
  assert.match(app, /BrowserRouter/);
  assert.match(app, /lazy\(/);
  assert.match(app, /<Suspense/);
  assert.match(app, /<Route element=\{<AuthGate \/>}>/);
  for (const route of privateRoutes) {
    assert.ok(app.includes(`path="${route}"`), `Missing protected route ${route}`);
  }
});

test('registration includes four required fields and validates matching passwords', () => {
  const form = readFileSync('src/pages/RegisterPage.jsx', 'utf8');
  for (const field of ['name', 'email', 'password', 'confirm']) {
    assert.ok(form.includes(field));
  }
  assert.match(form, /form\.password !== form\.confirm/);
  assert.match(form, /full_name: fullName/);
});
