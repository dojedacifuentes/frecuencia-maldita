# La frecuencia muerta · 03:17 — Biblia de la historia

Versión del 29-11-2026 (Claude Code, PC 1). Basada en el juego tal como existe en `main` (ed56bfb) y en el encargo
«Rediseño integral del storytelling». Es la referencia para escribir textos, radio, pensamientos y misiones.

## 1. La pregunta
Un hombre despierta a las 03:17 en un baño público de Llolleo, sin saber quién es, en una ciudad que parece
recordarlo mejor de lo que él se recuerda.
- **Pregunta central:** ¿por qué esta ciudad necesita fabricar al mismo hombre todas las noches?
- **Pregunta de fondo:** si todos mis recuerdos son de otro, ¿qué parte de mí es mía?

## 2. Lo que es verdad (para quien escribe, no para el jugador)
- **El sistema.** La ciudad, el baño, el Sanatorio de la Pendiente y la fábrica R9 son un mismo sistema.
- **La reconstrucción.** R9 intenta reconstruir una realidad perdida con recuerdos, fotos, testimonios, fichas clínicas
  y frecuencias de radio. Cada noche produce una nueva versión de la ciudad y del hombre.
- **Los errores.** Cada versión tiene errores: los habitantes sin rostro, las calles que regresan, las entidades, las
  manchas y las contradicciones de tiempo.
- **Lo que nunca se confirma.** Si el hombre original fue un trabajador de R9, un paciente o un voluntario. Ni siquiera
  si existió.
- **El tiempo.** El tiempo no avanza (03:17) salvo en el final secreto (03:18).

## 3. Canon que no se toca (ya implementado)
1. **El baño.** Despierta a las 03:17 y toma la radio de la repisa.
2. **Recuerdo 1 · la sombra.** Su sombra en el muro frente a la plaza del baño; sintonizar 71.3. Dice: «Pieza 12.
   Sanatorio de la Pendiente». Primer vómito.
3. **El cerro.** La boca del muro este; 137 peldaños o el ascensor (con el pasajero).
4. **Recuerdo 2 · el sanatorio.** Ficha (planta baja) → pieza 12 (piso 2): se ve dormido; las paredes sangran. Al salir
   viene la que gatea; huye. Vómito en el patio.
5. **Recuerdo 3 · el baño.** Orina en el muro: la mancha toma su forma: «la ciudad era la mancha del baño». Se abre el
   portón R9.
6. **El final.** Fiesta de figuras sin rostro → el doble que baila → los pasillos que se cierran → final.
7. **Finales** (`resolverDesenlace` en `director-terror.js`):
   - **Reconstrucción:** sin foto.
   - **Reconocimiento:** con la foto.
   - **Rechazo del protocolo:** foto + puerta imposible + (ficha, cintas o cadáver). Se queda en **03:18**.
8. **Morir.** Despierta en el baño sin perder lo recordado. Deterioro acumulado: el baño se pudre, el cuerpo se daña,
   las ventanas cambian.

## 3b. El cuaderno: la lista de hoy (desde el 01-12-2026; ver docs/PLAN_CUADERNO.md)
El protagonista despierta con un cuaderno mojado en el bolsillo del abrigo, con su letra. La historia principal es la
lista de lo que tiene que hacer «hoy». Cambia el canon en tres puntos:
1. **Recuerdo 1.** La sombra se ve desde el principio, pero el 71.3 se consigue en la casa: Kumon → Depto 317 →
   feria → columpios.
2. **Recuerdo 2.** Antes del cerro: el teléfono del puente (66.0) → el metro (el número 0317) → el cine (la admisión
   voluntaria). La ficha del archivo sólo aparece con el número.
3. **Recuerdo 3.** Antes del baño: la radio 31.7 (la cinta del anterior) → los nichos («ir a verme») → el casete en los
   televisores. Delante de la vitrina hay uno con tu abrigo pegado al vidrio, mirándose en vivo, que tapa la ranura: la
   radio vieja de la vitrina está en 94.3, y con 94.3 cerca las pantallas se quedan sin señal y él se va a otra tele.
4. **Antes del portón:** la foto → mostrársela a una vieja → confesarse (la capilla dice 13.9). Con la lista
   incompleta, 13.9 responde que no está completa.
5. **Finales** (`resolverFinal` en `cuaderno.js`; reemplaza las condiciones de la sección 9):
   - «sí» por 13.9 → RECONSTRUCCIÓN;
   - callar y escribirle al que viene → RECONOCIMIENTO;
   - callar y dejar la última hoja en blanco → RECONSTRUCCIÓN;
   - callar y arrancar la lista → RECHAZO DEL PROTOCOLO. Esta opción sólo aparece con las siete hojas sueltas de la
     basura, que escribió 0316, **y con la foto en el bolsillo**: las dos cosas que no fabricaron ellos.
6. **La foto en R9** (desde el 01-12). En la línea de producción hay una bandeja que dice MOLDES. Las dos voces tiran
   de la foto:
   - 13.9 dice «Toda fotografía es un molde. Entréguela»;
   - 94.3 dice «No es un molde. Es una prueba. No la entregues».

   Si el jugador la entrega, la cinta vuelve a andar y una cara se termina de hacer: la de la foto, más joven. Con la
   foto entregada, ya no se puede arrancar la lista. Si la guarda, al final puede dejársela al que viene entre las
   hojas, y la noche siguiente empieza con ella. Si no, la foto vuelve detrás del candado.
7. **Las últimas líneas de la lista están escritas a máquina:** son el protocolo. Aparecen al abrirse el portón:
   - «Bailar con el que tiene tu cara»;
   - «Entregar la fotografía en la bandeja. Es un molde»;
   - «Contestar que sí».

   Se pueden desobedecer. Lo que hace en cambio queda anotado a lápiz, por ejemplo «— me callé» o «— no se la di».
8. **La mujer llama primero** desde la cabina de la plaza del baño, apenas sale con la radio. Habla del niño («sale del
   Kumon a las tres y cuarto. Anda tú, que a mí ya no me lo entregan»), de 94.3 y del pan: el «~~pan~~» tachado de la
   lista. Si no contesta, nada lo castiga: la mujer vuelve a llamar una vez.
9. **Las pruebas del director de terror** (la puerta que no estaba, el cadáver, el registro, la cámara, el muro que
   respira, el eco) ya no deciden el final. Quedan anotadas en «lo que no cuadra».

## 4. Capítulos (lo que ve el jugador) · desde el 01-12-2026 siguen la lista del cuaderno

| # | Título | Cuándo empieza | Pregunta |
|---|---|---|---|
| 0 | El hombre desaparecido | Al despertar (el baño, la radio, el Kumon) | ¿Qué me ocurrió? |
| 1 | Una casa con la mesa puesta | Al tachar el Kumon: la casa, la feria, los columpios y la sombra | ¿Quién era yo antes de despertar? |
| 2 | Una ciudad que te recuerda | Tras la sombra: el teléfono, el metro y el cine | ¿Qué me hicieron? ¿O lo pedí yo? |
| 3 | Pieza 12 | En el cerro o el sanatorio | ¿Cuál de nosotros es el verdadero? |
| 4 | La ciudad era una mancha | Tras la pieza 12: la radio, los nichos, el casete y el baño | ¿Estoy dentro de la ciudad o la ciudad está dentro de mí? |
| 5 | Lo único que no fabricaron | Tras el baño: la foto, la vieja y la capilla | ¿Qué hago con lo que sé? |
| 6 | Protocolo de nacimiento | Portón abierto, fiesta, R9 y pasillos | ¿Para qué me fabricaron? |
| 7 | 03:18 | El final | ¿Puedo dejar de repetir lo que hicieron los anteriores? |

## 5. La conciencia (etapas del monólogo interior)
Va de la mano de los capítulos:
1. **Desconcierto** (cap. 0–1): todavía busca una explicación racional.
2. **Reconocimiento** (cap. 2): reconoce lugares que no recuerda haber visitado.
3. **Desconfianza** (cap. 2–3, tras la radio que anticipa o la ficha): sospecha de la radio y de sus sentidos.
4. **Fragmentación** (cap. 3–4, tras la pieza 12): «Ese hombre tenía mi cara».
5. **Conciencia de ser hecho** (cap. 5): «No recuerdo haber nacido. Recuerdo despertar».
6. **Emancipación** (sólo en el final secreto): «Quiero que pase un minuto».

Reglas de escritura:
- Frases cortas, concretas y humanas, en español de Chile, sin grandilocuencia.
- La filosofía sale de la experiencia: «Tengo frío», «Me duele la mandíbula», «Recuerdo haber comprado pan aquí».
- Se muestran en cursiva clara, sin caja: distintas de la radio (caja a la derecha) y de los avisos (máquina de escribir).

## 6. El cuerpo
El cuerpo se deteriora porque recuerda lo que el sistema no puede procesar, no sólo porque lo atacan.

| Estado | Cuándo | Cómo se nota |
|---|---|---|
| 0 | Al despertar | Cansado pero humano |
| 1 | Tras la sombra | Primer vómito, tos, mano al estómago |
| 2 | Camino al sanatorio | Abrigo sucio, encorvado, jadea después de correr |
| 3 | Tras la pieza 12 | **Vómito con sangre** (una sola vez, en el patio), cojera, manchas rojas |
| 4 | Tras el baño (recuerdo 3) | Marcha irregular, temblores, se detiene a recuperar el aliento |
| 5 | En R9 | Deterioro evidente; voz sin firmeza |

Las muertes suman deterioro, pero nunca bloquean ni quitan movilidad de forma injusta.

## 7. La radio

| Frecuencia | Quién habla | Cómo es |
|---|---|---|
| 13.9 | R9, la voz institucional | Clínica: «Sujeto 0317. Continúe el procedimiento» |
| 94.3 | La voz disidente | Quizá una copia anterior: «No les digas lo que recuerdas». A veces guía, a veces contradice a 13.9. Nunca se confirman sus intenciones |
| 31.7 | La frecuencia muerta | Revela anomalías (la lluvia sube, la señal de las manchas) |
| 71.3 | La sombra | Su propia voz, desde una versión anterior |
| 77.3 | El eco | Repite sus pensamientos y sus pasos; a veces los anticipa |
| 101.7 | Noticias de ayer | Evolucionan: un desaparecido → desaparecidos que no cuadran → visto en dos lugares a la vez |
| 66.0 | Números | Direcciones hacia lo que falta |

Ninguna voz es buena o mala: las dos dicen verdades a medias.

## 8. Las entidades (se insinúa, no se explica)

| Entidad | Qué podría ser |
|---|---|
| La sombra | El residuo de una versión anterior que quiere volver a ser alguien |
| Los Testigos | Ojos del sistema |
| Las viejas sin rostro | Recuerdos humanos incompletos |
| El Paraguas | Mantenimiento: detecta anomalías |
| La Procesión | El transporte de lo que sobra de cada reconstrucción |
| La que gatea | Una reconstrucción fallida del sanatorio |
| Las arañas | Reparan grietas que no deberían existir |
| Las ratas y cucarachas | Materia sobrante que prolifera |
| El perro de mancha | La excepción: lo único que lo reconoce en todas las versiones |

## 9. Evidencias
- **Para los finales** (no cambiar las condiciones): la foto, la puerta imposible, la ficha (`archivo`), las cintas
  (`transmision`) y el cadáver.
- **Complementarias:** las pistas de Llolleo, la tumba, el afiche con la foto, las huellas y la ciudad al revés.
- **Cómo se encuentran.** Un jugador atento debe poder descubrir el final secreto sin guía: la radio y los pensamientos
  insinúan que la foto y la puerta existen.

## 10. Escenas pesadillescas ya hechas
La calle que regresa, la foto donde ya estás, las ventanas que cambian, las huellas de la copia anterior, la ciudad al
revés, la lluvia que sube y la radio que anticipa.

## Narrativa ambiental (fase 6)

Principio: mostrar antes que explicar. La pregunta pasa de «¿qué ocurre en esta ciudad?» a «¿quién soy yo en lo que
ocurre?».

- **El doble no es un monstruo.** Se queda en las esquinas, mira vitrinas y, más tarde, repite lo que tú hiciste hace un
  minuto. Parece más tranquilo que tú, más de aquí.
- **El baño acumula pruebas de las vueltas:** un abrigo que no es el tuyo, rayas por cada muerte, pisadas, el espejo
  empañado con tu número y, al final, un espejo que ya no te refleja.
- **El cine anticipa.** Primero muestra donde estuviste; después, la sala de nacimiento a la que todavía no llegas.
- **El departamento tiene una rutina interrumpida:** alguien con tu abrigo acaba de llegar, o acaba de irse.
- **La ciudad sigue funcionando sin nadie:** una micro vacía con las luces prendidas, y un farol que se apaga cuando te
  detienes, como si te estuviera esperando.
