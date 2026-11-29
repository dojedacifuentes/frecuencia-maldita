// Render a 16:9. La geometría, las texturas y la luz construyen la estética del barrio.
import * as THREE from 'three';

// Temblor de vértices PS1 (fase 2 de arte): la consola no tenía decimales para la posición en pantalla y los vértices
// «saltaban» a una grilla. Se hace moderado (una grilla de 480×270) en el trozo de shader que usan todos los materiales
// del juego, así que no cuesta nada. Las mallas con shader propio (cielo, sangre) lo copian si lo necesitan.
export const GRILLA_TEMBLOR = 'vec2(480.0, 270.0)';
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;',
  `gl_Position = projectionMatrix * mvPosition;
  if (gl_Position.w > 0.0) { vec2 rejilla = ${GRILLA_TEMBLOR}; gl_Position.xy = floor(gl_Position.xy / gl_Position.w * rejilla + 0.5) / rejilla * gl_Position.w; }`);

const ANCHO_MAX = 854;   // 480p: la imagen se agranda sin suavizar (estilo PS1; ver #lienzo en estilo.css)

export function crearRender(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const objetivo = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true,
  });
  const post = new THREE.ShaderMaterial({
    uniforms: {
      tEscena: { value: objetivo.texture }, uTiempo: { value: 0 }, uCroma: { value: 0 },
      uDestello: { value: 0 }, uRasgado: { value: 0 }, uRojo: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      // paleta de la zona (paletas.js): tono de sombras y de luces, cuánto se mezcla, saturación y contraste
      uSombra: { value: new THREE.Color(0x24373d) }, uLuz: { value: new THREE.Color(0xd9c7a2) },
      uMezcla: { value: 0 }, uSat: { value: 1 }, uContraste: { value: 1 },
      uTramado: { value: 1 }, uOnda: { value: 0 }, uPsico: { value: 0 }, uGrano: { value: 0.022 },
    },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tEscena; uniform float uTiempo, uCroma, uDestello, uRasgado, uRojo, uMezcla, uSat, uContraste, uTramado, uOnda, uPsico, uGrano;
      uniform vec3 uSombra, uLuz;
      uniform vec2 uRes; varying vec2 vUv;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTiempo * 7.13) * 43758.5453); }
      // matriz de Bayer 4×4 (tramado ordenado, como el de la consola)
      float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
      float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }

      void main(){
        vec2 uv = vUv;
        // la frecuencia deforma el espacio (sólo en momentos de la historia: uOnda viene de la anomalía)
        if (uOnda > 0.0) uv += vec2(sin(uv.y * 17.0 + uTiempo * 1.3), cos(uv.x * 13.0 + uTiempo * 0.9)) * 0.0045 * uOnda;
        vec2 px = uv * uRes;
        float fila = floor(px.y / 3.0);
        if (uRasgado > 0.0 && rnd(vec2(fila, floor(uTiempo * 12.0))) < uRasgado) {
          uv.x += (rnd(vec2(fila, 3.0)) - 0.5) * 0.06;
        }
        float k = uCroma / uRes.x;
        vec3 c = vec3(texture2D(tEscena, uv + vec2(k, 0.)).r, texture2D(tEscena, uv).g, texture2D(tEscena, uv - vec2(k, 0.)).b);
        c = pow(max(c, 0.0), vec3(1.0 / 2.2));   // la escena viene en lineal: pasar a sRGB para la pantalla
        // Viñeta suave, sin grano ni tramado permanente.
        vec2 d = vUv - 0.5; c *= clamp(1.12 - dot(d, d) * 1.5, 0.45, 1.0);
        // grado de color de la zona: saturación, contraste y un tinte que va de las sombras a las luces
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, uSat);
        c = (c - 0.5) * uContraste + 0.5;
        // sombras frías y luces cálidas (separación de tonos): sólo cambia el color, no el brillo
        vec3 lw = vec3(0.299, 0.587, 0.114);
        vec3 hs = uSombra - dot(uSombra, lw), hl = uLuz - dot(uLuz, lw);
        c += hs * (1.0 - smoothstep(0.0, 0.6, l)) * uMezcla * 1.8 + hl * smoothstep(0.3, 1.0, l) * uMezcla * 1.5;
        // sin negros absolutos: lo más oscuro toma el color de la sombra de la zona
        c = max(c, uSombra * 0.55 + 0.012);
        // psicodelia (sólo en los momentos de máxima intensidad): el tono gira en bandas y se satura
        if (uPsico > 0.001) {
          float Y = dot(c, lw), I = dot(c, vec3(0.596, -0.274, -0.322)), Q = dot(c, vec3(0.211, -0.523, 0.312));
          float h = atan(Q, I) + uTiempo * 0.6 + vUv.y * 2.5, ch = length(vec2(I, Q)) * (1.0 + uPsico * 1.2) + uPsico * 0.06;
          I = ch * cos(h); Q = ch * sin(h);
          c = mix(c, vec3(Y + 0.956 * I + 0.621 * Q, Y - 0.272 * I - 0.647 * Q, Y - 1.106 * I + 1.703 * Q), uPsico);
        }
        // grano retro, muy leve
        c += (rnd(floor(px)) - 0.5) * uGrano;
        // color de 15 bits con tramado suave
        float b = (bayer4(gl_FragCoord.xy) - 0.5) * uTramado;
        c = floor(clamp(c, 0.0, 1.0) * 31.0 + 0.5 + b) / 31.0;

        c = mix(c, vec3(1.0), uDestello);
        float g = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(c, vec3(g * 1.5, g * 0.25, g * 0.22), uRojo);


        gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
      }`,
    depthWrite: false, depthTest: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post);
  const escenaPost = new THREE.Scene();
  escenaPost.add(quad);
  const camPost = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  function ajustarResolucion() {
    const ancho = Math.min(ANCHO_MAX, Math.max(16, Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2))));
    const alto = Math.round(ancho * 9 / 16);
    renderer.setSize(ancho, alto, false);
    objetivo.setSize(ancho, alto);
    post.uniforms.uRes.value.set(ancho, alto);
  }
  ajustarResolucion();
  new ResizeObserver(ajustarResolucion).observe(canvas);

  function dibujar(escena, camara, t) {
    post.uniforms.uTiempo.value = t;
    renderer.setRenderTarget(objetivo);
    renderer.render(escena, camara);
    renderer.setRenderTarget(null);
    renderer.render(escenaPost, camPost);
  }
  return { renderer, dibujar, post: post.uniforms };
}

// Se conserva la interfaz de los materiales del juego, ahora con vértices estables.
export function ps1Material(mat) { return mat; }

const cargador = new THREE.TextureLoader();
const cache = new Map();
export function textura(nombre, repetir = [1, 1]) {
  const clave = nombre + repetir.join('x');
  if (cache.has(clave)) return cache.get(clave);
  const t = cargador.load(`/assets/${nombre}.webp`);   // WebP: las mismas texturas, seis veces más livianas (herramientas/texturas.py)
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repetir[0], repetir[1]);
  cache.set(clave, t);
  return t;
}

export function material(nombre, repetir, extra = {}) {
  return ps1Material(new THREE.MeshLambertMaterial({ map: textura(nombre, repetir), ...extra }));
}

export function videoTextura(nombre) {
  const v = document.createElement('video');
  v.src = `/assets/${nombre}.mp4`;
  v.loop = true; v.muted = true; v.playsInline = true; v.crossOrigin = 'anonymous';
  v.preload = 'auto';
  const t = new THREE.VideoTexture(v);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return { video: v, textura: t };
}
