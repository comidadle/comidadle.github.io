const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('Indio Viejo aparece una sola vez y el registro antiguo queda oculto', () => {
  const start = html.indexOf('const ALL_DISHES=') + 'const ALL_DISHES='.length;
  const end = html.indexOf('\n];', start);
  assert.ok(start >= 'const ALL_DISHES='.length && end > start, 'se encuentra el catálogo');
  const dishes = vm.runInNewContext(html.slice(start, end + 2));
  const visible = dishes.filter(d => !d.hidden && d.country === 'Nicaragua' && d.name === 'Indio Viejo');
  const legacy = dishes.filter(d => d.hidden && d.country === 'Nicaragua' && d.name === 'Indio Viejo');
  assert.equal(visible.length, 1);
  assert.equal(legacy.length, 1);
  assert.equal(dishes.filter(d => d.country === 'Nicaragua' && d.name === 'Indio Viejo Nicaragüense').length, 0);
});

test('el alias antiguo conserva su posición y los selectores omiten platos ocultos', () => {
  assert.match(html, /function shuffleWithSeed\(arr,seed\)\{const a=arr\.filter\(x=>!x\?\.hidden\)/);
  assert.match(html, /ALL_DISHES\.map\(\(d,i\)=>d\.hidden\?-1:i\)\.filter\(i=>i>=0\)/);
  assert.match(html, /passport\.Nicaragua\.map\(n=>n==="Indio Viejo Nicaragüense"\?"Indio Viejo":n\)/);
});
