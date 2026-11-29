// Coordenadas de una localidad ficticia: compresión geográfica, no cartografía real.
// Los anclajes del original permanecen para conservar misiones y partidas.
export const LIMITES = { x0: -151, x1: 59, z0: -59, z1: 104 };
export const ESTRELLA = { x: -88, z: 27, radio: 12.5, anillo: 18 };
export const HITOS = [
  { id: 'estrella', nombre: 'PLAZA LA ESTRELLA', x: -88, z: 27 },
  { id: 'plaza', nombre: 'PLAZA DE LLOLLEO', x: 0, z: 0 },
  { id: 'geranios', nombre: 'LOS GERANIOS', x: -70, z: -15 },
  { id: 'estacion', nombre: 'EX ESTACIÓN LLOLLEO', x: -110, z: -19 },
  { id: 'sauce', nombre: 'ESTERO EL SAUCE', x: -94, z: -33 },
  { id: 'humedal', nombre: 'OJOS DE MAR', x: -124, z: 78 },
  { id: 'cristo', nombre: 'MIRADOR DEL MAIPO', x: -66, z: 87 },
  { id: 'providencia', nombre: 'DIVINA PROVIDENCIA', x: 0, z: -44 },
  { id: 'kumon', nombre: 'KUMON', x: -22, z: 50.44 },
];

// Vías explícitas: el mapa, el suelo y las pruebas leen la misma topología.
export const VIAS = [
  { id:'aromos', nombre:'LOS AROMOS', ancho:6, puntos:[[-55,33],[-63,36],[-72,35],[-88,45],[-107,47],[-120,42]] },
  { id:'providencia', nombre:'DIVINA PROVIDENCIA', ancho:6, puntos:[[-55,-11],[-65,-9],[-70,4],[-72,17]] },
  { id:'portales', nombre:'DIEGO PORTALES', ancho:5, puntos:[[-88,9],[-87,-5],[-81,-18],[-68,-25],[-55,-25]] },
  { id:'estacion', nombre:'CAMINO A LA ESTACIÓN', ancho:5, puntos:[[-106,27],[-119,16],[-121,-2],[-111,-15],[-104,-25],[-103,-45]] },
  { id:'santarita', nombre:'SANTA RITA', ancho:5, puntos:[[-76,39],[-62,54],[-56,67],[-66,80]] },
  { id:'canelo', nombre:'DEL CANELO', ancho:4, puntos:[[-88,45],[-92,60],[-103,68],[-117,73]] },
  { id:'irarr', nombre:'IRARRÁZAVAL', ancho:4.5, puntos:[[-101,40],[-114,55],[-131,62],[-139,78]] },
  { id:'huidobro', nombre:'GARCÍA HUIDOBRO', ancho:4.5, puntos:[[-101,14],[-109,5],[-107,-7],[-103,-15]] },
  { id:'costanera', nombre:'BORDE DE LAS LAGUNAS', ancho:3.4, puntos:[[-139,78],[-133,88],[-116,95],[-99,89],[-83,83],[-66,80],[-56,67],[-48,58],[-33,55],[-11,55]] },
];
export const ANILLO = Array.from({length:33},(_,i)=>{
  const a=i/32*Math.PI*2; return [ESTRELLA.x+Math.sin(a)*18,ESTRELLA.z+Math.cos(a)*18];
});
export function distanciaTramo(x,z,a,b) {
  const dx=b[0]-a[0], dz=b[1]-a[1], t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
export function cercaDeVia(x,z,margen=0) {
  return [...VIAS,{ancho:5,puntos:ANILLO}].some(v=>v.puntos.slice(1).some((b,i)=>distanciaTramo(x,z,v.puntos[i],b)<v.ancho/2+margen));
}
// Cuesta al mirador. Es una única superficie continua, compartida por malla y física.
export function alturaLlolleo(x,z) {
  if(x < -78 || x > -48 || z < 54 || z > 100) return 0;
  const borde=Math.min(1,(x+78)/5,( -48-x)/5,(100-z)/5);
  return Math.max(0,Math.min(4.8,(z-54)*.17))*Math.max(0,borde);
}
export function gradoAnomalia({modo317=false,halladas=0,vueltas=0}={}) {
  return Math.min(3,(modo317?1:0)+(halladas>=2?1:0)+Math.min(2,vueltas));
}
