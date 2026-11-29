const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
test('las recetas editoriales de México y España están incluidas localmente',()=>{
  for(const name of ['Tacos al Pastor','Mole Poblano','Chiles en Nogada','Pozole Rojo','Cochinita Pibil','Paella Valenciana','Gazpacho','Tortilla Española','Pulpo a la Gallega','Cocido Madrileño']) assert.ok(source.includes('"'+name+'":{'),name);
});
test('abrir recetas no depende de APIs ni de una Edge Function',()=>{
  assert.match(source,/function openDishRecipe\(/);
  assert.doesNotMatch(source,/dish-recipe|GEMINI_API_KEY|ANTHROPIC_API_KEY|api\.frankfurter\.dev|generativelanguage\.googleapis\.com/);
});
test('las recetas pendientes muestran un estado editorial y no generan contenido remoto',()=>{
  assert.match(source,/Receta editorial en preparación/);
  assert.match(source,/Esta receta no se genera con IA/);
});
