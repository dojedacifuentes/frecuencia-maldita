// El cielo (fase 2 de la dirección de arte): una cúpula que sigue a la cámara, con el color del horizonte abajo (el
// mismo de la niebla, así los edificios se funden con él), el cenit arriba y una franja incandescente justo sobre el
// horizonte: las siluetas de la ciudad quedan recortadas contra ella. Colores de paletas.js. Sólo al aire libre.
import * as THREE from 'three';

export function crearCielo(escena) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uCenit: { value: new THREE.Color() }, uHorizonte: { value: new THREE.Color() }, uBrillo: { value: new THREE.Color() },
      uFuerza: { value: 0.4 }, uTiempo: { value: 0 }, uPsico: { value: 0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() { vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCenit, uHorizonte, uBrillo; uniform float uFuerza, uTiempo, uPsico; varying vec3 vDir;
      float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        float y = max(vDir.y, 0.0);
        vec3 c = mix(uHorizonte, uCenit, smoothstep(0.02, 0.55, y));
        // la franja incandescente sobre el horizonte, con nubes bajas que pasan
        float nube = 0.65 + 0.35 * sin(vDir.x * 7.0 + uTiempo * 0.03) * sin(vDir.z * 5.0 - uTiempo * 0.02);
        c += uBrillo * uFuerza * exp(-y * 9.0) * nube;
        // en psicodelia: estrellas que titilan y bandas de color
        if (uPsico > 0.01) {
          vec2 q = floor(vDir.xz / max(y, 0.15) * 90.0);
          c += vec3(step(0.996, rnd(q)) * uPsico * (0.6 + 0.4 * sin(uTiempo * 3.0 + q.x)));
          c = mix(c, c * (0.8 + 0.4 * sin(vec3(0.0, 2.1, 4.2) + y * 14.0 + uTiempo * 0.7)), uPsico * 0.5);
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
    side: THREE.BackSide, depthWrite: false, fog: false,
  });
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 12), material);
  cupula.renderOrder = -10; cupula.frustumCulled = false;
  escena.add(cupula);

  function actualizar(camara, perfil, t, visible) {
    cupula.visible = visible;
    if (!visible) return;
    cupula.position.copy(camara.position);
    const u = material.uniforms;
    u.uCenit.value.copy(perfil.cenit); u.uHorizonte.value.copy(perfil.horizonte); u.uBrillo.value.copy(perfil.brillo);
    u.uFuerza.value = perfil.fuerzaBrillo; u.uTiempo.value = t; u.uPsico.value = perfil.psico || 0;
  }
  return { cupula, actualizar };
}
