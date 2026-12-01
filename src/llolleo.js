import * as THREE from 'three';
import { crearLote } from './lote.js';

// Lo que queda de «Llolleo» después de quitar la expansión oeste (30-11-2026): sólo piezas que están DENTRO del casco
// o en su horizonte. Letreros del casco (Kumon, Almacén Los Aromos, Llolleo · Pan y abarrotes, Divina Providencia),
// palmeras y bancas de la plaza central, el horizonte de grúas del puerto (inalcanzable) y el ciclo de sonidos lejanos.
// La plaza La Estrella, sus calles radiales, casas, estación, estero oeste, lagunas y mirador se eliminaron.
// Grado de anomalía del barrio (lo usan los sonidos lejanos)
function gradoAnomalia({ modo317 = false, halladas = 0, vueltas = 0 } = {}) {
  return Math.min(3, (modo317 ? 1 : 0) + (halladas >= 2 ? 1 : 0) + Math.min(2, vueltas));
}
export function crearLlolleo(escena, ciudad) {
  let seed=3171980;
  const azar=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const raiz=new THREE.Group();raiz.name='Llolleo · casco y horizonte';escena.add(raiz);
  const sectores=new Map(), impresos=[], luces=[];
  const color=new THREE.Color(), dummy=new THREE.Object3D();
  const textura=(tipo)=>{
    const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
    g.fillStyle=tipo==='zinc'?'#858781':tipo==='suelo'?'#737568':'#b7b1a0';g.fillRect(0,0,64,64);
    for(let i=0;i<650;i++){const v=40+azar()*130;g.fillStyle=`rgba(${v},${v*.96},${v*.82},.23)`;g.fillRect(azar()*64,azar()*64,1+azar()*3,1+azar()*5);}
    if(tipo==='zinc')for(let x=0;x<64;x+=8){g.fillStyle='#434c4b';g.fillRect(x,0,2,64);g.fillStyle='#aba58e';g.fillRect(x+2,0,1,64);}
    else for(let i=0;i<9;i++){g.strokeStyle='rgba(43,49,44,.35)';g.beginPath();g.moveTo(azar()*64,0);g.lineTo(azar()*64,64);g.stroke();}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
  };
  const M={
    estuco:new THREE.MeshLambertMaterial({map:textura('muro'),vertexColors:true}),
    zinc:new THREE.MeshLambertMaterial({map:textura('zinc'),vertexColors:true,side:THREE.DoubleSide}),
    tierra:new THREE.MeshLambertMaterial({map:textura('suelo'),vertexColors:true}),
    metal:new THREE.MeshLambertMaterial({vertexColors:true}),
    oscuro:new THREE.MeshLambertMaterial({vertexColors:true}),
    luz:new THREE.MeshBasicMaterial({vertexColors:true}),
  };
  function sector(x,z) {
    const ix=Math.floor(x/32),iz=Math.floor(z/32),key=ix+':'+iz;
    if(!sectores.has(key)){
      const g=new THREE.Group();g.name='Llolleo '+key;raiz.add(g);
      sectores.set(key,{g,lote:crearLote(),x:(ix+.5)*32,z:(iz+.5)*32,copias:new Map()});
    }return sectores.get(key);
  }
  function caja(mat,w,h,d,x,y,z,opts={}){sector(x,z).lote.caja(mat,w,h,d,x,y,z,opts);}
  function copia(tipo,mat,x,y,z,sx,sy,sz,ry=0,tono=0xffffff,rz=0) {
    const s=sector(x,z);if(!s.copias.has(tipo))s.copias.set(tipo,{mat,lista:[]});
    s.copias.get(tipo).lista.push({x,y,z,sx,sy,sz,ry,rz,tono});
  }
  function cartel(texto,x,y,z,w=3,h=.65,ry=0,fondo='#293d38',tinta='#ddd5b8') {
    const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
    g.fillStyle=fondo;g.fillRect(0,0,256,64);g.strokeStyle=tinta;g.strokeRect(3,3,250,58);
    g.fillStyle=tinta;g.textAlign='center';g.textBaseline='middle';g.font='bold 19px monospace';
    texto.split('\n').forEach((t,i,a)=>g.fillText(t,128,32+(i-(a.length-1)/2)*23,242));
    for(let i=0;i<70;i++){g.fillStyle='rgba(20,30,25,.17)';g.fillRect(azar()*256,azar()*64,azar()*5,2);}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;
    const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));
    q.position.set(x,y,z);q.rotation.y=ry;sector(x,z).g.add(q);impresos.push(q);return q;
  }
  // Palmeras de copa abierta, troncos y hojas repetidos mediante InstancedMesh.
  function palmera(x,z,alto=6){
    const y=0;
    copia('troncos',M.metal,x,y+alto/2,z,.35,alto,.35,0,0x665b43);
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2;for(let j=0;j<3;j++){
      const d=.55+j*.65;copia('frondas',M.metal,x+Math.sin(a)*d,y+alto+.4-j*.32,z+Math.cos(a)*d,.35,.1,1.2,a,0x384c3b,Math.sin(a)*.3);
    }}
  }
  for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5],[-5,39],[5,39]])palmera(x,z,5.5+azar()*2);
  // Bancas bajas, escaños y papeleros de plaza.
  for(const [cx,cz] of [[0,0]])for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=cx+Math.sin(a)*10,z=cz+Math.cos(a)*10;
    caja(M.metal,2,.13,.5,x,.48,z,{ry:a,color:0x655948});caja(M.metal,2,.55,.1,x,.82,z+.22,{ry:a,color:0x655948});
    for(const s of [-.7,.7])copia('bancaPies',M.metal,x+s,.22,z,.12,.45,.42,0,0x323d3b);
  }
  // Letreros del casco (estaban aquí; se quedan)
  cartel('KUMON',-22,3.3,50.43,5.4,1,0,'#69b8ce','#102c3f');
  cartel('MATEMÁTICAS · LECTURA',-22,2.55,50.44,5.4,.4,0,'#d7d9cc','#253f48');
  cartel('ALMACÉN LOS AROMOS',-44,3.1,6.44,8,.7);
  cartel('LLOLLEO · PAN Y ABARROTES',0,3.7,28.44,8,.65);
  cartel('DIVINA PROVIDENCIA',-5,2.8,-33.4,3.4,.55);
  cartel('DIVINA PROVIDENCIA',0,4.1,-36.8,6,.7);
  // Horizonte: grúas, contenedores y balizas sobre la niebla marítima.
  const horizonte=new THREE.Group();horizonte.name='Puerto de San Antonio · horizonte';raiz.add(horizonte);
  const oscuro=new THREE.MeshBasicMaterial({color:0x303d40,fog:false});
  function horizonteCaja(w,h,d,x,y,z,mat=oscuro,ry=0){const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);q.position.set(x,y,z);q.rotation.y=ry;horizonte.add(q);return q;}
  for(let i=0;i<6;i++){
    const x=-140+i*25,z=-86-i%2*7;
    for(const dx of [-4,4])horizonteCaja(.8,22,.8,x+dx,11,z);
    horizonteCaja(27,.8,1,x+6,22,z);horizonteCaja(.5,14,.5,x+16,15,z);
    const lamp=horizonteCaja(.45,.45,.45,x,23,z,new THREE.MeshBasicMaterial({color:i%2?0xd99a43:0xb94e34,fog:false}));luces.push(lamp);
    for(let j=0;j<3;j++)horizonteCaja(10,2.4,5,x+j*3,1.2+j%2*2.4,z+12);
  }
  // Comprimir cada sector por material y repetir objetos con instancias.
  for(const s of sectores.values()){
    s.lote.construir(s.g);
    for(const [tipo,{mat,lista}] of s.copias){
      const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,lista.length);mesh.name=tipo;
      lista.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.rotation.set(0,v.ry,v.rz);dummy.scale.set(v.sx,v.sy,v.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.setHex(v.tono));});
      mesh.computeBoundingSphere();s.g.add(mesh);
    }
    s.copias.clear();
  }
  const registros=[
    {pos:{x:-22,z:52},etiqueta:'mirar el local de Kumon',texto:'Kumon. Matemáticas y lectura.\nUn local conocido, cerrado a esta hora.'},
  ];
  function registrar(interaccion){for(const r of registros)interaccion.agregar({zona:'ciudad',pos:r.pos,radio:2.8,etiqueta:r.etiqueta,accion:()=>r.texto});}
  let sonidoEn=8,sonido=0;
  function actualizar(dt,t,juego,pj,audio){
    const visible=juego.zona==='ciudad';raiz.visible=visible;if(!visible)return;
    luces.forEach((l,i)=>l.visible=Math.sin(t*.7+i*2)>.1);
    if(juego.estado==='jugando'){
      sonidoEn-=dt;if(sonidoEn<=0){
        // sonidos lejanos, al azar y sin repetir el anterior: el puerto (horizonte), un tren y perros más allá de los muros
        const grado=gradoAnomalia(juego);
        const tipos=['barco','perro','tren','zinc','viento'];let tipo;do{tipo=tipos[Math.floor(azar()*tipos.length)];}while(tipo===tipos[sonido]&&tipos.length>1);sonido=tipos.indexOf(tipo);
        const p=tipo==='barco'?{x:-120,y:4,z:-90}:tipo==='tren'?{x:-80,y:1,z:-20}:tipo==='perro'?{x:-72,y:0,z:17}:{x:pj.x+12,y:4,z:pj.z+6};
        if(tipo==='perro'&&audio.ladrido)audio.ladrido(azar()<.5?p:{x:pj.x-30+azar()*60,z:pj.z-30+azar()*60});
        else if(tipo==='barco'&&audio.bocinaPuerto)audio.bocinaPuerto();
        else audio.costa?.(tipo,p,grado);
        sonidoEn=12+azar()*16;
      }
    }
  }
  return {raiz,sectores,registrar,actualizar};
}
