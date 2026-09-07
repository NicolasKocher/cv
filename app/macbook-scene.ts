import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createScene(host:HTMLDivElement,getProgress:()=>number){
 const scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));
 renderer.setClearColor(0x111111,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','3D-MacBook Pro öffnet sich beim Scrollen');renderer.domElement.setAttribute('role','img');
 const camera=new THREE.PerspectiveCamera(36,1,.1,100);
 const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
 scene.add(new THREE.AmbientLight(0xffffff,1));
 const key=new THREE.DirectionalLight(0xffffff,5);key.position.set(-4,8,6);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffb88e,3);rim.position.set(5,3,-4);scene.add(rim);
 const fill=new THREE.DirectionalLight(0xaecbff,2);fill.position.set(-5,0,1);scene.add(fill);
 const metal=new THREE.MeshStandardMaterial({color:0x85858a,metalness:.95,roughness:.25});
 const edge=new THREE.MeshStandardMaterial({color:0xaaaab0,metalness:1,roughness:.22});
 const dark=new THREE.MeshStandardMaterial({color:0x0b0c0f,metalness:.2,roughness:.4});
 const keyMat=new THREE.MeshStandardMaterial({color:0x17181b,roughness:.5,metalness:.2});
 const model=new THREE.Group();scene.add(model);
 const makeBox=(w:number,h:number,d:number,r:number,mat:THREE.Material,parent:THREE.Group,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat);m.position.set(x,y,z);parent.add(m);return m};
 makeBox(7,.19,4.6,.1,metal,model);
 makeBox(6.98,.035,4.58,.07,edge,model,0,-.093,0);
 // Recessed keyboard, individually modelled keys and speaker grilles.
 makeBox(5.92,.035,2.28,.08,dark,model,0,.103,-.55);
 for(let row=0;row<6;row++)for(let col=0;col<14;col++){
  if(row===5&&col>3&&col<10)continue;
  const width=row===0?.34:.365;
  makeBox(width,.025,row===0?.18:.285,.035,keyMat,model,(col-6.5)*.407,.133,-1.5+row*.34);
 }
 makeBox(2.45,.025,.285,.035,keyMat,model,.02,.133,.2);
 const legendCanvas=document.createElement('canvas');legendCanvas.width=1400;legendCanvas.height=550;const lg=legendCanvas.getContext('2d')!;lg.fillStyle='#b0b0b6';lg.font='18px sans-serif';lg.textAlign='center';
 const rows=['1234567890-=','QWERTYUIOP[]','ASDFGHJKL;','ZXCVBNM,./'];
 rows.forEach((row,ri)=>{row.split('').forEach((c,ci)=>{lg.fillText(c,145+ci*92+(ri>1?25:0),120+ri*84)})});
 const legendTex=new THREE.CanvasTexture(legendCanvas);const legends=new THREE.Mesh(new THREE.PlaneGeometry(5.9,2.2),new THREE.MeshBasicMaterial({map:legendTex,transparent:true,depthWrite:false}));legends.rotation.x=-Math.PI/2;legends.position.set(0,.151,-.55);model.add(legends);
 const grilleGeo=new THREE.CircleGeometry(.012,5);const grilleMat=new THREE.MeshStandardMaterial({color:0x27272a,roughness:.8});const grille=new THREE.InstancedMesh(grilleGeo,grilleMat,2*5*35);const dummy=new THREE.Object3D();let gi=0;
 for(const side of [-1,1])for(let x=0;x<5;x++)for(let z=0;z<35;z++){dummy.position.set(side*(3.08+x*.042),.106,-1.5+z*.06);dummy.rotation.x=-Math.PI/2;dummy.updateMatrix();grille.setMatrixAt(gi++,dummy.matrix)}model.add(grille);
 makeBox(2.65,.012,1.37,.065,new THREE.MeshStandardMaterial({color:0x66666b,metalness:.85,roughness:.3}),model,0,.105,1.21);
 makeBox(2.59,.013,1.31,.06,metal,model,0,.112,1.21);
 makeBox(.9,.03,.05,.02,dark,model,0,.06,2.28);
 for(const side of [-1,1])for(let n=0;n<2;n++)makeBox(.014,.055,.27,.014,dark,model,side*3.502,-.008,-1.18+n*.5);
 const hinge=new THREE.Group();hinge.position.set(0,.135,-2.18);model.add(hinge);
 makeBox(6.4,.12,.19,.05,dark,model,0,.07,-2.13);
 makeBox(7,4.42,.12,.09,metal,hinge,0,2.21,0);
 makeBox(6.88,4.31,.022,.065,dark,hinge,0,2.22,.072);
 const screenCanvas=document.createElement('canvas');screenCanvas.width=1600;screenCanvas.height=1000;const ctx=screenCanvas.getContext('2d')!;
 const screenTex=new THREE.CanvasTexture(screenCanvas);screenTex.colorSpace=THREE.SRGBColorSpace;screenTex.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(6.62,4.12),new THREE.MeshBasicMaterial({map:screenTex,toneMapped:false}));screen.position.set(0,2.24,.086);hinge.add(screen);
 makeBox(.72,.135,.012,.02,dark,hinge,0,4.255,.098);
 const camDot=new THREE.Mesh(new THREE.CircleGeometry(.022,16),new THREE.MeshBasicMaterial({color:0x18202b}));camDot.position.set(0,4.25,.108);hinge.add(camDot);
 // Subtle product mark on the aluminium lid.
 const logoCanvas=document.createElement('canvas');logoCanvas.width=256;logoCanvas.height=256;const lc=logoCanvas.getContext('2d')!;lc.fillStyle='#b8b8bd';lc.font='bold 112px Arial';lc.textAlign='center';lc.fillText('nk',128,160);
 const logoTex=new THREE.CanvasTexture(logoCanvas);const logo=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:logoTex,transparent:true}));logo.position.set(0,2.22,-.066);logo.rotation.y=Math.PI;hinge.add(logo);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=256;const sc=shadowCanvas.getContext('2d')!;const grad=sc.createRadialGradient(128,128,10,128,128,128);grad.addColorStop(0,'rgba(0,0,0,.75)');grad.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=grad;sc.fillRect(0,0,256,256);const shadowTex=new THREE.CanvasTexture(shadowCanvas);const shadow=new THREE.Mesh(new THREE.PlaneGeometry(12,9),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.45;scene.add(shadow);
 const headings=[['Full-Stack.','Von vorn bis hinten.','Interfaces mit Anspruch. APIs mit Substanz.','Angular   /   TypeScript   /   Java Spring Boot'],['Intelligence.','Connected.','KI-Agenten, die aus Prompts Prozesse machen.','MCP   /   LLM-Agenten   /   Wissensdatenbanken'],['Ship it.','With confidence.','200+ automatisierte End-to-End-Tests.','Playwright   /   Azure DevOps   /   CI/CD']];
 let lastChapter=-1;
 function drawScreen(chapter:number){if(chapter===lastChapter)return;lastChapter=chapter;const t=headings[chapter];ctx.fillStyle='#121316';ctx.fillRect(0,0,1600,1000);const g=ctx.createRadialGradient(1360,720,0,1360,720,800);g.addColorStop(0,chapter===1?'#493422':chapter===2?'#16382e':'#342d45');g.addColorStop(1,'#121316');ctx.fillStyle=g;ctx.fillRect(0,0,1600,1000);
 ctx.fillStyle='#a9a7ab';ctx.font='22px monospace';ctx.fillText('NICOLAS KOCHER',90,80);ctx.textAlign='right';ctx.fillText('PORTFOLIO / 2026',1510,80);ctx.textAlign='left';ctx.fillStyle='#ff8657';ctx.font='22px monospace';ctx.fillText('0'+(chapter+1)+'  /  WHAT I DO',95,240);ctx.fillStyle='#f5f1ee';ctx.font='500 120px Arial';ctx.fillText(t[0],88,410);ctx.fillStyle='#a9a5aa';ctx.font='500 106px Arial';ctx.fillText(t[1],88,535);ctx.fillStyle='#d0cbce';ctx.font='33px Arial';ctx.fillText(t[2],95,640);ctx.fillStyle='#88858b';ctx.font='23px monospace';ctx.fillText(t[3],95,860);ctx.strokeStyle='#454148';ctx.beginPath();ctx.moveTo(95,790);ctx.lineTo(1505,790);ctx.stroke();ctx.fillStyle='#ff8657';ctx.beginPath();ctx.arc(1460,690,48,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#161616';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(1444,706);ctx.lineTo(1476,674);ctx.moveTo(1444,674);ctx.lineTo(1476,674);ctx.lineTo(1476,706);ctx.stroke();screenTex.needsUpdate=true;}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0;
 const resize=()=>{w=host.clientWidth;h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};const observer=new ResizeObserver(resize);observer.observe(host);resize();
 let current=0,frame=0,visible=true;const visibility=new IntersectionObserver(e=>{visible=e[0].isIntersecting});visibility.observe(host);
 const started=performance.now();
 function animate(){frame=requestAnimationFrame(animate);if(!visible||document.hidden)return;const p=getProgress();current=reduced.matches?p:THREE.MathUtils.lerp(current,p,.09);const opening=THREE.MathUtils.smoothstep(current,0,.42);hinge.rotation.x=reduced.matches?.06:1.48-opening*1.46;model.rotation.y=reduced.matches?0:-.26+opening*.26;model.rotation.z=reduced.matches?0:-.045*(1-opening);model.position.y=-.65;const distance=Math.max(13.5,4.1/(Math.tan(Math.PI/10)*(w/h)));camera.position.set(0,distance*.46,distance);camera.lookAt(0,.8,0);if(!reduced.matches)model.position.y+=Math.sin((performance.now()-started)*.00075)*.025;drawScreen(p<.38?0:p<.72?1:2);renderer.render(scene,camera);}
 animate();
 return()=>{cancelAnimationFrame(frame);observer.disconnect();visibility.disconnect();scene.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose())}});[screenTex,legendTex,logoTex,shadowTex].forEach(t=>t.dispose());env.dispose();renderer.dispose();renderer.domElement.remove();};
}
