import * as THREE from 'three';
import { crearLote } from './lote.js';
import { LIMITES, ESTRELLA, HITOS, VIAS, ANILLO, cercaDeVia, alturaLlolleo, gradoAnomalia } from './llolleo-topologia.js';

// Todo lo nuevo es geometría original y texturas Canvas de 64/128 px.
// Cada sector tiene sus propios lotes e instancias: no se fusiona toda la ciudad.
export function crearLlolleo(escena, ciudad, suelo) {
  let seed=3171980;
  const azar=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const raiz=new THREE.Group();raiz.name='Llolleo · costa y barrios';escena.add(raiz);
  const sectores=new Map(), edificios=[], impresos=[], luces=[], anomalos=[];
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
  const bloquear=(x,z,w,d,extra={})=>{
    const c={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,...extra};ciudad.colisiones.push(c);return c;
  };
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
  function tramo(a,b,ancho,mat=M.tierra,tono=0x555c5c,nivel=.035) {
    const distancia=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(distancia/2);
    for(let k=0;k<n;k++){
      const t0=k/n,t1=(k+1)/n,x0=a[0]+(b[0]-a[0])*t0,z0=a[1]+(b[1]-a[1])*t0,x1=a[0]+(b[0]-a[0])*t1,z1=a[1]+(b[1]-a[1])*t1;
      const y0=alturaLlolleo(x0,z0),y1=alturaLlolleo(x1,z1),l=Math.hypot(x1-x0,z1-z0);
      caja(mat,ancho,.045,Math.hypot(l,y1-y0)+.06,(x0+x1)/2,(y0+y1)/2+nivel,(z0+z1)/2,{ry:Math.atan2(x1-x0,z1-z0),rx:-Math.atan2(y1-y0,l),color:tono,tile:2});
    }
  }
  // Borde exterior real: el jugador nunca puede caer fuera de la maqueta.
  const {x0,x1,z0,z1}=LIMITES;
  bloquear(x0-1,(z0+z1)/2,2,z1-z0+4,{bajo:true});bloquear((x0+x1)/2,z1+1,x1-x0+4,2,{bajo:true});
  bloquear((x0-58)/2,z0-1,-58-x0,2,{bajo:true});
  bloquear(x1+1,81,2,46,{bajo:true});
  // Terreno facetado; dos paños no cubren el casco original ni el estero.
  function terreno(ax,bx,az,bz){
    const pos=[],uv=[],cols=[],step=2;
    for(let x=ax;x<bx;x+=step)for(let z=az;z<bz;z+=step){
      const xx=Math.min(bx,x+step),zz=Math.min(bz,z+step),tinte=new THREE.Color(0x687063).multiplyScalar(.91+azar()*.14);
      for(const [px,pz] of [[x,z],[x,zz],[xx,z],[xx,z],[x,zz],[xx,zz]]){pos.push(px,alturaLlolleo(px,pz)-.025,pz);uv.push(px/3,pz/3);cols.push(tinte.r,tinte.g,tinte.b);}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
    // Paños por franja: la niebla puede recortar terreno lejano.
    const q=new THREE.Mesh(geo,M.tierra);raiz.add(q);
  }
  terreno(-151,-58,-59,-36);terreno(-151,-58,-30,104);terreno(-58,59,58,104);
  suelo.agregar('ciudad',{...LIMITES,alturaFn:alturaLlolleo});
  for(const v of [...VIAS,{ancho:5,puntos:ANILLO}])for(let i=1;i<v.puntos.length;i++){
    tramo(v.puntos[i-1],v.puntos[i],v.ancho+1.7,M.estuco,0x999888);
    tramo(v.puntos[i-1],v.puntos[i],v.ancho,M.tierra,0x525959,.09);
  }
  // La Estrella: circunferencia y estrella de cinco puntas, ocho desembocaduras radiales.
  const centro=new THREE.Mesh(new THREE.CylinderGeometry(12.5,12.5,.12,32),new THREE.MeshLambertMaterial({color:0x92907d,flatShading:true}));
  centro.position.set(ESTRELLA.x,.05,ESTRELLA.z);sector(ESTRELLA.x,ESTRELLA.z).g.add(centro);
  const estrella=new THREE.Shape();
  for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?3.4:8.6,x=Math.sin(a)*r,z=Math.cos(a)*r;i?estrella.lineTo(x,z):estrella.moveTo(x,z);}estrella.closePath();
  const star=new THREE.Mesh(new THREE.ShapeGeometry(estrella),new THREE.MeshLambertMaterial({color:0x4f6661,side:THREE.DoubleSide}));
  star.rotation.x=-Math.PI/2;star.position.set(-88,.119,27);sector(-88,27).g.add(star);
  cartel('PLAZA LA ESTRELLA',-88,1.2,40,4,.6);
  // Palmeras de copa abierta, troncos y hojas repetidos mediante InstancedMesh.
  function palmera(x,z,alto=6){
    const y=alturaLlolleo(x,z);
    copia('troncos',M.metal,x,y+alto/2,z,.35,alto,.35,0,0x665b43);
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2;for(let j=0;j<3;j++){
      const d=.55+j*.65;copia('frondas',M.metal,x+Math.sin(a)*d,y+alto+.4-j*.32,z+Math.cos(a)*d,.35,.1,1.2,a,0x384c3b,Math.sin(a)*.3);
    }}
  }
  for(const [x,z] of [[-97,21],[-79,21],[-95,34],[-81,34],[-5,-5],[5,-5],[-5,5],[5,5],[-5,39],[5,39]])palmera(x,z,5.5+azar()*2);
  // Bancas bajas, escaños y papeleros de plaza.
  for(const [cx,cz] of [[-88,27],[0,0]])for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=cx+Math.sin(a)*10,z=cz+Math.cos(a)*10;
    caja(M.metal,2,.13,.5,x,.48,z,{ry:a,color:0x655948});caja(M.metal,2,.55,.1,x,.82,z+.22,{ry:a,color:0x655948});
    for(const s of [-.7,.7])copia('bancaPies',M.metal,x+s,.22,z,.12,.45,.42,0,0x323d3b);
  }
  function casa(x,z,w,d,ry,indice,comercial=false) {
    const y=alturaLlolleo(x,z),h=comercial?3.7:2.7+azar()*.8;
    const tonos=[0xabb5a5,0xb4a78b,0x7f9c9f,0xb7a58d,0x9eada4,0xc1b99d];
    const tx=(a,b)=>[x+Math.cos(ry)*a+Math.sin(ry)*b,z-Math.sin(ry)*a+Math.cos(ry)*b];
    caja(M.estuco,w,h,d,x,y+h/2,z,{color:tonos[indice%tonos.length],ry,tile:2});
    const collW=Math.abs(Math.cos(ry))*w+Math.abs(Math.sin(ry))*d,collD=Math.abs(Math.sin(ry))*w+Math.abs(Math.cos(ry))*d;
    bloquear(x,z,collW,collD);
    for(const s of [-1,1]){const [rx,rz]=tx(s*w/4,0);caja(M.zinc,w*.56,.1,d+.5,rx,y+h+.43,rz,{ry,rz:s*.32,color:indice%3?0x89908a:0x9a6a51});}
    for(const off of [-w*.27,w*.27]){const [wx,wz]=tx(off,d/2+.015);sector(x,z).lote.plano(M.oscuro,1,1,wx,y+1.7,wz,{ry,color:0x263b3c});}
    const [px,pz]=tx(0,d/2+.025);sector(x,z).lote.plano(M.oscuro,.9,2,px,y+1,pz,{ry,color:0x444c43});
    // Ante jardín con reja; el portillo se mantiene abierto.
    for(let a=-w/2;a<=w/2;a+=.33){if(Math.abs(a)<.7)continue;const [fx,fz]=tx(a,d/2+1.6);copia('rejas',M.metal,fx,y+.65,fz,.045,1.3,.045,ry,0x3e4946);}
    for(const s of [-1,1]){const [fx,fz]=tx(s*(w/4+.35),d/2+1.6);caja(M.metal,w/2-.7,.06,.06,fx,y+1.05,fz,{ry,color:0x3e4946});}
    if(indice%3===0){const [ax,az]=tx(w*.34,-d*.2);caja(M.zinc,w*.55,1.3,d*.55,ax,y+h+.5,az,{ry,color:0x7d8275});}
    edificios.push({x,z,w:collW,d:collD,alto:h});
    return {x,z,y,h,ry,frente:{x:px,z:pz}};
  }
  // Viviendas radiales sin ocupar las calles. Distancias y colisiones comparten huella.
  let indice=0;
  for(let anillo=0;anillo<2;anillo++)for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2+.08*anillo,radio=28+anillo*13,x=-88+Math.sin(a)*radio,z=27+Math.cos(a)*radio;
    const w=4.3+azar(),d=4.7+azar();
    if(cercaDeVia(x,z,5)||Math.hypot(x+88,z-27)<23||x>-62||z<-27||z>66)continue;
    if(edificios.some(e=>Math.hypot(e.x-x,e.z-z)<8))continue;
    casa(x,z,w,d,a+Math.PI,indice++);
  }
  // Los Geranios: casas antiguas entre el ferrocarril y el centro, pasajes abiertos.
  for(const [x,z,ry] of [[-65,-19,.3],[-74,-18,-.2],[-96,-7,1.1],[-96,-18,.6],[-127,4,1.4],[-133,21,.9],[-126,35,1.2],[-67,66,2.6],[-84,70,.4]]){
    if(!cercaDeVia(x,z,4))casa(x,z,5.1,5.7,ry,indice++);
  }
  // Fachada de Kumon: posición comprimida/ficticia, sin vincularla al relato de R9.
  cartel('KUMON',-22,3.3,50.43,5.4,1,0,'#69b8ce','#102c3f');
  cartel('MATEMÁTICAS · LECTURA',-22,2.55,50.44,5.4,.4,0,'#d7d9cc','#253f48');
  cartel('ALMACÉN LOS AROMOS',-44,3.1,6.44,8,.7);
  cartel('LLOLLEO · PAN Y ABARROTES',0,3.7,28.44,8,.65);
  cartel('DIVINA PROVIDENCIA',-5,2.8,-33.4,3.4,.55);
  cartel('LOS GERANIOS',-73,2.2,-13,3,.55,.5);
  cartel('NO ESTACIONAR',-66,2.1,41,2,.6,.2,'#c8c5af','#8b362d');
  // Paradero y un colectivo negro con techo amarillo, modelado original.
  caja(M.zinc,5.2,.15,2.1,-67,2.7,43,{color:0x777d71});
  for(const x of [-69.3,-64.7])copia('postes',M.metal,x,1.3,43,.09,2.6,.09,0,0x485551);
  cartel('PARADERO · LLOLLEO',-67,2.35,43.2,4.5,.5);
  caja(M.metal,1.7,.55,3.7,-61,.65,40,{color:0x20292a,ry:.2});caja(M.metal,1.5,.65,1.9,-61,1.2,40,{color:0x343c3a,ry:.2});
  caja(M.zinc,1.55,.08,2,-61,1.55,40,{color:0xc2a545,ry:.2});
  for(const dx of [-.84,.84])for(const dz of [-1.1,1.1])copia('ruedas',M.metal,-61+dx,.35,40+dz,.17,.55,.55,0,0x111716);
  cartel('COLECTIVO · CENTRO',-61,1.73,40.4,1.2,.28,0,'#c7bb81','#172725');bloquear(-61,40,2,4.1);
  // Bodega, cabina, torre y caballo de agua: vestigios de la ex estación.
  casa(-115,-21,9,5,.12,3,true);cartel('EX ESTACIÓN LLOLLEO',-115,3.05,-18.4,7,.65,.12);
  caja(M.estuco,2.6,4.3,2.5,-107,2.15,-23,{color:0x9d9f8b});caja(M.zinc,3,.12,3,-107,4.45,-23,{color:0x65776f,rx:.2});bloquear(-107,-23,2.6,2.5);
  for(const x of [-126,-123]){
    tramo([x,-28],[x,4],.13,M.metal,0x594c40);
  }
  for(let z=-28;z<4;z+=1.4)copia('durmientes',M.metal,-124.5,.08,z,4,.14,.22,0,0x544536);
  for(const x of [-120.5,-117.5])for(const z of [-29,-26])copia('pilares',M.metal,x,2.2,z,.25,4.4,.25,0,0x696d62);
  caja(M.estuco,4,2,4,-119,5,-27.5,{color:0x777f70});bloquear(-119,-27.5,4,4);
  copia('caballoAgua',M.metal,-111,1.8,-26,.24,3.6,.24,0,0x484b42);caja(M.metal,1.8,.18,.18,-110.3,3.5,-26,{color:0x484b42});
  cartel('VÍA DE CARGA · NO CRUZAR',-127,1.5,-24,3,.5,1.4);
  // El Sauce continúa al poniente con un segundo puente de acceso al borde ferroviario.
  caja(M.oscuro,93,.1,6,-104.5,-1.4,-33,{color:0x223f3d});
  for (const z of [-36,-30]) caja(M.estuco,93,1.48,.12,-104.5,-.72,z,{color:0x635c4d});
  bloquear(-129,-33,44,6,{bajo:true});bloquear(-79.5,-33,43,6,{bajo:true});
  caja(M.estuco,6,.35,8,-104,-.02,-33,{color:0x8a8776});
  for(const x of [-107,-101])for(let z=-37;z<-29;z+=1.3)copia('barandas',M.metal,x,.6,z,.06,1.2,.06,0,0x626c5d);
  cartel('ESTERO EL SAUCE',-100,1.4,-28.5,3.2,.6);
  // Lagunas y totoras. Superficie y bloqueo mantienen al jugador en la ribera.
  for(const [x,z,rx,rz] of [[-126,78,6,5],[-113,85,5,3],[-135,70,4,3]]){
    const q=new THREE.Mesh(new THREE.CircleGeometry(1,22),new THREE.MeshLambertMaterial({color:0x344d4c,transparent:true,opacity:.88,side:THREE.DoubleSide}));
    q.rotation.x=-Math.PI/2;q.scale.set(rx,rz,1);q.position.set(x,.006,z);sector(x,z).g.add(q);bloquear(x,z,rx*2,rz*2,{bajo:true});
    for(let i=0;i<70;i++){const a=azar()*Math.PI*2,r=1+azar()*.25,px=x+Math.sin(a)*rx*r,pz=z+Math.cos(a)*rz*r;copia('totoras',M.metal,px,.5+azar()*.3,pz,.045,1+azar()*.65,.045,0,0x65734e);}
  }
  cartel('OJOS DE MAR\nHUMEDAL DE LLOLLEO',-118,1.6,72,4,1);
  // Mirador: loma caminable y una cruz antropomorfa como silueta del Cristo.
  const cy=alturaLlolleo(-66,87);
  caja(M.estuco,4,.7,4,-66,cy+.35,87,{color:0x8b8878});bloquear(-66,87,4,4);
  caja(M.estuco,.35,6,.4,-66,cy+3.7,87,{color:0xa8ab9b});caja(M.estuco,3.8,.3,.4,-66,cy+5.3,87,{color:0xa8ab9b});
  caja(M.estuco,.55,2,.5,-66,cy+4.2,87.3,{color:0xb9b7a2});caja(M.estuco,2.6,.18,.24,-66,cy+5.05,87.3,{color:0xb9b7a2});
  cartel('MIRADOR DEL MAIPO',-66,cy+1.7,82,3.8,.6);
  // Señalética de acceso a la capilla existente, reinterpretada como arquitectura religiosa local.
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
  // Postes de madera con crucetas, aisladores y cables que caen entre postes.
  for(const v of VIAS){
    let previo=null;
    for(let i=0;i<v.puntos.length;i+=2){const [x,z]=v.puntos[i],y=alturaLlolleo(x,z);
      const px=x+v.ancho/2+1;
      copia('postes',M.metal,px,y+3.3,z,.16,6.6,.16,0,0x66533c);caja(M.metal,1.8,.12,.12,px,y+6,z,{color:0x484d43});
      for(const dx of [-.7,.7])copia('aisladores',M.metal,px+dx,y+6.15,z,.16,.25,.16,0,0x8d998b);
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(.45,.14,.28),new THREE.MeshBasicMaterial({color:0xe3a65b}));lamp.position.set(px,y+5.4,z);sector(px,z).g.add(lamp);
      ciudad.faroles.push({pos:new THREE.Vector3(px,y+5.3,z),mallaLlolleo:lamp,falla:azar()<.15,fase:azar()*10});
      if(previo)for(const off of [-.65,.65]){
        const puntos=[];for(let k=0;k<=6;k++){const t=k/6;puntos.push(new THREE.Vector3(previo.x+(px-previo.x)*t+off,previo.y+(y+6-previo.y)*t-Math.sin(t*Math.PI)*.7,previo.z+(z-previo.z)*t));}
        const cable=new THREE.Line(new THREE.BufferGeometry().setFromPoints(puntos),new THREE.LineBasicMaterial({color:0x222c2b}));sector(px,z).g.add(cable);
      }
      previo={x:px,y:y+6,z};
    }
  }
  // Cambios geográficos reversibles: aparecen pasajes falsos, jamás bloquean la misión.
  for(const [x,z,a] of [[-96,52,.4],[-75,15,-.5],[-120,8,.8]]){
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=a;g.visible=false;sector(x,z).g.add(g);
    const mat=new THREE.MeshLambertMaterial({color:0x8d9483});
    for(const s of [-1,1]){const q=new THREE.Mesh(new THREE.BoxGeometry(.2,3,7),mat);q.position.set(s*2,1.5,0);g.add(q);}
    const fondo=new THREE.Mesh(new THREE.PlaneGeometry(3.8,3),new THREE.MeshBasicMaterial({color:0x0b1a19}));fondo.position.set(0,1.5,-3.4);g.add(fondo);anomalos.push(g);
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
    {pos:{x:-88,z:39},etiqueta:'leer el nombre de la plaza',texto:'La Estrella. Las calles salen del círculo.\nConoces la vuelta incluso con los ojos cerrados.'},
    {pos:{x:-115,z:-17},etiqueta:'mirar los restos de la estación',texto:'La bodega. La torre de agua. Una vía de carga.\nRecuerdas haber esperado un tren aquí.'},
    {pos:{x:-118,z:72},etiqueta:'leer el letrero del humedal',texto:'Ojos de Mar. Tres lagunas, al borde del puerto.\nEl viento mueve las totoras. El agua no se mueve.'},
    {pos:{x:-22,z:52},etiqueta:'mirar el local de Kumon',texto:'Kumon. Matemáticas y lectura.\nUn local conocido, cerrado a esta hora.'},
    {pos:{x:-66,z:82},etiqueta:'mirar hacia el Maipo',texto:'El Cristo mira hacia la costa.\nAbajo están las lagunas, las grúas y las luces de sodio.'},
  ];
  function registrar(interaccion){for(const r of registros)interaccion.agregar({zona:'ciudad',pos:r.pos,radio:2.8,etiqueta:r.etiqueta,accion:()=>r.texto});}
  let sonidoEn=8,sonido=0;
  function actualizar(dt,t,juego,pj,audio){
    const visible=juego.zona==='ciudad';raiz.visible=visible;if(!visible)return;
    for(const s of sectores.values())s.g.visible=Math.hypot(s.x-pj.x,s.z-pj.z)<94;
    const grado=gradoAnomalia(juego);anomalos.forEach((g,i)=>{g.visible=grado>i;g.scale.z=1+Math.sin(t*.4+i)*.08;});
    luces.forEach((l,i)=>l.visible=Math.sin(t*.7+i*2)>.1);
    if(juego.estado==='jugando'){
      sonidoEn-=dt;if(sonidoEn<=0){
        // al azar, sin repetir el anterior; el perro y la bocina del puerto tienen voz propia (audio.ladrido, bocinaPuerto)
        const tipos=['barco','perro','tren','zinc','viento'];let tipo;do{tipo=tipos[Math.floor(azar()*tipos.length)];}while(tipo===tipos[sonido]&&tipos.length>1);sonido=tipos.indexOf(tipo);
        const p=tipo==='barco'?{x:-120,y:4,z:-90}:tipo==='tren'?{x:-124,y:1,z:-15}:tipo==='perro'?{x:-76,y:0,z:17}:{x:pj.x+12,y:4,z:pj.z+6};
        if(tipo==='perro'&&audio.ladrido)audio.ladrido(azar()<.5?p:{x:pj.x-30+azar()*60,z:pj.z-30+azar()*60});
        else if(tipo==='barco'&&audio.bocinaPuerto)audio.bocinaPuerto();
        else audio.costa?.(tipo,p,grado);
        sonidoEn=12+azar()*16;
      }
    }
  }
  ciudad.llolleo={limites:LIMITES,hitos:HITOS,vias:VIAS,anillo:ANILLO,edificios};
  return {raiz,sectores,registrar,actualizar,edificios,altura:alturaLlolleo};
}
