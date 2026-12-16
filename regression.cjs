const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const weeklyCode = html.slice(html.indexOf('const WK='), html.indexOf('async function syncWeekly(){'));

function weeklyContext(initialDate, stored = {}) {
  let now = initialDate;
  const storage = new Map(Object.entries(stored));
  const context = vm.createContext({
    Date: class extends Date {
      constructor(...args) { super(...(args.length ? args : [now])); }
    },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
  vm.runInContext(weeklyCode, context);
  return { context, storage, setDate: value => { now = value; } };
}

test('la semana usa el lunes local, incluso junto a medianoche', () => {
  // La fecha del lunes no debe convertirse al domingo por usar UTC.
  const { context } = weeklyContext('2026-11-02T00:15:00');
  assert.equal(vm.runInContext('getWeekKey()', context), '2026-11-02');
  const sunday = weeklyContext('2026-11-01T12:00:00');
  assert.equal(vm.runInContext('getWeekKey()', sunday.context), '2026-10-26');
});

test('el cambio de semana archiva los puntos una sola vez y conserva los nuevos', () => {
  const { context, storage, setDate } = weeklyContext('2026-11-01T23:59:00', {
    comidadle_weekly: JSON.stringify({ week: '2026-10-26', points: 120 }),
  });
  setDate('2026-11-02T00:01:00');
  vm.runInContext('ensureCurrentWeek(); weekly.points+=10; saveWeekly(); ensureCurrentWeek();', context);
  assert.deepEqual(JSON.parse(storage.get('comidadle_lastweek')), { week: '2026-10-26', xp: 120 });
  assert.deepEqual(JSON.parse(storage.get('comidadle_weekly')), { week: '2026-11-02', points: 10 });
});

test('Auth actualiza el token REST y lo retira al cerrar sesión sin duplicar listeners', () => {
  let listener;
  let clients = 0;
  const context = vm.createContext({
    supabase: { createClient: () => {
      clients++;
      return { auth: { onAuthStateChange: callback => { listener = callback; } } };
    } },
  });
  const authCode = html.slice(html.indexOf('function _initSBClient(){'), html.indexOf('function clearLoginError()'));
  vm.runInContext('const SB="test",SK="public",SH={};let sbClient=null,_sbSession=null;' + authCode + '_initSBClient();_initSBClient();', context);
  listener('TOKEN_REFRESHED', { access_token: 'renewed' });
  assert.equal(vm.runInContext('SH.Authorization', context), 'Bearer renewed');
  listener('SIGNED_OUT', null);
  assert.equal(vm.runInContext('SH.Authorization', context), 'Bearer public');
  assert.equal(vm.runInContext('_sbSession', context), null);
  assert.equal(clients, 1);
});

test('el service worker guarda archivos que existen y puede servir el HTML sin red', async () => {
  const handlers = {};
  const saved = new Map();
  const cachedResponse = { ok: true, clone() { return this; } };
  const cache = {
    add: async request => {
      const url = typeof request === 'string' ? request : request.url;
      if (!url.startsWith('https:')) assert.equal(request.cache, 'reload');
      if (url.startsWith('https:')) return;
      assert.ok(fs.existsSync(path.join(root, url === './' ? 'index.html' : url)));
      saved.set(new URL(url, 'https://comidadle.test/').href, cachedResponse);
    },
    match: async request => saved.get(typeof request === 'string' ? request : request.url),
    put: async () => {},
  };
  const context = vm.createContext({
    URL, Response,
    Request: class { constructor(url, options = {}) { this.url = url; this.cache = options.cache; } },
    fetch: async () => { throw new Error('sin red'); },
    caches: { open: async () => cache },
    self: {
      location: { origin: 'https://comidadle.test' },
      addEventListener: (name, fn) => { handlers[name] = fn; },
      skipWaiting() {},
    },
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), context);
  let install;
  handlers.install({ waitUntil: promise => { install = promise; } });
  await install;
  for (const url of ['https://comidadle.test/', 'https://comidadle.test/index.html']) {
    let response;
    handlers.fetch({ request: { method: 'GET', mode: 'navigate', url }, respondWith: promise => { response = promise; } });
    assert.equal(await response, cachedResponse);
  }
});

test('Extras abre desde el borde izquierdo hacia la derecha y se cierra arrastrando a la izquierda', () => {
  const navigation = html.slice(html.indexOf('let touchStart=null;'), html.indexOf("const badge=document.getElementById('extras-dot')"));
  assert.match(navigation, /startPoint\.x<42&&dx>0/);
  assert.match(navigation, /startPoint\.menuOpen&&startPoint\.fromMenu&&dx<0/);
  assert.doesNotMatch(navigation, /current\+(dx<0\?1:-1)/);
});

test('la vista de escritorio usa el ancho disponible y una composición de dos columnas', () => {
  assert.match(html, /@media \(min-width: 900px\)[\s\S]*?\.game\s*\{[\s\S]*?width: 100% !important; max-width: 1760px/);
  assert.match(html, /grid-template-columns: minmax\(0, 1\.08fr\) minmax\(420px, \.92fr\)/);
});

test('las tarjetas del Pasaporte se pintan al abrir y evitan filtros que fallan en Safari', () => {
  assert.match(html, /#passport-grid \.passport-card\s*\{[^}]*display:flex!important;visibility:visible!important/s);
  assert.match(html, /#passport-grid \.passport-card\s*\{[^}]*filter:none!important/s);
  assert.doesNotMatch(html, /opacity:\.72;filter:grayscale\(\.6\)/);
  const open = html.slice(html.indexOf('function openPassportModal(){'), html.indexOf('function renderPassportGrid(){'));
  assert.match(open, /openModal\("passport-modal"\);\s*renderPassportGrid\(\);[\s\S]*?requestAnimationFrame\(\(\)=>\{\s*renderPassportGrid\(\);/s);
});

test('los gestos de Extras quedan desactivados mientras hay un modal abierto', () => {
  const navigation = html.slice(html.indexOf('let touchStart=null;'), html.indexOf("const badge=document.getElementById('extras-dot')"));
  assert.match(navigation, /const hasOpenModal=\(\)=>!!document\.querySelector\('\.modal-overlay:not\(\.hidden\)'\)/);
  assert.match(navigation, /hasOpenModal\(\).*e\.target\.closest\('\.modal-overlay,\.modal'\)/);
  assert.match(navigation, /if\(!t\|\|hasOpenModal\(\)\)return/);
});

test('al abrir un panel se cierran los anteriores y Owner queda por encima de todos', () => {
  assert.match(html, /#owner-modal\{z-index:10000!important\}/);
  const open = html.slice(html.indexOf('function closeOtherPanels('), html.indexOf('function closeModal('));
  assert.match(open, /closeSideMenuForSwitch\(\)/);
  assert.match(open, /panel\.id!==nextId\)panel\.classList\.add\("hidden"\)/);
  assert.match(open, /function openModal\(id\)[\s\S]*?closeOtherPanels\(id\)/);
  assert.match(html, /function openSideMenu\(\)\{closeOtherPanels\(null\)/);
});

test('la 3.8.0 añade Contrarreloj y deja una sola entrada por día', () => {
  assert.match(html, /const VERSION="3\.8\.0"/);
  assert.match(html, /"v": "3\.8\.0",\s*"date": "16 dic 2026"/);
  assert.equal((html.match(/"date": "16 dic 2026"/g) || []).length, 1);
  assert.match(html, /"v": "3\.7\.0",\s*"date": "14 dic 2026"/);
  assert.match(html, /"v": "3\.6\.0",\s*"date": "13 dic 2026"/);
  assert.match(html, /"v": "3\.5\.0",\s*"date": "12 dic 2026"/);
  assert.equal((html.match(/"date": "14 dic 2026"/g) || []).length, 1);
  assert.equal((html.match(/"date": "13 dic 2026"/g) || []).length, 1);
  assert.doesNotMatch(html, /"v": "3\.4\.2[456]"/);
  assert.equal((html.match(/"date": "12 dic 2026"/g) || []).length, 1);
  assert.match(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), /CACHE_VERSION = "v3\.8\.0-contrarreloj"/);
  const dock = html.slice(html.indexOf('<nav class="mobile-dock"'), html.indexOf('</nav>', html.indexOf('<nav class="mobile-dock"')));
  assert.ok(dock.indexOf('data-dock-action="extras"') < dock.indexOf('data-dock-action="home"'));
  assert.ok(dock.indexOf('data-dock-action="home"') < dock.indexOf('data-dock-action="profile"'));
});

test('la navegación Inicio también restaura el acceso flotante del Owner al cerrar su panel', () => {
  assert.match(html, /const ownerWasOpen=!document\.getElementById\('owner-modal'\)\?\.classList\.contains\('hidden'\)/);
  assert.match(html, /if\(ownerWasOpen\)\{const floater=document\.getElementById\('owner-float'\);if\(floater\)floater\.style\.display=isOwner\?'block':'none';\}/);
});
