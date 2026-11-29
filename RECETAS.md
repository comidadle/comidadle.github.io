# Recetas editoriales de Comidadle

Las recetas son contenido editorial propio, escrito y revisado manualmente e incluido directamente en `index.html`, dentro del objeto `EDITORIAL_RECIPES`. No se generan con IA y no dependen de APIs, Edge Functions, claves secretas ni servicios externos.

Cada receta contiene ingredientes para cuatro raciones, pasos de preparación, una nota cultural y un rango orientativo y relativamente acotado de coste en la moneda local del país del plato. Los importes son presupuestos aproximados para cuatro raciones, no cotizaciones de tienda ni precios en tiempo real. Los importes son estimaciones editoriales estáticas: pueden variar por región, tienda y temporada y no representan precios en tiempo real.

## Cobertura actual

La colección editorial actual contiene 25 recetas: las diez iniciales de México y España, más 15 nuevas de Argentina, Perú, Colombia, Venezuela, El Salvador, Honduras, Costa Rica, Brasil, Puerto Rico y España. En el Pasaporte se muestran todos los platos desbloqueados; los diez que tienen receta muestran «Receta disponible» y los demás aparecen atenuados con «Sin receta disponible». No se inventa una receta ni se realiza una petición de red como alternativa.

## Cómo añadir una receta

1. Investigar y redactar la receta manualmente, comprobando que corresponda al plato y a su tradición culinaria.
2. Añadir una entrada a `EDITORIAL_RECIPES` usando exactamente el nombre del plato que aparece en `ALL_DISHES`.
3. Incluir `i` (ingredientes), `s` (pasos), `n` (nota cultural), `l` y `h` (coste mínimo y máximo para cuatro raciones), y `c` (código ISO de moneda).
4. Comprobar que la receta se abre desde el Pasaporte y que no se ha añadido ninguna llamada de red.

No se necesitan secretos ni despliegues de Supabase para publicar recetas.
