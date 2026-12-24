import * as T from './three.module.min.js';
import {pine,sky,flakes} from './forest.js?v=4';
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
 scene.add(new T.HemisphereLight(0xc9d9ff,0xa9a6be,1.15));
 const moon=new T.DirectionalLight(0xb9d7ff,1.65);moon.position.set(-5,9,-3);scene.add(moon);
 const front=new T.DirectionalLight(0xffdfb8,1.25);front.position.set(3,5,7);scene.add(front);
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
 float h=.033+.32*max(0.,N.y)+.11*max(0.,-N.y)+.34*pow(1.-max(0.,dot(N,V)),2.);
 float l=glint(r,vec3(-.6,.68,.85),45.)+glint(r,vec3(.6,.9,.12),66.)+glint(r,vec3(.75,-.38,.68),48.);
 float e=glint(r,vec3(-.4,.62,.9),9.)+.52*glint(r,vec3(.85,-.45,.65),9.);
 vec3 result=col*(h+e*1.35)+vec3(1.,.88,.63)*l*1.6+vec3(.32,.43,.64)*glint(r,vec3(-1.,-.1,-.38),11.);
 result+=vec3(.60,.78,1.)*glint(r,vec3(-.84,.17,.55),95.)+vec3(1.,.72,.27)*glint(r,vec3(.2,.3,1.),135.);
 gl_FragColor=vec4(result,1.);
 #include <colorspace_fragment>
 }`});
 const ball=new T.InstancedMesh(new T.SphereGeometry(1,24,16),ballMat,65),caps=new T.InstancedMesh(new T.CylinderGeometry(.026,.034,.057,8),paint(0xc28b33),65);
 const dummy=new T.Object3D();fir.add(ball,caps);
 for(let i=0;i<65;i++){
  const h=Math.sqrt((i+.6)/66),a=2.399963*i+.54,r=.088+1.73*h,y=5.77-5.31*h,size=.084+.05*h+.026*sin(i*25);
  dummy.position.set(sin(a)*r,y,cos(a)*r);dummy.scale.setScalar(size);dummy.updateMatrix();ball.setMatrixAt(i,dummy.matrix);
  ornaments.push(i%palette.length);ball.setColorAt(i,new T.Color(palette[i%palette.length]));
  dummy.position.y+=size+.013;dummy.scale.setScalar(1);dummy.updateMatrix();caps.setMatrixAt(i,dummy.matrix)
 }
 const garland=new T.Group();fir.add(garland);
 const bulbs=[],bulbGeo=new T.SphereGeometry(.035,8,6),colors=[0xffe2a1,0xffeca7,0xff9798,0x81dfff,0xffce73,0x8bf89a,0xffefcf,0xffa0dd];
 const mats=colors.map(flat);
 for(let i=0;i<212;i++){
  const h=Math.sqrt((i+8)/221),a=h*32+.6,r=.123+1.79*h;
  const x=r*sin(a),z=r*cos(a),y=5.81-5.25*h;
  const bulb=add(bulbGeo,mats[i%8],garland,x,y,z);
  bulbs.push([bulb,glow(garland,x,y,z,.39,colors[i%8],.5),h])
 }
 const gold=paint(0xf8b836,70),red=paint(0xa81113,42);
 const label=document.createElement('canvas');label.width=512;label.height=256;
 const tag=new T.CanvasTexture(label);tag.colorSpace=T.SRGBColorSpace;tag.anisotropy=4;
 
 function parcel(x,z,w,h,color,ribbon,angle,main=false){
  const group=new T.Group();scene.add(group);group.position.set(x,0,z);group.rotation.y=angle;
  const depth=w*.86;
  shade(x,z,w*2.7);
  if(main){
   box(group,w,.06,depth,color,0,.03,0);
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
  box(lid,w*1.06,.144,depth*1.06,color,0,0,0);
  box(lid,w*.17,.15,depth*1.07,ribbon,0,0,0);box(lid,w*1.07,.15,.15*w,ribbon,0,0,0);
  if(main){
   for(let i of [-1,1]){
    const loop=add(new T.TorusGeometry(.117,.025,9,32),gold,lid,i*.115,.179,0);
    loop.rotation.z=-i*.48;loop.scale.set(1.18,.75,1)
   }
   add(new T.PlaneGeometry(.69,.343),new T.MeshBasicMaterial({map:tag,transparent:true}),group,0,.33,depth/2+.011);
   const spots=new T.InstancedMesh(new T.SphereGeometry(.014,6,5),gold,44);
   for(let i=0;i<44;i++){dummy.position.set(((i%11)-5)*.084,.07+Math.floor(i/11)*.158,depth/2+.003);if(Math.abs(dummy.position.x)<.36&&Math.abs(dummy.position.y-.33)<.19)dummy.scale.setScalar(0);else dummy.scale.set(1,1.35,1);dummy.updateMatrix();spots.setMatrixAt(i,dummy.matrix)}
   group.add(spots);
   return {group,lid,shine:glow(group,0,h+.075,.42,1.14,0xffc46a,0)}
  }
 }
 parcel(-1.72,1.04,.83,.47,paint(0x134425),gold,.22);
 parcel(-1.07,1.79,.49,.31,paint(0xffe1ad),gold,-.15);
 parcel(.06,1.50,.74,.57,paint(0x182548),paint(0xd28838),-.21);
 const present=parcel(.97,1.76,.94,.64,red,gold,-.23,true);
 const lid=present.lid;
 const seam=box(present.group,.86,.02,.73,flat(0xffcc66),0,.52,0);
 const burst=glow(present.group,0,.79,0,2.4,0xffcb58,0);
 const center=glow(present.group,0,.7,0,1.3,0xfff2bf,0);
 const lidShadow=add(new T.PlaneGeometry(1.6,1.4),new T.MeshBasicMaterial({map:shadowMap,transparent:true,color:0x0d1029,depthWrite:false}),present.group,1.2,.012,0);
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
 const radiance=glow(star,0,0,0,1.8,0xffb538,.75);
 const sparks=Array.from({length:84},()=>glow(scene,0,0,0,.16,0xffc264,0));
 function flight(q,t){
  const r=2.42*(1-q)+.55*sin(q*PI),a=-.176+1.24*sin(q*tau*1.52)*sin(PI*q)+.176*q;
  return new V(r*sin(a),mix(.36,5.98,q)+.033*sin(t*3)*(1-q)+.22*sin(PI*q),r*cos(a)+.038*(1-q))
 }
 function resize(){
  const w=innerWidth,h=innerHeight;camera.aspect=w/h;
  camera.fov=2*Math.atan(Math.max(.364,.236/camera.aspect))*180/PI;
  camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(2350000/(w*h))));renderer.setSize(w,h,false)
 }
 resize();addEventListener('resize',resize);
 let angle=0,aim=0,down=null;
 canvas.onpointerdown=e=>{down=[e.clientX,aim];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{const limit=Math.min(.78,.68*camera.aspect);if(down)aim=Math.max(-limit,Math.min(limit,down[1]+(down[0]-e.clientX)*2/innerWidth))};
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
  const pull=smooth(q*1.48),wide=Math.min(1,.364*Math.max(.1,camera.aspect)/.236);
  const dist=mix(mix(mix(9.75,12.27,pull),7.65,zoom),20.65*wide+1.0,end);
  if(stage===1||stage===3)aim*=.91;
  if(stage===2)aim=Math.max(-.35,Math.min(.35,aim));
  angle+=(aim-angle)*.105;
  const az=angle+(fast?0:.092*sin(t*.30)*(1-zoom)+.82*sin(q*tau)*sin(q*PI))-.10*zoom*(1-end);
  const y=mix(mix(1.48,2.76,pull),1.76,end);
  const focus=mix(mix(mix(2.02,3.12,pull),1.01,zoom),4.15,end);
  camera.position.set(sin(az)*dist,y,cos(az)*dist);
  camera.lookAt(1.02*zoom*(1-end),focus,0);camera.updateMatrixWorld();
  updateSky(t,q,camera);snow(t);
  star.position.copy(flight(q,t));star.rotation.set(.16*(1-q),az+.28*sin(t*1.7)+.62*sin(q*tau*2),.12*sin(t*2)*(1-q));const landing=stage===1?Math.exp(-((elapsed-7.5)**2)/.17):0;
  star.scale.setScalar(1+.2*landing);radiance.material.opacity=.75+.15*sin(t*3)+1.2*landing;
  magic.position.copy(star.position);magic.intensity=1.65+sin(t*3)*.65;warm.intensity=1+q*7;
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
  lid.position.set(1.24*open+.012*shake,.69-.61*open+5.25*open*(1-open)+.13*bounce+zoom*(.016+.044*pulse)*rest,.16*open);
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
