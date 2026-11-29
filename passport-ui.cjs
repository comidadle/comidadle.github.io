const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

function objectAfter(name) {
  const match = html.match(new RegExp(`const ${name}=(\\{[\\s\\S]*?\\});`));
  assert.ok(match, `${name} está definido`);
  return vm.runInNewContext(`(${match[1]})`);
}

test('todos los países de los platos internacionales tienen una tarjeta en el Pasaporte', () => {
  const dishMatch = html.match(/const SUNDAY_INTERNATIONAL_DISHES=(\[[\s\S]*?\n\]);/);
  assert.ok(dishMatch, 'la lista internacional está definida');
  const dishes = vm.runInNewContext(dishMatch[1]);
  const active = objectAfter('ACTIVE_ISO');
  const future = objectAfter('FUTURE_ISO');
  const passportCountries = new Set([...Object.keys(active), ...Object.keys(future)]);
  const missing = [...new Set(dishes.map(d => d.country))].filter(country => country !== 'Israel' && !passportCountries.has(country));
  assert.deepEqual(missing, [], `faltan países internacionales: ${missing.join(', ')}`);
});

test('abrir un país internacional muestra su ventana incluso en las ramas sin platos desbloqueados', () => {
  const start = html.indexOf('function openPassportCountry(name,active,unlocked){');
  const end = html.indexOf('// ═══ XP GIFTS', start);
  assert.ok(start >= 0 && end > start, 'función openPassportCountry encontrada');
  const fn = html.slice(start, end);
  assert.ok(fn.indexOf('openModal("passport-country-modal")') < fn.indexOf('if(!active)'), 'la ventana se abre antes de cualquier retorno internacional');
  assert.match(fn, /_solvedD\.forEach\(d=>\{/);
  assert.match(fn, /EDITORIAL_RECIPES,d\.name/);
  assert.match(fn, /openDishRecipe\(d\.name,d\.country,d\.emoji,d\.flag\|\|flag\)/);
});

test('Volver al pasaporte queda en la cabecera, inmediatamente antes de la X', () => {
  const start = html.indexOf('function ensureModalTopbar(');
  const end = html.indexOf('function backToExtrasFromModal', start);
  const fn = html.slice(start, end);
  assert.match(fn, /id==='passport-country-modal'[\s\S]*?bar\.appendChild\(passportBack\)[\s\S]*?bar\.appendChild\(close\)/);
  assert.match(html, /\.modal-topbar \.passport-back-in-topbar[\s\S]*?margin:0!important/);
});

test('las cabeceras están pegadas al borde superior y la lista del Pasaporte usa un solo scroll', () => {
  assert.match(html, /\.modal\{padding-top:0!important;\}/);
  assert.match(html, /\.modal-topbar\{[\s\S]*?top:0!important;[\s\S]*?margin:0 -24px 16px!important;/);
  assert.match(html, /#passport-modal \.modal\{[\s\S]*?overflow-y:auto!important;[\s\S]*?-webkit-overflow-scrolling:touch/);
  assert.match(html, /#passport-grid\{[\s\S]*?overflow:visible!important/);
});
