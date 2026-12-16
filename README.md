# Comidadle

Juego diario para adivinar el país de origen de distintos platos.

Versión pública: **3.8.0**. Añade el modo Contrarreloj de 60 segundos con ranking semanal Mundial y de Amigos (los puntos se reinician cada lunes) y la explicación de cómo se juega al entrar en Modo Infinito, como en Modo Memoria. Antes sumó 100 platos internacionales para el fin de semana (de 172 a 272, con 8 países más; antes, de 72 a 172 con 13 países más). Incluye entrada directa a jugar sin pantalla de registro, nombre y país ocultos hasta terminar, resumen del día compartible sin spoilers, herencia de la racha de invitado al crear la cuenta, tutorial al entrar según el ajuste de Configuración, perfil y Extras deslizando desde los bordes, botón de inicio en el medio del dock y aviso sin conexión en la barra de la cabecera junto al modo difícil.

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
