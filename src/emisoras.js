// La radio en el centro (docs/GUION_RADIO.md, 30-11-2026). Tres preguntas: ¿qué frecuencia?, ¿desde dónde?, ¿qué significa?
//   · Señal según el lugar: cada emisora tiene fuentes (un punto y un alcance). Lejos, sólo estática y palabras sueltas.
//   · Afinar: la frase llega tapada («No l▒s d▒gas…») y se limpia al afinar fino y con buena señal. La voz grabada sólo
//     suena cuando la frase está limpia.
//   · Libreta: las frecuencias se descubren en el mundo (la tapa de la radio, un afiche, la ficha, una cabina, la sangre) o
//     al oírlas limpias por primera vez. Sólo las conocidas se marcan en el dial y atraen la aguja.
//   · Riesgo: 31.7 en la calle atrae a la sombra. La radio se puede apagar (C, o LB + RB en el mando).
export const FRECUENCIAS = [13.9, 31.7, 31.8, 66.0, 71.3, 77.3, 94.3, 101.7];   // 31.8: sólo existe cuando se conoce (las siete hojas)
export const NOMBRES = { 13.9: 'R9 · MANTENCIÓN', 31.7: 'LA FRECUENCIA MUERTA', 66.0: 'NÚMEROS', 71.3: 'TU SOMBRA', 77.3: 'ECO', 94.3: 'LA VOZ', 101.7: 'NOTICIAS', 31.8: 'UN MINUTO DESPUÉS' };

// ------------------------------------------------------------------ el guion (líneas por capítulo; ver GUION_RADIO.md)
const NOTICIAS = {
  0: ['…y en el sector de la plaza sur se mantiene la niebla. Seguimos sin noticias del hombre del abrigo verde, desaparecido anoche.',
    'Se le vio por última vez entrando a los baños públicos. Si alguien lo ve, por favor, que no lo despierte.',
    'Son las tres diecisiete. Repetimos: las tres diecisiete.'],
  1: ['Vecinos reportan una sombra pegada al muro frente a la plaza del baño. La municipalidad informa que no es una sombra.',
    'Se recuerda a la comunidad no sintonizar frecuencias escritas en los muros.'],
  2: ['Vecinos de la feria reportan a un hombre con abrigo verde sentado frente a las radios, desde las tres diecisiete. No se ha movido. Sonríe.',
    'El Sanatorio de la Pendiente desmiente tener pacientes. Sin embargo, su lavandería sigue funcionando.'],
  3: ['Corrección: los desaparecidos con abrigo verde son dos. O tres. La cifra cambia cada vez que alguien llama.',
    'Se pide a quien despierte en un baño público que no suba solo al cerro.'],
  4: ['Último momento: el hombre del abrigo verde fue visto a la misma hora en el baño, en el cerro y en el canal.',
    'La fábrica R9 anuncia una nueva inauguración. Están todos invitados. Nadie tiene que traer la cara.'],
  5: ['Un vecino de la plaza central denuncia una puerta con candado nuevo. Detrás se oyen radios. Todas en la misma frecuencia.',
    'La capilla atenderá confesiones hasta las tres diecisiete. Como todas las noches.'],
  6: ['No hay noticias de mañana.', 'Son las tres diecisiete.'],
};
const R9 = {
  0: ['Sujeto cero tres uno siete activo. Despertar dentro de lo previsto.', 'Lo estamos escuchando con claridad. Gracias por sintonizarnos.'],
  1: ['Sujeto cero tres uno siete. Continúe el procedimiento.', 'La reacción gástrica ante la propia imagen es esperable.'],
  2: ['Su ritmo cardíaco es de ciento doce. Es esperable. Le sugerimos subir al segundo piso.',
    'Considere la siguiente hipótesis, sujeto: un genio muy poderoso y astuto ha empleado toda su industria en engañarlo. Puede dejar de considerarla. Es correcta.'],
  3: ['Su admisión está vigente. La pieza doce lo espera.', 'El deterioro corporal no invalida la reconstrucción.'],
  4: ['Segundo registro completo. Regrese al punto de origen, sujeto: el baño de la plaza sur.',
    'Las grabaciones de la radio de la calle son material de archivo. Le rogamos no reproducirlas.'],
  5: ['Tercer registro completo. Gracias por su colaboración, sujeto. El portón norte lo espera. El canal está indicado en el letrero.',
    'Toda fotografía es un molde. Entréguela.'],
  6: ['Bienvenido otra vez. Su lugar ya está preparado.', 'Deposite la fotografía en la bandeja de moldes. Toda fotografía es un molde.'],
};
const ANTERIOR = {
  0: ['Si me oyes, despertaste otra vez en el baño.', 'No les digas lo que recuerdas. Ni siquiera a la radio.'],
  1: ['¿Me oyes? No te muevas tanto, se corta. … Bien. Haz la lista en orden. Si te saltas algo, la ciudad no te reconoce. Primero el niño. Siempre el niño.',
    'En la casa, pon la radio en la misma que tiene la mesa. Hay dibujos que sólo se ven así.',
    'No te detengas a mirar a las viejas de la pared. Sí, saben cosas. No, no te van a gustar. Yo me detuve.',
    'Lo único tuyo va a ser lo que hagas distinto de la lista. Anótalo con lápiz, que la lista está en tinta.'],
  2: ['En el sanatorio hay una ficha con tu nombre. Sin tu número no la vas a encontrar: lo leen bajo tierra, en el sesenta y seis.',
    'No vayas al cine. … Ya sé que vas a ir. Yo también fui.',
    'Cuando estés en el segundo piso, pon treinta y uno siete. Sigue la respiración. Es la tuya.'],
  3: ['La ficha tiene una nota en rojo. La escribí yo. Hazme caso esa vez.',
    'Cuando estés en el segundo piso, pon treinta y uno siete. Sigue la respiración. Es la tuya.'],
  4: ['Lo viste, ¿no? Tranquilo. Yo también vomité la primera vez. Y la segunda.',
    'En la radio de la calle hay una cinta mía. Escúchala antes de volver al baño. No te va a gustar mi voz.',
    'Si quieres oír lo que ya hiciste esta noche, pon siete siete tres. No te va a gustar.',
    'Vuelve al baño. Allá empieza y allá se cierra. Siempre.'],
  5: ['La foto la guarda la boca del muro. Mete la mano: muerde despacio.',
    'Guarda la foto. Es lo único que no fabricaron ellos.',
    'El portón tiene un número escrito. Sintonízalo y te abren. No te alegres.'],
  6: ['No es un molde. Es una prueba. No la entregues.', 'Cuando llegues al final, no contestes.',
    'Cuando te pregunten, apaga la radio. Callar también es una respuesta. Es la única que no esperan.',
    'Si juntaste mis siete hojas, ya sabes qué número. Donde preguntan, ahí se contesta. Un minuto después.'],
};
const PASILLO = ['¡Izquierda! No, sigue derecho. ¡Sigue!', 'No mires atrás. Ya sabes lo que hay atrás.', 'Ahí, la luz. Llegué hasta ahí. Más allá no sé.'];
const MUERTA = ['(estática; debajo, una respiración lenta, de alguien que duerme)', '(alguien se da vuelta en una cama)', '(una tos. Después, nada. Después, otra vez la respiración)'];

// ------------------------------------------------------------------ utilidades
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// plena cerca de la fuente (hasta ~40 % del alcance) y cae después, hasta cero en el borde
const cerca = (d, r) => Math.min(1, Math.max(0, 1 - d / r) * 1.7);
function tapar(texto, claridad, semilla) {
  if (claridad >= 0.85) return texto;
  let s = semilla;
  const azar = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const q = Math.min(0.9, (0.85 - claridad) * 1.25);
  return [...texto].map((ch) => (/[a-záéíóúñü0-9]/i.test(ch) && azar() < q ? '▒' : ch)).join('');
}

export function crearEmisoras(audio, voces) {
  const caja = document.getElementById('emisora');
  const nombre = caja.querySelector('.em-nombre'), linea = caja.querySelector('.em-linea');
  const conocidas = new Set();
  const oyentes = new Set();
  let actual = null, k = 0, t = 99, frase = '', claridadAntes = 0;

  function anotar(f, como) {
    f = +(+f).toFixed(1);
    if (!FRECUENCIAS.includes(f) || conocidas.has(f)) return false;
    conocidas.add(f); oyentes.forEach((cb) => cb(f, como));
    return true;
  }
  // cualquier texto del juego que diga una frecuencia conocida la anota (la tapa de la radio, un afiche, la ficha…)
  function anotarDesdeTexto(texto) {
    for (const m of String(texto).matchAll(/\b(\d{2,3}[.,]\d)\b/g)) anotar(m[1].replace(',', '.'), 'texto');
  }

  // fuerza de la señal (0..1) de cada emisora, según el lugar
  function senal(f, c) {
    if (c.especial?.[f]) return Math.max(c.especial[f].senal, senalBase(f, c));
    return senalBase(f, c);
  }
  function senalBase(f, c) {
    const pj = c.pj, z = c.zona, L = c.lugares;
    switch (f) {
      case 101.7: return z === 'ciudad' ? 1 : 0.6;
      case 31.7:
        if (z === 'sanatorio') return Math.max(0.25, L.pieza12 && pj.y > 7 ? cerca(dist(pj, L.pieza12), 16) : 0);
        if (z === 'ciudad') return Math.max(0.3, cerca(dist(pj, L.bano), 10));
        return 0.3;
      case 71.3: return z === 'ciudad' && c.paso === 1 && c.permiteSombra !== false ? cerca(dist(pj, L.sombra), 13) : 0;
      case 94.3:
        if (z === 'pasillos' || z === 'fiesta') return 1;
        if (z !== 'ciudad') return 0.2;
        return Math.max(0.25, cerca(Math.abs(pj.z - L.canalZ), 12), ...L.cabinas.map((p) => cerca(dist(pj, p), 8)));
      case 13.9:
        if (z === 'sanatorio' || z === 'r9') return 1;
        if (z !== 'ciudad') return 0.15;
        return Math.max(0.15, cerca(dist(pj, L.porton), 30));
      // 77.3: el eco; y la voz del anterior, más fuerte cerca de la hoja que sigue (el rastreo)
      case 77.3: return z === 'ciudad' ? Math.max(0.2, cerca(dist(pj, L.bano), 9), c.hoja ? cerca(c.hoja.d, 18) : 0) : 0.2;
      case 31.8: return z === 'r9' ? 1 : 0.6;
      case 66.0: return z === 'metro' ? (c.trenPasa ? 0.3 : 1) : z === 'ciudad' ? Math.max(0.2, ...L.cabinas.map((p) => cerca(dist(pj, p), 10))) : 0.2;
    }
    return 0;
  }
  function lineas(f, c) {
    if (c.especial?.[f]?.lineas) return c.especial[f].lineas;   // lo que suena por el lugar (historia.radioLugar)
    const cap = c.capitulo ?? 0, porCap = (o) => { for (let i = cap; i >= 0; i--) if (o[i]) return o[i]; return []; };
    switch (f) {
      case 101.7: return porCap(NOTICIAS);
      case 13.9: return porCap(R9);
      case 94.3:
        if (c.zona === 'pasillos') return PASILLO;
        return [...(c.mensaje ? ['Soy yo. El de la vuelta anterior. Te dejé dicho que no les dijeras nada.'] : []), ...porCap(ANTERIOR),
          ...(c.muertes >= 3 ? ['Lo que fue, eso será. Lo que se hizo, eso se hará. No te lo digo para consolarte. Te lo digo para que dejes de sorprenderte.'] : [])];
      case 31.7: return c.zona === 'ciudad' && c.enBano && c.paso >= 3 ? ['La ciudad era la mancha del baño.', ...MUERTA] : MUERTA;
      case 71.3: return ['Pieza doce. Sanatorio de la Pendiente. Ahí te dejaste.'];
      case 31.8: return c.zona === 'r9' ? ['(silencio. Por primera vez, nadie pregunta nada.)', 'Son las tres dieciocho.'] : ['(silencio limpio. Ni estática.)'];
      case 77.3: {
        if (c.hoja && c.hoja.d < 18) return [`(una voz cansada, igual a la tuya) «…la dejé ${c.hoja.lugar}…»`, `«Página ${c.hoja.pag}. No la pierdas otra vez».`];
        const h = (c.historial || []).slice(0, 3);
        return h.length ? h.map((x) => '«' + x.replace(/\n/g, ' ') + '»') : ['(nada: todavía no has hecho nada que se pueda repetir)'];
      }
      case 66.0: return c.numeros();
    }
    return [];
  }

  // dial: la frecuencia; -1 sin radio; null apagada
  function actualizar(dt, dial, c) {
    if (dial == null || dial < 0) { callar(); return null; }
    // la emisora más cercana al dial (31.8 sólo si ya se conoce)
    let f = null;
    for (const x of FRECUENCIAS) { if (x === 31.8 && !conocidas.has(31.8)) continue; const d = Math.abs(x - dial); if (d < 0.55 && (f == null || d < Math.abs(f - dial))) f = x; }
    if (f !== actual) { actual = f; t = 99; k = 0; frase = ''; claridadAntes = 0; voces?.callarRadio(); caja.hidden = f == null; audio.voz(f == null ? 0 : 1); }
    if (f == null) return null;
    const s = senal(f, c);
    // afinada de sobra a menos de 0,2; desde ahí se ensucia hasta perderse a 0,55
    const afinado = Math.max(0, Math.min(1, 1 - (Math.abs(dial - f) - 0.2) / 0.35));
    const claridad = s * afinado;
    audio.voz(0.25 + 0.75 * claridad);
    nombre.textContent = `FM ${f.toFixed(1)} · ${conocidas.has(f) ? NOMBRES[f] : '?'}`;
    // 31.7 en la calle te delata: la sombra te encuentra antes
    if (f === 31.7 && c.zona === 'ciudad' && !c.enBano && c.sombra && !c.sombra.activa) c.sombra.espera = Math.max(0, (c.sombra.espera ?? 0) - dt * 2);
    t += dt;
    if (t > 5.5 && !voces?.hablando()) {
      t = 0;
      const ls = lineas(f, c);
      frase = ls.length ? ls[k % ls.length] : '';
      if (claridad >= 0.85) { voces?.decir(frase); if (f === 13.9 && k >= 1) c.registrar?.('archivo'); if (f === 77.3 && k >= 1) c.registrar?.('eco'); }
      k++;
    }
    linea.textContent = tapar(frase, claridad, Math.floor(f * 10) + k * 7919);
    // oírla limpia por primera vez la anota en la libreta
    if (claridad >= 0.85 && claridadAntes < 0.85 && frase) anotar(f, 'oída');
    claridadAntes = claridad;
    return { f, claridad, senal: s, frase };
  }

  function callar() { if (actual != null) { actual = null; caja.hidden = true; audio.voz(0); voces?.callarRadio(); } }

  return {
    actualizar, callar, anotar, anotarDesdeTexto,
    conoce: (f) => conocidas.has(+(+f).toFixed(1)),
    get conocidas() { return [...conocidas].sort((a, b) => a - b); },
    alAnotar: (cb) => oyentes.add(cb),
    senal,
  };
}
