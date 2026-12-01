import { siguienteRecuerdo } from './guia.js';
import { voz } from './voces.js';
// Todo lo que se puede examinar con E, con sus textos. Las viejas y el charco revelan dónde está una mancha (queda
// anotada en el plano); los televisores, el teléfono y los afiches mandan a las emisoras; la basura guarda hojas de un
// cuaderno, arrancadas (las escribió el anterior: cuaderno.js, HOJAS). Además: pilas (basura y autos), el casete (auto de la radio),
// la llave (la boca), la puerta con candado y la foto que hay detrás.
const AUTOS = [
  'En el asiento hay un abrigo verde\nigual al tuyo. Está mojado.',
  'El reloj del tablero marca 03:17.\nEl auto no tiene motor.',
  'Alguien escribió en el vidrio empañado,\ndesde adentro: «no salgas».',
  'La radio del auto está encendida en 94.3.\nUna voz dice tu nombre y se corta.',
  'Hay ratas en la guantera.\nUna lleva un diente.',
  'Las llaves están puestas.\nEl llavero dice R9.',
];
const AFICHES = [
  'SE BUSCA\nHombre, abrigo verde, fuma.\nVisto por última vez a las 03:17.',
  'FIESTA EN LA FÁBRICA R9\nEntrada: tres recuerdos.',
  'RADIO 94.3\nLa voz que te acompaña de noche.',
  '¿PERDISTE TU CARA?\nPregunta en la plaza central.',
  'SE ARRIENDA\nBaño público con vista a la plaza.',
  'RADIO 101.7 · NOTICIAS DE AYER\nTodo lo que ya pasó, otra vez.',
];
const BAILARINES = [
  'No tiene cara.\nLleva tu reloj: 03:17.',
  'Baila con los ojos cerrados.\nNo tiene ojos.',
  'Te ofrece un cigarro.\nEs el tuyo.',
  'Te dice al oído: «llegaste tarde».\nNo tiene boca.',
];

export function registrarCosas({ interaccion, ciudad, siniestro, detalles, fiesta, plano, pistas, audio, juego, estadoJuego, orinar,
  inventario, puerta, avisar, siguiente }) {
  const sigue = () => siguiente?.() || siguienteRecuerdo(juego.halladas);   // [lugar, frase]: lo que sigue en el cuaderno
  const lleva = inventario.lleva;
  const agregar = interaccion.agregar;
  const sit = ciudad.sitios;
  const fr = siniestro.frecuencias;

  // revela una mancha: la que nadie ha contado todavía; queda anotada en el plano
  function revelarSiguiente() {
    const x = pistas.siguiente(plano.revelada);
    if (!x) return null;
    plano.revelar(x.i);
    return { n: x.i + 1, donde: pistas.describir(x.f.pos) };
  }

  // La repisa queda junto a los urinarios, al alcance de la mano al despertar.
  const radio = sit.bano.radio;
  agregar({zona: 'ciudad', pos: radio.position, radio: 2, prioridad: 1, activo: () => !lleva.radio,
    etiqueta: 'recoger la radio', accion: () => {
      if (lleva.radio) return null;
      radio.visible = false;
      // la meta, dicha al tomar la radio (la primera vez de la partida)
      const meta = juego.metaDicha ? '' : '\nEstá encendida en 101.7. Un locutor: «…tres veces, dicen. La sombra, el sanatorio del cerro, el baño. Y el portón se abre».';
      juego.metaDicha = true;
      juego.dial = 101.7;
      avisar?.('radio');   // y en el bolsillo de adentro, el cuaderno (historia.js)
      return inventario.dar('radio') + '\nEn la tapa, grabado con un clavo: 31.7. Está tibia, como si alguien la hubiera tenido en la mano hasta recién.' + meta
        + '\nAlgo te pesa en el bolsillo de adentro: un cuaderno mojado. Tiene tu letra.';
    }});

  // las tres manchas: con la radio en 31.7 se escuchan (y cuentan); sin ella, no suenan
  fr.forEach((f) => agregar({
    zona: 'ciudad', pos: f.pos, radio: 3.6, activo: () => !f.hallada && !f.propia,
    etiqueta: () => (juego.modo317 ? 'escuchar la mancha' : 'tocar la mancha'),
    accion: () => {
      if (!lleva.radio) return 'La mancha vibra. Dejé la radio en la repisa del baño.';
      if (!juego.modo317) { audio.tecla(); return 'Está tibia. Tiene tu forma, pero no suena.\nPon la radio en 31.7 (Z / X) y vuelve a tocarla.'; }
      f.hallada = true;
      estadoJuego.hallazgo(f.texto);
      return null;
    },
  }));

  // las viejas que miran la pared
  let fotoMostrada = false;
  for (const v of siniestro.depurar.viejas) {
    agregar({
      zona: 'ciudad', pos: () => (v.girada ? v.frente.position : v.espalda.position), radio: 2.6,
      activo: () => v.espalda.visible || v.frente.visible,
      etiqueta: () => (v.girada ? 'mirarla a la cara' : lleva.foto && !fotoMostrada ? 'mostrarle la foto' : 'tocarle el hombro'),
      accion: () => {
        if (v.girada) { estadoJuego.susto(0.7); return 'No tiene cara.\nSigue murmurando tu nombre.'; }
        if (lleva.foto && !fotoMostrada) {
          fotoMostrada = true;
          fr.forEach((f, i) => { if (!f.hallada) plano.revelar(i); });
          audio.latido(0.8);
          return 'Mira la foto mucho rato, sin darse vuelta.\n«Ese eres tú. Antes de la fábrica».';
        }
        const r = revelarSiguiente();
        audio.chirrido(); voz('vieja:hombro');   // la primera vez, se le oye
        return `Murmura contra la pared, sin darse vuelta:\n«${sigue()[1]}»`;
      },
    });
  }

  // el charco que es un ojo
  agregar({
    zona: 'ciudad', pos: siniestro.ojo.position, radio: 4.2, etiqueta: 'mirarte en el charco',
    accion: () => {
      const r = revelarSiguiente();
      audio.latido(0.6);
      return `En el agua no sale tu cara.\nSale ${sigue()[0]}.`;
    },
  });

  // los televisores de la vitrina
  let casetePuesto = false;
  agregar({
    zona: 'ciudad', pos: siniestro.depurar.tvs[0].position, radio: 4.0,
    etiqueta: () => (lleva.casete && !casetePuesto ? 'poner el casete' : 'mirar los televisores'),
    accion: () => {
      if (lleva.casete && !casetePuesto && juego.teleBloqueada) {   // el que se mira tapa la ranura (televidentes.js)
        audio.latido(0.5);
        return 'Un hombre con tu abrigo está pegado al vidrio, justo sobre la ranura del casete.\nNo te mira: se está mirando. No se mueve.\nDetrás del vidrio, la radio vieja sigue en 94.3. Las pantallas comen de esa señal.';
      }
      if (lleva.casete && !casetePuesto) {
        casetePuesto = true; lleva.casete = false;   // queda en la vitrina
        const r = revelarSiguiente();
        audio.chirrido();
        return 'En todas las pantallas: un niño en este mismo baño,\nmeando en el muro. Eres tú.\n'
          + `Al final se ve ${sigue()[0]}.`;
      }
      if (juego.teleBloqueada) return 'Te ves de espaldas, en vivo. Delante de ti, el del vidrio también se mira.\nEn la vitrina hay una radio vieja\nsintonizada en 94.3.';
      return 'Te ves de espaldas, en vivo.\nEn la vitrina hay una radio vieja\nsintonizada en 94.3.';
    },
  });

  // la boca del muro
  agregar({
    zona: 'ciudad', pos: siniestro.depurar.boca.position, radio: 3.4, etiqueta: 'meter la mano en la boca',
    accion: () => {
      estadoJuego.susto(0.8);
      if (!lleva.llave && !puerta.estado.abierta) {
        return `Muerde despacio. No duele.\nAl soltarte, escupe una llave oxidada.\n${inventario.dar('llave')}`;
      }
      return 'Muerde despacio. No duele.\nAl soltarte, escupe un papel:\n«tres recuerdos abren el R9».';
    },
  });

  // el teléfono que suena
  agregar({
    zona: 'ciudad', pos: siniestro.telefono.pos, radio: 2.6,
    etiqueta: () => (siniestro.telefono.sonando ? 'contestar el teléfono' : 'levantar el auricular'),
    accion: () => {
      if (siniestro.contestar(siniestro.telefono.pos)) {
        audio.golpe(0.6);
        return 'Contesté. Era mi propia voz.\nDijo «sesenta y seis punto cero»\ny colgó.';
      }
      return 'Sólo se oye la estática.\nY alguien que respira igual que tú.';
    },
  });

  // la puerta con candado, frente a la plaza central
  agregar({
    zona: 'ciudad', pos: puerta.pos, radio: 2.6,
    etiqueta: () => (puerta.estado.abierta ? 'mirar adentro' : lleva.llave ? 'abrir el candado con la llave' : 'revisar la puerta'),
    accion: () => {
      // la puerta que se abrió sola (main.js, desde la tercera vuelta): la foto sigue ahí si nadie la sacó
      if (puerta.estado.abierta && puerta.estado.sola && !puerta.estado.fotoDada) { puerta.estado.fotoDada = true; audio.rechinar(); return `Nadie tenía la llave. Alguien la abrió desde adentro.\nRadios en 31.7. Sobre la silla, la foto.\n${inventario.dar('foto')}`; }
      if (puerta.estado.abierta) return 'Radios encendidas en el suelo, todas en 31.7.\nYa no hay nada más.';
      if (!lleva.llave) { audio.golpe(0.3); return 'Tiene un candado nuevo,\nen una ciudad donde todo está podrido.\nNecesitas una llave.'; }
      lleva.llave = false;
      puerta.abrir(); puerta.estado.fotoDada = true;
      audio.rechinar();
      return `Adentro, cientos de radios encendidas, todas en 31.7.\nSobre una silla hay una foto.\n${inventario.dar('foto')}`;
    },
  });

  // el portón R9 cerrado
  agregar({
    zona: 'ciudad', pos: { x: sit.porton.position.x, z: sit.porton.position.z + 1.5 }, radio: 4.5,
    activo: () => !juego.porton, etiqueta: 'empujar el portón',
    accion: () => {
      audio.golpe(0.4);
      if (juego.halladas >= 3) return 'Cerrado con cadena. Detrás, música.\nEn el letrero: FÁBRICA R9 · MANTENCIÓN · CANAL 13.9.';
      const faltan = 3 - juego.halladas;
      const cual = ['tu sombra en el muro frente a la plaza', 'la pieza 12 del sanatorio, en el cerro', 'volver al baño donde despertaste'][Math.min(2, juego.halladas)];
      return `Cerrado con cadena. Detrás suena música.\nSe abre con tres recuerdos. Te falta${faltan === 1 ? '' : 'n'} ${faltan}: ahora, ${cual}.`;
    },
  });

  // orinar en el baño (en la calle también se puede, sin aviso)
  agregar({
    zona: 'ciudad', pos: { x: sit.bano.centro.x, z: sit.bano.muroSur - 0.6 }, radio: 1.8, etiqueta: 'orinar en el muro',
    accion: () => (orinar() ? (juego.vueltas === 0 ? 'Llevo años meando en este muro.\nEl muro se acuerda de mí.' : 'El muro ya sabe mi nombre.') : null),
  });

  // la basura: ratas y pilas (las hojas arrancadas del cuaderno están en los lugares: historia.js)
  let buscadas = 0;
  ciudad.basuras.forEach((b) => {
    let usada = false;
    agregar({
      zona: 'ciudad', pos: b, radio: 2.2, activo: () => !usada, etiqueta: 'revolver la basura',
      accion: () => {
        usada = true;
        audio.chillidos(b, 4);
        const pilas = buscadas++ % 2 === 0 ? `\n${inventario.dar('pilas')}` : '';
        return `Salen ratas.${pilas || ' No queda nada más.'}`;
      },
    });
  });

  // autos abandonados
  detalles.autos.forEach((a, i) => {
    let lleno = i === 0 || i === 6 ? 'pilas' : i === 3 ? 'casete' : null;
    agregar({
      zona: 'ciudad', pos: a, radio: 3.0, etiqueta: 'mirar dentro del auto',
      accion: () => {
        const texto = AUTOS[i % AUTOS.length];
        if (!lleno) return texto;
        const id = lleno; lleno = null;
        const hallazgo = id === 'casete' ? 'Adentro de la radio hay un casete.' : 'En la guantera hay pilas.';
        return `${texto}\n${hallazgo}\n${inventario.dar(id)}`;
      },
    });
  });

  // afiches pegados en los muros
  detalles.afiches.forEach((a, i) => agregar({
    zona: 'ciudad', pos: a, radio: 1.8, etiqueta: 'leer el afiche', accion: () => AFICHES[i % AFICHES.length],
  }));

  // en la fiesta: los que bailan sin cara
  fiesta.depurar.bailarines.forEach((b, i) => agregar({
    zona: 'fiesta', pos: b.m.position, radio: 2.0, etiqueta: 'mirarle la cara',
    accion: () => { estadoJuego.susto(0.5); return BAILARINES[i % BAILARINES.length]; },
  }));
}
