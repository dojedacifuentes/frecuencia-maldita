# Rendimiento · lo que no se ve no se calcula (01-12-2026)

Rama `perf/sin-cambio-visible`. Lo pidió el propietario: ahorrar peso **sin cambios visibles**, para que el juego corra
más fluido y quepan cosas nuevas. Son cuatro cambios; ninguno toca la historia, los textos ni el mapa.

## Qué cambia

1. **Luces de otras zonas** (`src/ahorro.js`). Todas las zonas viven en la misma escena, separadas por cientos de
   metros, y sus luces quedaban encendidas siempre: en la ciudad se calculaban 46 luces por píxel y sólo 14 o 15 son
   de la ciudad. Ahora una luz se esconde si está más lejos que `camara.far + su alcance + 25 m`: a esa distancia no
   puede tocar nada de lo que se dibuja. Es geometría, no una lista por zona. Sólo se vuelven a mostrar las luces que
   escondió este archivo (nunca una que apagó el juego).
2. **Copias del protagonista tapadas por la niebla** (`src/ahorro.js`, `src/cuerpo.js`). Cada copia son 13.900
   triángulos con huesos. Si la niebla ya la cubre en más de un 99,7 % (`densidad × distancia > 2,45`), se le quitan
   las capas y no se dibuja. No se usa `visible`, que es del juego (`manzanas.js`). Con la niebla de la ciudad son
   unos 51 m; en el cerro, unos 75 m; si la niebla se abre, se ajusta solo.
3. **El espejo del baño** (`src/rarezas.js`). Antes redibujaba la ciudad entera (unas 500 piezas, cuatro veces por
   segundo) cada vez que quedaba dentro del campo de la cámara, aunque hubiera un muro delante. Ahora sólo si la
   cámara está dentro del baño o si alguna punta del espejo se ve por el vano de la puerta.
4. **La que gatea** (`src/monstruos.js`, `src/sanatorio.js`, `src/main.js`). El modelo (722 kB) se pedía al abrir el
   juego. Ahora se pide al llegar al cerro o al sanatorio (`sanatorio.precargar()`); mientras llega, queda la figura
   de cajas que ya existía.

Las dos cámaras que dibujan aparte piden lo que necesitan: la pantalla del cine (`ecos.js`) llama a `mostrarTodo()`
porque mira otro lugar, lejos del jugador; la foto del afiche (`escenas.js`), a `mostrarTodo({ luces: false })`.

## Cómo se comprobó que no cambia la imagen

En Chrome, con el mismo cuadro dibujado con el ahorro puesto y quitado (`__juego.ahorro.activar(false)`), se
compararon los 409.920 píxeles en 13 puntos: plaza del baño, calle central, puente, esquina noreste, plaza central,
dentro del baño frente al espejo, pie del cerro, patio del sanatorio, sanatorio, metro, departamento, fiesta y R9.
**Diferencia: 0 píxeles en los 13.** Como control, apagar a mano la luz más cercana cambia 76.811 píxeles.

El espejo se probó desde 96 miradas alrededor del baño: en 7 se ve algún píxel del espejo y en ninguna la regla lo dio
por tapado; en 81 se ahorra el pase.

## Qué se ganó (Chrome sin tarjeta gráfica: sirve para comparar, no como cuadros por segundo reales)

| Punto | Luces | Tiempo por cuadro |
|---|---|---|
| Ciudad, calle central | 47 → 15 | 326 → 195 ms |
| Ciudad, esquina noreste | 46 → 14 | 444 → 167 ms |
| Ciudad, puente | 46 → 14 | 325 → 134 ms |
| Sanatorio | 46 → 4 | 179 → 76 ms |
| Metro | 47 → 8 | 150 → 58 ms |
| Fiesta | 46 → 17 | 141 → 79 ms |
| R9 | 52 → 16 | 149 → 73 ms |

Triángulos en la esquina noreste: 171.300 → 115.674. Descarga antes de «Entrar»: 2,6 → 1,9 MB.

## Lo que queda igual o pendiente

- **Los cuatro focos de la fiesta siguen encendidos en el centro de la plaza central** mientras se está en la ciudad
  (nacen en el origen y sólo se ubican al entrar a la fiesta). Se dejaron así a propósito: corregirlo cambia cómo se ve
  la plaza. Lo decide el propietario.
- **Programas de sombreado.** Cada zona tiene ahora su propia cantidad de luces, así que al entrar por primera vez a
  cada una se preparan sus programas (durante el fundido). En una vuelta por todas las zonas fueron 130, contra 117
  antes. Para que no cambie nunca haría falta un grupo fijo de luces que se reubican; queda pendiente.
- ~~Falta medir en un PC con tarjeta gráfica~~ (hecho: ver abajo). Falta probar con mando.

## Integración en `main` y medición en el PC 1 (Claude Code, 01-12-2026)

El parche se aplicó sin conflictos sobre `main` (`2eaa679`), que ya tenía la radio en cada escena, el sanatorio
turbulento, los televidentes, la tregua de la sombra, el Depto 317 y las cabinas.

### Una corrección: profundidad, no distancia

La comparación de píxeles dio **16 píxeles distintos (hasta 74 tonos) en la calle central**, en el borde izquierdo de
la pantalla, y sólo al esconder copias (las luces no cambiaban nada).

- **La causa.** La niebla de three.js no usa la distancia a la cámara sino la **profundidad en la dirección en que
  mira** (`vFogDepth = −mvPosition.z`). Una copia a 52 m pero al costado de la pantalla está a menos profundidad y la
  niebla la tapa mucho menos que el 99,7 % que suponía la regla.
- **La corrección.** `ahorro.js` ahora mide lo mismo que el sombreador: `(posición − cámara) · dirección − radio`.
- **La prueba.** `tests/ahorro.test.js` pone las copias delante de la cámara y suma una prueba nueva: una copia lejana
  al costado no se esconde. `npm test`: 16 de 16.

### Píxeles: con y sin ahorro, el mismo cuadro

Hay 17 puntos, cada uno en 409.920 píxeles:
- **Ciudad:** plaza del baño, dentro del baño, calle central, plaza central, puente, la vitrina con el televidente, la
  cabina de la plaza.
- **Fuera de la ciudad:** cerro; sanatorio (planta baja, dormitorio con las camas del techo y piso 2 con el sin
  cara); metro; Depto 317 (living y pasillo con el calefont); radio 31.7; fiesta; R9.

**Resultado:** con la corrección, en dos barridos completos, **0 píxeles distintos en los 17 puntos**, las dos veces.

**Control:** con el ahorro apagado, esconder sólo la luz más lejana (que no alcanza nada) cambió **1 píxel en 8 tonos**
en el puente, en uno de los barridos.

- **La explicación.** Al cambiar la cantidad de luces, el sombreador se compila distinto y, de vez en cuando, un píxel
  que está justo en el límite de un escalón de color salta al escalón siguiente (el filtro PS1 redondea en escalones de
  8 tonos). Eso es lo que pasa con cualquier luz que se prende o se apaga en el juego, no algo del ahorro.
- **Lo mismo con el ahorro puesto.** Antes del segundo barrido apareció una vez 1 píxel, de 8 tonos, en un punto
  distinto en cada corrida: es el mismo fenómeno.

### Jugando

- **El cine en el capítulo 2:** la pantalla muestra el baño de la plaza con su luz. Se ve igual con y sin ahorro.
- **El afiche con tu foto:** sale bien con el ahorro puesto.
- **La que gatea:** al abrir el juego es la figura de cajas. Al llegar al cerro ya está el modelo.

### Con tarjeta gráfica

Medición en el PC 1:
- **La tarjeta:** AMD Radeon integrada, ANGLE sobre Direct3D 11.
- **El navegador:** Chrome sin ventana.
- **El método:** cada cuadro espera a que la tarjeta termine (`gl.finish`); se toma la mediana de 90 cuadros, en dos
  rondas alternadas.

| Punto | Sin ahorro | Con ahorro | Luces encendidas con ahorro |
|---|---|---|---|
| Ciudad, calle central | 8,1 y 7,7 ms (≈ 125 cuadros/s) | 7,2 y 6,9 ms (≈ 142 cuadros/s) | 16 de 54 |
| Sanatorio | 3,1 y 2,9 ms | 2,9 y 3,2 ms | 8 de 54 |
| R9 | 3,1 y 3,1 ms | 3,1 y 3,0 ms | 16 de 54 |

- **En la ciudad:** la ganancia es de un 10 a 12 %, sobre todo porque se dibujan menos copias (133 mil → 120 mil
  triángulos en la calle central).
- **Fuera de la ciudad:** en el sanatorio y en R9 no hay diferencia medible con esta tarjeta. El juego dibuja a 854 ×
  480 y en esas zonas sobra margen; el ahorro de luces pesa más en tarjetas más débiles o sin tarjeta (ver la tabla de
  arriba, hecha sin tarjeta gráfica).

### Lo nuevo de `main`, revisado

No hizo falta cambiarle nada:
- **La cámara de la vitrina** (`siniestro.js`) filma a 3 m detrás del jugador, con alcance de 40 m: nunca necesita lo
  que se esconde.
- **La luz que te sigue en el depto,** los cuerpos del sanatorio, los televidentes y la cinemática del techo cumplen la
  regla.
