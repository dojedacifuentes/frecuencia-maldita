// Registro de partida para las pruebas con personas (docs/PLAYTEST.md). Local y anónimo: no guarda nombres ni datos
// del equipo, y no se envía a ningún lado. Se descarga como JSON desde la pausa («Exportar registro»).
const CLAVE = 'frecuencia-muerta:registro:v1';

export function crearRegistro(juego) {
  let r;
  try { r = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch { r = null; }
  if (!r || r.version !== 1) r = nuevo();
  function nuevo() {
    return { version: 1, inicio: new Date().toISOString(), segundosJugados: 0, capitulos: [], objetivos: [], muertes: 0,
      frecuencias: [], lugares: [], evidencias: [], acontecimientos: [], cinematicasOmitidas: [], finales: [], errores: [] };
  }
  const agregar = (lista, v) => { if (v != null && !r[lista].includes(v)) { r[lista].push(v); guardarPronto(); } };
  let pendiente = false;
  function guardarPronto() { if (pendiente) return; pendiente = true; setTimeout(() => { pendiente = false; try { localStorage.setItem(CLAVE, JSON.stringify(r)); } catch { /* nada */ } }, 1500); }

  addEventListener('error', (e) => { if (r.errores.length < 30) { r.errores.push(String(e.message).slice(0, 160)); guardarPronto(); } });
  addEventListener('unhandledrejection', (e) => { if (r.errores.length < 30) { r.errores.push('promesa: ' + String(e.reason).slice(0, 140)); guardarPronto(); } });

  let reloj = 0;
  return {
    // cada cuadro, sólo mientras se juega
    tick(dt, { capitulo, objetivo, dial, emisora, zona, evidencias }) {
      if (juego.estado !== 'jugando') return;
      r.segundosJugados += dt; reloj += dt;
      if (reloj < 1) return; reloj = 0;
      agregar('capitulos', capitulo);
      if (objetivo) agregar('objetivos', objetivo.slice(0, 80));
      if (emisora) agregar('frecuencias', emisora.toFixed(1));
      agregar('lugares', zona);
      for (const e of evidencias || []) agregar('evidencias', e);
      guardarPronto();
    },
    muerte() { r.muertes++; guardarPronto(); },
    final(desenlace) { r.finales.push({ desenlace, minuto: Math.round(r.segundosJugados / 60) }); guardarPronto(); },
    omitida(id) { r.cinematicasOmitidas.push(id); guardarPronto(); },
    // acontecimientos ambientales vistos (ecos.js): cuál y en qué minuto
    acontecimiento(id) { (r.acontecimientos ||= []).push({ id, minuto: Math.round(r.segundosJugados / 60) }); guardarPronto(); },
    datos: () => r,
    exportar() {
      const b = new Blob([JSON.stringify({ ...r, exportado: new Date().toISOString() }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'frecuencia-muerta-registro.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    },
    borrar() { r = nuevo(); try { localStorage.removeItem(CLAVE); } catch { /* nada */ } },
  };
}
