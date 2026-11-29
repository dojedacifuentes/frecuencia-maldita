# Producción de audio · La frecuencia muerta

## Herramienta

- **HeyGen Voice** se usa desde el conector de HeyGen de la cuenta del propietario: `design_voice`, `create_speech` y la
  versión de `create_speech` sin reproductor, en el plan Creator.
- No se usó ElevenLabs, porque el propietario no tiene plan de pago. Tampoco se usaron videos: HeyGen entrega audio
  directo, así que no hace falta FFmpeg para separar la pista.
- **Créditos:** antes de empezar había 799; después de las 4 voces diseñadas y las 36 generaciones (una muestra más 35
  líneas) quedaban unos 763. Cada generación corta gasta cerca de 1 crédito, y diseñar voces no gastó créditos.
  Los créditos se renuevan el 17-12-2026.
- **Uso:** las voces diseñadas pertenecen al espacio de trabajo del propietario y el audio generado puede usarse en sus
  proyectos según las condiciones de HeyGen. No se clonó la voz de ninguna persona real.
- Durante la partida no se llama a HeyGen: los archivos están en `public/audio/voces/`.

## Voces (diseñadas a partir de una descripción, idioma `es`)

| Personaje | Nombre en HeyGen | voice_id | Ajustes |
|---|---|---|---|
| Protagonista, sujeto 0317 | FM · Sujeto 0317 | `a601512a3ee94a50959fa891bd4bc479` | Velocidad 0,9 al principio; baja a 0,8 a medida que se deteriora. Etiquetas `[sighs]`, `[whispers]`, `[sad]` y `[pause]` según el estado. |
| 94.3 · la vuelta anterior | (la **misma** voz del protagonista) | `a601512a…` | Velocidad 0,78, `pitchShift` −1, susurro y tratamiento de radio vieja. |
| 13.9 · R9 | FM · R9 institucional | `43d0630f6c674660b288c2664a2a3a46` | Velocidad 0,9–0,95, `expressivenessBoost` 0,15. «0317» se dice «cero tres uno siete». |
| 101.7 · noticias | FM · Noticias 101.7 | `9c0028c6d164488981db785c12647aba` | Valores por defecto. |
| Teléfono y viejas | FM · Vieja sin rostro | `56de488ceacf4859a35cae76b6a43162` | Velocidad 0,85. |

Las descripciones con que se diseñaron las voces piden acento chileno natural (de Valparaíso en el protagonista),
interpretación contenida y nada de locutor ni de teatro. Cuando la grafía afecta la lectura, el texto locutado cambia
respecto del texto en pantalla: «03:17» se dice «tres diecisiete».

## Proceso

1. Se generan los MP3 brutos (44,1 kHz, 128 kbps) y se guardan en `fuentes/voces/brutos/`. Esa carpeta no se sube al
   repositorio.
2. `sh herramientas/voces.sh` los procesa:
   - recorta los silencios de los bordes;
   - normaliza el volumen sin apretarlo (alrededor de −17 a −19 LUFS);
   - aplica el tratamiento de cada fuente:

     | Fuente | Tratamiento |
     |---|---|
     | Pensamiento | Nuboso, como dentro de la cabeza: sin agudos (corte en 3,9 kHz), un doble tenue (chorus) y una cola corta de eco. Desde el 29-11, a pedido del propietario. |
     | 94.3 | Banda de 320 a 3200 Hz, algo de aspereza y eco corto. |
     | R9 | Eco metálico corto y compresión fuerte. |
     | Noticias | Banda de AM. |
     | Teléfono | Banda telefónica. |

   - el resultado queda en `public/audio/voces/<id>.mp3`, en mono a 32 kHz y 48 kbps.
3. El manifiesto `src/AUDIO_MANIFEST.json` lo genera `herramientas/manifiesto_voces.py`. Cada línea trae:
   - id, fuente, tipo y **texto exacto del juego** (la clave de búsqueda);
   - capítulo, contexto, intención, estado del cuerpo y prioridad (0 es la más importante);
   - archivo, duración, estado y voz.

**Peso:** las 35 líneas duran 132 s y pesan 868 KB. Nada se carga al empezar: cada archivo se pide la primera vez que
se usa.

## Integración (`src/voces.js`)

- **Búsqueda:** cada línea se busca por el texto exacto que muestra el juego. Los finales, la pregunta del núcleo y el
  teléfono se buscan por clave: `final:<DESENLACE>`, `nucleo:pregunta` y `telefono:estrella`.
- **Pensamientos:** suenan cuando `conciencia.js` los muestra y sólo una vez por partida.
- **Radio:** al cambiar de frase en `emisoras.js`. La frase no cambia mientras suena una voz, y la voz se corta al
  cambiar de emisora o apagar la radio.
- **Prioridades:** suena una voz a la vez. Una más importante corta a la que está sonando y una menos importante se
  omite. Los finales, el núcleo y el teléfono se fuerzan.
- **Mezcla:** mientras habla una voz, el ambiente y las interferencias bajan al 45 %.
- **Fallos:** si falta un archivo o falla, sigue el subtítulo.
- **Volúmenes independientes** en la pausa: voces, ambiente, interferencias y cuerpo (buses de `audio.js`).

## Lote 2 (29-11-2026)

- **23 líneas más:**
  - 12 pensamientos de la historia: la sombra, su voz en la radio, el primer vómito, la pieza 12, el regreso, la mancha,
    la fiesta, la foto, el teléfono, los abrigos y la persecución;
  - su voz en la radio: 71.3 «Pieza 12…», los anticipos de la pieza 12 y del baño, y 31.7 «La ciudad era la mancha del
    baño»;
  - dos de 94.3, dos de 13.9 y dos noticias del capítulo 5;
  - una vieja: «No mires la pared, mijito. Mira lo que hay detrás». Se oye la primera vez que se le toca el hombro.
- **Claves nuevas:** `radio:71.3:pieza12`, `anticipo:pieza12`, `anticipo:bano`, `mancha:31.7` y `vieja:hombro`. Se usan
  desde `mision.js` y `examinar.js` con `voz()` de `voces.js`.
- **Totales:** 58 líneas, 232 s y 1,5 MB. Créditos: 763 → unos 740.

## Pendiente

- Escuchar el lote completo y repetir sólo las tomas que no funcionen. Hasta ahora nadie las ha escuchado; sólo se
  comprobó que existen, se cargan y suenan.
- Tercer lote, si hace falta: las pistas de Llolleo (cartel, cuaderno, estación), las salas de R9 y más líneas de la vieja.
- Sonidos del cuerpo y del ambiente de Llolleo con archivos. Hoy son sintéticos, hechos con Web Audio.
