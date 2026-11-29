# Comidadle 3.4.4 — interfaz responsive

Esta versión es una actualización visual de la base recibida. No sustituye la lógica del juego ni las integraciones existentes.

## Probar en ordenador
Abre `index.html` en un navegador moderno (se recomienda servirlo por HTTP para que funcionen correctamente las funciones PWA).

## Probar en móvil en la misma red Wi-Fi
1. En el ordenador, abre una terminal en esta carpeta.
2. Ejecuta `python -m http.server 8080`.
3. Averigua la IP local del ordenador (por ejemplo, `192.168.1.25`).
4. En el móvil, abre `http://IP-DEL-ORDENADOR:8080`.

Si el firewall pregunta, permite conexiones privadas. No publiques esta carpeta en un dominio real hasta probar inicio de sesión, juego, ranking y ventanas.

## Cambios
- Composición responsive con prioridad móvil.
- Navegación inferior flotante en móvil que reutiliza los botones existentes de Extras y Perfil.
- Tarjeta del plato, pestañas, pistas y botones con una jerarquía visual más clara.
- Efectos de cristal discretos, respetando la paleta cálida de Comidadle.
- Versión y caché PWA actualizadas a 3.4.4.


## Revisión 3.4.4
- Conectada la navegación inferior móvil a las acciones existentes de Extras y Perfil; Inicio vuelve al principio del reto diario.
- El indicador de notificaciones de Extras se refleja en la navegación móvil.
- Mejorados el foco visible, las áreas seguras y el tamaño de texto de campos en móviles.
- Añadida prueba de regresión para la navegación y la versión de caché.

## Validación
- Las pruebas de navegación móvil añadidas pasan.
- Los scripts JavaScript inline pasan `node --check`.
- La suite existente tiene dos bloqueos de entorno: falta instalar `acorn` y el test de recetas recibe HTTP 503 del servicio externo. No se debe considerar validada la publicación hasta repetir esas pruebas con dependencias instaladas y el servicio disponible.
