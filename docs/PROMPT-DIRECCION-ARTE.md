# Prompt · Dirección de arte y ciudad integrada (adaptado al juego real, 28-11-2026)

Actúa como director de arte, diseñador narrativo y desarrollador senior de **La frecuencia muerta · 03:17**, un juego
de terror psicológico PS1 hecho con **Three.js 0.187 + Vite**, publicado en Vercel desde la rama `main` del repositorio
`dojedacifuentes/frecuencia-maldita`. No partes de cero: hay un juego jugable de punta a punta. Tu trabajo es
**darle identidad visual y unir la ciudad**, sin romper nada, sin volverlo lento y sin volverlo aburrido.

## 0. Antes de tocar nada
1. `git fetch` y trabaja en una rama propia (`arte/<fase>`). **Sólo una herramienta publica en `main`**; avisa en
   `docs/HANDOFF.md` qué rama usas.
2. Lee `README.md`, `docs/HANDOFF.md` y `AUDITORIA-LLOLLEO.md`.
3. Comprueba que todo pasa **antes** de cambiar algo, y vuelve a comprobarlo al final de cada fase:
   - `npm test` y `npm run build`;
   - `node herramientas/capturas.mjs recorrido`: debe terminar en un desenlace;
   - la medición de rendimiento del punto 3.

## 1. Lo que ya existe y no se toca
- **La historia jugable** (`mision.js`): radio → sombra en el muro (71.3) → sanatorio (ficha, pieza 12, huida de la
  que gatea) → orinar en el baño → portón R9 → fiesta → pasillos → tres desenlaces (`director-terror.js`). Si te
  atrapan, no se pierde lo recordado.
- **Los anclajes**: las coordenadas del baño, la sombra, la boca del cerro, el portón, el cerro (`cerro.js`), el
  sanatorio (`sanatorio.js`), el metro y los interiores. Tampoco los ids, ni las interacciones «E · …», el plano, el
  objetivo de arriba, las columnas de luz roja, el mando de Xbox, la pantalla completa ni el protagonista 3D con su
  daño y su vómito.
- **Lo que mantiene el juego fluido**:
  - `lote.js`: `crearLote` y `juntarQuietas` juntan las piezas quietas;
  - las mallas de copias (InstancedMesh) de ratas, faroles, basura, procesión, palmeras y rejas;
  - las paredes que sangran, todas con un solo material (`sangre.js`);
  - los sectores de Llolleo (`llolleo.js`), que se esconden lejos del jugador.

## 2. Presupuesto de rendimiento (obligatorio)
Medido con Chrome en un PC con gráfica integrada (`medir.mjs` o `renderer.info`):

| | Máximo |
|---|---|
| Piezas dibujadas por cuadro (ciudad, cualquier vista) | **400** (hoy ~370–540) |
| Triángulos por cuadro | **200.000** |
| Tiempo por cuadro | **8 ms** en la ciudad, 4 ms en interiores |
| Luces reales | Las que hay: 6 de calle que se mueven, más las fijas de cada zona. **Ninguna nueva**: los brillos se fingen con materiales que brillan solos |
| Sombras proyectadas, bloom, SSAO, reflejos | **Ninguno** |
| Efecto de pantalla | **Una sola pasada** (ampliar el shader de `ps1.js`, no agregar otro) |
| Peso total publicado | **+3 MB como máximo** por fase (hoy 7,1 MB). Texturas de 64–256 px; modelos de menos de 1 MB |

Reglas:
- Todo lo quieto se agrega con `crearLote` o `juntarQuietas`, y lo repetido con InstancedMesh.
- Lo que se mueve se pasa en «excepto».
- Nada que se mueva por cuadro con miles de vértices en JavaScript.
- Si una fase supera el presupuesto, se arregla antes de seguir.

## 3. Cómo medir
- **Piezas y triángulos**: envolver `renderer.renderBufferDirect` y contar las llamadas, o leer `renderer.info`
  tras `__juego.avanzar(1/30)`. Medir en estos cinco puntos:
  - la salida del baño;
  - la calle central mirando al norte;
  - Plaza La Estrella;
  - la ex estación;
  - el patio del sanatorio.
- **Prueba de punta a punta**: `capturas.mjs recorrido`.
- **Capturas antes y después** de cada fase, del mismo punto y con la misma cámara.

## 4. Paletas por zona (se aplican con la luz, no repintando todo)
Usa estas paletas, de la propietaria. Proporción: 60 % dominante, 30 % secundario y 10 % acentos.

| Zona | Dónde está en el juego | Colores |
|---|---|---|
| Llolleo residencial nocturno | casco antiguo y barrios del poniente | #1A2A33 #3E5A5C #6F8F8D #C68A47 #D9C7A2 |
| Plaza La Estrella | radio de ~30 m alrededor de (-88, 27) | #20352F #4C6A5B #B6A27A #D8BE83 #6E7F87 |
| Sanatorio | `sanatorio`, y el patio del `cerro` | #536B5E #6F7D64 #8D8A80 #C9C1AA #8E5B4D |
| Estación y borde ferroviario | ex estación (-110, -19), camino a la estación | #263847 #516575 #7D868C #B9703E #D6A15B |
| Humedal / estero | estero El Sauce, Ojos de Mar, borde de las lagunas | #1C3941 #45676A #92A1A1 #C7D1CC #7FA8AA |
| Fábrica R9 | `fiesta`, `pasillos`, la sala de tuberías R9 | #23242B #4A4A52 #6A554C #8F4B3D #D48A58 |
| Anomalía / 31.7 | **no es un lugar**: contamina las demás | #2A2238 #4A395C #7A5E80 #B27A8D #D2B1A7 |

Cómo se implementa (un archivo nuevo, `paletas.js`):
- **Un perfil por zona**: color y densidad de la niebla, cielo, luz hemisférica (cielo y suelo), luz ambiente, color de
  la luz de calle, y un «grado» para el shader: tinte de sombras, tinte de luces, saturación y contraste.
- **El perfil se calcula cada cuadro**: en la ciudad, mezclando por distancia a los hitos de
  `llolleo-topologia.js`, con transiciones suaves de 15–25 m y nunca cortes. En las demás zonas, por `juego.zona`.
  Reemplaza los colores fijos de `NIEBLAS` en `main.js`, sin cambiar cómo se controla la densidad.
- **El grado de color va dentro del mismo shader de `ps1.js`**, junto con:
  - el color reducido a 15 bits con tramado ordenado de 4×4, **suave** (que no parezca ruido);
  - la imagen interna a **854×480** con escalado sin suavizar, como una consola de la época. También alivia la
    tarjeta de video.
- **La anomalía violeta es contaminación**, no decoración. Sube sólo con estados de la historia:
  - la radio en 31.7 (`juego.modo317`);
  - los recuerdos que llevas (`halladas`);
  - el momento en que habla la sombra;
  - la pieza 12;
  - la persecución;
  - el final.

  Como máximo, un 35 % de mezcla y en pulsos de 2 a 8 segundos. Al pasar el momento, el color vuelve a su zona. Una
  ondulación espacial leve sólo cuando la historia la justifica; nada de «glitch» gratuito.
- **Ni muy oscuro ni muy saturado.** El jugador tiene que poder leer siempre el piso, los bordes y la columna de luz
  roja. Antes de dar por buena una paleta, compárala de día de pantalla (brillo medio).

## 5. Una sola ciudad (integración orgánica)
Hoy el casco es una grilla de 5×5 manzanas y Llolleo es radial: se nota la costura. Hay que unirlos sin mover los
anclajes:
- **Bordes que se ablandan.** En la fila y la columna de manzanas del borde: casas bajas con antejardín, reja y
  techo de zinc, sitios eriazos, pasajes en diagonal que cortan la manzana y sitios con muros a medio caer. Las
  manzanas del centro conservan su altura.
- **Calles que siguen.** Las calles de la grilla se prolongan y se curvan hasta empalmar con Los Aromos, Diego
  Portales y el anillo de La Estrella (las polilíneas de `VIAS`). La vereda y la solera de la grilla continúan en
  las calles nuevas. Ningún muro o fila de nichos debe cortar el paso: si hoy lo hace, se abre un hueco o se rodea.
- **Un solo vocabulario.** Los mismos postes con cables, faroles, rejas, palmeras, zinc, basura, ratas y arañas a
  ambos lados de la costura (reusando las mallas de copias). El horizonte del puerto y el cerro con el sanatorio se
  ven desde los dos lados.
- **Un solo suelo.** El asfalto del casco pasa a ser pavimento húmedo con charcos, y en las orillas se vuelve tierra
  y pasto. Sin un borde recto donde cambia el material.
- **El plano lo confirma.** Si en el plano se ve un cuadrado pegado a una estrella, todavía no está integrado.

## 6. Que no se vuelva aburrido (ritmo)
- **Nunca más de 20–25 segundos caminando sin algo**: una rareza que se pueda mirar con E, un sonido localizado, un
  bicho, una frase en un muro o un cambio de luz. En las zonas nuevas, como guía: un punto de interés cada 40–60 m.
- **Siempre se sabe adónde ir.** Cada meta se ve en el mundo (la columna de luz) y en el objetivo de arriba. Lo
  opcional se ve distinto y nunca bloquea.
- **Tensión y respiro alternados.** Después de un susto fuerte, unos 30 segundos de calma bella. Nada de sustos
  seguidos.
- **Escenas breves**: las que quitan el control duran 8 segundos como máximo (la sombra y el vómito ya cumplen).
- **Cada zona nueva necesita su verbo**: sintonizar, esconderse, mirar o no mirar, seguir un sonido, recordar un
  camino. Que no sea sólo «caminar hasta la luz».
- **Distancias cortas.** Si un tramo obligatorio pasa de unos 90 m sin nada, o se acorta o se llena.

## 7. Terror pesadillesco que sirve a la historia
Prioriza las escenas baratas de hacer y con mucho significado. Cada una debe decir que el baño, el sanatorio y R9
son un mismo sistema:

| Escena | Cuándo | Cómo, sin costo |
|---|---|---|
| La calle que regresa | Después del recuerdo 1, al ir al cerro | Al cruzar cierto tramo, el jugador vuelve a la entrada de Plaza La Estrella con un fundido de 0,3 s. Una vez, y el objetivo lo nombra |
| La radio que anticipa | Antes de la pieza 12 y del portón | La radio dice lo que va a pasar 3 s antes («vas a abrir los ojos») |
| Las ventanas que cambian | Cada vuelta | Las ventanas encendidas cambian de lugar (las de los edificios ya están en lotes; se cambia sólo el color de los vértices) |
| La foto donde ya estás | Kiosco de diarios, afiches, la foto | Un afiche muestra al protagonista de espaldas, en el lugar donde está parado |
| Pasillos que recuerdan | Sanatorio | Cada vez que pasa por un pasillo, en el suelo aparecen sus propias huellas de la vuelta anterior |
| La ciudad que se duplica | Mirador del Maipo y patio del sanatorio | Al mirar la ciudad en 31.7, se ve otra copia de la ciudad a lo lejos: la misma malla, reflejada y en violeta |

Cada escena con esa tabla en el README: cuándo pasa, qué significa y qué la activa.

## 8. Coherencia de la historia (lo que ve el jugador)
1. **Llolleo parece real, sólo detenido.** Al comienzo y en el recuerdo 1 se ve bello y húmedo, con poca anomalía.
2. **La frecuencia altera la percepción.** Desde 71.3, la calle que regresa, la radio que anticipa y el primer
   violeta.
3. **El sanatorio revela que ya estuvo ahí.** La ficha, la pieza 12, los pasillos con sus huellas.
4. **R9 une el bucle.** La fiesta, la sala de tuberías y las copias del protagonista.
5. **Morir no reinicia: continúa la fabricación.** Cada vuelta deja huellas (el baño se pudre, el cuerpo se daña, las
   ventanas cambian, crece la anomalía). El final secreto se queda en 03:18.

## 9. Fases (cada una se publica sola y deja el juego mejor)
- **Fase 1 · Pieza piloto.** `paletas.js` y el shader con grado, tramado y 854×480, aplicados a cuatro vistas:
  - una calle residencial;
  - Plaza La Estrella;
  - la llegada al sanatorio;
  - el estero o la estación.

  Más una escena de la tabla del punto 7: la radio que anticipa. Capturas antes y después, y medición.
- **Fase 2 · Sistema reutilizable.** Perfiles para todas las zonas, la contaminación por estados de la historia,
  materiales y props compartidos (fachada baja con antejardín, poste con cables, palmera, reja), y reglas
  escritas en el README.
- **Fase 3 · Costura.** Bordes blandos, calles que empalman y un suelo continuo, con el plano actualizado.
- **Fase 4 · Escenas.** El resto de la tabla del punto 7, una por commit, sin superar el presupuesto.

## 10. Qué entregar al terminar cada fase
- Commits chicos con mensajes en español, en una rama propia.
- Las tres pruebas en verde: `npm test`, `npm run build` y `capturas.mjs recorrido`.
- La tabla de medición de los cinco puntos, antes y después.
- Una hoja de capturas antes y después.
- `docs/HANDOFF.md` actualizado: qué se hizo, qué falta, qué rama usaste, cómo seguir.
- La publicación en `main` (Vercel) **sólo con el «sí» de la propietaria**, o si ella ya autorizó esa fase.

El resultado debe sentirse como un juego de autor: hermoso, chileno, húmedo, extraño y cada vez más inquietante.
Siempre fluido y siempre claro sobre qué hacer después.
