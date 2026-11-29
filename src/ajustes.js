// Ajustes del jugador (accesibilidad, sonido, subtítulos y mando), en la pausa. Se guardan en este navegador.
// Bajar un efecto nunca quita información: los subtítulos, pensamientos y avisos siguen igual.
const CLAVE = 'frecuencia-muerta:ajustes:v1';
export const POR_DEFECTO = {
  voces: 1, ambiente: 1, cuerpo: 1, interferencia: 1,   // volúmenes (0 a 1)
  sacudidas: 1,        // temblor de cámara (0 a 1)
  distorsion: 1,       // ondas y psicodelia de la imagen (0 a 1)
  destellos: true,     // el rostro que salta a pantalla completa (si no: más tenue y breve)
  sangre: true,        // sangre y vómito visibles (si no: se dicen, no se ven)
  cuerpoIntenso: true, // daño corporal en la textura del personaje (si no: moderado)
  subtitulos: true, subTam: 1, subFondo: false,   // subtítulos: activos, tamaño, franja oscura detrás
  minimapa: true,      // el plano chico de la esquina
  sensibilidad: 1, zonaMuerta: 0.18, invertirY: false, vibracion: true,   // mando
};
export const ajustes = { ...POR_DEFECTO };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch { /* sin almacenamiento: valores por defecto */ }
const oyentes = new Set();
export function alCambiar(f) { oyentes.add(f); f(ajustes); }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(ajustes)); } catch { /* nada */ } oyentes.forEach((f) => f(ajustes)); }

// [clave, rótulo, mín, máx, paso]
const DESLIZ = [['voces', 'Voces'], ['ambiente', 'Ambiente y música'], ['interferencia', 'Interferencias de radio'], ['cuerpo', 'Sonidos del cuerpo'],
  ['sacudidas', 'Sacudidas de cámara'], ['distorsion', 'Distorsión de la imagen'], ['subTam', 'Tamaño de subtítulos', 0.8, 1.6, 0.1],
  ['sensibilidad', 'Mando: sensibilidad', 0.3, 2, 0.1], ['zonaMuerta', 'Mando: zona muerta', 0.05, 0.4, 0.01]];
const CASILLAS = [['subtitulos', 'Subtítulos'], ['subFondo', 'Fondo detrás de los subtítulos'], ['minimapa', 'Minimapa'],
  ['destellos', 'Sustos a pantalla completa'], ['sangre', 'Sangre y vómito visibles'], ['cuerpoIntenso', 'Daño corporal intenso'],
  ['invertirY', 'Mando: invertir eje vertical'], ['vibracion', 'Mando: vibración']];

// el panel dentro de la pausa
export function montarPanel(contenedor) {
  const pintar = () => { contenedor.innerHTML = '<b class="aj-titulo">AJUSTES</b>' +
    DESLIZ.map(([k, t, a = 0, b = 1, p = 0.1]) => `<label class="aj-fila">${t}<input type="range" min="${a}" max="${b}" step="${p}" data-k="${k}" value="${ajustes[k]}"></label>`).join('') +
    CASILLAS.map(([k, t]) => `<label class="aj-fila aj-casilla"><input type="checkbox" data-k="${k}" ${ajustes[k] ? 'checked' : ''}> ${t}</label>`).join('') +
    '<button type="button" class="aj-boton" data-accion="restaurar">Restaurar</button>'; };
  pintar();
  contenedor.addEventListener('input', (e) => {
    const k = e.target.dataset?.k; if (!k) return;
    ajustes[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; guardar();
  });
  contenedor.addEventListener('click', (e) => {
    if (e.target.dataset?.accion !== 'restaurar') return;
    Object.assign(ajustes, POR_DEFECTO); guardar(); pintar();
  });
  // que las flechas y letras dentro del panel no muevan al personaje
  contenedor.addEventListener('keydown', (e) => { if (!['Escape', 'Tab', 'KeyQ', 'KeyJ'].includes(e.code)) e.stopPropagation(); else e.target.blur?.(); });
}
