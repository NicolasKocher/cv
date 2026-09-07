import * as THREE from 'three';
import { macbookTimeline } from './macbook-timeline';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createScene(host:HTMLDivElement,getProgress:()=>number){
 const scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 const mobile=window.matchMedia('(pointer: coarse)').matches;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,mobile?1.5:2.5));
 renderer.setClearColor(0x111111,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','3D-MacBook Pro öffnet sich beim Scrollen');renderer.domElement.setAttribute('role','img');
 const camera=new THREE.PerspectiveCamera(36,1,.1,100);
 const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
 scene.add(new THREE.AmbientLight(0xffffff,.35));
 const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-4,8,6);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffe2cf,2.2);rim.position.set(5,3,-4);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xd9e5ff,1.4);fill.position.set(-5,0,1);scene.add(fill);
 // Fine anodized aluminium grain affects reflections, not the silhouette.
 const grainData=new Uint8Array(256*256*4);let seed=19;
 for(let i=0;i<grainData.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const v=170+(seed%35);grainData[i]=v;grainData[i+1]=v;grainData[i+2]=v;grainData[i+3]=255;}
 const grain=new THREE.DataTexture(grainData,256,256);grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(5,5);grain.needsUpdate=true;
 const metal=new THREE.MeshPhysicalMaterial({color:0x96979b,metalness:1,roughness:.32,roughnessMap:grain,bumpMap:grain,bumpScale:.0012,clearcoat:.12,clearcoatRoughness:.35});
 const edge=new THREE.MeshPhysicalMaterial({color:0xc0c1c5,metalness:1,roughness:.2});
 const dark=new THREE.MeshStandardMaterial({color:0x08090b,metalness:.1,roughness:.48});
 const keyMat=new THREE.MeshPhysicalMaterial({color:0x151619,roughness:.46,clearcoat:.15,clearcoatRoughness:.5});
 const model=new THREE.Group();scene.add(model);
 const makeBox=(w:number,h:number,d:number,r:number,mat:THREE.Material,parent:THREE.Group,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,5,r),mat);m.position.set(x,y,z);parent.add(m);return m};
 // Rounded plan outlines and machined bevels retain real corner radii even
 // on thin shells (a rounded cube clamps its radius to half the thickness).
 const plate=(width:number,height:number,depth:number,radius:number,material:THREE.Material,parent:THREE.Group,horizontal:boolean,y:number,z=0)=>{
  const x=-width/2,t=-height/2,r=radius,shape=new THREE.Shape();
  shape.moveTo(x+r,t);shape.lineTo(x+width-r,t);shape.quadraticCurveTo(x+width,t,x+width,t+r);shape.lineTo(x+width,t+height-r);shape.quadraticCurveTo(x+width,t+height,x+width-r,t+height);shape.lineTo(x+r,t+height);shape.quadraticCurveTo(x,t+height,x,t+height-r);shape.lineTo(x,t+r);shape.quadraticCurveTo(x,t,x+r,t);
  const bevel=Math.min(.018,depth*.2);
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:16,steps:1});
  geometry.translate(0,0,-(depth-2*bevel)/2);
  const mesh=new THREE.Mesh(geometry,material);if(horizontal)mesh.rotation.x=-Math.PI/2;mesh.position.set(0,y,z);parent.add(mesh);return mesh;
 };
 plate(6.96,4.56,.19,.18,metal,model,true,0);
 plate(6.91,4.51,.035,.17,edge,model,true,-.091);
 plate(6.89,4.49,.012,.17,dark,model,true,-.11);
 // Six individually laid-out key rows, including modifiers and Touch ID.
 plate(5.88,2.26,.018,.10,dark,model,true,.102,-.57);
 const keyboardRows: Array<Array<[string,number]>>=[
  [['esc',1.35],...Array.from({length:12},(_,i):[string,number]=>['F'+(i+1),1]),['',1.1]],
  [['§',1],['1',1],['2',1],['3',1],['4',1],['5',1],['6',1],['7',1],['8',1],['9',1],['0',1],['ß',1],['´',1],['⌫',1.55]],
  [['⇥',1.4],['Q',1],['W',1],['E',1],['R',1],['T',1],['Z',1],['U',1],['I',1],['O',1],['P',1],['Ü',1],['+',1]],
  [['⇪',1.65],['A',1],['S',1],['D',1],['F',1],['G',1],['H',1],['J',1],['K',1],['L',1],['Ö',1],['Ä',1],['↵',1.4]],
  [['⇧',1.25],['<',1],['Y',1],['X',1],['C',1],['V',1],['B',1],['N',1],['M',1],[',',1],['.',1],['-',1],['⇧',2]],
  [['fn',1],['⌃',1],['⌥',1],['⌘',1.3],['',5.6],['⌘',1.3],['⌥',1],['◀',.8],['▲',.8],['▶',.8]]
 ];
 const legendCanvas=document.createElement('canvas');legendCanvas.width=2048;legendCanvas.height=1024;
 const lg=legendCanvas.getContext('2d')!;lg.fillStyle='#d9dade';lg.textAlign='center';lg.textBaseline='middle';
 const legendTex=new THREE.CanvasTexture(legendCanvas);legendTex.colorSpace=THREE.SRGBColorSpace;legendTex.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const legendMat=new THREE.MeshBasicMaterial({map:legendTex,transparent:true,depthWrite:false,toneMapped:false});
 keyboardRows.forEach((row,ri)=>{
  const total=row.reduce((sum,k)=>sum+k[1],0);let cursor=-2.83;
  row.forEach(([label,units],ci)=>{
   const keyWidth=units/total*5.66-.045;const x=cursor+keyWidth/2;const z=-1.49+ri*.354;
   makeBox(keyWidth,.037,ri===0?.235:.293,.018,keyMat,model,x,.134,z);
   lg.font=`${label.length>1?23:34}px Arial`;lg.fillText(label,ci*128+64,ri*128+64);
   const geometry=new THREE.PlaneGeometry(Math.min(keyWidth,.35),.26);const uv=geometry.attributes.uv;
   for(let i=0;i<uv.count;i++){uv.setXY(i,(ci+uv.getX(i))/16,1-(ri+1-uv.getY(i))/8);}
   const legend=new THREE.Mesh(geometry,legendMat);legend.rotation.x=-Math.PI/2;legend.position.set(x,.154,z);model.add(legend);
   if(ri===0&&ci===row.length-1){const ring=new THREE.Mesh(new THREE.TorusGeometry(.074,.006,8,40),edge);ring.rotation.x=-Math.PI/2;ring.position.set(x,.155,z);model.add(ring);}
   if(ri===3&&(label==='F'||label==='J'))makeBox(.065,.003,.008,.002,edge,model,x,.155,z+.09);
   cursor+=units/total*5.66;
  });
 });
 legendTex.needsUpdate=true;
 const grilleGeo=new THREE.CircleGeometry(.008,8);const grilleMat=new THREE.MeshStandardMaterial({color:0x27272a,roughness:.8});const grille=new THREE.InstancedMesh(grilleGeo,grilleMat,2*8*52);const dummy=new THREE.Object3D();let gi=0;
 for(const side of [-1,1])for(let x=0;x<8;x++)for(let z=0;z<52;z++){dummy.position.set(side*(3.02+x*.038),.106,-1.57+z*.041);dummy.rotation.x=-Math.PI/2;dummy.updateMatrix();grille.setMatrixAt(gi++,dummy.matrix)}model.add(grille);
 makeBox(2.65,.012,1.37,.065,new THREE.MeshStandardMaterial({color:0x66666b,metalness:.85,roughness:.3}),model,0,.105,1.43);
 makeBox(2.59,.013,1.31,.06,metal,model,0,.112,1.43);
 makeBox(.9,.03,.05,.02,dark,model,0,.06,2.28);
 for(const side of [-1,1])for(let n=0;n<2;n++)makeBox(.014,.055,.27,.014,dark,model,side*3.502,-.008,-1.18+n*.5);
 for(const side of [-1,1])for(let n=0;n<2;n++)makeBox(.018,.012,.18,.005,edge,model,side*3.506,-.008,-1.18+n*.5);
 // Dark rubber feet and fine underside screw seats.
 for(const x of [-2.7,2.7])for(const z of [-1.7,1.7]){
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.15,.14,.035,32),dark);foot.position.set(x,-.14,z);model.add(foot);
 }
 const hinge=new THREE.Group();hinge.position.set(0,.135,-2.18);model.add(hinge);
 makeBox(6.4,.12,.19,.05,dark,model,0,.07,-2.13);
 plate(6.97,4.39,.12,.15,metal,hinge,false,2.21);
 const bezelMaterial=new THREE.MeshBasicMaterial({color:0x000000,toneMapped:false});
 plate(6.83,4.27,.018,.12,bezelMaterial,hinge,false,2.22,.072);
 const screenCanvas=document.createElement('canvas');const textureScale=!mobile&&renderer.capabilities.maxTextureSize>=3200?2:1;screenCanvas.width=1600*textureScale;screenCanvas.height=1000*textureScale;const ctx=screenCanvas.getContext('2d')!;ctx.scale(textureScale,textureScale);
 const screenTex=new THREE.CanvasTexture(screenCanvas);screenTex.colorSpace=THREE.SRGBColorSpace;screenTex.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const screen=new THREE.Mesh<THREE.PlaneGeometry,THREE.Material>(new THREE.PlaneGeometry(6.62,4.12),new THREE.MeshBasicMaterial({map:screenTex,toneMapped:false}));screen.position.set(0,2.24,.086);hinge.add(screen);
 const pages=Array.from({length:3},()=>{
  const canvas=document.createElement('canvas');canvas.width=screenCanvas.width;canvas.height=screenCanvas.height;
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
  return texture;
 });
 const displayMaterial=new THREE.ShaderMaterial({toneMapped:false,uniforms:{
  first:{value:pages[0]},second:{value:pages[1]},third:{value:pages[2]},page:{value:0},crop:{value:new THREE.Vector2(1,1)}
 },vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:`
  uniform sampler2D first,second,third;
  uniform float page;
  uniform vec2 crop;
  varying vec2 vUv;
  void main(){
   vec2 local=(vUv-0.5)/crop+0.5;
   if(local.x<0.0||local.x>1.0||local.y<0.0||local.y>1.0){gl_FragColor=vec4(0.00605,0.00651,0.00802,1.0);}
   else{
    float position=clamp(page+1.0-local.y,0.0,2.999999);
    vec2 sampleUv=vec2(vUv.x,(1.0-fract(position)-0.5)*crop.y+0.5);
    if(position<1.0)gl_FragColor=texture2D(first,sampleUv);
    else if(position<2.0)gl_FragColor=texture2D(second,sampleUv);
    else gl_FragColor=texture2D(third,sampleUv);
   }
   #include <colorspace_fragment>
  }`});
 screen.material.dispose();screen.material=displayMaterial;
 const notchMaterial=new THREE.MeshBasicMaterial({color:0x000000,toneMapped:false});
 makeBox(.72,.135,.012,.02,notchMaterial,hinge,0,4.255,.098);
 // Low-reflection display glass catches light only at oblique viewing angles.
 const glassMaterial=new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.055,metalness:0,roughness:.09,clearcoat:1,clearcoatRoughness:.06,depthWrite:false});
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(6.62,4.12),glassMaterial);glass.position.copy(screen.position);glass.position.z+=.003;hinge.add(glass);

 // Subtle product mark on the aluminium lid.
 const logoCanvas=document.createElement('canvas');logoCanvas.width=256;logoCanvas.height=256;const lc=logoCanvas.getContext('2d')!;lc.fillStyle='#b8b8bd';lc.font='bold 112px Arial';lc.textAlign='center';lc.fillText('nk',128,160);
 const logoTex=new THREE.CanvasTexture(logoCanvas);const logo=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:logoTex,transparent:true}));logo.position.set(0,2.22,-.066);logo.rotation.y=Math.PI;hinge.add(logo);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=256;const sc=shadowCanvas.getContext('2d')!;const grad=sc.createRadialGradient(128,128,10,128,128,128);grad.addColorStop(0,'rgba(0,0,0,.75)');grad.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=grad;sc.fillRect(0,0,256,256);const shadowTex=new THREE.CanvasTexture(shadowCanvas);const shadow=new THREE.Mesh(new THREE.PlaneGeometry(12,9),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.45;scene.add(shadow);
 const headings=[['Full-Stack.','Von vorn bis hinten.','Interfaces mit Anspruch. APIs mit Substanz.','Angular   /   TypeScript   /   Java Spring Boot'],['Intelligence.','Connected.','KI-Agenten, die aus Prompts Prozesse machen.','MCP   /   LLM-Agenten   /   Wissensdatenbanken'],['Ship it.','With confidence.','200+ automatisierte End-to-End-Tests.','Playwright   /   Azure DevOps   /   CI/CD']];
 let lastOffset = -1;
 let lastAspect = -1;
 function drawScreen(page: number, aspect: number) {
  // Fit the typography inside the part of the physical display visible after
  // the camera fills the viewport, including portrait phone screens.
  const viewWidth = Math.min(1600, 1000 * aspect);
  const viewHeight = Math.min(1000, 1600 / aspect);
  const offset = Math.round(page * viewHeight * textureScale) / textureScale;
  if (offset === lastOffset && aspect === lastAspect) return;
  lastOffset = offset; lastAspect = aspect;
  const left = (1600-viewWidth)/2, top = (1000-viewHeight)/2;
  const pad = viewWidth*.065;
  const font = Math.min(112, viewWidth*.073, viewHeight*.135);
  ctx.fillStyle='#121316';ctx.fillRect(0,0,1600,1000);
  ctx.save();ctx.beginPath();ctx.rect(left,top,viewWidth,viewHeight);ctx.clip();
  headings.forEach((t,chapter)=>{
   const y = top + chapter*viewHeight-offset;
   ctx.save();ctx.translate(left,y);
   const gradient=ctx.createRadialGradient(viewWidth*.9,viewHeight*.8,0,viewWidth*.9,viewHeight*.8,viewWidth);
   gradient.addColorStop(0,chapter===1?'#493422':chapter===2?'#16382e':'#342d45');gradient.addColorStop(1,'#121316');
   ctx.fillStyle=gradient;ctx.fillRect(0,0,viewWidth,viewHeight);
   ctx.textAlign='left';ctx.fillStyle='#a9a7ab';ctx.font=`${Math.max(15,font*.19)}px monospace`;ctx.fillText('NICOLAS KOCHER',pad,viewHeight*.09);
   ctx.fillStyle='#ff8657';ctx.font=`${Math.max(17,font*.21)}px monospace`;ctx.fillText('0'+(chapter+1)+'  /  WHAT I DO',pad,viewHeight*.28);
   ctx.fillStyle='#f5f1ee';ctx.font=`500 ${font}px Arial`;ctx.fillText(t[0],pad,viewHeight*.44);
   ctx.fillStyle='#a9a5aa';ctx.font=`500 ${font*.83}px Arial`;ctx.fillText(t[1],pad,viewHeight*.57);
   const wrap=(text:string,yPos:number,size:number,color:string)=>{
    ctx.font=`${size}px Arial`;ctx.fillStyle=color;let line='';
    for(const word of text.split(' ')){const next=line?line+' '+word:word;if(ctx.measureText(next).width>viewWidth-2*pad&&line){ctx.fillText(line,pad,yPos);yPos+=size*1.5;line=word}else line=next;}
    ctx.fillText(line,pad,yPos);
   };
   wrap(t[2],viewHeight*.67,Math.max(18,font*.29),'#d0cbce');
   ctx.strokeStyle='#454148';ctx.beginPath();ctx.moveTo(pad,viewHeight*.80);ctx.lineTo(viewWidth-pad,viewHeight*.80);ctx.stroke();
   wrap(t[3],viewHeight*.87,Math.max(15,font*.21),'#99959b');
   ctx.restore();
  });
  ctx.restore();screenTex.needsUpdate=true;
 }
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0;
 let dirty=true;
 const resize=()=>{
  const width=host.clientWidth,height=host.clientHeight;
  if(!width||!height||(width===w&&height===h))return;
  w=width;h=height;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
  for(let i=0;i<3;i++){
   drawScreen(i,w/h);
   const canvas=pages[i].image as HTMLCanvasElement;
   canvas.getContext('2d')!.drawImage(screenCanvas,0,0);
   pages[i].needsUpdate=true;
  }
  displayMaterial.uniforms.crop.value.set(Math.min(1,(w/h)/1.6),Math.min(1,1.6/(w/h)));
  dirty=true;
 };const observer=new ResizeObserver(resize);observer.observe(host);resize();
 let current=0,frame=0,visible=true;const visibility=new IntersectionObserver(e=>{visible=e[0].isIntersecting});visibility.observe(host);
 const screenCenter=new THREE.Vector3();
 const screenNormal=new THREE.Vector3();
 const screenRotation=new THREE.Quaternion();
 const farPosition=new THREE.Vector3();
 const nearPosition=new THREE.Vector3();
 const lookTarget=new THREE.Vector3();
 let smoothPage=0;
 let previousTime=performance.now();
 let pageInitialized=false;
 let lastProgress=-1;
 let lastReduced=reduced.matches;
 const housing:THREE.Mesh[]=[];
 model.traverse(object=>{if(object instanceof THREE.Mesh&&object!==screen)housing.push(object);});
 let wasFullscreen=false;
 function animate(){
  const now=performance.now();
  const elapsed=Math.min((now-previousTime)/1000,.05);
  previousTime=now;
  frame=requestAnimationFrame(animate);if(!visible||document.hidden||!w||!h)return;
  const p=getProgress();
  const target=macbookTimeline(p).page;
  if(!dirty&&p===lastProgress&&lastReduced===reduced.matches&&Math.abs(smoothPage-target)<.0001)return;
  lastProgress=p;lastReduced=reduced.matches;dirty=false;
  // No scroll interception or time-based camera lag: forward and backward
  // scrolling always use exactly the same position on the timeline.
  current=p;
  const {opening,zoom,page}=macbookTimeline(current);
  hinge.rotation.x=reduced.matches?.02:1.48-opening*1.46;
  model.rotation.y=reduced.matches?0:-.26+opening*.26;
  model.rotation.z=reduced.matches?0:-.045*(1-opening);
  model.position.y=-.65;
  model.updateMatrixWorld(true);
  screen.getWorldPosition(screenCenter);screen.getWorldQuaternion(screenRotation);
  screenNormal.set(0,0,1).applyQuaternion(screenRotation);
  const aspect=w/h;
  const distance=Math.max(13.5,4.1/(Math.tan(Math.PI/10)*aspect));
  farPosition.set(0,distance*.46,distance);
  // Cover the viewport with the display rather than the bezel. The slight
  // overscan prevents a hairline of the physical laptop at fullscreen.
  const closeDistance=Math.min(4.12/2,6.62/(2*aspect))/Math.tan(Math.PI/10)*.985;
  nearPosition.copy(screenCenter).addScaledVector(screenNormal,closeDistance);
  glassMaterial.opacity=.055*(1-zoom);
  const amount=reduced.matches?(p>=.27&&p<=.82?1:0):zoom;
  camera.position.lerpVectors(farPosition,nearPosition,amount);
  lookTarget.set(0,.8,0).lerp(screenCenter,amount);
  camera.lookAt(lookTarget);
  // Frame-rate independent damping absorbs wheel steps without taking over
  // document scrolling. Camera framing still follows scroll position directly.
  if(!pageInitialized||reduced.matches){smoothPage=page;pageInitialized=true;}
  else smoothPage=THREE.MathUtils.damp(smoothPage,page,10,elapsed);
  if(Math.abs(smoothPage-page)<.0001)smoothPage=page;
  displayMaterial.uniforms.page.value=smoothPage;
  const fullscreen=amount>=.9999;
  if(fullscreen!==wasFullscreen){housing.forEach(mesh=>{mesh.visible=!fullscreen;});shadow.visible=!fullscreen;wasFullscreen=fullscreen;}
  renderer.render(scene,camera);
 }
 animate();
 return()=>{cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();scene.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose())}});[screenTex,legendTex,logoTex,shadowTex,grain,...pages].forEach(t=>t.dispose());env.dispose();renderer.dispose();renderer.domElement.remove();};
}
