import * as T from './three.module.min.js';
import {pine,sky,flakes} from './forest.js?v=6';
const {sin,cos,PI}=Math,tau=PI*2,V=T.Vector3;
const mix=(a,b,k)=>a+(b-a)*k,cap=x=>Math.min(1,Math.max(0,x)),smooth=x=>cap(x)**2*(3-2*cap(x));
export function winter(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.08,140);
 const updateSky=sky(scene),snow=flakes(scene);
 function add(geo,mat,parent,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
 }
 const flat=color=>new T.MeshBasicMaterial({color}),paint=(color,shine=15)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x282424});
 const box=(parent,w,h,d,m,x,y,z)=>add(new T.BoxGeometry(w,h,d),m,parent,x,y,z);
 const light=(color,power,r,x,y,z)=>{let l=new T.PointLight(color,power,r,1.8);scene.add(l);l.position.set(x,y,z);return l};
 scene.add(new T.HemisphereLight(0xc9d9ff,0xa9a6be,.76));
 const moon=new T.DirectionalLight(0xb9d7ff,1.65);moon.position.set(-5,9,-3);scene.add(moon);
 const front=new T.DirectionalLight(0xffdfb8,1.25);front.position.set(-4,4,7);scene.add(front);
 const magic=light(0xffd278,3,5,0,1,2),warm=light(0xffdd9b,3,5,-1,2,2);
 const fir=new T.Group();scene.add(fir);
 add(new T.CylinderGeometry(.036,.16,5.55,9),paint(0x37221c),fir,0,2.77);
 const leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 add(pine(),leaves,fir);
 const cabin=new T.Group();scene.add(cabin);cabin.position.set(-4.3,.03,-7.9);cabin.rotation.y=.24;
 const wood=paint(0x221422),ice=paint(0x6878a4),glass=flat(0xffe6a8);
 box(cabin,2.45,1.55,2,wood,0,.7,0);
 for(let i of [-1,1]){
  const roof=box(cabin,1.72,.14,2.48,ice,.68*i,1.82,0);roof.rotation.z=-i*.59;
  box(cabin,.51,.5,.04,glass,i*.65,.82,1.02);
 }
 const gable=new T.Shape();gable.moveTo(-1.25,1.4);gable.lineTo(0,2.3);gable.lineTo(1.25,1.4);
 add(new T.ShapeGeometry(gable),wood,cabin,0,0,1.01);
 box(cabin,.32,1,.4,wood,.82,2.04,-.32);
 const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=128;
 const hc=haloCanvas.getContext('2d'),grad=hc.createRadialGradient(64,64,0,64,64,64);
 for(const [a,c] of [[0,'#fff'],[.11,'#ffffffcc'],[.24,'#ffffff66'],[.52,'#ffffff1d'],[1,'#ffffff00']])grad.addColorStop(a,c);
 hc.fillStyle=grad;hc.fillRect(0,0,128,128);const haloMap=new T.CanvasTexture(haloCanvas);
 function glow(parent,x,y,z,r,color,opacity){
  let s=new T.Sprite(new T.SpriteMaterial({map:haloMap,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity}));
  s.position.set(x,y,z);s.scale.setScalar(r);parent.add(s);return s
 }
 for(let x of [-.65,.65])glow(cabin,x,.82,1.1,2,0xffaf47,.73);
 const shadowMap=new T.CanvasTexture(haloCanvas);
 function shade(x,z,r){
  const m=add(new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({map:shadowMap,transparent:true,color:0x000010,depthWrite:false,opacity:.95}),scene,x,.009,z);m.rotation.x=-PI/2
 }
 const ornaments=[];
 const palette=[0xc41416,0xffb636,0x97215f,0x1838ae,0xe68b22,0xc61127,0xffce73];
 const ballMat=new T.ShaderMaterial({vertexColors:false,vertexShader:`
 varying vec3 n,col,v;
 void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*mat3(instanceMatrix)*normal;col=instanceColor;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`
 varying vec3 n,col,v;
 float glint(vec3 r,vec3 p,float w){return pow(max(dot(r,normalize(p)),0.),w);}
 void main(){vec3 N=normalize(n),V=normalize(v),r=reflect(-V,N);
 float h=.018+.21*max(0.,N.y)+.11*max(0.,-N.y)+.34*pow(1.-max(0.,dot(N,V)),2.);
 float l=glint(r,vec3(-.6,.68,.85),45.)+glint(r,vec3(.6,.9,.12),66.)+glint(r,vec3(.75,-.38,.68),48.);
 float e=glint(r,vec3(-.4,.62,.9),9.)+.52*glint(r,vec3(.85,-.45,.65),9.);
 vec3 result=col*(h+e*1.35)+vec3(1.,.83,.56)*l*2.7+vec3(.32,.43,.64)*glint(r,vec3(-1.,-.1,-.38),11.);
 result+=vec3(.60,.78,1.)*glint(r,vec3(-.84,.17,.55),95.)+vec3(1.,.72,.27)*glint(r,vec3(.2,.3,1.),135.);
 gl_FragColor=vec4(result,1.);
 #include <colorspace_fragment>
 }`});
 const ball=new T.InstancedMesh(new T.SphereGeometry(1,24,16),ballMat,65),caps=new T.InstancedMesh(new T.CylinderGeometry(.026,.034,.057,8),paint(0xc28b33),65);
 const dummy=new T.Object3D();fir.add(ball,caps);
 for(let i=0;i<65;i++){
  const h=Math.sqrt((i+.6)/66),a=2.399963*i+.54,r=.088+1.76*h,y=5.77-4.77*h,size=.087+.051*h+.033*sin(i*25);
  dummy.position.set(sin(a)*r,y,cos(a)*r);dummy.scale.setScalar(size);dummy.updateMatrix();ball.setMatrixAt(i,dummy.matrix);
  ornaments.push(i%palette.length);ball.setColorAt(i,new T.Color(palette[i%palette.length]));
  dummy.position.y+=size+.013;dummy.scale.setScalar(1);dummy.updateMatrix();caps.setMatrixAt(i,dummy.matrix)
 }
 const garland=new T.Group();fir.add(garland);
 const bulbs=[],bulbGeo=new T.SphereGeometry(.035,8,6),colors=[0xffe2a1,0xffeca7,0xff9798,0x81dfff,0xffce73,0x8bf89a,0xffefcf,0xffa0dd];
 const mats=colors.map(flat);
 for(let i=0;i<212;i++){
  const h=Math.sqrt((i+8)/221),a=h*32+.6,r=.123+1.79*h;
  const x=r*sin(a),z=r*cos(a),y=5.81-4.90*h;
  const bulb=add(bulbGeo,mats[i%8],garland,x,y,z);
  bulbs.push([bulb,glow(garland,x,y,z,.39,colors[i%8],.5),h])
 }
 // Printed paper wraps continuously around each solid box and lid.
 function paper(color,cols,rows,pattern){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=512;
  const ctx=sheet.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,512);
  for(let i=0;i<18000;i++){
   ctx.fillStyle=i%2?'#ffffff0d':'#00000012';ctx.fillRect((i*71)%512,(i*133.157)%512,1,2)
  }
  ctx.fillStyle='#ffcf73';
  if(pattern)for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   ctx.beginPath();
   for(let j=0;j<10;j++){
    const a=PI*j/5,r=j%2?.023:.052;
    ctx.lineTo(512*((x+.5)/cols+sin(a)*r),512*((y+.5)/rows-cos(a)*r*cols/rows))
   }
   ctx.fill()
  }
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshPhongMaterial({map,shininess:24,specular:0x281309})
 }
 const gold=new T.MeshPhongMaterial({color:0xe69d30,shininess:48,specular:0xffda73});
 const red=paper('#ab1114',5,4,true),topPaper=paper('#bd1511',6,1,true);
 const bowMetal=new T.ShaderMaterial({vertexShader:`
 varying vec3 n,v;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`
 varying vec3 n,v;
 void main(){
 vec3 N=normalize(n),R=reflect(-normalize(v),N);
 float bands=pow(abs(sin(4.*R.y+R.x)),8.);
 float b=.16+.5*max(0.,N.y)+.4*bands;
 vec3 c=vec3(1.,.52,.092)*b+vec3(1.,.84,.51)*(pow(max(0.,R.z),15.)+pow(max(0.,1.-abs(R.y-.55)),10.));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
 const label=document.createElement('canvas');label.width=512;label.height=256;
 const tag=new T.CanvasTexture(label);tag.colorSpace=T.SRGBColorSpace;tag.anisotropy=4;
 
 function parcel(x,z,w,h,color,ribbon,angle,main=false){
  const group=new T.Group();scene.add(group);group.position.set(x,0,z);group.rotation.y=angle;
  const depth=w*.86;
  shade(x,z,w*3.3);
  const contact=add(new T.PlaneGeometry(w*1.74,depth*1.8),new T.MeshBasicMaterial({map:shadowMap,color:0x000010,transparent:true,opacity:.95,depthWrite:false}),group,0,.014,0);
  contact.rotation.x=-PI/2;
  if(main){
   box(group,w-.05,.06,depth-.05,paint(0x7d1114),0,.03,0);
   for(const sign of [-1,1]){
    box(group,w,h,.036,color,0,h/2,sign*(depth-.036)/2);
    box(group,.035,h,depth-.072,color,sign*(w-.035)/2,h/2,0);
    box(group,.17*w,h,.008,ribbon,0,h/2,sign*depth/2);
    box(group,.008,h,.15*w,ribbon,sign*w/2,h/2,0)
   }
  }else{
   box(group,w,h,depth,color,0,h/2,0);
   box(group,.17*w,h+.003,depth+.005,ribbon,0,h/2,0);box(group,w+.006,h,.15*w,ribbon,0,h/2,0);
  }
  const lid=new T.Group();group.add(lid);lid.position.y=h+.051;
  box(lid,w*1.06,.144,depth*1.06,main?topPaper:color,0,0,0);
  box(lid,w*.17,.15,depth*1.07,ribbon,0,0,0);box(lid,w*1.07,.15,.15*w,ribbon,0,0,0);
  if(main){
   box(lid,w*1.045,.019,depth*1.045,paint(0x390606),0,-.076,0);
   for(let i of [-1,1]){
    const loop=add(new T.TorusGeometry(.117,.026,16,52),bowMetal,lid,i*.121,.19,0);
    loop.rotation.set(.18,i*.22,-i*.58);loop.scale.set(1.19,.86,1.36);
   }
   add(new T.SphereGeometry(.055,18,14),bowMetal,lid,0,.115,.014);
   box(group,.714,.364,.023,paint(0x792313),0,.33,depth/2+.011);
   add(new T.PlaneGeometry(.69,.343),new T.MeshBasicMaterial({map:tag,transparent:true,color:0xf6e2c6}),group,0,.33,depth/2+.024);
   return {group,lid,shine:glow(group,0,h+.075,.42,1.14,0xffc46a,0)}
  }
 }
 parcel(-1.72,1.04,.83,.47,paint(0x10371a),gold,.38);
 parcel(-1.03,1.85,.49,.31,paint(0xffe1ad),gold,.29);
 parcel(.014,1.55,.72,.57,paint(0x101b38),paint(0xc18034),.35);
 const present=parcel(.97,1.76,.94,.64,red,gold,-.40,true);
 const lid=present.lid;
 const seam=box(present.group,.86,.02,.73,flat(0xffcc66),0,.52,0);
 const burst=glow(present.group,0,.79,0,2.4,0xffcb58,0);
 const center=glow(present.group,0,.7,0,1.3,0xfff2bf,0);
 const lidShadow=add(new T.PlaneGeometry(1.6,1.4),new T.MeshBasicMaterial({map:shadowMap,transparent:true,color:0x0d1029,depthWrite:false}),present.group,1.14,.012,.16);
 lidShadow.rotation.x=-PI/2;
 const lidFlare=glow(present.group,0,.65,.46,1.3,0xffcb58,0);lidFlare.scale.set(1.95,.49,1);
 const lightBeam=light(0xffac3c,0,2,.97,1.06,2.4);
 const star=new T.Group();scene.add(star);
 const pts=[],rgb=[];
 for(let i=0;i<10;i++){
  function corner(k){const a=k*PI/5,r=k%2?.16:.345;return [sin(a)*r,cos(a)*r,0]}
  pts.push(0,0,.123,...corner(i+1),...corner(i),0,0,-.123,...corner(i),...corner(i+1));
  for(let j=0;j<6;j++)rgb.push(1,i%2?.55:.86,i%2?.065:.33)
 }
 add(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)).setAttribute('color',new T.Float32BufferAttribute(rgb,3)),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),star);
 const outline=new T.Shape();
 for(let i=0;i<10;i++){
  const r=i%2?.15:.32,a=i*PI/5;
  outline[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))
 }
 outline.closePath();
 const rim=add(new T.ExtrudeGeometry(outline,{depth:.07,bevelSegments:3,bevelThickness:.014,bevelSize:.014}),[flat(0xffdd66),bowMetal],star,0,0,-.035);
 const radiance=glow(star,0,0,0,1.8,0xffb538,.75);
 const sparks=Array.from({length:84},()=>glow(scene,0,0,0,.16,0xffc264,0));
 function flight(q,t){
  const r=2.42*(1-q)+.55*sin(q*PI),a=-.176+1.24*sin(q*tau*1.52)*sin(PI*q)+.176*q;
  return new V(r*sin(a),mix(.36,5.98,q)+.033*sin(t*3)*(1-q)+.22*sin(PI*q),r*cos(a)+.038*(1-q))
 }
 function resize(){
  const w=innerWidth,h=innerHeight;camera.aspect=w/h;
  camera.fov=2*Math.atan(Math.max(.364,.275/camera.aspect))*180/PI;
  camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(2350000/(w*h))));renderer.setSize(w,h,false)
 }
 resize();addEventListener('resize',resize);
 let angle=0,aim=0,down=null,turn=0,target=0,last=0;
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Brad 3D rotativ. Trage stânga sau dreapta ori folosește săgețile.');
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();target+=(e.key==='ArrowLeft'?-1:1)*PI/6
  }
 };
 canvas.onpointerdown=e=>{down=[e.clientX,aim,target,Math.abs(e.clientX-innerWidth*.5)<Math.min(innerHeight*.37,innerWidth*.46)&&e.clientY<innerHeight*.76];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!down)return;
 if(down[3]){target=down[2]+(e.clientX-down[0])*tau/Math.min(innerWidth,innerHeight*.9);return}
 const limit=Math.min(.78,.68*camera.aspect);aim=Math.max(-limit,Math.min(limit,down[1]+(down[0]-e.clientX)*2/innerWidth))};
 canvas.onlostpointercapture=()=>down=null;
 function project(button,point,pxSize){
  const v=point.clone().project(camera),sz=Math.max(50,pxSize*innerHeight/(2*Math.tan(camera.fov*PI/360)*point.distanceTo(camera.position)));
  button.style.left=(v.x+1)*50+'%';button.style.top=(1-v.y)*50+'%';button.style.width=button.style.height=sz+'px'
 }
 function setTheme(name,village,en){
  const c=label.getContext('2d');c.clearRect(0,0,512,256);c.fillStyle='#ffe3aa';c.beginPath();c.roundRect(6,6,500,244,28);c.fill();c.strokeStyle='#995125';c.lineWidth=7;c.stroke();
  c.fillStyle='#521b0c';c.textAlign='center';c.font='bold 54px Georgia';c.fillText(en?'From:':'De la:',256,84);c.font='italic bold 109px Georgia';c.fillText(name,256,197,458);tag.needsUpdate=true;
  const winterColors=[0x86cfff,0xffffff,0x315eab,0xe4efff,0xffd67b];
  const pal=village?winterColors:palette;leaves.color.set(village?0xaff3ff:0xffffff);
  for(let i=0;i<65;i++)ball.setColorAt(i,new T.Color(pal[i%pal.length]));ball.instanceColor.needsUpdate=true;
  cabin.scale.setScalar(village?1.32:1)
 }
 // A short fountain at the lid, followed by two distant bursts.
 const pops=[[.97,.69,1.92,.17,1.83,0xffd26c],[-2.2,6.45,-1,2.3,1.6,0xffce78],[2.28,7.36,-1,2.69,1.56,0xff8871]].map(([x,y,z,delay,duration,color],i)=>{
  const coords=new Float32Array(126*3),geo=new T.BufferGeometry();
  const attr=new T.BufferAttribute(coords,3);geo.setAttribute('position',attr);
  const pts=new T.Points(geo,new T.PointsMaterial({color,size:i?.085:.049,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  pts.frustumCulled=false;pts.position.set(x,y,z);scene.add(pts);
  return time=>{
   const age=(time-delay)/duration;
   pts.visible=age>0&&age<1;
   if(!pts.visible)return;
   pts.material.opacity=1-smooth((age-.35)/.65);
   for(let j=0;j<126;j++){
    const a=Math.floor(j/3)*2.39996,u=age*(1-(j%3)*.06),r=(1-Math.exp(-3*u))*(1+.37*cos(a*13));
    if(i)attr.setXYZ(j,r*cos(a),r*sin(a)-.55*u*u,.5*r*sin(7*a));
    else attr.setXYZ(j,.9*r*cos(a),u*(7.6+2.6*sin(3*a)-7*u),.65*r*sin(a));
   }
   attr.needsUpdate=true
  }
 });
 const giftAt=12.1,letterAt=4.32;
 function frame(now,stage,elapsed,fast,starButton,giftButton){
  const t=fast?0:now/1000,q=stage===0?0:stage===1?smooth(elapsed/7.55):1;
  const zoom=stage===1?smooth((elapsed-8.6)/(giftAt-8.6)):stage>1?1:0;
  const end=stage===3?smooth((elapsed-.72)/3.48):0;
  const pull=smooth(q*1.48),wide=Math.min(1,.364*Math.max(.1,camera.aspect)/.275);
  const portrait=1-smooth((camera.aspect-.5)/.37);
  const reveal=stage===3?smooth(elapsed/.84)*(1-end)*portrait:0;
  const dist=mix(mix(mix(9.75,12.27,pull),7.65,zoom),20.65*wide+1.0,end)+.94*reveal;
  if(stage===1||stage===3)aim*=.91;
  if(stage===2)aim=Math.max(-.35,Math.min(.35,aim));
  const dt=last?Math.min(.07,(now-last)/1000):0;last=now;
  if(!fast&&!down)target+=dt*(.126*(1-zoom)+.055*end);
  turn+=(target-turn)*(fast?1:1-Math.exp(-14*dt));
  fir.rotation.y=turn+smooth(q)*tau;
  angle+=(aim-angle)*.105;
  const room=Math.min(1,camera.aspect/.94);
  const drift=fast?0:room*(.31*sin(t*.39)*(1-zoom)+.112*sin(t*.65)*zoom*(1-end));
  const az=angle+drift+(fast?0:.82*sin(q*tau)*sin(q*PI))+.145*zoom*(1-end);
  const y=mix(mix(mix(.91,2.76,pull),1.06,zoom),1.76,end);
  const focus=mix(mix(mix(2.06,3.12,pull),1.16,zoom),4.15,end);
  camera.position.set(sin(az)*dist,y,cos(az)*dist);
  camera.lookAt((.72-.10*room)*zoom*(1-end)+.38*reveal-.09*portrait*(1-pull),focus,0);camera.updateMatrixWorld();
  updateSky(t,q,camera);snow(t);
  star.position.copy(flight(q,t));star.rotation.set(.16*(1-q),az+.46*sin(t*1.7)+q*.32*sin(turn)+.62*sin(q*tau*2),.12*sin(t*2)*(1-q));const landing=stage===1?Math.exp(-((elapsed-7.5)**2)/.17):0;
  star.scale.setScalar(1+.2*landing);radiance.material.opacity=.75+.15*sin(t*3)+1.2*landing;
  magic.position.copy(star.position);magic.intensity=1.65+sin(t*3)*.65;warm.intensity=1+q*4.3;
  for(let i=0;i<sparks.length;i++){
   const k=i/sparks.length,p=sparks[i];p.visible=!fast&&stage===1&&q>0&&q<1;
   if(p.visible){p.position.copy(flight(cap(q-k*.12),t));p.position.x+=k*.24*sin(81*i);p.position.y+=k*.31*cos(20*i);p.scale.setScalar(.055+.14*(.5+.5*sin(i*7+t*9)));p.material.opacity=1.6*(1-k)*smooth((1-q)*45)}
  }
  for(let i=0;i<bulbs.length;i++){
   const [b,g,h]=bulbs[i],k=smooth((q*1.13+h-1)*12);b.visible=g.visible=k>.01;
   if(k>.01){b.scale.setScalar(k*(.97+.16*sin(i+t*2)));g.material.opacity=k*(.39+.20*sin(t*2+i*14))}
  }
  for(const pop of pops)pop(stage===3&&!fast?elapsed:0);
  const age=stage===3?elapsed:0,open=cap((age-.12)/1.21),pulse=.5+.5*sin(t*4);
  const flash=smooth((age-.1)/.32)*(1-smooth((age-.54)/1.28));
  const bounce=sin(PI*cap((age-1.33)/.29));
  const rest=1-smooth(age/.25),shake=sin(age*45)*sin(PI*cap(age/.18));
  lid.position.set(1.14*open**1.25+.012*shake,.69-.61*open+5.25*open*(1-open)+.13*bounce+zoom*(.016+.044*pulse)*rest,.16*open);
  lid.rotation.set(.24*sin(PI*open),-.51*open,.055*shake-.96*sin(PI*open)+.11*bounce);
  lidShadow.material.opacity=.82*smooth((open-.7)/.3);
  seam.visible=zoom>.6;seam.position.y=.57-.38*smooth(open*3);
  burst.material.opacity=flash*1.25;center.material.opacity=flash*1.6+.26*open;
  burst.scale.set(2.42,1.42+flash*2.7,1);burst.position.y=.79+.39*flash;
  lidFlare.material.opacity=zoom*(.68+.46*pulse)*rest;
  lightBeam.intensity=zoom*((.42+.32*pulse)*rest+flash*3+.14*open);
  present.shine.material.opacity=zoom*(.20+.13*pulse)*rest+flash*.52;
  project(starButton,star.position,.71);project(giftButton,present.group.localToWorld(new V(0,.42,.18)),1.02);
  renderer.render(scene,camera)
 }
 return {frame,setTheme,giftAt,letterAt}
}
