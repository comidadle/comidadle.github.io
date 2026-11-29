const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const match=html.match(/const EDITORIAL_RECIPES=(\{[\s\S]*?\n\};)/);
assert.ok(match,'EDITORIAL_RECIPES está definido en el HTML público');
const recipes=vm.runInNewContext('('+match[1].slice(0,-1)+')');

test('se conservan las recetas anteriores y se incorporan quince nuevas',()=>{
  assert.equal(Object.keys(recipes).length,40);
  for(const name of ['Empanadas Salteñas','Lomo Saltado','Ají de Gallina','Bandeja Paisa','Arepa Venezolana','Pupusas Salvadoreñas','Baleada Hondureña','Gallo Pinto Tico','Feijoada Brasileña','Churros con Chocolate','Patatas Bravas','Fabada Asturiana','Causa Limeña','Mofongo Boricua','Salmorejo Cordobés','Chilaquiles','Birria de Res','Asado Argentino','Locro Andino','Alfajor Argentino','Ceviche Peruano','Anticuchos','Ajiaco Bogotano','Sancocho Colombiano','Pabellón Criollo','Hallaca Navideña','Cachapa','Ropa Vieja Cubana','Moqueca Baiana','Pão de Queijo']) assert.ok(recipes[name], 'falta '+name);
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

test('los rangos de coste no son excesivamente amplios',()=>{
  for(const [name,r] of Object.entries(recipes)){
    assert.ok(r.h-r.l <= Math.max(5,Math.round(r.l*0.35)), name+' rango demasiado amplio');
  }
});

test('Volver al país se coloca en la cabecera de la receta junto a cerrar',()=>{
  assert.match(html, /id=\"recipe-modal\"[\s\S]*?class=\"recipe-country-back passport-back-in-topbar\"/);
  assert.match(html, /if\(id==='recipe-modal'\)[\s\S]*?bar\.appendChild\(back\)[\s\S]*?bar\.appendChild\(close\)/);
});
