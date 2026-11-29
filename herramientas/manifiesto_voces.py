import json, subprocess
from pathlib import Path
R = Path(r"C:/Users/Asus/Desktop/PROYECTO EVA01/la-frecuencia-muerta/juego")
V = {"p": "FM · Sujeto 0317 (a601512a3ee94a50959fa891bd4bc479)", "d": "FM · Sujeto 0317, más lento y grave (a601512a…)",
     "r": "FM · R9 institucional (43d0630f6c674660b288c2664a2a3a46)", "n": "FM · Noticias 101.7 (9c0028c6d164488981db785c12647aba)",
     "t": "FM · Vieja sin rostro (56de488ceacf4859a35cae76b6a43162)", "q": "FM · Sujeto 0317 (a601512a…)", "s": "FM · Sujeto 0317, en la radio (a601512a…)", "v": "FM · Vieja sin rostro (56de488c…)"}
FUENTE = {"p": "protagonista", "d": "94.3 · vuelta anterior", "r": "13.9 · R9", "n": "101.7 · noticias", "t": "teléfono", "q": "protagonista", "s": "su voz en la radio", "v": "viejas sin rostro"}
TIPO = {"p": "pensamiento", "d": "radio", "r": "radio", "n": "noticia", "t": "telefono", "q": "pensamiento", "s": "radio", "v": "entidad"}
# id, texto exacto del juego (clave de búsqueda), capítulo, contexto/condición, intención, cuerpo, prioridad
L = [
 ("p01", "¿Dónde estoy?", 0, "quieto, etapa 1", "desconcierto", 0, 2),
 ("p02", "No recuerdo haber entrado aquí.", 0, "quieto, etapa 1", "desconcierto", 0, 2),
 ("p03", "Tengo frío.", 0, "quieto, etapa 1", "desconcierto, frío", 0, 2),
 ("p04", "Conozco esta calle. Creo.", 0, "quieto, etapa 1", "reconocimiento inseguro", 0, 2),
 ("p05", "Alguien me esperaba.", 2, "quieto, etapa 2 (Llolleo)", "nostalgia", 1, 2),
 ("p19", "Creo que tenía un perro.", 2, "quieto, etapa 2 (nuevo, humanización)", "nostalgia tierna", 1, 3),
 ("p06", "Ese hombre tenía mi cara.", 3, "quieto, etapa 4 (tras la pieza 12)", "angustia contenida", 3, 1),
 ("p07", "¿Cuál de los dos despertó primero?", 3, "quieto, etapa 4", "angustia", 3, 2),
 ("p08", "Mi cuerpo sabe algo que yo todavía no sé.", 2, "cuerpo sube a 2", "inquietud física", 2, 1),
 ("p09", "No debería estar pasándome esto.", 3, "cuerpo sube a 3", "miedo, cansancio", 3, 1),
 ("p10", "Quizá no me estoy muriendo. Quizá están dejando de fabricarme.", 4, "cuerpo sube a 4", "lucidez dolorosa", 4, 1),
 ("p11", "No sé cuánto de mí queda.", 5, "cuerpo sube a 5", "agotamiento", 5, 1),
 ("p12", "Quisiera sentarme un momento.", 2, "quieto, etapa 3", "cansancio", 2, 3),
 ("p13", "No he vuelto al principio.\nEl principio ha vuelto a mí.", 1, "despertar tras una captura", "revelación cansada", 2, 1),
 ("p14", "Otra vez.", 1, "despertar tras una captura", "resignación", 1, 1),
 ("p15", "No recuerdo haber nacido. Recuerdo despertar.", 5, "quieto, etapa 5", "lucidez", 5, 2),
 ("p20", "Me gustaría volver a casa. Aunque no exista.", 4, "quieto, etapa 4 (nuevo, humanización)", "nostalgia, pena", 4, 3),
 ("p21", "Es sangre. No me duele nada.\nComo si no fuera mía.", 3, "vómito con sangre (una vez)", "extrañeza, shock", 4, 0),
 ("p16", "final:RECONSTRUCCIÓN", 6, "final Reconstrucción", "derrota tranquila", 5, 0),
 ("p17", "final:RECONOCIMIENTO", 6, "final Reconocimiento", "lucidez, encargo", 5, 0),
 ("p18", "final:RECHAZO DEL PROTOCOLO", 6, "final Rechazo (03:18)", "aceptación íntima, no triunfal", 5, 0),
 ("d01", "Si me oyes, despertaste otra vez en el baño.", 0, "94.3, capítulo 0", "urgencia contenida", None, 1),
 ("d02", "No les digas lo que recuerdas. Ni siquiera a la radio.", 0, "94.3, capítulo 0", "advertencia cansada", None, 1),
 ("d03", "Soy yo. El de la vuelta anterior. Te dejé dicho que no les dijeras nada.", 0, "94.3 tras un final Reconocimiento", "confesión", None, 0),
 ("d04", "Cuando llegues al final, no contestes.", 5, "94.3, capítulo 5", "súplica", None, 1),
 ("r01", "Sujeto 0317 activo. Despertar dentro de lo previsto.", 0, "13.9, capítulo 0", "clínica, indiferente", None, 1),
 ("r02", "Sujeto 0317. Continúe el procedimiento.", 1, "13.9, capítulo 1", "clínica", None, 1),
 ("r03", "El deterioro corporal no invalida la reconstrucción.", 3, "13.9, capítulo 3", "clínica", None, 1),
 ("r04", "nucleo:pregunta", 5, "R9, sala 5 (núcleo), al entrar", "administrativa", None, 0),
 ("r05", "Bienvenido a la línea de producción. Su lugar ya está preparado.", 5, "13.9, capítulo 5", "cortesía fría", None, 1),
 ("n01", "Noticias de ayer. Sigue desaparecido el hombre del abrigo verde.", 0, "101.7", "rutina", None, 2),
 ("n02", "Fue visto por última vez entrando a los baños de la plaza sur, a las 03:17.", 0, "101.7", "rutina", None, 2),
 ("n03", "Corrección: los desaparecidos con abrigo verde son dos. O tres. La cifra cambia con cada llamado.", 2, "101.7, capítulo ≥2", "rutina ante lo imposible", None, 2),
 ("n04", "Último momento: el hombre del abrigo verde fue visto a la misma hora en el baño, en el cerro y en la estación.", 4, "101.7, capítulo ≥4", "rutina ante lo imposible", None, 2),
 ("t01", "telefono:estrella", 2, "pista del teléfono en Plaza La Estrella", "doméstica, cariñosa, ausente", None, 0),
 # lote 2
 ("q01", "Es mi sombra. Se mueve un poco tarde.", 1, "la sombra aparece en el muro", "extrañeza", 0, 1),
 ("q02", "Esa voz es la mía.\nYo no he dicho eso.", 1, "la radio 71.3 habla con su voz", "desconcierto", 1, 1),
 ("q03", "Me vomité encima. Y ni siquiera tengo miedo todavía.\nEs como si el cuerpo supiera antes.", 1, "primer vómito", "vergüenza, extrañeza", 1, 1),
 ("q04", "Ese hombre tenía mi cara.\nAbrió los ojos al mismo tiempo que yo.", 3, "tras ver la pieza 12", "shock contenido", 3, 0),
 ("q05", "Tengo que volver al baño.\nNo sé si para terminar o para empezar.", 4, "capítulo 4", "angustia", 3, 1),
 ("q06", "La ciudad era la mancha del baño.\nEntonces yo también soy algo que se secó en un muro.", 4, "tercer recuerdo", "revelación", 4, 0),
 ("q07", "Están celebrando algo.\nCreo que celebran que estoy terminado.", 5, "llega a la fiesta", "lucidez amarga", 5, 1),
 ("q08", "Esa foto es de hace un minuto.\nYo estaba ahí y no vi a nadie sacarla.", 3, "ve su foto en el muro de los juegos", "inquietud", 2, 1),
 ("q09", "Después de vomitar el mundo queda más quieto. Un rato.", 3, "después del vómito con sangre", "silencio, alivio", 4, 1),
 ("q10", "Conozco esa voz. No sé de quién es.\nSé que la quise.", 2, "contesta el teléfono de La Estrella", "nostalgia", 1, 1),
 ("q11", "Cientos de abrigos verdes con número.\nEl mío también tiene uno.", 5, "R9, sala 1", "lucidez", 5, 1),
 ("q12", "Me late todo. Hasta los dientes.", 3, "después de una persecución", "agotamiento", 3, 2),
 ("s01", "radio:71.3:pieza12", 1, "la sombra deja de copiarlo: la radio, con su voz", "inquietante, cercana", None, 0),
 ("s02", "anticipo:pieza12", 3, "frente a la puerta de la pieza 12", "profecía en su voz", None, 0),
 ("s03", "anticipo:bano", 4, "al volver al baño", "profecía en su voz", None, 0),
 ("s04", "mancha:31.7", 4, "la mancha del baño respira (31.7)", "espectral", None, 0),
 ("d05", "No es un molde. Es una prueba. No la entregues.", 5, "94.3, capítulo 5", "urgencia", None, 1),
 ("d06", "Guarda la foto. Es lo único que no fabricaron ellos.", 4, "94.3, capítulo 4", "urgencia contenida", None, 1),
 ("r06", "Toda fotografía es un molde. Entréguela.", 5, "13.9, capítulo 5", "administrativa", None, 1),
 ("r07", "La reacción gástrica ante la propia imagen es esperable.", 1, "13.9, capítulo 1", "clínica", None, 1),
 ("n05", "Noticias de mañana. No hay noticias de mañana.", 5, "101.7, capítulo 5", "rutina ante lo imposible", None, 2),
 ("n06", "Se celebra en la fábrica R9 una nueva inauguración. Asisten todos. Nadie tiene cara.", 5, "101.7, capítulo 5", "rutina", None, 2),
 ("v01", "vieja:hombro", 1, "la primera vez que se toca el hombro de una vieja", "familiar, ausente", None, 1),
]
out = []
for id_, texto, cap, ctx, intencion, cuerpo, prio in L:
    f = R / f"public/audio/voces/{id_}.mp3"
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]).decode().strip()) if f.exists() else None
    out.append({"id": id_, "fuente": FUENTE[id_[0]], "tipo": TIPO[id_[0]], "texto": texto, "capitulo": cap, "contexto": ctx,
                "intencion": intencion, "cuerpo": cuerpo, "prioridad": prio, "archivo": f"audio/voces/{id_}.mp3" if d else None,
                "duracion": round(d, 2) if d else None, "estado": "integrado" if d else "pendiente", "voz": V[id_[0]]})
(R / "src/AUDIO_MANIFEST.json").write_text(json.dumps({"version": 1, "generador": "HeyGen Voice (create_speech, plan Creator)", "lineas": out}, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(out), sum(x["duracion"] or 0 for x in out))
