# Comidadle

Juego diario para adivinar el país de origen de distintos platos.

Versión pública: **3.7.0**. Incluye entrada directa a jugar sin pantalla de registro, pistas que no regalan el país, resumen del día compartible en texto e imagen sin spoilers, arreglo visual en móvil, herencia de la racha de invitado al crear la cuenta, tutorial al entrar según el ajuste de Configuración, título del plato solo con la pregunta, perfil deslizando desde el borde derecho y aviso sin conexión en la barra de la cabecera junto al modo difícil.

## Estructura del repositorio

- `index.html`: juego completo, datos y recetas editoriales.
- `manifest.json` y `sw.js`: instalación como PWA y funcionamiento sin conexión.
- `.github/workflows/pages.yml`: publicación de la web en GitHub Pages.
- `.github/workflows/supabase-migrations.yml`: despliegue manual y separado de migraciones de Supabase.
- `supabase/migrations/`: cambios de base de datos.
- `docs/RECETAS.md`: cómo se mantienen las recetas.
- `tests/`: pruebas automáticas esenciales.

El repositorio contiene solo lo necesario para mantener y publicar la versión oficial. El antiguo prototipo de revisión de traducciones y sus archivos duplicados se han excluido: no se cargaban en la web pública.

## Publicar la web

En GitHub, configura **Settings → Pages → Build and deployment → Source: GitHub Actions**. El workflow `Deploy Comidadle` publica únicamente `index.html`, `manifest.json` y `sw.js` al actualizar la rama `main`. No necesita Node ni secretos de Supabase.

## Supabase

Las migraciones se ejecutan desde un workflow independiente para que un error de base de datos no bloquee la publicación de la web. Para usarlo, añade estos secretos al repositorio:

- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_DB_PASSWORD`

Después ejecuta manualmente `Supabase migrations`. El proyecto predeterminado es `dacgheuzlhybesnqjqzn`; puedes cambiar el `project_ref` al iniciar el workflow. No se despliega ninguna Edge Function de recetas.

## Probar localmente

```bash
npm test
python -m http.server 8765
```

Abre `http://localhost:8765/`.

## Recetas

Las recetas están escritas manualmente dentro de `index.html`, en `EDITORIAL_RECIPES`. No se generan con IA ni consultan APIs. El Pasaporte muestra todos los platos desbloqueados; solo los que tienen receta muestran **«Receta disponible»** y se pueden abrir.
