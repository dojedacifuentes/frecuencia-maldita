// Las voces grabadas (HeyGen, ver docs/AUDIO_PRODUCTION.md). El texto en pantalla sigue siendo la fuente: cada línea
// del manifiesto (src/AUDIO_MANIFEST.json) se busca por su texto exacto, o por una clave («final:…», «nucleo:pregunta»,
// «telefono:estrella»). Si falta el archivo o falla, no pasa nada: queda el subtítulo.
//   · Carga diferida: cada archivo se pide la primera vez que hace falta (y los de la misma fuente, de a poco, después).
//   · Nunca se pisan: suena una voz a la vez. Una más importante (prioridad más baja) corta a la otra; una menos
//     importante se omite. Los pensamientos se dicen una sola vez por partida.
//   · Mientras habla una voz, el ambiente y la estática bajan (audio.atenuar).
import MANIFIESTO from './AUDIO_MANIFEST.json';

// acceso para los módulos que no reciben las voces por parámetro (mision.js, examinar.js): voz('clave')
let instancia = null;
export function voz(clave, op) { return instancia ? instancia.decir(clave, op) : false; }

export function crearVoces(audio) {
  const porClave = new Map();
  for (const l of MANIFIESTO.lineas) if (l.archivo) porClave.set(l.texto, l);
  const buffers = new Map();
  const dichos = new Set();
  let actual = null;          // { src, linea, fin }
  const base = (import.meta.env?.BASE_URL ?? '/');

  function cargar(l) {
    if (!buffers.has(l.id)) {
      buffers.set(l.id, fetch(base + l.archivo)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((b) => audio.ctx.decodeAudioData(b))
        .catch(() => null));
    }
    return buffers.get(l.id);
  }
  // precarga suave: las de la misma fuente que una que ya sonó (para que la siguiente no se atrase)
  function precargar(fuente) { let n = 0; for (const l of porClave.values()) if (l.fuente === fuente && !buffers.has(l.id) && n++ < 3) cargar(l); }

  function detener() {
    if (!actual) return;
    try { actual.g.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.06); actual.src.stop(audio.ctx.currentTime + 0.3); } catch { /* ya terminó */ }
    actual = null; audio.atenuar(false);
  }

  // devuelve true si la línea existe (aunque el audio llegue después o no llegue)
  function decir(clave, { forzar = false } = {}) {
    const l = porClave.get(clave);
    if (!l) return false;
    if ((l.tipo === 'pensamiento' || l.tipo === 'entidad') && dichos.has(l.id)) return false;   // una vez por partida
    if (actual && actual.linea.prioridad <= l.prioridad && !forzar) return false;
    dichos.add(l.id);
    const pedido = Symbol();
    decir.ultimo = pedido;
    cargar(l).then((buf) => {
      if (!buf || decir.ultimo !== pedido) return;
      detener();
      const src = audio.ctx.createBufferSource(); src.buffer = buf;
      const g = audio.ctx.createGain(); g.gain.value = l.tipo === 'pensamiento' ? 1 : 0.85;
      src.connect(g).connect(audio.buses.voces);
      src.start();
      const yo = { src, g, linea: l };
      actual = yo;
      audio.atenuar(true);
      if (l.tipo === 'radio' || l.tipo === 'noticia') audio.voz(0.12);   // el murmullo sintético se aparta
      const fin = () => { if (actual === yo) { actual = null; audio.atenuar(false); } };
      src.onended = fin;
      setTimeout(fin, (buf.duration + 0.6) * 1000);   // por si el contexto de audio está suspendido y nunca termina
      precargar(l.fuente);
    });
    return true;
  }

  return instancia = {
    decir,
    // la radio se apaga o cambia de emisora: su voz se corta
    callarRadio() { if (actual && (actual.linea.tipo === 'radio' || actual.linea.tipo === 'noticia')) detener(); },
    // corta lo que suene (persecución, cinemática omitida)
    callar: detener,
    hablando: (tipo) => !!actual && (!tipo || actual.linea.tipo === tipo || (tipo === 'radio' && actual.linea.tipo === 'noticia')),
    tiene: (clave) => porClave.has(clave),
    get sonando() { return actual?.linea.id ?? null; },
    reiniciar() { dichos.clear(); detener(); },
    lineas: MANIFIESTO.lineas,
  };
}
