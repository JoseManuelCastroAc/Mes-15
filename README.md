# Lo que mi corazón te canta ♡

Regalo musical de Jose para Daniela. Incluye corazón animado, caja interactiva, MP3 retro, seis cartas personales y reproductor bilingüe con cuatro ilustraciones por canción.

## Abrir y disfrutar
1. Extrae el ZIP completo. No abras el HTML dentro del archivo comprimido.
2. En la carpeta `nuestra-musica`, abre **index.html** con Chrome, Edge o Firefox.
3. Toca el corazón, abre la caja, toca el reproductor y elige una canción. La música empieza al pulsar el botón al final de la dedicatoria.

El proyecto contiene los seis archivos MP3, las 24 ilustraciones, las letras y todos los tiempos de reproducción. No necesita Node.js, npm, YouTube, conexión a internet ni selección de archivos para usarlo en la laptop. El sitio público no contiene un selector de MP3.

## Publicar en GitHub y Render
1. Crea un repositorio nuevo en GitHub (no hace falta modificar los anteriores).
2. Sube **el contenido de la carpeta nuestra-musica**, no el ZIP. En la raíz del repositorio deben quedar index.html, styles.css, script.js, data/, assets/ y los demás archivos. Mantén todas las subcarpetas.
3. Crea un **Static Site** en Render y conecta ese repositorio.
4. Configura el directorio publicado como `.` (la raíz que contiene index.html). No se requiere una compilación; si el formulario exige Build Command, usa `echo "Sitio estático listo"`.
5. Despliega, abre la URL desde tu laptop y tu celular y comprueba que carguen las seis canciones.
   
No hay backend, variables de entorno ni base de datos. Si usas otro directorio de raíz, ajusta el directorio publicado para que apunte a index.html. Para un regalo privado, revisa los permisos antes de compartirlo: en un sitio público las cartas y los recursos pueden quedar accesibles a cualquiera con la URL. Publica los audios e imágenes únicamente si tienes los derechos necesarios.

## Canciones incluidas
| Canción | Audio incluido | Duración | Marcas de letra |
|---|---|---:|---|
| Bellissimissima | assets/songs/bellissimissima/audio.mp3 | 2:37.536 | 50 marcas originales preservadas |
| Paracetamolo | assets/songs/paracetamolo/audio.mp3 | 2:54.840 | LRC de referencia |
| La musica non c'è | assets/songs/la-musica-non-ce/audio.mp3 | 3:31.080 | LRC de referencia |
| Il filo rosso | assets/songs/il-filo-rosso/audio.mp3 | 3:07.464 | Estimación con compases y repeticiones del MP3 |
| Eri solo da incontrare | assets/songs/eri-solo-da-incontrare/audio.mp3 | 2:59.376 | Estimación con compases y repeticiones del MP3 |
| A me mi piace | assets/songs/a-me-mi-piace/audio.mp3 | 2:20.760 | LRC de referencia |

Todas tienen sincronización **automática**. El reproductor usa el tiempo real del MP3 para elegir el verso, su traducción y la ilustración. Las marcas de referencia y las estimadas no se afirman verificadas palabra por palabra con la grabación definitiva. En particular, Il filo rosso y Eri solo da incontrare podrían requerir retoques. Los cinco audios adjuntados se incluyeron sin recodificarlos. Las fuentes y los detalles están en docs/SINCRONIZACION.md.

## Ajustar las marcas (solo si deseas perfeccionarlas)
Abre **calibrar.html** por separado; no tiene un enlace en la sorpresa.
- Selecciona una canción. El editor carga automáticamente su MP3 incluido.
- Escucha y pulsa «Marcar verso actual y avanzar» justo cuando empiece cada fragmento. Puedes también editar los tiempos en segundos.
- Si todo se desfasa de forma uniforme, ajusta el desfase global: positivo = letra más tarde, negativo = antes.
- Guarda localmente y exporta `timing-overrides.js`. Sustituye `data/timing-overrides.js` por el archivo descargado para que los cambios se apliquen al publicar.
- El editor también admite un JSON de tiempos con formato `{"id-cancion":{"starts":[0.5,4.1,...],"offset":0}}` o el JavaScript exportado renombrado a .json. Solo procesa datos JSON.
- Cada tiempo debe ser creciente y la última marca anterior al final del audio. Prueba los saltos y cambios de escena.

Si quieres que la calibración no esté accesible desde la URL de Render, excluye calibrar.html y calibrar.js al subir los archivos. No son necesarios para el reproductor.

## Editar contenido
- `data/songs.js`: intro, caja, cartas, letras, metadatos, tiempos e imágenes.
- `styles.css`: paleta azul noche, diseño responsive y animaciones.
- `script.js`: recorrido, sincronización y reproducción.
- `assets/songs/<id>/`: audio.mp3 e i_1.webp ... i_4.webp.
- `docs/`: plan maestro, prompts de ilustración, sincronización y pruebas.

## Pruebas
Para comprobar el sitio en un teléfono conectado a la misma Wi-Fi, desde la carpeta del proyecto puedes ejecutar `python -m http.server 8000` o `py -m http.server 8000` en Windows. Abre `http://IP-DE-TU-LAPTOP:8000` desde el celular. Es opcional: la página publicada en Render funcionará mediante su URL.

Con Node.js, solo para pruebas automatizadas:
```bash
node tests/verify.cjs
node tests/simulate.cjs
```

Las pruebas de simulación no sustituyen comprobar los navegadores físicos. Consulta docs/PRUEBAS.md. No se realizó push ni despliegue de este proyecto.
