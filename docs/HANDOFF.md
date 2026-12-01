# Handoff para Claude Code · 28-11-2026

## Recuperación
Repositorio https://github.com/dojedacifuentes/frecuencia-maldita. Copia local llolleo. Rama de trabajo codex/llolleo-0317. Checkpoint remoto confirmado codex/checkpoint-llolleo-5bc3443, SHA 5bc3443687610af2a66cb2e9428ce11a6e83b28c. Árbol limpio antes de esta fase. Para continuar: git fetch origin y git switch codex/llolleo-0317. Para ver el último punto guardado: git log -1. Producción ya recibió el rediseño inicial en la sesión anterior. Esta serie usa únicamente la rama de trabajo.

## Ejecución
Desde llolleo: npm ci, npm test, npm run build, npm run dev. Vite usa http://127.0.0.1:5181/?mudo=1. Vercel compila dist con el lockfile existente.

## Estado y próxima tarea
0. Checkpoint remoto confirmado. Contexto urbano en AUDITORIA-LLOLLEO.md.
1. Pendiente: inspeccionar en ejecución jugador.estado.es3d, material, animación y respuestas GLB/rig. Comparar con base da8db10.
2. Pendiente: estero, pavimento, bordes, Kumon, recorrido de los tres recuerdos y desenlace.
3. Pendiente: patio y ala quemada, azotea y subterráneo.
4. Pendiente: piloto cromático y revisión visual.
5. Pendiente: pruebas finales y comprobar la preview de esta rama.

## Fase 1 · desde f647aaa
Chrome en localhost:5181 tras empezar y caminar con teclado: es3d=true, figura.malla.isSkinnedMesh=true. Capturas locales ignoradas en capturas/00*.png. GLB: HTTP 200 model/gltf-binary, 648448 bytes; rig: HTTP 200 application/json, 104696 bytes. SHA-256 idénticos local/producción (2e84cc58… y de594cca…). No se reprodujo el fallback. Frente a da8db10 la cámara, rig, material, animaciones y post son iguales. Restaurado color 0x46515a y densidad .05 originales del casco. Próximo: geometría del borde y ruta jugable.

## Fase 2 · desde 08c7d1d
Se recortó el asfalto al casco, se abrieron las orillas del estero hasta la cota del agua original, se separaron las alturas de calzada y acera, se cerró el borde sureste y se corrigió Kumon en el mapa. Se amplió el cielo. Durante la revelación que exige quedarse quieto se difiere la captura. Verificación reproducible: npm run dev y en otra consola node herramientas/capturas.mjs recorrido. Chrome usó interacción por cercanía, colisiones y simulación reales con reposición entre hitos. Pasó inicio, radio, sombra 71.3, boca del cerro, funicular, ficha, pieza 12, regreso, micción, tres recuerdos, R9, fiesta, persecución y RECONSTRUCCIÓN. No se recorrieron a pie todas las calles. Prueba manual pendiente: mando físico y partida continua con enemigos. Próxima tarea: ampliar el sanatorio conservando estas pruebas.

## Fase 3a · desde 6d4d75e
Patio exterior en cerro.js: dos galerías transitables junto a la fachada, rejas y vanos, cerchas quemadas y una cubierta intacta. El paso central y la cancha quedan libres. Próxima tarea: prolongar escalera de servicio a subterráneo y azotea.

## Fase 3b · desde 64cee80
Sanatorio: al este del pasillo de admisión una escalera de 24 peldaños baja a la sala de tuberías R9; desde aislamiento otra sube a la azotea. Rampas físicas continuas, pretiles, cota -4/+12, interacciones por altura. Próximo: validar en Chrome ida y vuelta y revisar cromática piloto.

## Dirección de arte · fase 1 (Claude Code, PC 1, 28-11-2026)
Sigue `docs/PROMPT-DIRECCION-ARTE.md`. Hecho:
- `src/paletas.js`: perfiles por zona con las siete paletas de la propietaria (residencial, Plaza La Estrella,
  sanatorio, estación, humedal, R9 y anomalía). En la ciudad se mezclan por distancia a los hitos (transición de media
  radio); en el cerro, por altura hacia el sanatorio; en metro, fiesta y pasillos, por `juego.zona`. Tiñen la niebla
  (sólo ciudad, cerro y sanatorio; las demás conservan su `NIEBLAS`), la luz hemisférica, la ambiente y la de calle.
- `src/ps1.js`: el mismo shader de pantalla, ahora con grado de color por zona (saturación, contraste y tinte que
  conserva el brillo), color de 15 bits con tramado Bayer 4×4 y una ondulación que sólo aparece con la anomalía.
  Resolución interna de 854×480 con escalado sin suavizar (`#lienzo { image-rendering: pixelated }`).
- Anomalía violeta (`anomaliaPedida` en `main.js`): 31.7, recuerdos, la revelación de la sombra, la persecución del
  sanatorio, el final y los sustos; el máximo de mezcla es 0,35.
- `mision.js`: la radio que anticipa (frente a la pieza 12 y al volver al baño), con un pulso violeta de 4 s.
- Medido (Chrome invisible): las mismas piezas y triángulos que antes (la paleta no agrega mallas). `npm test`,
  `capturas.mjs recorrido` (hasta RECONSTRUCCIÓN) y la misión completa, en verde.
Siguiente: fase 2 del prompt (props compartidos y reglas), luego la costura casco–Llolleo (fase 3).
Ojo: el servidor de Codex quedó encendido en 5181 (copia en Documents\ChatGPT\…\llolleo); probé en 5182.

## Dirección de arte · fase 2 (Claude Code, PC 1, 28-11-2026)
Paletas nuevas recomendadas por ChatGPT a la propietaria (prompt «Rediseño cromático PS1»). Sólo visual: sin cambios
de mapa, misiones ni entidades.
- `src/paletas.js` (ÚNICO lugar para ajustar colores): perfiles `residencial` (petróleo y ámbar), `plaza` (nostalgia
  verdosa), `sanatorio` (verde institucional y rojo), `quimico` (pasajes, interiores y metro), `humedal` (océano con
  horizonte rosado), `r9` (apocalipsis térmico), `anomalia` (violeta hipnagógico), `psicodelia` y `amenaza` (rojo).
  Cada perfil: cenit, horizonte (= color de niebla), brillo del horizonte y su fuerza, tonos de luz (normalizados al
  brillo original: cambian el color, no oscurecen), sombra/luz de pantalla, mezcla, saturación y contraste. `LUGARES`
  define qué paleta manda cerca de cada sitio de la ciudad.
- `src/cielo.js`: cúpula que sigue a la cámara (horizonte = niebla, cenit, franja incandescente), sólo en ciudad y
  cerro; la caja gris vieja (`ciudad.sitios.cielo`) queda oculta.
- `src/ps1.js`: separación de tonos (sombras frías, luces cálidas), sin negros absolutos, psicodelia (giro de tono en
  bandas), grano leve y temblor de vértices PS1 en `THREE.ShaderChunk.project_vertex` (grilla 480×270; `sangre.js` lo
  copia). Para quitarlo: `GRILLA_TEMBLOR` o borrar ese reemplazo.
- `main.js`: pedidos de color por acontecimientos que ya existen: violeta (31.7, recuerdos, revelaciones, sustos), rojo
  (persecución del sanatorio, peligro de la sombra, captura), psicodelia (la sombra que habla, la mancha del baño, el
  final). Los 6 faroles toman el acento de la zona; la lluvia, el tono de la luz.
- Medido: mismas piezas y triángulos que antes (el cielo es 1 pieza). Pruebas, recorrido y misión en verde.
Siguiente: fase 3 (costura casco–Llolleo) y materiales (variación de hormigón, pavimento mojado, ventanas cálidas).

## Dirección de arte · fase 3, costura (Claude Code, PC 1, 28-11-2026)
- `src/lugares.js`: el muro de nichos (x = -58) tiene tres pasos abiertos (`PASOS`: z -28,5..-21,5, -14,5..-7,5 y
  7,5..14,5) donde llegan Diego Portales, Divina Providencia y la calle del 11; el choque va por tramos. Probado a pie:
  por los pasos se cruza al otro lado, y en el resto el muro detiene.
- `src/costura.js`: 120 charcos en calles del casco y de Llolleo que reflejan el horizonte y el brillo de la paleta de
  la zona (una malla de copias), y manchas de tierra y barro que cruzan la orilla oeste y sur del casco (otra malla).
- `src/plano.js`: el casco ya no se dibuja como un cuadrado cerrado (muro sólo al norte y al este).
- Medido: ≤ 344 piezas por cuadro en las vistas de prueba. Pruebas y recorrido en verde.
Pendiente de la fase 3: bordes blandos en las manzanas de la orilla (casas bajas con antejardín) sin mover las
fachadas que usan otras cosas; variación de texturas (hormigón, pavimento mojado de verdad, ventanas cálidas).
Fase 4: escenas de la tabla del prompt (calle que regresa, ventanas que cambian, afiche, huellas, ciudad duplicada).

## Dirección de arte · fase 3b, casas pareadas y asfalto mojado (Claude Code, PC 1, 29-11-2026)
- `src/fachadas.js`: cada cara de las manzanas del casco (alto ≤ 8, no cercadas) se pinta como tres casas de un piso,
  cada una de su color (8 colores de estuco chileno en `COLORES`), con zócalo oscuro, pilastras, una ventana alta con
  reja y marco (40 % encendidas, cálidas) y humedad en la textura. Se pinta encima del muro existente, con
  `polygonOffset`: no se mueve ninguna fachada (de ellas cuelgan manchas, frases y viejas). Un lote: ~5 piezas.
- `src/ciudad.js`: el asfalto es Phong con un brillo bajo: brilla bajo los faroles como si estuviera mojado.
- Medido: ≤ 333 piezas por cuadro en las vistas de prueba; pruebas y recorrido en verde.
Siguiente: fase 4 (escenas de terror de la tabla del prompt).

## Dirección de arte · fase 4, escenas (Claude Code, PC 1, 29-11-2026)
`src/escenas.js` (y las ventanas en `fachadas.js`). Ninguna cambia misiones ni condiciones; todas se reinician al
despertar (`escenas.reiniciar`, `casasPareadas.barajar(vueltas)`):
- La calle que regresa: con `mision.paso === 2`, en la calle central (z ≈ -11) entre x 36 y 40, un parpadeo negro y el
  jugador vuelve 26 m; una vez por vuelta, con frase.
- La foto donde ya estás: al salir del baño, una cámara invisible (render a una textura de 192×144) lo fotografía de
  espaldas; la foto aparece en el muro de la plaza de juegos («E · mirar el afiche»).
- Ventanas que cambian: las ventanas de las casas pareadas son una malla de copias; cada vuelta se encienden otras, y
  cada 3–7 s una ventana a la espalda del jugador (8–26 m) se prende o se apaga.
- Pasillos que recuerdan: huellas de barro (malla de copias) desde la entrada del sanatorio por la escalera hasta la
  pieza 12 («las dejó la copia anterior»), con frase la primera vez.
- La ciudad al revés: en el cerro, con la radio en 31.7 o desde el paso 3, una copia violeta y al revés de la ciudad
  (las mismas geometrías del casco) cuelga del cielo; frase la primera vez.
- Medido: las mismas piezas por cuadro; pruebas, recorrido y misión en verde.

## Historia, fases 0–3 (Claude Code, PC 1, 29-11-2026) · rama `historia/conciencia`
Encargo: «Rediseño integral del storytelling, las misiones y el deterioro». Referencias: `docs/STORY_BIBLE.md` (canon,
capítulos, etapas de la conciencia, cuerpo, radio, entidades, evidencias) y `docs/MISSION_FLOW.md` (estados y
disparadores).
- **Fase 1 · `src/conciencia.js`.**
  - Capítulos 0–6 deducidos del estado (rótulo `#capitulo` con la pregunta).
  - Pensamientos (`#pensamiento`, cursiva clara) por hechos de la historia, lugares (casco, Llolleo, sanatorio,
    cerro), quietud de 5 s, primeras emisoras, cuerpo y vómito.
  - Cola con prioridad (los de la historia primero, los de ambiente caducan), espera de 14 s, nunca en peligro ni en la
    persecución. `vistos` se conserva entre muertes; al morir, frases de despertar («Otra vez.»).
- **Fase 2 · el cuerpo.**
  - Estado 0–5: `narrativo` + (muertes ≥ 2 ? 1 : 0); maneja `dano.poner` (`dano.subir` quedó sin efecto).
  - Tos (`tose`) desde 1, jadeo tras correr desde 2 (`jadea`), pausa para respirar desde 4, temblor de manos,
    respiración audible (`audio.tos/jadeo/respirar`).
  - Vómito con sangre una sola vez: el del patio tras la pieza 12 (`vomito.empezar(j, { sangre })`).
- **Fase 3 · `src/emisoras.js`.**
  - 13.9 (`R9`) y 94.3 (`DISIDENTE`) por capítulo, a veces contradictorias. 94.3 insinúa la puerta imposible y que hay
    que guardar la foto: pistas del final secreto.
  - 101.7 suma `NOTICIAS_LUEGO`; 77.3 repite el último pensamiento (`eco`).
  - El contexto de las emisoras recibe `capitulo`, `muertes` y `eco`. El registro de `archivo` en 13.9 sigue igual.
- **Probado** (Chrome invisible): capítulos 0→4, pensamientos, radio por capítulo, jadeo, vómito con sangre y «Otra
  vez.» al morir. `npm test`, `capturas.mjs recorrido` (RECONSTRUCCIÓN) y la misión con captura, en verde.
- **Pendiente** (fases 4–6 del encargo):
  - Llolleo, «Alguien te esperaba»: teléfono en La Estrella, cartel en Los Aromos, cuaderno en Kumon, registro de la
    estación, figura en el estero, agua de Ojos de Mar.
  - Interiores con sentido: la cena del depto 317, la película del Cine Rex, la confesión de la capilla, la feria y el
    metro.
  - Ampliar R9: línea de producción, archivo de iteraciones, sala de nacimiento con baños repetidos.
  - Registro de inconsistencias en el plano.
  - Finales con su estado corporal. Opciones de accesibilidad.

## Historia, fase 4 (Claude Code, PC 1, 29-11-2026) · «Alguien te esperaba» · `src/alguien.js`
- **Siete pistas optativas** en Llolleo (ninguna bloquea; aparecen desde el capítulo 2):
  - un teléfono que suena en Plaza La Estrella (-79, 20): «Te esperamos. No tardes esta vez»;
  - un cartel de búsqueda en Los Aromos (-70, 38.2) que cambia al mirarlo dos veces;
  - un cuaderno olvidado frente a Kumon (-21.2, 51.4): sumas que dan 317. No se atribuye nada al local;
  - el libro de pasajeros de la ex estación (-108, -15.5), con un tren sin vías;
  - un hombre de abrigo verde en el estero (-99, -40) cuyo reflejo está en otra parte; se va si te acercas;
  - el agua de Ojos de Mar, que refleja una pieza con una mesa para dos;
  - un letrero del sanatorio en Los Geranios.

  Todas quedan marcadas en el plano.
- **Inconsistencias:** cada pista anota una en el registro de la pausa (`listaPausa`, junto a lo que llevas), con el
  número de pruebas guardadas pero sin decir cuáles faltan. Con 3 o más pistas, la cena del departamento cambia y
  aparecen pensamientos que atan cabos.
- **Interiores reescritos** sin tocar sus condiciones (`reescribir` sobre `interaccion.depurar`):
  - la mesa del departamento;
  - la película del Cine Rex: desde el capítulo 3, la admisión voluntaria, sin confirmar;
  - la confesión, con su número de confesión;
  - las radios de la feria (el reloj con sus iniciales);
  - los nichos (iteraciones rayadas y uno vacío con su nombre);
  - el columpio, triste;
  - el tren del metro («CARGA R9 · SUJETOS 0301–0340»).
- **Probado:** cada pista, el registro, la cena; misión, captura, recorrido y pruebas en verde.
- **Pendiente** (fase 5 del encargo): ampliar R9 (línea de producción, archivo de iteraciones, sala de nacimiento con
  baños repetidos), el estado del cuerpo en cada final, la frase de emancipación del final secreto y opciones de
  accesibilidad (destellos, cuerpo).

## Historia, fase 5 (Claude Code, PC 1, 29-11-2026) · R9 por dentro y finales · `src/r9.js`
- **Nueva zona `r9`** en RO = (300, 0, -300). Al cruzar la puerta norte de la fiesta (banda `zNorte` a `zNorte - 3`,
  una vez por vuelta: `juego.r9Hecho`) se entra a cinco salas sin persecución:
  1. línea de producción: abrigos numerados, cuerpos tapados en una cinta, la foto de esta noche en la pared;
  2. geografía: la maqueta, hecha con las mismas mallas del casco, y la figurita en el baño;
  3. archivo de iteraciones: monitores con estática y la foto; el texto cita las pistas de Llolleo que encontraste,
     hechas por «otro»;
  4. sala de nacimiento: cinco baños 0313–0317, cuatro con cuerpos cada vez más dañados, el 0317 vacío;
  5. núcleo: «¿Confirma la continuidad del sujeto 0317?».
     - «contestar sí» → `juego.eleccion = 'continuar'` → RECONSTRUCCIÓN;
     - «quedarte callado» → deciden las pruebas, como siempre.

  La puerta del fondo devuelve a los pasillos (`irA('fiesta', 'pasillo')`), donde siguen la garganta y la luz.
  `capturas.mjs recorrido` se teletransporta más allá de la banda y no entra a R9: el recorrido sigue igual.
- **Finales.** Las condiciones de `resolverDesenlace` no cambian.
  - **Reconstrucción:** «Casi igual»; al despertar, «Hay una mancha nueva en el muro. Tiene mi forma».
  - **Reconocimiento:** deja un mensaje: «No les digas lo que recuerdas». `juego.mensaje` hace que 94.3 diga «Soy yo.
    El de la vuelta anterior».
  - **Rechazo:** «No necesito recordar quién fui para decidir quién soy… Quiero que pase un minuto». El epílogo 03:18
    suma «Las marcas siguen ahí. Nadie sabe si eso es salir».
- **Probado:** el recorrido por R9; los tres finales (sin foto y callando → Reconstrucción, con foto y callando →
  Reconocimiento, con foto y «sí» → Reconstrucción, con puerta + ficha + foto y callando → Rechazo con epílogo); la
  misión, la captura, la historia y las pruebas, en verde.
- **Pendiente:** fase 6 completa a mano (una partida de punta a punta jugada por una persona), opciones de
  accesibilidad (reducir destellos y efectos corporales), voz interior con audio (ElevenLabs) y mejorar el aspecto de R9.

## Producción, fase A (Claude Code, PC 1, 29-11-2026) · voces, ajustes y registro de partida
- **Respaldo:** la etiqueta `checkpoint-antes-audio` apunta a `00b6199`. El trabajo se hizo en la rama `audio/voces` y
  se fusionó a `main`.
- **Voces:** cuatro voces diseñadas en HeyGen y 35 líneas grabadas en `public/audio/voces/` (868 KB), con el manifiesto
  `src/AUDIO_MANIFEST.json` y el módulo `src/voces.js`. Todo está documentado en `docs/AUDIO_PRODUCTION.md`: voice_id,
  ajustes, créditos (799 → 763) y proceso. Para rehacer los MP3 desde los brutos: `sh herramientas/voces.sh` y después
  `python herramientas/manifiesto_voces.py`.
  - suenan los pensamientos (`conciencia.mostrar`), la radio (`emisoras.js`, que no cambia de frase mientras habla una
    voz), el núcleo de R9, el teléfono de La Estrella y los tres finales;
  - si falta un archivo, queda el subtítulo.
- **Buses de volumen** en `audio.js`: ambiente, cuerpo, interferencia y voces. Mientras habla una voz, el ambiente baja
  (`atenuar`).
- **Ajustes** (`src/ajustes.js`, en la pausa, guardados en `localStorage`):
  - cuatro volúmenes;
  - sacudidas de cámara (`sustos.js`) y distorsión de imagen (`uOnda` y `uPsico`);
  - sustos a pantalla completa (si se apagan, el rostro sale tenue y breve);
  - sangre y vómito visibles (si se apagan, se ocultan las paredes que sangran y las partículas y charcos);
  - daño corporal intenso (si se apaga, el máximo es 2).
- **Registro de partida** (`src/registro.js`): local y anónimo, se exporta desde la pausa. Ver `docs/PLAYTEST.md`.
- **Probado** con Chrome sin interfaz:
  - las voces: carga diferida, que no se repitan, que no se pisen, la radio sostenida, el corte al cambiar de dial,
    los finales forzados y una línea inexistente sin error;
  - los ajustes: se aplican, se guardan y se restauran;
  - el registro;
  - la misión completa y la captura; `npm test` pasa 4 de 4.
- **Sin probar:** nadie ha escuchado todavía las tomas.
- **Próxima acción, en este orden:**
  1. el propietario escucha el lote y marca las tomas que hay que repetir;
  2. segundo lote de voces (sombra 71.3, pieza 12, regreso al baño, viejas, capítulo 5), con las mismas voice_id;
  3. sistema ligero de cinemáticas, omitible con Enter y que anote `registro.omitida`: despertar, sombra, pieza 12,
     vómito con sangre y sala de nacimiento;
  4. paletas por sala de R9 (los colores del encargo) en `r9.js`, usando `PERFILES` de `paletas.js`;
  5. sonidos de Llolleo (viento, bocina portuaria, zinc, perros).

## Producción, fase B (Claude Code, PC 1, 29-11-2026) · segundo lote de voces y cinemáticas
- **Voces, lote 2:** 23 líneas, con lo que el total llega a 58 (ver `docs/AUDIO_PRODUCTION.md`).
  `herramientas/voces.sh` tiene tratamientos nuevos:
  - `q`: pensamiento;
  - `s`: su voz en la radio;
  - `v`: las viejas, en una pieza.
- **Cinemáticas** (`src/cine.js`):
  - sólo mueven la cámara: no hay videos;
  - llevan franjas negras y esconden el minimapa, los avisos y el objetivo;
  - **Enter** las salta y queda anotado en `registro.omitida`; mientras duran, el jugador no se mueve.

  Son cuatro:
  - **Pieza 12:** un empuje hacia tu cara dormida (`mision.evento('pieza12')`). La persecución sólo empieza al salir al
    pasillo, así que no hay riesgo.
  - **La mancha del baño:** un empuje lento en el tercer recuerdo.
  - **Vómito con sangre:** una órbita baja, de frente (`conciencia.js`).
  - **Sala de nacimiento en R9:** un travelling por los baños 0313 a 0317, al entrar a la sala 3 (`r9.js`), y un susurro
    sin cuerpo al final.
- **Probado:**
  - la cinemática termina sola, se salta con Enter y deja al jugador quieto;
  - el travelling y la órbita, con capturas;
  - la misión, la captura, R9 y el final; `npm test` pasa 4 de 4.
- **Próxima acción:**
  1. el propietario escucha el audio (`fuentes/voces/escucha_lote1.mp3` y el juego);
  2. paletas por sala de R9 (fiesta, producción, geografía, archivo, nacimiento, núcleo), con los colores del encargo;
  3. ambiente de Llolleo (viento marítimo, bocina portuaria, zinc, perros);
  4. cinemática de despertar inicial, coordinada con el tutorial.

## Producción, fase C (Claude Code, PC 1, 29-11-2026) · colores de R9 y sonido de Llolleo
- **R9, una paleta por sala** (`paletas.js`, perfiles `fiesta`, `produccion`, `geografia`, `archivo`, `nacimiento` y
  `nucleo`, con los colores del encargo):
  - en R9 la paleta cambia según la z del jugador, con mezcla de 3 m en cada umbral (`SALAS_R9`);
  - la niebla toma el tono medio de cada sala;
  - las luces de `r9.js` usan el acento de su sala, hay una nueva en geografía y dos en la sala de nacimiento;
  - los pasillos usan la paleta del núcleo y la fiesta la suya.
- **Sonido de Llolleo** (`audio.js`, todo sintético, sin archivos):
  - lechos que crecen según dónde estás (`lechosLlolleo`): mar grave hacia el poniente, agua del estero y de las
    lagunas, zumbido de 50 Hz en los tendidos (ex estación, portón R9) y fluorescentes que parpadean en los locales;
  - el perro ahora ladra de verdad (`ladrido`) y el puerto tiene bocina con eco de bahía (`bocinaPuerto`);
  - `llolleo.js` elige los sonidos sueltos al azar, sin repetir el anterior.
- **Probado:**
  - capturas de las cinco salas;
  - el sonido, sin errores y con el contexto de audio andando; nadie lo ha escuchado todavía;
  - la misión y `npm test`.
- **Próxima acción:**
  1. que el propietario juegue y escuche;
  2. ajustar volúmenes de los lechos si molestan (constantes en `lechosLlolleo`);
  3. cinemática de despertar inicial, coordinada con el tutorial;
  4. tercer lote de voces, sólo si hace falta.

## Fase 6 (experiencia, Claude Code, PC 1, 29-11-2026) · controles, HUD, comienzo y narrativa ambiental
**Auditoría.** Antes, sin teclado o ratón no se podían usar:
- la pantalla completa (P);
- el botón «Volver al inicio» del final;
- los ajustes y la exportación del registro en la pausa;
- el silencio.

Las indicaciones dibujaban siempre teclas. El HUD tenía texto permanente: la fila de controles abajo, «LLEVAS…», el
objetivo largo con caja y el tutorial de siete pasos en una caja. La portada era un párrafo con instrucciones.

**Controles** (`src/mando.js`, la capa de acciones):
- **Un solo camino:** el mando se traduce a las teclas que el juego ya entiende.
- **Menús:** la portada, la pausa (plano, diario y ajustes) y la pantalla final se recorren con la cruceta o la
  palanca. A/✕ acepta, izquierda y derecha mueven los deslizadores, B/○ o Y/△ cierran.
- **Botones:**
  - Vista/Share abre el diario (`KeyJ`);
  - Menú/Options salta las escenas (`Enter`);
  - R3 activa la pantalla completa (`KeyP`).
- **Detección:** el último dispositivo usado (`dispositivo()`, `glifo(accion)`) decide qué botones se dibujan: teclado,
  Xbox o PlayStation (según el id del mando). Los genéricos usan los nombres de Xbox.
- **Ajustes y vibración:** zona muerta, sensibilidad e inversión del eje vertical están en Ajustes. La vibración es
  sutil (`mando.vibrar`): en los sustos y al ser atrapado.
- **Repeticiones:** se detectan pulsaciones, no repeticiones. En los menús, la cruceta repite cada 0,22 s.

**HUD mínimo** (`src/hud.js` y CSS «fase 6»):
- **Objetivo:** una frase breve (`breve()`: hasta los dos puntos o el primer punto, sin paréntesis). Se apaga a los
  7 s; el texto completo queda en el **diario** de la pausa (J o Vista).
- **Dial y barras:** se atenúan cuando la radio está quieta.
- **Recuerdos:** se ven 5 s cuando cambian.
- **Linterna:** sólo la batería, y sólo encendida o baja.
- **Fila de controles:** ya no se ve; los controles están en la pausa.
- **Subtítulos:** chicos, abajo al centro, de a dos líneas por bloque, sin el sonido de máquina en cada letra. Los
  ajustes cambian tamaño, fondo y si se muestran. El pensamiento dura lo que su voz.
- **Interacciones:** `[A] Recoger la radio`, con el botón del dispositivo.

**Comienzo** (`src/comienzo.js` y `src/tutorial.js`):
- **Portada:** una línea («Despiertas en un baño público. Son las 03:17.»).
- **Despertar** (6,5 s, se salta con Enter o Menú):
  - negro, cañería y respiración;
  - el tubo fluorescente parpadea;
  - la cámara baja desde el tubo hasta el hombro mientras él se mira las manos;
  - «¿Dónde estoy?».
- **Pistas en vez de tutorial:** pistas mínimas que aparecen cuando hacen falta y se van al hacerlas (caminar, mirar,
  radio, linterna, plano y diario, correr).
- **Espejo real** (`Reflector`, 192×256, sólo dentro del baño). Cambia con la historia: tras la pieza 12 aparece
  empañado con «0317» y, tras un final, deja de reflejar y dice «NO LES DIGAS».
- **Rastros de las vueltas en el baño:**
  - un abrigo verde colgado que no es el tuyo;
  - rayas en la pared, una por muerte;
  - pisadas de sangre.

**Narrativa ambiental** (`src/ecos.js`): nada bloquea ni pasa durante una persecución, y hay 55 a 95 s entre un
acontecimiento y otro.
- **El doble** (capítulos 1 a 4, hasta 4 por vuelta):
  - en una esquina, se va doblando si lo miras o te acercas;
  - frente a una vitrina, cambia de postura cuando no lo miras;
  - desde el capítulo 3, repite tu camino real de hace 45 a 75 s.
- **La micro vacía:** pasa con las luces prendidas, una vez por capítulo desde el 2.
- **El farol:** se apaga si te quedas quieto mirándolo.
- **El cine:** en los capítulos 2 y 3 muestra el baño de la plaza; desde el 4, la sala de nacimiento de R9, donde
  todavía no has estado. Es un render de la escena, no un video.
- **El departamento:** desde el capítulo 2, la rutina interrumpida: tu abrigo mojado en la silla, dos tazas y la foto
  enmarcada si te la sacaron.

**Sin voces nuevas:** sólo se reutilizan las que hay.

**Probado** con Chrome sin interfaz y un mando simulado, sin tocar el teclado:
- entrar desde la portada;
- el despertar;
- caminar con la palanca;
- abrir el diario con Vista;
- recorrer los ajustes y mover un deslizador con la cruceta;
- cerrar con B;
- el aviso con el botón A.

Los acontecimientos se forzaron uno por uno: esquina, vitrina, micro, farol y cine con R9. La misión, la captura, R9 y
el final siguen pasando; `npm test` pasa 4 de 4.

**Sin probar:**
- con un mando físico;
- en PlayStation real;
- la vibración (el navegador sin interfaz no la tiene);
- el doble que repite tus pasos, en una partida larga;
- cómo se siente a una persona.

**Próxima acción:**
1. que el propietario juegue con mando y teclado;
2. ajustar las frecuencias de los ecos;
3. más variaciones del regreso al baño: la radio cambiada de lugar, la mancha más grande.

## Fase 6, ajustes (Claude Code, PC 1, 29-11-2026)
- **Textos que no se pisan:**
  - el rótulo de capítulo espera a que termine la escena;
  - los pensamientos no salen encima de un subtítulo (`hud.hablando`);
  - al despertar ya no hay letrero («03:17. Hay una luz ámbar…»). En las vueltas siguientes sólo dice «03:17.»: las
    vueltas se cuentan con las rayas de la pared.
- **El baño cambia más:** la radio aparece girada o corrida en la repisa según la vuelta, sin salir del alcance de la
  mano.
- **Ecos con un pensamiento breve, una sola vez:**
  - «Ese abrigo es igual al mío» la primera vez que ves al doble;
  - «Por ahí pasé yo. Hace un minuto» cuando repite tus pasos;
  - la micro vacía tiene el suyo;
  - «Se apagó cuando me detuve» para el farol.
- **Rendimiento del espejo:** el `Reflector` vuelve a dibujar la escena entera. Ahora sólo lo hace cuando el espejo
  está en cuadro, y un cuadro sí y otro no. Medido en el baño, mirando el espejo: 694 → 511 llamadas por cuadro
  (sin espejo, 358; en la calle, unas 410).

## Fase 6, cine (Claude Code, PC 1, 29-11-2026)
- **Tres cinemáticas nuevas** (`cine.js`):
  - **La sombra:** un empuje lento de cara al muro, cuando deja de copiarte (`mision.js`).
  - **Llegada al cerro:** plano general con `alejarse`; la cámara se va hacia atrás y arriba, mirando el cerro.
  - **Llegada a la fiesta:** un travelling entre los que bailan, hasta el doble junto a la puerta norte.

  Las dos llegadas se ven una vez por partida (`primerasVisitas` en `main.js`). Todas se saltan con Enter / Menú.
- **Silencio después de los momentos fuertes** (`SILENCIO_TRAS` en `cine.js`): el ambiente baja unos segundos al
  terminar las escenas de la pieza 12, el vómito con sangre, la sala de nacimiento, la sombra y la mancha.
- **Pruebas:** `__ver` y `__caminar` saltan cualquier escena antes de mover al jugador. Las llegadas se fotografiaron;
  misión, captura, R9, final y la partida con el mando simulado siguen pasando.

## Fase 6, objetos que reaparecen (Claude Code, PC 1, 29-11-2026)
- **En el baño, al despertar después de haberlos encontrado en Llolleo** (`comienzo.js`, según
  `alguien.depurar.halladas`):
  - el cuaderno de Kumon, abierto en el suelo con sus sumas que dan 317;
  - el cartel «SE BUSCA» de Los Aromos, pegado por dentro.

  Ambos se pueden mirar y dan un pensamiento breve.
- **En el departamento:** el reloj con tus iniciales que perdiste en la feria está en la mesa (`ecos.js`).
- **La puerta con candado** frente a la plaza aparece abierta desde la tercera vuelta si nadie la abrió (`main.js`):
  «Nadie tenía la llave. Alguien la abrió desde adentro». La foto sigue adentro (`puerta.estado.sola` y `fotoDada` en
  `examinar.js`), así que no se pierde el camino a los finales.
- **Probado:** objetos, puerta, misión, captura, R9 y final; `npm test` pasa 4 de 4.

## Fase 6, R9 (Claude Code, PC 1, 29-11-2026)
- **El núcleo lee el cuerpo** (`r9.js`, `pintarNucleo`): en la pantalla de la consola se ve «SUJETO 0317 · DETERIORO
  ####. · APTO / NO INVALIDA» (según `conciencia.estadoCuerpo`) y «CONTINUIDAD: PENDIENTE». Cambia a «CONFIRMADA» o «SIN
  RESPUESTA» según lo que decidas.
- **La cinta reacciona a la foto:** si entras a la línea de producción con la foto, se detiene, suena un golpe y el
  protagonista piensa «La estaban esperando». `main.js` le pasa `foto` a `r9.actualizar`.
- **Probado:** el recorrido de R9 con la foto llega a RECONOCIMIENTO, y hay captura de la consola.

## Fase 6, sincronía y registro (Claude Code, PC 1, 29-11-2026)
- **El subtítulo dura lo que la voz** (`hud.mantenerMientras`): un texto del HUD no se borra mientras suena una voz
  grabada que no sea un pensamiento (finales, núcleo, teléfono, anticipos).
- **El registro de partida anota los acontecimientos vistos** (`acontecimientos`: id y minuto): `doble:esquina`,
  `doble:vitrina`, `doble:pasos`, `micro` y `farol`.
- **El doble aparece sólo a la vista:** `despejado(x, z)` lanza un rayo desde la cámara al elegir el lugar. No cuentan
  lo invisible, lo transparente ni los grupos de copias. Así ya no aparece detrás de un quiosco.
- **Probado:**
  - el doble que repite tus pasos: rastro simulado, aparece en la calle y lo anota el registro;
  - el farol y la micro;
  - misión, captura y mando simulado; `npm test` pasa 4 de 4.
- **Por mirar jugando:** que el doble de los pasos se distinga bien a 15–40 m entre autos y lluvia.

## Fase 6, el doble se ve (Claude Code, PC 1, 29-11-2026)
- **Fallo corregido:** `posar()` de `cuerpo.js` devuelve la malla al origen de su padre en cada cuadro, así que el doble
  siempre estaba en (0, 0). Ahora se mueve un grupo que la contiene (`raiz` en `ecos.js`).
- **Distancias:** la niebla de la ciudad borra una figura a más de unos 20 m. El doble aparece ahora a 9–18 m: en puntos
  de calle delante de la mirada, con la línea de vista despejada. El que repite tus pasos aparece a 8–20 m.
- **Visibilidad:** tiene un brillo tenue (emisivo 0x1c2016, con su propio material).
- **Probado:** en la captura aparece la silueta de espaldas al fondo de la calle; la misión y la captura pasan.

## Fase 6, revisión con capturas (Claude Code, PC 1, 29-11-2026)
Las pruebas automáticas decían «ocurrió», pero en las capturas algunas cosas no se veían. Corregido:
- **La micro** pasaba por una calle paralela, tapada por los edificios. Ahora cruza la calle transversal que está a
  10–22 m en la dirección en que miras (`lanzarMicro`). En la captura se ve pasar con las ventanas encendidas.
- **El espejo estaba repetido.** El baño ya tenía uno (`rarezas.js`: reflejo a saltos y la mujer detrás). Se quitó el
  `Reflector` de `comienzo.js`. El vaho con «0317» y el «NO LES DIGAS» ahora van encima del espejo original (muro
  este), y su interacción sólo se activa en esos estados; si no, manda la de `rarezas.js`. El espejo duplicado subía
  las llamadas de dibujo, así que el costo vuelve a ser el de antes.
- **Rayas y cartel:** las rayas pasaron al muro oeste, más grandes y oscuras. El cartel se corrió para que no toque el
  marco del espejo.
- **Se ve en las capturas:** el abrigo colgado, el cartel «SE BUSCA» junto al espejo, el cuaderno en el suelo, el doble
  en la niebla y la micro.

## Fase 6, resoluciones (Claude Code, PC 1, 29-11-2026)
- **Revisado con capturas** a 800×600, 1024×768, 1920×1080 y 2560×1080: la imagen queda siempre en 16:9, con bandas
  negras en 4:3 y en pantalla ultraancha, y el HUD dentro. A 800×600 la pausa se recorre con su barra.
- **Pausa reordenada:** diario y lo que llevas, después los ajustes, exportar el registro y al final la lista de controles.
- **Subtítulos y pensamientos:** crecen algo más en pantallas grandes (máximo de 20 y 22 px; antes 17 y 19).
- **Departamento** (cambio anterior): las tazas, el reloj y la foto quedaron sobre la mesa, no dentro, y el abrigo sobre
  el sofá. El reloj y la foto tienen un brillo leve.

## Fase 6, orientación y portón (Claude Code, PC 1, 29-11-2026) · a pedido del propietario, que jugó y se perdió
- **Fallo del portón:** si te atrapaban con los tres recuerdos, `despertar` dejaba `juego.porton = false`. La
  misión quedaba en el paso 4 con la fase «subir» (sin sentido), y el portón decía «faltan 0 manchas» para siempre.
  Corregido de tres formas:
  - la misión mantiene la fase «listo» en el paso 4;
  - `despertar` reabre el portón con tres recuerdos;
  - cada cuadro, si `halladas >= 3`, el portón se abre, y empujarlo con tres lo abre.
- **La meta vuelve a decirse:**
  - **Portada:** recordar tres veces (tu sombra, el sanatorio del cerro, este baño), y con los tres se abre el portón R9.
  - **Radio:** al recogerla por primera vez, 94.3 lo repite.
  - **Contador «recuerdos n/3»:** siempre visible (brilla al cambiar).
  - **Pausa:** la lista de los tres recuerdos con ✓, ▸ y ·, y dónde está cada uno.
  - **Portón cerrado:** dice cuántos faltan y cuál sigue.
- **Objetivo con lugar:** `breve()` ya no corta en los dos puntos. Muestra dónde ir y quita sólo los paréntesis y
  «pulsa E». Queda 12 s en pantalla.
- **Guía** (`src/guia.js`), si no avanzas:
  - a los 35 s (o 6 s quieto), el objetivo reaparece;
  - a los 75 s, el protagonista piensa una pista concreta del próximo recuerdo;
  - a los 150 s, una pista con más detalle (la frecuencia 71.3, la boca del muro este, la ficha y la pieza 12, los
    urinarios, el puente).

## Fase 6, más orientación y menos relleno (Claude Code, PC 1, 29-11-2026) · el propietario: «poco indicativo, cuesta encontrar la ficha, diálogos genéricos»
- **`breve()` ya no borra el lugar.** Sólo quita los paréntesis de teclas, de minimapa y «(n/3)», y «pulsa E». Ejemplo:
  «Busca tu ficha en el ARCHIVO (planta baja, segunda puerta del norte)».
- **Marca del objetivo en el mundo** (`marcaObjetivo` y `ponerMarca` en `main.js`): una columna roja tenue con una luz
  que late, sobre el punto exacto que da `objetivoActual`. Adentro (sanatorio, interiores, metro, R9) mide lo que la
  pieza, en el piso donde estás; afuera es alta. Se apaga al llegar y durante las escenas.
- **Pensamientos:** se recortaron los genéricos («Tengo la ropa húmeda», «Me duele la mandíbula», «¿Cuántas veces he
  tenido este pensamiento?»…). Los que quedan nombran cosas de esta historia: 03:17, el abrigo verde, la sombra que
  señala, las dos voces de la radio, la ficha 0317. Salen sólo tras 9 s quieto, y como mucho uno cada 40 s.

## Objetivos en el plano (Claude Code, PC 1, 29-11-2026)
- **Plano grande de la pausa** (`plano.js`, `dibujarGrande`):
  - el objetivo actual: anillo rojo, «OBJETIVO», su frase breve y una línea punteada desde «yo»;
  - en la ciudad, los tres recuerdos numerados en su lugar: 1 · tu sombra · 71.3, 2 · la boca del muro (al sanatorio),
    3 · el baño. Los que ya tienes van tachados con ✓;
  - el portón R9 con «n/3» o «abierto».
- **Datos:** `main.js` le pasa a `plano.actualizar` el objetivo breve y `halladas`. El plano chico ya tenía la flecha
  roja hacia el objetivo.

## Un solo nombre: recuerdos (Claude Code, PC 1, 29-11-2026)
- **Restos del sistema viejo:** quedaban textos de «manchas» que contradecían los tres recuerdos. Por ejemplo: «Entrada:
  tres manchas», «La mancha 2 está…» (en las viejas, el charco, los teléfonos y la tele), «(cerrado: 3 manchas)» y
  «ahí hay una mancha».
- **Ahora todos dicen qué recuerdo falta y dónde.** Lo calcula `siguienteRecuerdo(halladas)` en `guia.js`, que da el
  lugar y una frase. Lo usan las viejas, el charco, la tele de la vitrina, los teléfonos y la foto.
- **Plano:** «recuerdo n» y «(cerrado: 3 recuerdos)».
- **La guía del sanatorio** decía que la ficha estaba en la recepción. Está en el archivo: la segunda puerta del lado
  norte.

## R9 se podía bloquear (Claude Code, PC 1, 29-11-2026) · lo encontró el propietario jugando
- **Sala de nacimiento:** los cinco baños ocupaban todo el ancho y tapaban la puerta del núcleo, así que no se podía
  seguir. Ahora el 0317 (el vacío) no tiene pared del fondo ni urinario y es el paso. El objetivo de esa sala dice: «Los
  baños tapan el fondo. El 0317, el vacío, no tiene pared: entra en él y sigue». Detrás de los baños: «la puerta del
  núcleo, al centro».
- **Geografía:** la mesa de la maqueta dejaba 0,9 m por lado. Ahora mide 6 m y deja 1,5 m.
- **Probado caminando de verdad, sin teletransporte** (toma `r9_entero` de la prueba): de la entrada al núcleo.
- **Lección:** las pruebas de R9 se teletransportaban de sala en sala y nunca detectaron el bloqueo. Toda zona nueva
  hay que recorrerla caminando.

## Texturas en WebP (Claude Code, PC 1, 29-11-2026)
- **Qué cambió:** las 51 texturas PNG de `public/assets/` pasaron a WebP (calidad 84, con alfa donde la había):
  4.141 KB → 686 KB. El juego construido baja de 8,8 MB a 5,4 MB.
- **Originales:** los PNG quedaron en `fuentes/texturas/` y no se publican.
- **Cómo rehacerlo:** `python herramientas/texturas.py` convierte cualquier PNG nuevo que se deje en `public/assets/`.
  `textura()` en `ps1.js` carga `.webp`.
- **Probado:** capturas de antes y después (el muro de la sombra y el baño) sin diferencia visible; la misión completa y
  `npm test` pasan.
- **Quedó fuera a pedido del propietario:** las calcomanías y la luz pintada en los vértices.

## Sin la expansión de La Estrella (Claude Code, PC 1, 30-11-2026) · intervención sustractiva pedida por el propietario
- **Respaldo:** la rama `respaldo/antes-de-quitar-llolleo` y la etiqueta `checkpoint-antes-quitar-llolleo` (en GitHub).
- **Qué se quitó** (todo lo que estaba al oeste y al sur del casco):
  - Plaza La Estrella con sus calles radiales y la costanera;
  - las casas radiales y Los Geranios;
  - el paradero y el colectivo;
  - la ex estación;
  - el estero oeste con su puente;
  - Ojos de Mar y el Mirador del Maipo;
  - postes, cables y faroles de esas calles;
  - los «pasajes falsos»;
  - el terreno y la extensión del suelo;
  - la orilla de tierra de `costura.js` y los charcos de esas calles.

  Se borró `src/llolleo-topologia.js`.
- **Qué se quedó** en `src/llolleo.js` (122 líneas, antes 258). Es lo que estaba dentro del casco o en el horizonte:
  - los letreros (Kumon, Almacén Los Aromos, Llolleo · Pan y abarrotes, Divina Providencia ×2);
  - las palmeras y bancas de la plaza central;
  - el registro de Kumon;
  - las grúas del puerto en el horizonte;
  - el ciclo de sonidos lejanos (puerto, tren y perros más allá de los muros).
- **El casco se cierra** con muros al oeste y al sur, iguales a los del norte y el este (`ciudad.js`). El plano muestra
  el casco centrado y con los cuatro muros.
- **«Alguien te esperaba»:** se fueron con el sector el teléfono de La Estrella, el cartel de Los Aromos, el libro de la
  estación, el hombre del estero, el agua de Ojos de Mar y el letrero de Los Geranios. Ninguno era necesario para
  avanzar. Queda el cuaderno frente a Kumon. Las inconsistencias de los interiores siguen y la cena del departamento
  sigue alcanzable. Las voces t01 y q10 (el teléfono) se borraron por quedar sin uso; el manifiesto tiene 56 líneas.
- **Referencias limpiadas:**
  - pensamientos de lugares que ya no existen (`conciencia.js`);
  - zonas de color del oeste (`paletas.js`);
  - lechos de sonido: el agua pasa al canal del casco (`audio.js`);
  - el dibujo de Llolleo en `plano.js`.
- **Sin tocar:** la radio y la narrativa. Las emisoras todavía nombran Llolleo y «Alguien te esperaba a cenar».
- **Probado:**
  - caminar contra el borde oeste, el oeste por el canal, el sur y la esquina: el jugador queda dentro;
  - la misión completa y la captura;
  - R9 caminando, de la entrada al núcleo;
  - la partida con mando simulado y los acontecimientos (doble, micro, farol, cine);
  - `npm test` pasa 4 de 4.
- **Rendimiento** (llamadas de dibujo por cuadro): centro del casco 414 → 391, mirando al oeste 343 → 124, mirando al
  sur 85 → 75. El juego construido pesa 5,3 MB (antes 5,4).
- **Capturas:** `capturas/mapa-antes/` y `capturas/mapa-despues/`.
- **Pendiente** (la próxima etapa la propone el propietario): reorganizar la geometría del casco y, si se quiere,
  reubicar las pistas perdidas.

## La radio en el centro (implementado) (Claude Code, PC 1, 30-11-2026) · ver docs/GUION_RADIO.md
- **`emisoras.js`, reescrito:**
  - señal según el lugar (`senal`): 31.7 en el baño y la pieza 12; 94.3 junto al canal, en las cabinas y en los
    pasillos; 13.9 en el portón, el sanatorio y R9; 77.3 en el baño; 66.0 en las cabinas;
  - la frase llega tapada con ▒ y se limpia al afinar con buena señal (`tapar`);
  - la voz grabada sólo suena con la frase limpia;
  - libreta de frecuencias (`conocidas`, `anotar`, `anotarDesdeTexto`): cualquier texto del HUD que diga un número de
    emisora lo anota (la tapa de la radio, el afiche de 94.3, la ficha con 13.9, la sangre con 71.3); oír una emisora
    limpia por primera vez también la anota;
  - sólo las emisoras anotadas se marcan en el dial y atraen la aguja (a menos de 0,2);
  - las líneas son las del guion, por capítulo.
- **Dial** (`main.js`, `leerTeclas`): lento cerca de una emisora para poder afinar.
- **Apagar la radio:** C, o LB + RB en el mando. El HUD dice «APAGADA».
- **31.7 en la calle** acelera a la sombra.
- **Al recogerla:** la radio queda en 101.7 y la tapa dice 31.7.
- **Portón:** ya no se abre solo con los tres recuerdos. Hay que sintonizar 13.9 frente a él («Acceso autorizado»).
  Salida si se traba: a los 150 s se abre igual. `portonAutorizado` lo mantiene abierto tras una captura.
- **Ficha del sanatorio:** «Control continuo: canal 13.9». El objetivo del piso 2 dice que en 31.7 se oye respirar
  junto a la pieza 12.
- **Núcleo** (`r9.js`):
  - «transmitir «sí» por 13.9»;
  - «apagar la radio y callar»; además, apagar la radio con C durante 1,5 s en el núcleo también es callar.
- **`telefonos.js`, reescrito:** tres llamadas con guion.
  - pasaje: la mujer, que anota 94.3;
  - puente: el anterior; en el vidrio está rayado 66.0;
  - portón: la mujer, con los tres recuerdos.

  Panel `#llamada` con dos frases y el silencio (1, 2, 3; o cruceta y A). Mientras dura, el juego se detiene. Se
  cuentan `juego.silencios`, `juego.respuestas` y `juego.perdidas`. Una llamada perdida despierta a la sombra y queda
  en la pausa.
- **Textos del guion** en `conciencia.js` (sueltos, despertar, cuerpo, hechos), `comienzo.js`, `mision.js`, `r9.js`
  (salas, ficha completa con «módulos culturales», núcleo) y los finales.
- **`mando.js`:** `menuVisible` recorre todos los `.panel-final` (la llamada y el epílogo).
- **Probado:**
  - toma `radio`: recoger la radio; tapado y limpio según el lugar y la afinación; la libreta; la llamada con
    silencio; el portón que no se abre sin 13.9 y sí con 13.9; 77.3 en el baño; apagar; callar en el núcleo
    apagando la radio;
  - la misión completa (sintonizando 71.3 con Z), la captura, R9 caminando y los tres caminos del núcleo;
  - la partida con mando simulado; `npm test` pasa 4 de 4.
- **Sin probar:** cómo se siente afinar con un mando físico, y si 150 s es buen tiempo para la salida del portón.
- **Pendiente:**
  - verificar las citas contra el texto original (sección 3 de GUION_RADIO.md);
  - grabar las voces nuevas cuando se aprueben;
  - el rayado «0316 estuvo aquí» en el baño.

## Pistas en vez de puertas que se abren solas · afinar más fácil (Claude Code, PC 1, 30-11-2026)
- **Portón** (decisión del propietario): ya no se abre solo a los 150 s. Mientras estás a menos de 30 m sin lograrlo,
  llegan cuatro pistas, cada vez más claras (20, 45, 75 y 110 s; `juego.pistaPorton`). La segunda anota 13.9 en la
  libreta. Si la radio está apagada, avisa. «MANTENCIÓN · CANAL 13.9» está pintado con spray junto al portón
  (`ciudad.js`). `guia.js` no da pistas en ese tramo.
- **Afinar más fácil:**
  - la emisora se reconoce a ±0,55;
  - queda limpia a ±0,2 y se ensucia hasta ±0,55;
  - la zona lenta del dial es de ±0,7 a 3 unidades por segundo (antes ±0,9 a 1,6);
  - al soltar, la aguja se asienta en las frecuencias anotadas desde 0,6 y en las demás desde 0,35.
- **Probado:** toma `porton_pistas` (el portón sigue cerrado a los 160 s; las cuatro pistas llegan en orden; soltar en
  14.35 se asienta en 13.9 y abre; soltar en 77.6 se asienta en 77.3); captura del letrero; misión, captura, radio y
  mando simulado; `npm test` pasa 4 de 4.
- **Voces:** el propietario decidió seguir sólo con subtítulos por ahora. No se graba nada en HeyGen.

## El cuaderno del protagonista y la historia completa (Claude Code, PC 1, 01-12-2026) · docs/PLAN_CUADERNO.md
**Qué se hizo**
- **La historia principal es la lista del cuaderno.** Pasa por todos los lugares optativos y de relato (ver el plan
  y la biblia, sección 3b).
- **El cuaderno se abre con J**, aparte del plano (Tab). Se lee de a una página, que se pasa hacia el lado.
- **Los finales los decide la última hoja.**

**Archivos**
- `src/cuaderno.js`: la lista (LINEAS), las hojas sueltas, `resolverFinal` y el HTML de las páginas, la nota, la ficha y
  la última hoja. No toca el DOM; lo prueba `tests/cuaderno.test.js`.
- `src/historia.js`:
  - qué se cumple, adónde lleva cada línea y qué piensa si se pierde;
  - qué deja pasar: la sombra, la columna, la mancha del baño y el portón;
  - los enganches a los lugares, el metro (66.0), la nota, la ficha y la última hoja.
- `src/papeles.js`: los papeles que se leen con el juego detenido (`juego.enPapel`).
- `src/papel.css`: el diseño del papel. Letras Kalam (OFL) y Special Elite (Apache 2.0), de `@fontsource` con versión
  fija; suman unos 97 KB.
- `mision.js`, `sanatorio.js` y `r9.js` reciben lo que la historia deja pasar (`permite`, `sabeNumero`, `ultimaHoja`).
- Los teléfonos avisan cuando una llamada termina.

**Probado** en Chrome sin interfaz:
- las tomas `r1`, `r2`, `r3`, `finales`, `papel`, `paginas`, `porton_pistas` y el mando simulado (`probar_f6.mjs`);
- `npm test`: 9 de 9.

La toma vieja `mision` ya no sirve: la sombra ahora espera a la casa. La reemplazan `r1`, `r2` y `r3`.

**Pendiente**
- Revisar en un juego real cuánto alarga la partida.
- Las iniciales del reloj son «R. M.», borrosas.

## Cabos sueltos de la historia (Claude Code, PC 1, 01-12-2026) · lo pidió el propietario: «más coherencia y profundidad»
El detalle está en `docs/STORY_BIBLE.md`, secciones 3b (puntos 5 a 9) y 4. Lo que cambió:

1. **La primera llamada.** La cabina de la mujer está en la plaza del baño y suena apenas sale con la radio
   (`telefonos.js`). Si no contesta, no hay castigo: vuelve a llamar a los 40 s. Al contestar, el cuaderno anota «pan —
   me lo guardó ella».
2. **La foto en R9.** En la línea de producción hay una bandeja de MOLDES (`r9.js`). La pantalla del núcleo dice si el
   molde fue recibido. Para arrancar la lista hacen falta las siete hojas y la foto.
3. **La foto en la noche siguiente.** La foto se la dejas al que viene, o vuelve detrás del candado:
   `objetos.js` agrega `puerta.cerrar()`, y `historia.reiniciar('final')` decide cuál de las dos.
4. **Las líneas a máquina.** Al abrirse el portón aparecen tres líneas opcionales (`cuaderno.js`: `maquina`). Lo que hace
   en vez de obedecer se anota a lápiz (`cuaderno.anotar`).
5. **Las pruebas del director.** Avisan (`director-terror.js`: `alPrueba`) y quedan en «lo que no cuadra».
6. **Capítulos y radio.** Hay 8 capítulos que siguen la lista (`conciencia.js`, `conciencia.conectar({ historia })`), y
   la radio cambió por capítulo (ver `docs/GUION_RADIO.md`).

**Probado** en Chrome sin interfaz:
- la toma `cabos` (la llamada, el castigo, la segunda llamada, la nota del pan, la prueba del eco, los capítulos, la
  bandeja, la última hoja con y sin foto, y la noche siguiente con y sin la foto del anterior);
- `r1`, `r2`, `r3` y `finales`;
- `npm test`: 9 de 9.

## La radio en cada escena (Claude Code, PC 1, 01-12-2026) · las cinco primeras de `docs/IDEAS_ESCENAS.md`
1. **31.8, «un minuto después», es la llave final.** Las siete hojas de 0316 están en los lugares que no tenían función;
   en 77.3 la señal crece cerca de cada una. Con las siete, el cuaderno anota 31.8. Sintonizada en el núcleo de R9 da
   RECHAZO DEL PROTOCOLO, en lugar de «arrancar la lista».
2. **La tinta de 31.7** (`historia.js`, `tinta()`). El dibujo del depto y la letra a lápiz de la lápida sólo se ven en
   31.7.
3. **El teléfono del puente pide oír 71.3** (`telefonos.js`, estado `pide`).
4. **El metro ya no baja solo a 66.0.** Se sintoniza a mano, con pistas a los 8, 22 y 40 s (`historia.js`, `enElMetro`).
5. **El columpio hay que empujarlo** (E tres veces) con 71.3 puesta (`lugares.js`).

## El sanatorio turbulento y los televidentes (Claude Code, PC 1, 01-12-2026) · `src/sanatorio-terror.js`, `src/televidentes.js`
El propietario pidió:
- cortes de luz y uso de linterna en el sanatorio;
- una pieza con camas y pacientes en el techo;
- cuerpos incompletos que reaccionan a la luz;
- habitantes que dependen de los televisores.

Todo sin subir el peso ni bajar el rendimiento, y con la oscuridad legible.

**Qué hay:**
- **Turbulencia** (`sanatorio-terror.js`).
  - Frecuencia: cada 25 a 45 s, un episodio. Siguen un orden fijo que nunca pone dos cortes seguidos: parpadeo, corte,
    temblor, corte, parpadeo, corte.
  - El corte avisa con 1,3 s de parpadeo y chisporroteo. Dura entre 5 y 8 s. Suena un relé al cortarse y otro al volver,
    y late un corazón.
  - El primer corte dice qué hacer: «Enciende la linterna: F (X en el mando). Vuelve en unos segundos».
  - Nunca hay cortes durante la persecución de la que gatea.
  - Qué se apaga: las luces del piso, la de la escalera y la tele de la sala bajan con `luz`. `main.js` deja la luz general
    (hemi y ambiente) en un 30 %.
  - Queda una penumbra que se lee: el letrero del piso y la marca roja siguen a la vista.
- **Camas en el techo** (piso 1, dormitorio).
  - Son tres, y se arman en el lote de `sanatorio.js` con la misma madera y la misma sábana que las del piso. No agregan
    llamadas de dibujo.
  - Hay dos pacientes boca abajo. Si la linterna alumbra a uno 1,2 s, se descuelga y queda colgando de los pies, con la
    cara a la altura de la tuya, y gira para seguirte.
  - El otro paciente te sigue con la cabeza.
  - Después de cada corte, uno se cambia de cama y el otro se cuelga o se acuesta.
- **La sábana** (planta baja, pasillo, x −11): una figura bajo una sábana, en una silla.
  - Con luz no se mueve.
  - A oscuras avanza 1,2 m arrastrando la silla, hasta cuatro veces.
  - Si la alumbras 3 s, gira la cabeza; cuando le quitas la luz, chirría.
- **El sin cara** (piso 2, pasillo, x 6): le falta el brazo izquierdo y la cara es una placa lisa.
  - Con la linterna se tapa la cara y se da vuelta.
  - A oscuras te mira y da pasos.
  - En los cortes desaparece y vuelve hasta 2,2 m más cerca, pero nunca a menos de 3,5 m.
- **Ninguno bloquea el paso.** Si llegas a tocarlos (a 1,1 o 1,2 m), ya no están, y vuelven en el próximo corte.
- **El de la tele** (planta baja, sala de espera): está de rodillas, con las manos en la pantalla.
  - En un corte se levanta, golpea la tele («¡Vuelve! ¡Vuelve!», en subtítulo) y te mira.
  - Hay una interacción nueva: «mirar al que mira la tele».
- **El de la vitrina** (`televidentes.js`): está pegado al vidrio y tapa la ranura del casete.
  - La pista ya estaba en el juego: «una radio vieja sintonizada en 94.3».
  - Con 94.3 a menos de 14 m, las pantallas se llenan de nieve (`matCCTV`, uniform `corte`). Él entra en pánico y se va a
    un televisor chico sobre un cajón, que también te muestra en vivo.
  - Mientras siga pegado, el casete no entra. El objetivo y la tercera pista explican qué hacer (`juego.teleBloqueada`).

**Qué se reutilizó:**
- la malla del protagonista (`crearCuerpo3d`), para los pacientes, el sin cara y los dos televidentes;
- las cuatro luces del sanatorio: no hay luces nuevas;
- la madera y la sábana de las camas;
- el filtro de cámara de vigilancia de la vitrina;
- los sonidos `crujido`, `tecla`, `golpe`, `latido`, `golpes`, `arrastre`, `pasoEn`, `susurro` y `chirrido`;
- la textura `t_puerta`, para el cajón.

**Qué se añadió:**
- dos módulos, `sanatorio-terror.js` y `televidentes.js`;
- cajas sin textura: la sábana, el cajón y el televisor chico;
- un parámetro de shader (`corte`).

No se agregó ningún archivo de imagen, sonido ni modelo.

**Costo** (toma `rend`, Chrome sin interfaz a 1280×720):

| Lugar | Llamadas de dibujo | Triángulos |
|---|---|---|
| Sanatorio, planta baja | 67 → 71 | 46.717 → 47.043 |
| Sanatorio, piso 1 (dormitorio) | 39 → 37 | 33.171 → 59.796 (los dos pacientes) |
| Sanatorio, piso 2 (pasillo) | 99 → 102 | 60.227 → 73.607 (el sin cara) |
| Vitrina | 243 → 239 | 109.096 → 126.067 (el hombre, también en la imagen en vivo) |

- **Tiempo por cuadro:** en Chrome sin interfaz el dibujo lo hace el procesador, y el tiempo varía entre corridas (de 2 a
  4 ms en el sanatorio y de 6 a 12 ms en la vitrina). La diferencia queda dentro de ese ruido.
- **Peso del JS:** de 1.259 a 1.273 KB (14 KB más). Comprimido, de 373 a 378 KB.
- **Para no pagar por lo que no se ve,** cada cuerpo del sanatorio se dibuja sólo en su piso.

**Probado** en Chrome sin interfaz:
- la toma `terror`:
  - los cortes, con y sin linterna;
  - la sábana que avanza;
  - el de la tele;
  - el paciente que se descuelga;
  - el sin cara que se tapa y que vuelve más cerca tras el corte;
  - el ciclo natural: cinco episodios en 3 min, ninguno durante la persecución;
- la toma `techo`;
- la toma `vitrina`: el bloqueo, 94.3, el pánico, el cajón, el casete y el reinicio;
- el recorrido `cuaderno`, `r1`, `r2`, `r3` y `finales`. Se cambió `r3` para que sintonice 94.3 en la vitrina.

**Para después:**
- **Malla más liviana para los extras.** Los cuerpos usan la malla completa del protagonista, unos 13 mil triángulos cada
  uno; una versión simplificada ahorraría la mitad.
- **Mirar hacia arriba.** La cámara casi no sube (`pitchCam` −0,15), así que los pacientes del techo no se ven bien si
  estás justo debajo. Si se quiere usar más el techo, se puede abrir ese límite sólo bajo techo.
- **Voces.** Los gritos son subtítulos. Si se graban voces, «¡Vuelve!» y «¡Me estaba viendo!» son buenos candidatos.
- **Huellas.** La sábana y el sin cara podrían dejar marcas en el piso que muestren por dónde pasaron.
- **La noche siguiente.** En la vitrina, el hombre podría no estar: sólo la tele chica, encendida, sobre el cajón.
- ~~**La sombra sigue cazando frente a la vitrina.**~~ Resuelto en la sección siguiente (la tregua).

## La sombra espera mientras miras · la cinemática del techo (Claude Code, PC 1, 01-12-2026)
El propietario pidió:
- que la sombra no alcance al jugador cuando está quieto en una escena donde hay que mirar;
- una cinemática mejor para los pacientes del techo.

**La tregua** (`main.js` la decide en cada cuadro, `sombra.js` la cumple con `s.tregua`):
- **Cuándo hay tregua.** El jugador lleva 0,4 s quieto y está cerca de algo que hay que mirar:
  - a menos de 12 m del destino del objetivo actual (`juego.destinoObj`);
  - a menos de 10 m de una hoja de 0316;
  - frente a la vitrina mientras el televidente siga ahí (`televidente.escena`).

  También hay tregua durante cualquier cinemática. Si la escena termina y el jugador sigue quieto (por ejemplo, leyendo
  lo que pasó en el muro de la sombra, cuando el objetivo ya apunta a otra parte), la tregua sigue
  (`juego.treguaQuieto`). Termina en cuanto se mueve.
- **Qué hace la sombra.**
  - No aparece y no ataca.
  - Si está a menos de 6 m, retrocede.
  - Se queda mirándote. El latido baja a la mitad.
- **Al moverte.** Vuelve a cazar, con 2 s de margen antes de poder embestir.
- **El aviso.** La primera vez, un subtítulo: «La sombra se detiene a mirarte mientras miras. Cuando te muevas, vuelve.»
- **Probado** (toma `tregua`):
  - 25 s quieto frente a la vitrina: la sombra se queda a 6 m;
  - 22 m más allá, quieto y lejos de toda escena, no hay tregua y la sombra vuelve a acercarse.

**La cinemática del techo** (`sanatorio-terror.js`, `cineTecho`, 8 s, se salta con Enter). La primera vez que entras al
dormitorio:
1. la cámara sube por encima de tu hombro y mira las tres camas del techo;
2. avanza bajo ellas hacia la cama del paciente; a los 3 s él se descuelga con un parpadeo de las luces;
3. baja hasta quedar frente a su cara, que cuelga a la altura de la tuya, y se queda ahí un momento.

Los subtítulos dicen que los del techo reaccionan a la linterna. Sólo se mueve la cámara: el paciente se descuelga
igual aunque saltes la cinemática. Probado en la toma `cinetecho`, con capturas de cada momento.

**Costo:** ninguno nuevo. No se agregan mallas ni luces; es lógica y cámara.

## El Departamento 317, siniestro (Claude Code, PC 1, 01-12-2026) · `src/depto317.js` · rama `feat/depto-siniestro`
El propietario pidió convertir el depto, «refugio doméstico o búsqueda de pistas», en lo siniestro de Freud: un block
chileno familiar que resulta ser una maqueta de memoria falsa. Su advertencia: el riesgo es el exceso de notas. Por eso
casi nada de esto se lee: se oye, se ve y se mueve.

**Qué hay:**
- **Pasillo, baño y dormitorio.**
  - Se entra por un hueco nuevo en el muro oeste del living (`pieza(..., hueco)` en `interiores.js`).
  - **El baño:** azulejos hasta media altura, tina con cortina, un espejo que no refleja, lavamanos y WC.
  - **El dormitorio:** cama matrimonial hecha, con un bulto del lado izquierdo; velador con lámpara; closet.
  - **Armado:** todo en un lote, con texturas que ya existían.
- **El calefont del pasillo.** Enciende la llama azul al entrar al pasillo, con el soplo del gas (`audio.llama`) y el agua
  que corre (`audio.chorro`). Se apaga cuando vuelves al living.
- **El citófono, junto a la puerta.** Cada 16 a 30 s suena tres veces (`audio.zumbador`) y la luz se prende.
  - Al contestar no hay nadie: se oye una tele con estática y una ampolleta que zumba, como las de acá.
  - La segunda vez, alguien levanta el citófono al mismo tiempo que tú.
- **Las fotos familiares,** en el living, el pasillo y sobre la cama, tienen las caras lijadas hasta el papel
  (`fotoLijada`). Se acabó la cara raspada en rojo, y el texto de «mirar las fotos» cambió.
- **La mesa y las sillas en fila.**
  - **Cuándo:** después de revisar el baño o el dormitorio, mientras no estás en el living y la cámara no mira hacia la
    mesa.
  - **Cómo quedan:** las tres sillas en fila india, la mesa al final con los platos alineados, todo mirando la puerta del
    pasillo, como una línea de montaje.
  - **Qué se oye:** el arrastre, a través del muro.
  - **Al volver:** al verlas, un susto y un latido, sin texto. «Mirar la mesa» dice: «Nadie las movió. Siempre
    estuvieron así».
  - **En la visita siguiente** vuelven a su lugar.
  - **La historia:** el punto donde se deja el cuaderno del niño (`P.mesa` en `historia.js`) es el mismo objeto que
    `mesaPos`, así que se mueve con la mesa.
- **La luz te sigue.** El depto tiene una sola luz. Ahora se va contigo de pieza en pieza, más baja fuera del living,
  como los focos del sanatorio. El living queda a oscuras cuando no estás, y ahí es donde se mueven las cosas. No se
  agregó ninguna luz.

**Qué se reutilizó:**
- las texturas `t_concreto`, `t_oxido`, `t_azulejo_hosp`, `t_damero`, `t_terciopelo` y `t_cortina`;
- la luz del depto;
- los sonidos `arrastre`, `chorro` y `latido`.

Para reacomodar los muebles sólo se cambian matrices: las sillas son un `InstancedMesh` de tres y la mesa una sola malla.

**Qué se añadió:**
- el módulo `depto317.js`;
- dos sonidos sintéticos en `audio.js` (`zumbador` y `llama`), sin archivos;
- la mesa y las sillas son de madera clara lisa, sin textura y con algo de luz propia: las texturas de madera del juego
  son oscuras y la fila no se leía.

**Costo** (toma `deptobase`, Chrome sin interfaz, mismos dos puntos en `main` y en la rama):

| Vista desde el living | Llamadas de dibujo | Triángulos |
|---|---|---|
| Hacia el noroeste (se ve el pasillo) | 35 → 47 | 13.739 → 14.300 |
| Hacia el comedor | 45 → 43 (la mesa pasó de 5 piezas a 1) | 13.835 → 14.159 |

**Probado:** toma `depto317`:
- el calefont al entrar al pasillo;
- la fila al volver del baño, con el susto;
- «mirar la mesa»;
- tres zumbidos del citófono y contestarlo;
- la visita siguiente, con todo en su lugar.

También la toma `sillas` (de cerca) y el recorrido `cuaderno`, `r1`, `r2`, `r3` y `finales`.

**Para después:**
- **Voz:** el soplo del calefont y el zumbido del citófono son sintéticos; con audífonos conviene escucharlos y ajustar.
- **Ocultar lo que no se ve:** el pasillo se ve oscuro hasta que entras (la luz te sigue). Si se quiere más legible, la
  ampolleta del baño podría encenderse sola cuando corre el agua.

## Cabinas a las que se entra y teléfonos que suenan menos (Claude, 01-12-2026) · rama `terror/cabinas` · lo pidió el propietario
«Que suene menos, más misterioso; cada teléfono, una cabina a la que hay que entrar; las voces nuevas, por ahora como subtítulo.»
- **De cuatro teléfonos a dos cabinas.** Quedan la de la plaza del baño y la del puente (corrida a x = 7,7, pegada a la
  esquina, para no tapar la boca del puente). Se quitaron la del portón y el teléfono viejo de la plaza central
  (`siniestro.js`: sonaba siempre, en cada vuelta, y decía «66.0» antes de tiempo). También salió de `examinar.js`,
  `plano.js` y `pistas.js`.
- **Tres llamadas, las mismas.** La mujer (plaza del baño), el anterior (puente) y la mujer otra vez, ahora también en
  el puente: se oye desde 30 m, o sea desde la salida norte del metro. `LLAMADAS[k].cabina` dice dónde suena cada una.
- **La cabina** (`telefonos.js`): 1,4 × 1,4 m, zócalo de chapa, tres vidrios, techo, puerta que cede al acercarse y se
  junta cuando estás al fondo. Sólo adentro aparece «E · contestar». Choques en fondo y lados (`bajo`: la cámara pasa).
  Una malla de chapa y una de vidrio por cabina (`crearLote`), más la puerta, el tubo y el 66.0 rayado (lienzo de
  128 × 64). Sin luces nuevas: el tubo y el vidrio brillan solos.
- **Suenan menos.** Un timbre cada 4,5 s (antes 2,2), con el volumen de la distancia real; sin cuenta en pantalla. El
  objetivo dice «Suena un teléfono en la cabina de la luz prendida. Hay que entrar para contestar». Si te atrapan, las
  llamadas ya oídas no vuelven a sonar; en una noche nueva, sí.
- **Llamada perdida.** La luz queda parpadeando lento; al levantar el auricular hay un mensaje grabado (una vez), que
  cuenta para la historia igual que contestar (`alTerminar(k, 'grabada')`; en `historia.js`, la primera vale como
  contestada). La sombra sale igual que antes con la segunda y la tercera.
- **Lo que contestas cuenta.** `saludo(k, hechas)`: el anterior y la mujer empiezan distinto según lo que le dijiste a
  ella en la primera llamada (o si no contestaste). Con dos silencios, el tercero tiene otra respuesta (`callado`).
  Frases nuevas sin voz grabada: salen como texto. Los finales no cambian.
- **Sonido.** `audio.cabina(dentro)`: adentro baja la lluvia fina y sube el tamborileo.
- **Medido** (Chrome sin tarjeta gráfica, mismos seis puntos antes y después): las llamadas de dibujo no cambian
  (780 → 780 y 426 → 434 en la plaza del baño; 160 → 155 y 229 → 228 en el puente; 139 → 138 y 149 → 160 en el portón).
  Código: 1.250,4 → 1.254,0 kB (comprimido, +1,5 kB). `npm test`: 12 de 12.
- **Pendiente.** `capturas.mjs recorrido` falla en su primer paso («recoger la radio») también en `main`, antes de este
  cambio: `verificar-recorrido.js` sigue el camino de antes del cuaderno. Las cabinas se probaron con un guion aparte
  (sonar, entrar, contestar, perder, grabado, choque y captura). Falta probar con mando y jugando de corrido.
- **Integración en `main` (Claude Code, PC 1, 01-12-2026).** El parche se hizo sobre `a943916`; `main` había sumado
  tres tandas. Se resolvieron a mano cuatro conflictos, sin cambiar ni quitar textos:
  - `telefonos.js`: el anterior sigue pidiendo oír 71.3 antes de hablar (tanda «la radio en cada escena»). Ahora se
    pide adentro de la cabina; mientras espera (estado `pide`) la luz queda prendida, no suena ni se pierde. Al
    abrir la llamada va primero lo que dice de la radio y después el saludo según lo que se le contestó a la mujer;
  - `main.js`: el objetivo nuevo del teléfono, con el objetivo del metro de esa tanda;
  - `siniestro.js`: sin el teléfono viejo, con el televidente de la vitrina;
  - este archivo: las secciones de las dos ramas, una tras otra.

## Rendimiento sin cambio visible (01-12-2026) · rama `perf/sin-cambio-visible` · ver `docs/RENDIMIENTO.md`
Luces de otras zonas escondidas por distancia, copias del protagonista tapadas por la niebla (`src/ahorro.js`), el
espejo del baño sólo si se ve y la que gatea se carga al subir al cerro. Integrado con una corrección (la niebla usa
la profundidad, no la distancia); las comparaciones de píxeles y las mediciones con tarjeta gráfica están en ese
documento.

## Obedecer o torcer (Claude Code, PC 1, 02-12-2026) · rama `feat/torcer-la-lista` · `docs/IDEAS_ESCENAS.md`, sección F
El propietario pidió más jugabilidad en las escenas que ya existen, con más coherencia narrativa. Se eligió una
columna para todo el juego y cinco escenas para empezar.

**La columna.** Cada parada se cumple como dice la lista (lo que espera R9) o a su manera.
- Lo torcido queda a lápiz en una página nueva del cuaderno, «Lo que hice yo» (`cuaderno.torcer`).
- La capilla pide confesarlo; lo confesado se tacha (`cuaderno.confesar`): «ya no es suyo».
- Lo que guarda aparece en la última hoja (`ultimaHojaHtml({ propio })`).
- 94.3 lo anuncia en el capítulo 1: «Lo único tuyo va a ser lo que hagas distinto de la lista».

**Las cinco:**
1. **El Kumon** (`historia.js`):
   - Con menos de 90 s de calle desde que tienes el cuaderno (`A_TIEMPO`), llegas a la hora: eso es lo torcido, porque
     la lista dice «NO LLEGAR TARDE OTRA VEZ».
   - Si llegas tarde, la línea queda con «otro llegó a la hora». Frente a la puerta, 101.7 es la profesora: se lo llevó
     un señor con abrigo verde.
   - Frente al Kumon, 66.0 son las sumas del niño. Lo arma `historia.radioLugar` → `emisoras` (`c.especial`).
2. **El cine:**
   - La película no tiene sonido. La primera vez no cuenta y el objetivo lo explica: «sintoniza 13.9 o 94.3».
   - En 13.9 se oye la versión de la institución («firma por su voluntad»); en 94.3, la del anterior («te trajeron
     dormido»).
   - Se elige cuál anotar: la de 94.3 es lo torcido, y la línea queda «No firmé: me trajeron».
   - Si no oye ninguna, la segunda vez cuenta igual: no bloquea.
3. **El metro** (`metro.js`, `subir()`): «subir al tren (la lista dice que no)».
   - Una cinemática de 7,6 s: desde el andén, cómo parte; desde la boca de un nicho, el faro que viene y el tren que
     pasa con los pasajeros teñidos de verde.
   - Te bajas al final del túnel.
   - No atropella mientras vas a bordo.
4. **El estudio de la radio:** se elige qué grabar.
   - «Ya voy para la casa. Guárdenme pan»: lo de la lista.
   - «Al que venga: llega a tiempo. Una vez»: lo torcido.
   - Callar: también lo torcido.
5. **Los nichos:** con la lápida leída, la radio toca una cinta.
   - La primera noche, la del anterior: «la lista no es tuya… lo único tuyo va a ser lo que hagas distinto».
   - Desde la segunda noche, la que grabaste tú (`juego.cintaGrabada` → `juego.cintaAnterior` en
     `historia.reiniciar('final')`).

**La capilla:**
- Muestra lo que tienes a lápiz y ofrece confesar una cosa, confesarlo todo, o callar.
- Callar queda como lo torcido: «En la capilla no confesé nada».
- Sin nada a lápiz, se comporta como antes.

**Probado:**
- la toma `torcer`, con capturas `tc01`…`tc08`: el Kumon tarde (101.7 y 66.0), el cine sin sonido y con 94.3, subir
  al tren y bajar al final, el micrófono, la lápida en la noche 1 y en la noche 2, la capilla, la página «Lo que hice
  yo» y la última hoja;
- el recorrido `cuaderno`, `r1`, `r2`, `r3` y `finales`, con los papeles nuevos elegidos;
- `npm test`: 17 de 17.

**Para después:** las otras seis escenas quedaron hechas en la sección siguiente.

## Obedecer o torcer, segunda tanda (Claude Code, PC 1, 02-12-2026) · rama `feat/torcer-2`
Las seis escenas que quedaban de la sección F de `docs/IDEAS_ESCENAS.md`. Usan lo que ya estaba cargado: una caja por
radio de la feria y cuatro rótulos en el archivo. No hay archivos nuevos pesados.

1. **La feria** (`lugares.js`, `historia.js`):
   - Cada puesto tiene ahora su radio en 31.7: una caja con luz roja.
   - La del puesto de las cabezas es la que no suena: pálida, sin luz y con el hueco de la perilla. La hoja 6 de 0316 la
     cuenta. Su posición está en `lugares.depurar.radioMuda`.
   - «mirar las radios» ya no da el reloj: la vendedora lo tapa con la mano y lo entrega ella. Eso es lo de la lista
     («hablarle a la vendedora»).
   - «abrir la radio que no suena» (prioridad 1, a 1,8 m) es lo torcido:
     - adentro está el reloj que escondió 0316, raspado «0316»;
     - marca 3:18 un segundo;
     - la línea de la lista queda con «lo saqué yo».
   - El pescado y las verduras tienen una pieza menos, para que no choquen con la radio.
2. **El columpio** (`historia.quieto`):
   - Después del tercer empujón, quedarse quieto 9 s con la radio en 71.3, a menos de 5 m.
   - El columpio sigue solo y el niño cuenta «…cuatro».
3. **La sombra** (`historia.quieto`):
   - Vale después de la escena (`mision.paso >= 2`) y sólo si el jugador ya se movió una vez.
   - Hay que mirar el muro de frente (la cámara contra la normal del muro), quieto, 10 s, a menos de 9 m.
   - La silueta da un paso al costado de 1,4 m, hacia donde no la tapas. Se pone de espaldas, brilla y vuelve a los 4 s.
   - `historia.actualizar` ahora recibe la cámara (`main.js`).
   - `juego.escenaPropia` vale para el columpio y para la sombra: ahí también espera la sombra que persigue (`enEscena`
     en `main.js`).
4. **El archivo** (`sanatorio.js`):
   - Los cuatro archivadores llevan su número.
   - Sin el número de la lista, «buscar tu ficha» dice que no sabes cuál es la tuya. Con el número aparece «abrir el
     archivador 1…4».
   - El 3 da la ficha, como antes.
   - El 1 y el 2 guardan fichas de otras copias. En la 0213: «llegó a la hora al Kumon» y, debajo, «corregido».
   - El 4 guarda las fichas en blanco de los que vienen. Leerlas es lo torcido (`ctx.torcer` → `historia.torcer`, que
     ahora se exporta).
   - En el archivo, 66.0 lee «Archivador tres. Cajón diecisiete» (`historia.radioLugar`, `ARCHIVO_66`). El objetivo
     también lo dice.
5. **El candado** (`historia.js`, que engancha la acción de la puerta de `examinar.js`):
   - Al abrirlo con la llave aparece un papel con dos opciones:
     - «Sacar la foto»;
     - «Apagar las radios primero, una por una»: suenan seis clics, una voz de mujer dice tu nombre a medias («R…») y
       después sale la foto.
   - La tercera noche, cuando la puerta se abre sola, todo sigue como antes.
6. **La vieja** (`historia.js`):
   - Con la radio en 94.3, al mostrarle la foto dice «Te llamabas R…».
   - Sin 94.3, al final murmura «noventa y…».
   - Con 94.3 puesta aparece «mostrarle la foto otra vez». Sólo se ve mientras la radio está en 94.3, para no tapar
     «tocarle el hombro».

**Probado:**
- la toma `torcer2`, con capturas `tc2_01`…`tc2_07`: las seis escenas y la página «Lo que hice yo» con las seis líneas;
- el recorrido `cuaderno`, `r1`, `r2`, `r3` y `finales`:
  - en `r1`, el reloj lo da la vendedora;
  - en `r2`, la ficha sale del archivador 3;
  - en `r3`, aparece el papel del candado;
- `npm test`: 17 de 17;
- `npm run build`.

**Para después:** probar a mano si los desvíos se descubren sin la toma. La radio muda y el archivo tienen pista
escrita; el columpio y la sombra, sólo la frase de la lista.
