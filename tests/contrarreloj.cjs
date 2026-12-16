const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Funciones puras del modo, extraídas del propio index.html.
const pure = html.slice(html.indexOf('// CR-PURE-START'), html.indexOf('// CR-PURE-END'));
const ctx = vm.createContext({});
vm.runInContext(pure, ctx);
const run = code => vm.runInContext(code, ctx);

test('Contrarreloj está en Extras tras Memoria y no está bloqueado para invitado', () => {
  const mem = html.indexOf('id="sm-memory"');
  const cr = html.indexOf('id="sm-contrarreloj"');
  const pass = html.indexOf('id="sm-passport"');
  assert.ok(mem > -1 && cr > mem && pass > cr);
  const locked = html.slice(html.indexOf('const GUEST_LOCKED_IDS'), html.indexOf('];', html.indexOf('const GUEST_LOCKED_IDS')));
  assert.doesNotMatch(locked, /contrarreloj/);
  assert.match(html, /id="contrarreloj-modal"/);
  assert.match(html, /onC\("sm-contrarreloj"/);
});

test('Infinito y Contrarreloj usan la intro de 5 s y Memoria conserva su texto', () => {
  assert.match(html, /showModeIntro\(document\.getElementById\("infinite-modal-content"\),t\("infinite_intro"/);
  assert.match(html, /showContrarrelojIntro\(5\)/);
  assert.match(html, /function showModeIntro\(el,text,onDone,opts=\{\}\)/);
  assert.match(html, /secs=opts\.seconds==null\?5:opts\.seconds/);
  assert.match(html, /Ves el plato unos segundos, luego desaparece\. Adivina de memoria, sin pistas y un solo intento\. ¡Acierta para ganar \+10 XP fijo!/);
  // La línea fija duplicada del modal de Infinito ya no está.
  assert.doesNotMatch(html, /Juega todos los platos que quieras sin límite diario\. Los puntos/);
  // Cerrar cancela intro y partida.
  assert.match(html, /function cleanupModePanel\(id\)/);
  assert.match(html, /function closeModal\(id\)\{cleanupModePanel\(id\);/);
});

test('puntos y combo: 100, 110, 120, 130, 140, 150 y tope', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 20].map(n => run(`crComboPoints(${n})`)),
    [100, 110, 120, 130, 140, 150, 150, 150]);
});

test('reloj por deadline: formato y penalización de 3 s', () => {
  assert.equal(run('crFormatTime(60000)'), '1:00');
  assert.equal(run('crFormatTime(47000)'), '0:47');
  assert.equal(run('crFormatTime(9500)'), '0:10');
  assert.equal(run('crFormatTime(0)'), '0:00');
  assert.equal(run('crFormatTime(-3000)'), '0:00');
  assert.match(html, /deadline:Date\.now\(\)\+60000/);
  assert.match(html, /st\.deadline-=3000/);
  assert.match(html, /visibilitychange/);
});

test('opciones: 8, correcto una sola vez, sin duplicados y relleno si faltan', () => {
  const dish = { country: 'España', dist: ['Portugal', 'Italia', 'Portugal', 'España', 'Francia'] };
  const all = ['España', 'Portugal', 'Italia', 'Francia', 'Alemania', 'Grecia', 'Turquía', 'Marruecos', 'Egipto'];
  for (let i = 0; i < 50; i++) {
    const opts = run(`crOptionsFor(${JSON.stringify(dish)},${JSON.stringify(all)},Math.random)`);
    assert.equal(opts.length, 8);
    assert.equal(new Set(opts).size, 8);
    assert.equal(opts.filter(c => c === 'España').length, 1);
  }
});

test('baraja sin repeticiones dentro de la partida', () => {
  const pool = Array.from({ length: 200 }, (_, i) => ({ name: 'plato-' + i }));
  const deck = run(`crDeck(${JSON.stringify(pool)},Math.random)`);
  assert.equal(deck.length, 200);
  assert.equal(new Set(deck.map(d => d.name)).size, 200);
  // El pool excluye ocultos y los 3 del día.
  assert.match(html, /ALL_DISHES\.filter\(d=>!d\.hidden&&!DAILY\.some\(x=>x\.name===d\.name\)\)/);
});

test('doble toque bloqueado y saltar rompe el combo sin restar tiempo', () => {
  assert.match(html, /if\(!st\|\|st\.locked\|\|st\.finished\)return;/);
  assert.match(html, /crState\.locked=true;crState\.skips\+\+;crState\.combo=0;/);
  assert.match(html, /st\.misses\+\+;st\.combo=0;st\.deadline-=3000;/);
});

test('XP: +1 por acierto con tope de 20 al día', () => {
  assert.equal(run('crXpEarned(12,0)'), 12);
  assert.equal(run('crXpEarned(30,0)'), 20);
  assert.equal(run('crXpEarned(10,15)'), 5);
  assert.equal(run('crXpEarned(10,20)'), 0);
  assert.match(html, /comidadle_contrarreloj_xp/);
  assert.match(html, /comidadle_contrarreloj_record/);
});

test('misión nueva en el pool y compartir cuenta para share_1/share_2', () => {
  assert.match(html, /\{id:"play_contrarreloj_1",desc:"Termina una partida de Contrarreloj",target:1,xp:15\}/);
  assert.match(html, /bumpMission\("play_contrarreloj_1"\)/);
  const share = html.slice(html.indexOf('async function shareContrarreloj'), html.indexOf('async function crFetchBanned'));
  assert.match(share, /navigator\.share/);
  assert.match(share, /bumpMission\("share_1"\);bumpMission\("share_2"\)/);
  assert.match(share, /comidadle\.github\.io/);
});

test('ranking semanal en tabla separada, con gracia si la tabla no existe', () => {
  assert.match(html, /contrarreloj_weekly/);
  assert.doesNotMatch(html.slice(html.indexOf('MODO CONTRARRELOJ')), /weekly_ranking/);
  assert.match(html, /getWeekKey\(\)/);
  assert.match(html, /order=points\.desc&limit=50/);
  assert.match(html, /fetchFriendsList\(\)/);
  assert.match(html, /contrarreloj_ranking_error/);
  assert.match(html, /CR_MAX_POINTS=6000/);
  assert.match(html, /comidadle_contrarreloj_pending/);
  // Ocultos y baneados fuera; invitado mira Mundial pero no sube puntos.
  assert.match(html, /cfg\.showSelfWhenHidden!==false/);
  assert.match(html, /crFetchBanned/);
  assert.match(html, /uploadState:hasAccount/);
});

test('claves i18n nuevas en es, en y fr', () => {
  const keys = ['sm_contrarreloj', 'contrarreloj_title', 'mode_intro_ok', 'infinite_intro',
    'contrarreloj_intro', 'contrarreloj_skip', 'contrarreloj_points', 'contrarreloj_combo',
    'contrarreloj_hits', 'contrarreloj_misses', 'contrarreloj_skips', 'contrarreloj_best_combo',
    'contrarreloj_record', 'contrarreloj_new_record', 'contrarreloj_again', 'contrarreloj_xp_cap',
    'contrarreloj_share', 'contrarreloj_ranking', 'contrarreloj_ranking_world',
    'contrarreloj_ranking_friends', 'contrarreloj_week_points', 'contrarreloj_week_added',
    'contrarreloj_login_ranking', 'contrarreloj_no_friends', 'contrarreloj_games_best',
    'contrarreloj_outside_top', 'contrarreloj_ranking_error'];
  for (const k of keys) {
    const count = (html.match(new RegExp('^\\s*' + k + ':', 'gm')) || []).length;
    assert.equal(count, 3, k + ' debe estar en es/en/fr');
  }
});

test('versión 3.8.0, caché nueva y una sola entrada de changelog el 16 dic', () => {
  assert.match(html, /const VERSION="3\.8\.0"/);
  assert.match(html, /"v": "3\.8\.0",\s*"date": "16 dic 2026"/);
  assert.equal((html.match(/"date": "16 dic 2026"/g) || []).length, 1);
  assert.match(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), /CACHE_VERSION = "v3\.8\.0-contrarreloj"/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version, '3.8.0');
});
