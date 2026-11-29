# Flujo de misiones y estados (29-11-2026)

La historia se guía con el estado que ya existe en el código. No hay un motor nuevo de misiones: `capitulo()` en
`conciencia.js` lee estos estados y de ahí salen los capítulos, los pensamientos, el cuerpo y la radio.

## Estados de los que depende todo

| Variable | Dónde vive | Valores |
|---|---|---|
| `mision.paso` | `mision.js` | 1 sombra · 2 sanatorio · 3 baño · 4 listo |
| `mision.fase` | `mision.js` | ir, sombra, revela (paso 1); subir (2); volver, revela (3); listo |
| `mision.depurar.pieza12` | `mision.js` | true tras ver al que duerme |
| `juego.zona` | `main.js` | ciudad, cerro, sanatorio, metro, depto, radio, cine, fiesta, pasillos |
| `juego.porton` | `main.js` | true con los tres recuerdos |
| `juego.estado` | `main.js` | portada, jugando, transicion, captura, final, epilogo |
| `juego.vueltas` | `main.js` | cuántas veces despertó (capturas + finales) |
| `juego.muertes` | `main.js` (nuevo) | capturas desde el último final (para el cuerpo) |
| `sanatorio.depurar.s` | `sanatorio.js` | ficha, cintas, pieza12, caza |
| `director.pruebas` | `director-terror.js` | evidencias para los finales (archivo, transmision, cadaver, puerta, eco) |

## Capítulos (derivados, nunca bloquean)
0 al despertar → 1 al ver la sombra → 2 tras el recuerdo 1 (en la ciudad) → 3 en el cerro o el sanatorio con
`paso 2` → 4 `paso 3` → 5 portón abierto, fiesta o pasillos → 6 final. Al pasar de capítulo aparece un rótulo
(«CAPÍTULO 2 · UNA CIUDAD QUE TE RECUERDA») y su pregunta.

## Lo obligatorio (sin cambios)
radio → sombra (71.3) → boca del cerro → sanatorio: ficha → pieza 12 → huir → baño: orinar → portón → fiesta →
pasillos → final. Llolleo, los interiores y las evidencias son optativos: dan pensamientos, radio y pistas.

## Pensamientos (conciencia.js)
- **Disparadores:** cambio de capítulo, un hecho de la historia, llegar a un lugar (la primera vez), quedarse quieto
  (5 s), sintonizar una emisora por primera vez, el cuerpo (subir de estado, toser, vomitar), despertar tras morir.
- **Reglas:** nunca durante una persecución ni con mucho peligro; espera mínima de 14 s entre pensamientos de
  ambiente; los de la historia se muestran al tiro; ninguno se repite (salvo los de despertar, que dependen de la
  vuelta). Se recuerda cuáles se vieron entre muertes.

## Cuerpo (estado 0–5, `deterioro` en conciencia.js)
`estado = min(5, narrativo + (muertes >= 2 ? 1 : 0))`.
- **Narrativo:** 0 → 1 tras la sombra → 2 en el cerro y el sanatorio → 3 tras la pieza 12 → 4 con el portón abierto
  → 5 en la fiesta y los pasillos.
- **Textura y cojera** (`dano.poner`): niveles 0–4.
- **Tos** desde el estado 1 (cada 50–110 s, nunca en peligro).
- **Jadeo** tras correr desde el estado 2; pausa para respirar desde el 4.
- **Vómito con sangre** una sola vez: en el patio, tras huir de la pieza 12.
- **Respiración** audible según el estado y la carrera.

## Radio (`emisoras.js`)
Cada emisora recibe `capitulo`, `muertes` y el último pensamiento (`eco`). 13.9 (R9) y 94.3 (la voz disidente) se
contradicen por capítulo; 101.7 cambia sus noticias; 77.3 repite y anticipa pensamientos.
