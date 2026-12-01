# El cuaderno y la historia completa · propuesta

Claude Code, PC 1, 30-11-2026. Lo pidió el propietario: «integrar los lugares [optativos y de relato] como parte de la
historia principal, y añadir un cuaderno de notas desgastado del prota».

**Estado: implementado el 01-12-2026** (rama `feat/cuaderno`, fases 1 a 5). En el camino, el propietario pidió y se hizo:
- **Páginas hacia el lado.** El cuaderno no se desliza hacia abajo: se lee de a una página y se pasa con ← → o A/D,
  con las flechas de abajo o, en el mando, con LB/RB o la cruceta.
- **Plano y cuaderno por separado.** Tab (Y en el mando) abre el plano con lo que llevas y los ajustes; J (Vista) abre
  sólo el cuaderno, centrado. Desde uno se pasa al otro.
- **Diseño del papel según sus tres referencias** (`src/papel.css`):
  - papel viejo con el borde arrancado del espiral y la esquina doblada;
  - letra a mano (Kalam), con la otra mano en tinta roja;
  - casillas, números en círculo o caja roja, palotes de las vueltas;
  - garabatos (la estrella, el sigilo de la plaza) y manchas de café.
- **Papeles nuevos** (`src/papeles.js`):
  - cada hoja de la basura se lee como nota arrancada en papel cuadriculado antes de pegarla;
  - la ficha del sanatorio se lee como formulario a máquina (Special Elite), con timbre, el 31.7 en círculo y una nota
    roja del anterior («si eres yo: cuando se apague la luz, corre al oeste»); se guarda en el cuaderno;
  - la última hoja se responde con casillas.
- **Una tercera respuesta en la última hoja:** «Dejarla en blanco» → RECONSTRUCCIÓN (el que viene empieza de cero).

Diferencias con lo escrito abajo:
- los columpios del recuerdo 1 son los del sitio eriazo, junto a la feria (también cuentan los de la plaza de juegos);
- sin la ficha, la pieza 12 no reacciona.

## La idea en una frase
El protagonista despierta con un cuaderno en el bolsillo. Adentro hay una lista de lo que tiene que hacer «hoy»,
escrita con su letra. Son cosas de cualquier persona: buscar al niño, pasar a buscar un reloj, llamar a la casa.
Cumplir esa lista es la historia. Cada cosa lleva a un lugar de la ciudad, y cada lugar le devuelve un pedazo de quién
era. Al final descubre que la lista la escribió otro igual a él, y que mañana alguien la va a seguir.

Por qué funciona:
- **Lo banal da miedo cuando no calza.** La lista dice «buscar al niño al Kumon, 3:15», y ya son las 3:17.
- **Une todo.** Los lugares dejan de ser extras porque están en la lista.
- **La radio sigue al centro.** Cada recuerdo es una frecuencia, y cada frecuencia tiene tres preguntas: ¿qué número?,
  ¿desde dónde se oye? y ¿qué significa? El cuaderno las va llenando.
- **El teléfono sigue siendo la voz directa.** Las tres llamadas llegan entre un recuerdo y otro.

## 1. El cuaderno

**Qué es.**
- Una libreta de tapa dura, café, con elástico, hinchada por el agua.
- Le faltan hojas y huele a cigarro.
- Trae un lápiz mocho metido en el espiral, que es con el que tacha.

**Dónde está.** En el bolsillo de adentro del abrigo. Al tomar la radio, el protagonista piensa: «Algo me pesa en el
bolsillo de adentro». Desde ese momento se abre con J (en el mando: Vista / Share), la tecla que hoy abre el «diario».

**Primera página.**
> Este cuaderno es de: ▒▒▒▒▒▒ *(borrado con goma hasta romper el papel)*
> Si lo encuentra, devolver a: ▒▒▒▒ 317

**Cómo se ve.**
- Es una hoja de papel a la derecha del plano, que ya parece papel.
- Está hecha sólo con CSS: fondo crema, renglones, manchas de agua, letra inclinada y tachados de lápiz.
- No usa imágenes ni letras nuevas, así que el juego no pesa más.

**Secciones.** Reemplazan lo que hoy muestra la pausa en RECUERDOS, DIARIO, FRECUENCIAS ANOTADAS e INCONSISTENCIAS.

| Sección | Qué tiene | Qué reemplaza |
|---|---|---|
| HOY | La lista: lo que toca y, tachado, lo ya hecho | RECUERDOS y DIARIO |
| FRECUENCIAS | Cada número, dónde se oye y qué dijo | FRECUENCIAS ANOTADAS |
| LO QUE NO CUADRA | Las inconsistencias, escritas con su letra | INCONSISTENCIAS |
| HOJAS SUELTAS | Las hojas arrancadas que aparecen en la basura, pegadas de vuelta | Las «hojas de diario» de la basura |
| Última hoja | Queda en blanco hasta el final | (nueva) |

**Reglas.**
1. **Lo que todavía no se puede leer** sale manchado de agua: `▒▒▒▒ al cine`. El jugador ve que hay más, pero no qué.
   Es la misma marca que usa la radio cuando no está afinada.
2. **Tachar.** Al cumplir algo, aparece una raya de lápiz y suena el papel. Lo tachado se queda.
3. **Se corrige solo.** Algunas líneas, al cumplirse, quedan tachadas y reescritas con otra presión de lápiz. Por
   ejemplo, «ir a ver a papá» pasa a ser «ir a verme». Es la misma idea de las inconsistencias, ahora a la vista.
4. **Otra mano.** Algunas líneas ya estaban tachadas cuando despertó, como «~~despertar~~» y «~~pan~~». Están con su
   letra, pero él no las tachó.
5. **Las pistas se aclaran de a poco, como en el portón.** Si pasa un rato sin avanzar:
   1. aparece una nota al margen más clara;
   2. después, la marca en el plano;
   3. al final, 94.3 lo dice.

   Nunca se resuelve solo.
6. **Si lo atrapan**, despierta en el baño con el mismo cuaderno: lo tachado sigue tachado.

## 2. La historia principal, de punta a punta

Cada recuerdo tiene una frecuencia y tres preguntas. Los lugares responden esas preguntas.

### Prólogo · 03:17, el baño
1. **Despierta.** Toma la radio, que está en 101.7: «…tres veces, dicen…». Saca el cuaderno.
2. **Empieza la lista.** La primera línea, «~~despertar~~», ya viene tachada. La segunda dice «pilas (las de la
   linterna)». Las pilas siguen saliendo de donde salen hoy (basura, autos, feria y botiquín); la lista sólo las nombra,
   para enseñar a revolver la basura.
3. **Sale a la plaza.** La **sombra** ya está en el muro y lo copia, pero arriba no hay número y no dice nada. El
   protagonista piensa: «Me copia. Como si estuviera aprendiendo». Es el gancho: vuelve a ella después.
4. **Suena el teléfono 1.** Es la mujer, como hoy. La llamada anota 94.3 en el cuaderno, y su «te guardé pan» explica el
   «~~pan~~» tachado.

### Recuerdo 1 · Tu sombra: «¿Quién era yo?»
El sur de la ciudad: la casa. Frecuencia 71.3.

| # | Línea de la lista | Lugar | Pregunta | Qué pasa | Qué anota el cuaderno |
|---|---|---|---|---|---|
| 1 | «Buscar al niño al Kumon. 3:15. NO LLEGAR TARDE OTRA VEZ» | Kumon | — | No hay nadie. En el escalón está el cuaderno del niño que ya existe: sumas que dan 317 y «papá vuelve a las 3:17». En la etiqueta dice «Depto 317». Lo recoge y piensa: «Dos minutos tarde. Por dos minutos». | Tacha la línea. Al lado, con otra letra: «no había niño». Aparece «dejar su cuaderno en la casa» |
| 2 | «Dejar su cuaderno en la casa (317)» | Depto 317 | ¿Qué número? | La mesa para tres, las fotos con las caras lijadas, los dibujos. Deja el cuaderno del niño en la mesa. Hay un dibujo nuevo: papá manejando, con la radio del auto en «71.3» | FRECUENCIAS: «71.3 · la radio del auto de papá · ¿dónde?» |
| 3 | «Pasar a buscar el reloj a la feria. Ya está pagado» | Feria | ¿Quién? | El reloj con sus iniciales: «Lo dejó usted la otra vez. Y la otra». La vendedora agrega: «Su señora vino a preguntar por usted». Debajo de la mesa siguen las pilas | Las iniciales vuelven a la primera página. El nombre sigue roto, pero ya tiene dos letras |
| 4 | «Llevarlo a los columpios si no llueve» | Plaza de juegos | ¿Desde dónde? | Llueve. El columpio está tibio. Con la radio en 71.3, una voz de niño cuenta «uno… dos…» y nunca llega al tres. Entre la estática se oye: «…frente al baño, donde se ve la plaza…» | «71.3 · frente a la plaza del baño» |
| 5 | (la sombra) | Muro de la sombra | ¿Qué significa? | Ahora sí aparece el 71.3 escrito con sangre, y la escena es la de siempre: «Pieza 12. Sanatorio de la Pendiente. Ahí te dejaste». Vómito | «71.3 · mi voz · pieza 12». Recuerdo 1/3 |

Antes de pasar por la casa, 71.3 frente al muro es sólo estática. Así nadie se salta la casa por suerte.

### Recuerdo 2 · Pieza 12: «¿Qué me hicieron?»
El centro y el norte. Frecuencia 66.0.

| # | Línea de la lista | Lugar | Pregunta | Qué pasa | Qué anota el cuaderno |
|---|---|---|---|---|---|
| 1 | «Llamar al número del vidrio» (aparece después de la sombra) | Teléfono 2, junto al puente | ¿Qué número? | Llama el anterior, como hoy: le habla de la ficha y de que «ese número es de ellos». En el vidrio está rayado el 66.0 | «66.0 · ¿dónde?» |
| 2 | «Bajar al metro. NO subir al tren» | Metro | ¿Desde dónde? | 66.0 sólo se oye bajo tierra: una voz lee números de carga. El vagón dice, como hoy: «CARGA R9 · SUJETOS 0301–0340 · ORIGEN: BAÑO PLAZA SUR · DESTINO: SANATORIO». La voz termina en su número: «cero tres uno siete». La persecución del tren sigue igual | «66.0 · bajo tierra · 0317» |
| 3 | «▒▒ ir al cine», que al acercarse se lee «NO ir al cine» | Cine Rex | ¿Qué significa? | Va igual. Pasan la película de la admisión, que hoy sale desde el capítulo 3 y pasaría a salir desde aquí: un hombre con su abrigo firma, y nadie lo obliga. En el formulario se lee «Admisión voluntaria · Sujeto 0317» y sus dos iniciales | Tacha «NO ir al cine» y anota al lado: «fui igual. Firmé.» |
| 4 | (el cerro) | Sanatorio | — | Como hoy, con un cambio: en el archivo hay cientos de fichas, y sólo encuentra la suya si ya sabe el número (0317, del metro). Después, la pieza 12 y la huida | Recuerdo 2/3 |

### Recuerdo 3 · La mancha: «¿Qué soy?»
De vuelta al sur. Frecuencia 31.7.

| # | Línea de la lista | Lugar | Pregunta | Qué pasa | Qué anota el cuaderno |
|---|---|---|---|---|---|
| 1 | «Grabar el mensaje para la casa» | Radio 31.7 | ¿Quién transmite? | Habla por el micrófono y la radio lo repite un segundo tarde, con su voz (se borra la frase antigua de «la mancha N»). Las cintas tienen su letra; una dice «0316 → 0317». La pone: es el anterior, leyendo esta misma lista | «31.7 · la transmito yo» |
| 2 | «Ir a ver a papá» | Nichos | ¿Desde dónde? | Los nichos con la misma hora, los números rayados y el vacío con su nombre a lápiz. En la lápida dice «Baño Plaza Sur · 03:17» | Tacha y reescribe: «ir a verme» |
| 3 | «Devolver el casete» | La vitrina de los televisores | ¿Qué significa? | El casete sigue en el auto, como hoy. En todas las pantallas aparece un niño en este mismo baño, meando en el muro. Es él | «siempre vuelvo al mismo muro» |
| 4 | «3:17 · baño» | Baño | — | Como hoy: orina, la mancha toma su forma y la radio dice «la ciudad era la mancha del baño» | Recuerdo 3/3 |

### Antes del portón: «¿Qué hago con esto?»
El norte.

| # | Línea de la lista | Lugar | Qué pasa |
|---|---|---|---|
| 1 | «Sacar la foto. La llave la tiene la boca» | La boca y la puerta con candado | Como hoy: la boca muerde y escupe la llave; adentro de la puerta hay radios en 31.7 y la foto |
| 2 | «Mostrarle la foto a alguien que me conozca» | Las viejas | Como hoy: «Ese eres tú. Antes de la fábrica» |
| 3 | «Confesarme» | Capilla | La confesión número N: «te arrepientes de algo que hizo otro». Al final, detrás de la rejilla: «Ellos escuchan en el trece nueve. Como yo» |
| 4 | (suena el teléfono 3) | Frente al portón | La mujer, como hoy: «No vayas» |
| 5 | (el portón) | Portón R9 | Se abre con 13.9 y las pistas que ya existen. Lo que sigue queda igual: la fiesta, R9, el núcleo y los pasillos |

### Lo que ayuda en cualquier momento (no son pasos)
- **Las viejas y el charco** dicen dónde está lo que toca. Ya lo hacen con los recuerdos; pasan a leer la línea de la
  lista que toca.
- **Los afiches y 94.3**: la voz disidente da la pista más clara cuando el jugador lleva rato perdido.
- **Las hojas de la basura.** Las siete hojas que hoy son «de un diario» pasan a ser hojas arrancadas de este cuaderno,
  escritas por 0316. Se pegan en HOJAS SUELTAS y son la llave del final secreto.
- **El metro** sigue siendo un atajo bajo el canal.
- **La cena del departamento** sigue igual: cambia cuando hay tres o más inconsistencias.

## 3. Los finales: cambia cómo se decide

**El problema.**
- Si la foto y la ficha pasan a ser obligatorias, todos los jugadores las tienen.
- La «puerta imposible» aparece casi siempre a los 35 segundos.
- Con las reglas de hoy, todo el que calla en el núcleo llegaría al final secreto, y nadie al de Reconocimiento.

**La propuesta: decide la última hoja del cuaderno.** En el núcleo:
- **Transmitir «sí» por 13.9:** RECONSTRUCCIÓN, como hoy.
- **Apagar la radio y callar** abre el cuaderno en la última hoja, con dos opciones:
  - **«Dejarle el cuaderno al siguiente».** Escribe una línea para 0318: «Contesta cuando llame. Pon la 94.3.» Lleva a
    RECONOCIMIENTO. Ya existe que en la partida siguiente la voz de 94.3 sea la suya.
  - **«Arrancar la lista».** Sólo aparece si pegó las siete hojas sueltas. La última de ellas dice: «La lista no la
    escribí yo. Nunca la escribí yo». Rompe la lista y llega a RECHAZO DEL PROTOCOLO: 03:18, «Quiero que pase un minuto».

Así, los tres finales dependen de lo que decide el jugador. El secreto sigue pidiendo atención (revolver la basura) y
no tiene guía.

## 4. Qué cambia del canon (docs/STORY_BIBLE.md)
- **Recuerdo 1:** la sombra se ve desde el principio, pero el 71.3 se consigue en la casa.
- **Recuerdo 2:** para encontrar la ficha hay que saber el número 0317.
- **Finales:** las condiciones de la sección 9 de la biblia pasan a ser las de arriba.

Todo lo demás se queda: el baño, el cerro, la pieza 12, la huida, la mancha, la fiesta, R9 y los pasillos.

## 5. Qué no cambia
- No hay lugares, edificios ni imágenes nuevos.
- No hay voces nuevas: sólo subtítulos, y las voces grabadas se quedan.
- Las frecuencias siguen siendo las mismas siete.
- Los lugares que hoy son sólo decorado (pasaje, sitio eriazo, población, edificio de las ventanas, obra gruesa,
  paraguas, puestos de la feria) quedan como están.

## 6. Cuánto alarga
Son once paradas nuevas antes del portón. Estimación, sin medir: entre 20 y 30 minutos más de partida.

## 7. Cómo se haría (para quien programe)
1. **`src/cuaderno.js` (nuevo).**
   - Guarda las líneas de la lista (con id, y si están visibles, tachadas o reescritas), las frecuencias con sus tres
     casillas, las hojas sueltas y la última hoja.
   - Funciones `tachar(id)`, `revelar(id)` y `reescribir(id, texto)`, más `html()` para la pausa.
   - Lo anotado no se borra cuando atrapan al jugador.
2. **`mision.js`.**
   - Cada recuerdo pasa a tener etapas; el recuerdo 1, por ejemplo: Kumon → casa → feria → columpios → sombra.
   - La columna de luz y el objetivo salen de la línea de la lista que toca.
3. **Los lugares** se enganchan con `reescribir`, de `alguien.js`, como hoy el cine, la feria, los nichos y el metro.
   Cada acción le avisa al cuaderno.
4. **`emisoras.js`.**
   - 71.3 sólo suena frente al muro después de pasar por la casa.
   - 66.0 sólo se oye bajo tierra.
   - En los columpios se oye la voz de niño.
5. **`sanatorio.js`:** el archivo pide el número 0317.
6. **`r9.js` y `director-terror.js`:** la última hoja decide el final.
7. **La pausa:** el cuaderno reemplaza RECUERDOS, DIARIO, FRECUENCIAS e INCONSISTENCIAS, y se abre con J. Hay que
   verificar que haya al menos siete basureros, uno por hoja suelta.
8. **Pruebas.**
   - Una toma nueva del arnés que recorra la historia completa: las once paradas y los tres finales.
   - Las tomas de siempre.
   - `npm test`.

**Fases.** Cada una deja el juego jugable:
1. el cuaderno y la lista, con la historia actual;
2. el recuerdo 1;
3. el recuerdo 2;
4. el recuerdo 3 y lo que va antes del portón;
5. los finales.

## 8. Decisiones abiertas
- **Las iniciales del reloj.** Propuesta: nunca decirlas completas; sólo dos letras borrosas.
- **¿El niño tiene nombre?** Propuesta: no.
- **¿Cómo aparece la lista?** Puede verse manchada desde el principio o aparecer línea por línea. Propuesta: manchada
  desde el principio, para que se note que hay más.
