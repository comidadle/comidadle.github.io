const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function grab(name) {
  const i = html.indexOf('const ' + name + '=');
  assert.ok(i >= 0, 'no se encuentra ' + name);
  let j = i + ('const ' + name + '=').length;
  const open = html[j], close = open === '[' ? ']' : '}';
  let d = 0, k = j, instr = false, esc = false;
  for (; k < html.length; k++) {
    const c = html[k];
    if (instr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') instr = false; continue; }
    if (c === '"') instr = true;
    else if (c === open) d++;
    else if (c === close) { d--; if (d === 0) { k++; break; } }
  }
  return eval('(' + html.slice(j, k) + ')');
}

const ALL = grab('ALL_DISHES');
const INTL = grab('SUNDAY_INTERNATIONAL_DISHES');
const FLAGS = grab('FLAGS');
const DEMONYMS = grab('DEMONYMS');
const FUTURE_ISO = grab('FUTURE_ISO');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

test('el pool internacional tiene 272 platos de 70 países', () => {
  assert.equal(INTL.length, 272);
  assert.equal(new Set(INTL.map(d => d.country)).size, 70);
  const by = {};
  INTL.forEach(d => { by[d.country] = (by[d.country] || 0) + 1; });
  for (const c of ['Argelia', 'Jordania', 'Siria', 'Nepal', 'Sri Lanka', 'Camboya', 'Mongolia', 'Georgia', 'Armenia', 'Croacia', 'Hungría', 'Australia', 'Nueva Zelanda']) {
    assert.equal(by[c], 4, c + ' debe tener 4 platos');
    assert.ok(FLAGS[c], c + ' sin bandera en FLAGS');
    assert.ok(DEMONYMS[c] && DEMONYMS[c].length, c + ' sin gentilicios en DEMONYMS');
    assert.ok(FUTURE_ISO[c], c + ' sin ISO en FUTURE_ISO');
  }
  assert.equal(by['Israel'], 4);
  for (const c of ['Noruega', 'Dinamarca', 'Rep. Checa', 'Rumanía', 'Emiratos', 'Tanzania', 'Uzbekistán', 'Laos']) {
    assert.equal(by[c], 3, c + ' debe tener 3 platos');
    assert.ok(FLAGS[c], c + ' sin bandera en FLAGS');
    assert.ok(DEMONYMS[c] && DEMONYMS[c].length, c + ' sin gentilicios en DEMONYMS');
    assert.ok(FUTURE_ISO[c], c + ' sin ISO en FUTURE_ISO');
  }
});

test('todo plato cumple el esquema: 5 pistas, 7 distractores y países válidos', () => {
  for (const d of [...ALL, ...INTL]) {
    assert.ok(d.name && d.emoji && d.country && d.flag && d.desc, 'campos incompletos: ' + d.name);
    assert.equal(d.hints.length, 5, d.name + ': pistas');
    assert.equal(d.dist.length, 7, d.name + ': distractores');
    assert.equal(new Set(d.dist).size, 7, d.name + ': distractores repetidos');
    assert.ok(FLAGS[d.country], d.name + ': país sin bandera ' + d.country);
    for (const c of d.dist) {
      assert.ok(FLAGS[c], d.name + ': distractor sin bandera ' + c);
      assert.notEqual(c, d.country, d.name + ': distractor es su propio país');
    }
  }
  for (const d of INTL) {
    assert.equal(d.flag, FLAGS[d.country], d.name + ': bandera incoherente');
    assert.ok(!/[\u{1F1E6}-\u{1F1FF}]/u.test(d.emoji), d.name + ': emoji es una bandera');
    assert.ok(DEMONYMS[d.country], d.name + ': país sin gentilicios');
  }
});

test('sin duplicados en el pool internacional ni contra el catálogo hispano', () => {
  const seen = new Set();
  for (const d of INTL) {
    const n = norm(d.name);
    assert.ok(!seen.has(n), 'duplicado internacional: ' + d.name);
    seen.add(n);
  }
  const hisp = new Set(ALL.map(d => norm(d.name)));
  for (const d of INTL.slice(72)) assert.ok(!hisp.has(norm(d.name)), 'el plato nuevo duplica uno hispano: ' + d.name);
});

test('los 200 platos nuevos no nombran país ni gentilicio en nombre, descripción ni pistas', () => {
  for (const d of INTL.slice(72)) {
    const words = [d.country, ...(DEMONYMS[d.country] || [])].map(norm).filter(w => w.length > 3);
    const texts = [d.name, d.desc, ...d.hints];
    for (const t of texts) {
      const nt = ' ' + norm(t) + ' ';
      for (const w of words) assert.ok(!nt.includes(' ' + w + ' '), d.name + ' nombra "' + w + '": ' + t);
    }
    assert.ok(d.desc.length >= 70 && d.desc.length <= 110, d.name + ': desc de ' + d.desc.length);
    for (const h of d.hints) assert.ok(h.length >= 35 && h.length <= 95, d.name + ': pista de ' + h.length);
  }
});
