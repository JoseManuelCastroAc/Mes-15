# Lo que mi corazón te canta — Plan maestro
**Jose → Daniela · Colección de canciones · 15 meses**

## Diagnóstico de referencia
- Bellissimissima, GitHub `JoseManuelCastroAc/bellissimissima`, commit `554db9a`: HTML/CSS/JS estáticos, audio MP3 local, 50 pares de versos con tiempos, imagen por rango de ID (18/24/36/50), búsqueda binaria, seek, RAF, control de audio y segunda voz en español. El original es de una canción y no permite ampliar el catálogo sin duplicación. Se conserva su letra, tiempos y audio, además de la lógica de segunda voz.
- Aniversario, GitHub `JoseManuelCastroAc/aniversario`, commit `15c8726`: HTML/CSS/JS, navegación `data-go`, sobre con sello animado, ondas del corazón, capa de transición, música tras gesto, galería IndexedDB, itinerario. Se recupera la dirección emocional, no la galería ni el itinerario. No se modifica ninguno de los repositorios remotos.
- El archivo de canciones adjunto aporta títulos, artistas, textos de Jose y letra bilingüe. En la versión final están integrados los seis MP3; la música del aniversario no se reutiliza para evitar superposiciones y mantener la sorpresa en silencio.
- Las seis canciones tienen marcas automáticas: originales, de referencia o estimadas según docs/SINCRONIZACION.md. Se mantiene un editor independiente para correcciones.

## Concepto y flujo
1. **Corazón**: fondo estrellado con halo rosa y latido doble, texto íntimo; tocar el objeto desencadena la transición.
2. **Caja**: caja de regalo azul, cinta rosa y reflejos cálidos, ilusión 3D; al tocar, la cinta se separa, la tapa se levanta, la luz emerge y el MP3 asciende de su interior.
3. **Dispositivo**: objeto original retro con pantalla, insignia Bubu & Dudu y botón circular; al tocar se aproxima a cámara y se desvanece hacia el catálogo, conservando la estética de pantalla y borde.
4. **Colección**: “Lo que mi corazón te canta”, seis canciones, portadas reutilizadas de las escenas. Sin autoplay.
5. **Carta**: dedicatoria de Jose, sin inventar anécdotas; ortografía corregida de forma leve. Botón escuchar.
6. **Player**: arte con crossfade, texto italiano dominante y español secundario, controles con seek, letra completa, dedicatoria, volver/repetir. Las escenas cambian por ID o fragmento activo; exactamente cuatro por canción.
7. Recarga vuelve a la intro; cambiar de canción no obliga a repetirla. Botón voluntario de volver al regalo.

## Implementación
- HTML semántico + CSS vanilla (perspectiva, animaciones, transformaciones, SVG decorativo para objetos personalizados), JavaScript nativo. Sin dependencias ni backend; compatibilidad con hosting estático.
- Configuración central en data/songs.js (metadatos, carta, letra, rutas, escenas, tiempos). `data/timing-overrides.js` sirve para exportar/importar ajustes.
- Un único audio, fuente de verdad `currentTime`. No reproducir sin gesto; cambios de canción detienen la anterior; seek actualiza línea/imagen. En caso de fallo de audio, lectura manual y opción de reintentar la carga.
- El calibrador carga la pista incluida, permite escuchar, marcar cada verso, aplicar un desfase y exportar archivo de tiempos. No presenta segundos estimados como verificados.
- Mobile first, safe area, control de foco, sin dependencias de puntero, reducción de movimiento y contraste alto.

## Fases
1. Auditar y preservar assets.
2. Preparar datos y guion visual.
3. Construir escenas, transiciones y catálogo.
4. Integrar reproductor, cartas y editor.
5. Generar/revisar imágenes y rutas.
6. Probar escritorio/móvil, tiempos, pausa, seek, fin, audio ausente, navegación; empaquetar ZIP local sin publicación.
