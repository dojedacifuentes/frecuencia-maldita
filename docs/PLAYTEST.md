# Pruebas con personas (fase 6)

Las pruebas automáticas comprueban que todo funcione: misión, finales, voces, ajustes y que no haya errores. Lo que no
pueden decir es si el juego asusta, si aburre o si se entiende. Para eso hace falta que juegue una persona.

## Cómo hacer una prueba

1. Abrir https://frecuencia-maldita.vercel.app en un computador, con audífonos.
2. Jugar sin ayuda una partida, si se puede hasta un final. Anotar en papel dónde hubo dudas.
3. Al terminar (o al rendirse), abrir el plano con **Tab** y pulsar **«Exportar registro de partida»**. Se descarga
   `frecuencia-muerta-registro.json`.

## Qué guarda el registro (`src/registro.js`)

- Tiempo jugado.
- Capítulos alcanzados y objetivos que se mostraron.
- Muertes y frecuencias sintonizadas.
- Zonas visitadas y pruebas o pistas halladas.
- Cinemáticas omitidas, final o finales obtenidos y errores de JavaScript.

No guarda nombres, ubicación ni datos del equipo, y no se envía a ningún lado: queda en ese navegador hasta que se
exporta.

## Preguntas para después

- ¿En qué momento no supiste qué hacer?
- ¿Qué voz de la radio te pareció confiable? ¿Por qué?
- ¿Cuándo te dio miedo? ¿Cuándo te aburriste?
- ¿Qué crees que es el protagonista?
- ¿Algún efecto (destellos, sacudidas, sangre) te molestó? Están en la pausa, en «Ajustes».
