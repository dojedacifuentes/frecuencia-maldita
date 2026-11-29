// Ajustes del jugador (accesibilidad y sonido), en la pausa. Se guardan en este navegador.
// Bajar un efecto nunca quita información: los subtítulos, pensamientos y avisos siguen igual.
const CLAVE = 'frecuencia-muerta:ajustes:v1';
export const POR_DEFECTO = {
  voces: 1, ambiente: 1, cuerpo: 1, interferencia: 1,   // volúmenes (0 a 1)
  sacudidas: 1,        // temblor de cámara (0 a 1)
  distorsion: 1,       // ondas y psicodelia de la imagen (0 a 1)
  destellos: true,     // el rostro que salta a pantalla completa (si no: más tenue y breve)
  sangre: true,        // sangre y vómito visibles (si no: se dicen, no se ven)
  cuerpoIntenso: true, // daño corporal en la textura del personaje (si no: moderado)
};
export const ajustes = { ...POR_DEFECTO };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch { /* sin almacenamiento: valores por defecto */ }
const oyentes = new Set();
export function alCambiar(f) { oyentes.add(f); f(ajustes); }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(ajustes)); } catch { /* nada */ } oyentes.forEach((f) => f(ajustes)); }

const DESLIZ = [['voces', 'Voces'], ['ambiente', 'Ambiente y música'], ['interferencia', 'Interferencias de radio'], ['cuerpo', 'Sonidos del cuerpo'],
  ['sacudidas', 'Sacudidas de cámara'], ['distorsion', 'Distorsión de la imagen']];
const CASILLAS = [['destellos', 'Sustos a pantalla completa'], ['sangre', 'Sangre y vómito visibles'], ['cuerpoIntenso', 'Daño corporal intenso']];

// el panel dentro de la pausa
export function montarPanel(contenedor) {
  const pintar = () => { contenedor.innerHTML = '<b class="aj-titulo">AJUSTES</b>' +
    DESLIZ.map(([k, t]) => `<label class="aj-fila">${t}<input type="range" min="0" max="1" step="0.1" data-k="${k}" value="${ajustes[k]}"></label>`).join('') +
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
  contenedor.addEventListener('keydown', (e) => { if (!['Escape', 'Tab', 'KeyQ'].includes(e.code)) e.stopPropagation(); else e.target.blur?.(); });
}
