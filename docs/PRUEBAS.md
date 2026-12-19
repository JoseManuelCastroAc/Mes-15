# Control de calidad
## Verificado
- 6 canciones, 267 fragmentos bilingües, 24 imágenes WebP (20 nuevas, 4 adjuntas).
- Los seis MP3 están incluidos. Se verificó la duración con ffprobe y los cinco nuevos coinciden byte por byte con los adjuntos. El audio original de Bellissimissima se preservó.
- Los 50 fragmentos originales se conservan; se comprobaron IDs, secuencias, límites de escenas y traducción sobre los padres.
- Archivos JavaScript pasan comprobación sintáctica; rutas de imágenes existen, escenas cubren todos los IDs, todas las marcas crecen de forma estricta y son anteriores al final de su audio.
- Simulación funcional de corazón → caja → dispositivo → colección → carta → player; saltos de tiempo de las seis canciones y las 24 escenas, letra completa, clic en verso, pausa, regresar, fin, repetir, manejo de error y reintento sin selector de archivos.
- Los dos repositorios solo se leyeron. No se publicaron cambios.
- Se inspeccionaron visualmente los cinco storyboards generados y los originales; se exportaron cuatro paneles independientes de cada uno, eliminando las divisorias.

## Pendiente de validación en navegador real
El entorno de ejecución no tenía Chromium operativo; la descarga desde el servidor de Playwright fue bloqueada y el navegador remoto no pudo acceder al servidor local. Por eso no se declara inspección real de los layouts o audio en Android/iOS.

Prueba manual antes de entregar a Daniela:
1. Abrir index.html en 320×568, 390×844, 768×1024, 1440×900. Sin scroll horizontal; textos completos, caja y corazón visibles.
2. Tocar corazón. Esperar transición; tocar caja. Confirmar que cinta/tapa se separen, se vea luz y el dispositivo suba. Tocar dispositivo. Ver seis portadas.
3. Abrir cada carta y revisar texto. Reproducir Bellissimissima; pausar y avanzar a 0:41, 1:09, 1:37. Las cuatro ilustraciones deben cambiar junto con las letras.
4. Tocar Ver letra completa durante reproducción, mover lista, tocar un verso, verificar seek. Regresar a dedicatoria y colección: el audio se pausa inmediatamente.
5. Dejar finalizar, comprobar último verso/última imagen, repetir o volver. No hay autoplay siguiente.
6. Probar las seis canciones; comprobar carga automática y saltos. Si la red falla, reintentar la reproducción o recorrer la letra manualmente.
7. Afinar, si hace falta, los tiempos de referencia y estimados con calibrar.html. Todas las pistas ya tienen audio y marcas automáticas.
8. Probar teclado (Tab/Enter, controles del rango), zoom 200%, preferencia de movimiento reducido en SO y accesibilidad.
9. Recargar: vuelve al corazón; desde colección «Volver a abrir el regalo» reinicia la sorpresa.

## Automatización de navegador opcional
El archivo tests/browser-smoke.cjs usa Playwright, opcional solo para pruebas (no es una dependencia de la web). Con Playwright y Chromium instalados en tu máquina, inicia el servidor local en el puerto 8000 y ejecuta `node tests/browser-smoke.cjs`. El script recorre escritorio y anchos 390/320, guarda capturas en test-screens y verifica que no haya desbordamiento. Puedes indicar CHROMIUM_PATH o BASE_URL mediante variables de entorno.
