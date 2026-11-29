const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");

test("mobile dock exposes working home, extras and profile actions", () => {
  for (const action of ["home", "extras", "profile"]) {
    assert.match(html, new RegExp(`data-dock-action="${action}"`));
  }
  assert.match(html, /document\.getElementById\('menu-open-btn'\)\?\.click\(\)/);
  assert.match(html, /document\.getElementById\('profile-open-btn'\)\?\.click\(\)/);
  assert.match(html, /window\.scrollTo\(\{ top: 0, behavior: 'smooth' \}\)/);
});

test("service worker cache matches the app version", () => {
  assert.match(html, /const VERSION="3\.4\.5"/);
  assert.match(sw, /const CACHE_VERSION = "v3\.4\.5"/);
});
