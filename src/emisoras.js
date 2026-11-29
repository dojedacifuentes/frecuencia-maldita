// Las emisoras: además de la estática y de 31.7 (la frecuencia muerta), en el dial hay voces. Una guía, otra lee
// noticias de ayer sobre el hombre del abrigo verde y otra dicta números: hacia dónde queda la mancha más cercana.
// Las frases salen escritas bajo el dial; el sonido es un murmullo de voz entre la estática.
export const FRECUENCIAS = [13.9, 31.7, 66.0, 77.3, 94.3, 101.7];

const GUIA = [
  'Si me oyes, despertaste otra vez en el baño.',
  'Tu sombra te espera en el muro frente a la plaza. La frecuencia está escrita arriba: sintonízala.',
  'Cuando la radio te diga dónde, ve. Aunque sea al cerro. Aunque sea al sanatorio.',
  'Tres recuerdos abren el portón de la fábrica R9, al norte. El último está donde despertaste.',
  'Las viejas que miran la pared saben dónde están las manchas. Tócales el hombro.',
  'El charco de la plaza central también sabe. Mírate en él.',
  'Si algo te sigue, alúmbralo con la linterna.',
  'En 66.0 alguien cuenta las cuadras. En 101.7 hablan de ti.',
];
const NOTICIAS = [
  'Noticias de ayer. Sigue desaparecido el hombre del abrigo verde.',
  'Fue visto por última vez entrando a los baños de la plaza sur, a las 03:17.',
  'La fábrica R9 cerró hace treinta años. Los vecinos dicen que la fiesta nunca terminó.',
  'Se recomienda no tocar a las mujeres que miran la pared.',
  'El servicio meteorológico anuncia niebla. Para siempre.',
  'Si usted es el hombre del abrigo verde: su familia ya no lo espera.',
];
// las noticias cambian con la historia: un desaparecido → cifras que no cuadran → visto en dos lugares a la vez
const NOTICIAS_LUEGO = {
  2: ['Corrección: los desaparecidos con abrigo verde son dos. O tres. La cifra cambia con cada llamado.',
    'Una vecina de Los Aromos dice que lo esperó a cenar. Puso dos platos. Nadie llegó. O llegó otro.'],
  3: ['El Sanatorio de la Pendiente desmiente tener pacientes. Sin embargo, su lavandería sigue funcionando.',
    'Se pide a quien despierte en un baño público que no suba al cerro sin compañía.'],
  4: ['Último momento: el hombre del abrigo verde fue visto a la misma hora en el baño, en el cerro y en la estación.',
    'Las autoridades recuerdan que la ciudad tiene una sola salida. No informan cuál.'],
  5: ['Noticias de mañana. No hay noticias de mañana.', 'Se celebra en la fábrica R9 una nueva inauguración. Asisten todos. Nadie tiene cara.'],
};
// 13.9: la voz institucional (R9). Precisa, clínica. Lo trata como un sujeto.
const R9 = {
  0: ['Sujeto 0317 activo. Despertar dentro de lo previsto.', 'Diríjase al muro. La sombra contiene el primer dato.'],
  1: ['Sujeto 0317. Continúe el procedimiento.', 'La reacción gástrica ante la propia imagen es esperable.'],
  2: ['La aparición de recuerdos incompatibles constituye una incidencia prevista.', 'Sujeto: diríjase al sanatorio. La pieza 12 debe ser observada.'],
  3: ['Complete la observación de la pieza 12. Lea su ficha. Anote lo que vea.', 'El deterioro corporal no invalida la reconstrucción.'],
  4: ['Tercer recuerdo pendiente. Regrese al punto de origen.', 'El sujeto tiende a confundir el baño con un refugio. No lo es.'],
  5: ['Bienvenido a la línea de producción. Su lugar ya está preparado.', 'Toda fotografía es un molde. Entréguela.'],
};
// 94.3: la voz disidente (quizá una copia anterior). A veces guía; a veces contradice a 13.9. Nunca se sabe qué quiere.
const DISIDENTE = {
  0: ['Si me oyes, despertaste otra vez en el baño.', 'No les digas lo que recuerdas. Ni siquiera a la radio.'],
  1: ['Tu sombra te espera en el muro frente a la plaza. La frecuencia está escrita arriba.', 'Lo que la sombra diga, ya lo dijiste tú. Otra vez.'],
  2: ['Antes del cerro, camina por Llolleo. Alguien te esperaba a cenar. Mira lo que dejaron.',
    'Hay una puerta que no lleva a ninguna parte. Crúzala, aunque te dé miedo.'],
  3: ['No entres otra vez en esa habitación. O entra, pero no le creas lo que veas.', 'Si lees la ficha, la ficha te lee a ti.'],
  4: ['No necesitas encontrar al original. Nunca hubo uno.', 'Guarda la foto. Es lo único que no fabricaron ellos.'],
  5: ['No es un molde. Es una prueba. No la entregues.', 'Cuando llegues al final, no contestes.'],
};

export function crearEmisoras(audio, voces) {
  const caja = document.getElementById('emisora');
  const nombre = caja.querySelector('.em-nombre'), linea = caja.querySelector('.em-linea');
  // numeros(): frases calculadas en el momento (hacia dónde queda la mancha más cercana)
  const ESTACIONES = [
    { f: 13.9, nombre: 'CANAL DE MANTENIMIENTO', lineas: (c) => [
      'R9. Protocolo de nacimiento. Sujeto 0317.',
      ...(R9[c.capitulo ?? 0] || R9[0]),
      'Registro '+String((c.vueltas||0)+1).padStart(3,'0')+': memoria reconstruida.',
      'Las manchas son recuerdos, no llaves.',
      'Si encuentra una puerta sin edificio, crúcela. Anote la discontinuidad.',
    ] },
    { f: 77.3, nombre: 'ECO', lineas: (c) => [
      ...(c.eco ? ['«' + c.eco.replace(/\n/g, ' ') + '»', 'Eso lo pensaste antes. La otra vez también.'] : ['Todavía no has pensado nada que valga la pena repetir.']),
      'El último registro contiene '+(c.pasos||0)+' pasos.',
      'Ha recuperado '+(c.halladas||0)+' de tres recuerdos.',
      'Si la voz de 94.3 le promete una salida, pregunte quién está hablando.',
      'La siguiente copia ya ha empezado a soñar.',
    ] },
    { f: 66.0, nombre: 'NÚMEROS', lineas: (c) => c.numeros() },
    { f: 94.3, nombre: 'LA VOZ', lineas: (c) => [...(c.mensaje ? ['Soy yo. El de la vuelta anterior. Te dejé dicho que no les dijeras nada.'] : []), ...(DISIDENTE[c.capitulo ?? 0] || []), ...GUIA.slice(2),
      ...(c.vueltas > 0 ? ['No confíes en la voz de 77.3. No recuerda tu primera muerte.'] : []), ...(c.muertes > 1 ? ['Ya moriste ' + c.muertes + ' veces. Yo también. Por eso sé el camino.'] : [])] },
    { f: 101.7, nombre: 'NOTICIAS DE AYER', lineas: (c) => [...Object.entries(NOTICIAS_LUEGO).filter(([k]) => (c.capitulo ?? 0) >= +k).flatMap(([, l]) => l).reverse(), ...NOTICIAS] },
  ];
  let actual = null, k = 0, t = 0;

  function actualizar(dt, dial, contexto) {
    const est = ESTACIONES.find((e) => Math.abs(e.f - dial) < 0.45) || null;
    if (est !== actual) {
      actual = est; t = 99; k = 0; voces?.callarRadio();
      caja.hidden = !est;
      audio.voz(est ? 1 : 0);
      if (est) nombre.textContent = `FM ${est.f.toFixed(1)} · ${est.nombre}`;
    }
    if (!est) return null;
    t += dt;
    if (t > 5.5 && !voces?.hablando()) {   // no cambia de frase mientras habla una voz grabada (la radio o él)
      t = 0;
      const ls = est.lineas(contexto);
      linea.textContent = ls[k % ls.length];
      voces?.decir(linea.textContent);
      if(est.f===13.9 && k>=2) contexto.registrar?.('archivo');
      if(est.f===77.3 && k>=2) contexto.registrar?.('eco');
      k++;
    }
    return est;
  }

  function callar() { if (actual) { actual = null; caja.hidden = true; audio.voz(0); voces?.callarRadio(); } }

  return { actualizar, callar };
}
