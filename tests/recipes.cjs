const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const match=html.match(/const EDITORIAL_RECIPES=(\{[\s\S]*?\n\};)/);
assert.ok(match,'EDITORIAL_RECIPES está definido en el HTML público');
const recipes=vm.runInNewContext('('+match[1].slice(0,-1)+')');

test('se conservan las diez recetas escritas que ya existían',()=>{
  assert.deepEqual(Object.keys(recipes).sort(),[
    'Chiles en Nogada','Cochinita Pibil','Cocido Madrileño','Gazpacho','Mole Poblano',
    'Paella Valenciana','Pozole Rojo','Pulpo a la Gallega','Tacos al Pastor','Tortilla Española'
  ].sort());
});
test('cada receta editorial tiene ingredientes, pasos, nota y coste',()=>{
  for(const [name,recipe] of Object.entries(recipes)){
    assert.ok(recipe.i.length>0, name+' ingredientes');
    assert.ok(recipe.s.length>0, name+' pasos');
    assert.ok(recipe.n, name+' nota cultural');
    assert.ok(Number.isFinite(recipe.l)&&Number.isFinite(recipe.h)&&recipe.h>=recipe.l, name+' coste');
    assert.match(recipe.c,/^[A-Z]{3}$/,name+' moneda');
  }
});
test('todos los platos desbloqueados aparecen y solo los que tienen receta son clicables',()=>{
  assert.ok(html.includes('_solvedD.forEach(d=>{'));
  assert.ok(html.includes('const hasRecipe=Object.prototype.hasOwnProperty.call(EDITORIAL_RECIPES,d.name);'));
  assert.ok(html.includes('document.createElement(hasRecipe?"button":"div")'));
  assert.ok(html.includes('📖 Receta disponible'));
  assert.ok(html.includes('Sin receta disponible'));
});
