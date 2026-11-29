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
