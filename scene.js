import * as T from './three.module.min.js';
import {EffectComposer,RenderPass,UnrealBloomPass,OutputPass} from './passes.js';
import {paint,foliage,reflections,decorate,illuminate,clamp} from './spruce.js?v=1';
import {landscape} from './forest.js?v=7';
import {starStart,giftPoint,treeStar,parcels} from './surprise.js?v=1';

const {sin,cos,PI}=Math;
const V=T.Vector3;
const ease=x=>{x=clamp(x);return x<.5?2*x*x:1-2*(1-x)**2};
const summitAt=4.6,approachAt=summitAt+1.9,giftAt=approachAt+2.5,letterAt=3.8;

function cinema(canvas,scene,camera,small){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.92;
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const bloom=new UnrealBloomPass(new T.Vector2(2,2),.5,.6,1);
  if(small){
    const resize=bloom.setSize.bind(bloom);
    bloom.setSize=(w,h)=>resize(Math.max(2,w/2),Math.max(2,h/2));
  }
  const pixels=()=>Math.min(devicePixelRatio||1,small?1.5:2,Math.sqrt(3000000/(innerWidth*innerHeight)));
  const target=new T.WebGLRenderTarget(2,2,{type:hdr?T.HalfFloatType:T.UnsignedByteType,samples:Math.min(renderer.capabilities.maxSamples,small||pixels()>=2?2:4)});
  const composer=new EffectComposer(renderer,target);
  composer.addPass(new RenderPass(scene,camera));
  if(hdr)composer.addPass(bloom);
  composer.addPass(new OutputPass());
  let ratioLimit=2,count=0,slow=0;
  function resize(){
    const ratio=Math.min(pixels(),ratioLimit);
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth,innerHeight,false);
    composer.setPixelRatio(ratio);
    composer.setSize(innerWidth,innerHeight);
  }
  function draw(dt){
    if(dt>0&&count<300){
      count++;
      if(count>30&&dt>.035)slow++;
      if(count===150){
        if(slow>60&&pixels()>1){ratioLimit=1;resize()}
        slow=0;
      }
      if(count===300&&slow>60)bloom.enabled=false;
    }
    composer.render();
  }
  return {renderer,resize,draw};
}

// The shot begins beyond the presents, then moves low enough to see the
// undersides of the snowy branches. Keep both camera tracks continuous
// if the visitor taps during the opening dolly.
function shots(aspect,footerRatio){
  const span=2*Math.tan(25*PI/180),width=span*aspect;
  const depth=Math.max(4.6,2.3/width);
  const base=1-footerRatio-.015;
  const retreat=Math.max(5/((base-.41)*span),3.5/width);
  const center=(base-.5)*span*retreat;
  const shot=(x,y,z,tx,ty,tz)=>({eye:new V(x,y,z),aim:new V(tx,ty,tz)});
  return {
    far:shot(-1.6,1.5,depth+4.5,0,1.9,0),
    near:shot(.75,.62,depth+.9,.05,1.25,0),
    up:shot(.4,2.1,Math.min(14,Math.max(6.5,3.7/width))+1.3,0,2.55,0),
    gift:shot(-.25,1.05,1.75+Math.max(3.7,1.45/width),.82,.72,1.25),
    end:shot(0,center-.9,retreat,0,center,0)
  };
}

export function winter(canvas){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,400);
  const mobile=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
  scene.background=new T.Color(0x02040b);
  scene.fog=new T.FogExp2(0x0d1a3a,.026);
  const film=cinema(canvas,scene,camera,mobile);
  const env=reflections(film.renderer);
  const glow=paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    for(const [p,a] of [[0,1],[.2,.75],[.5,.18],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const skylight=new T.HemisphereLight(0x5876c4,0x070b18,.42);
  const moonlight=new T.DirectionalLight(0x9fb8ff,1);
  moonlight.position.set(-7,9,-6);
  scene.add(skylight,moonlight);
  const amber=Array.from({length:mobile?1:3},(_,i)=>{
    const a=.5+2*PI*i/3;
    const light=new T.PointLight(0xffa850,0,10,1.7);
    light.position.set(sin(a)*2.9,2.2,cos(a)*2.9);
    scene.add(light);
    return light;
  });
  const foliageKit=foliage();
  const fir=new T.Group();
  scene.add(fir);
  const needles=foliageKit.main(fir);
  const palette=decorate(fir,env);
  const lightTree=illuminate(fir,glow);
  const world=landscape(scene,foliageKit,glow);
  const star=treeStar(scene,env,glow);
  const gifts=parcels(scene,env,glow);
  let positions;
  function resize(){
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    const bottom=Math.min(.36,Math.max(.12,(innerHeight<=550?85:133)/innerHeight));
    positions=shots(camera.aspect,bottom);
    film.resize();
  }
  resize();
  addEventListener('resize',resize);
  function setTheme(name,village,en){
    gifts.label(name,en);
    needles.color.set(village?0xaff3ff:0xffffff);
    palette(village);
    world.house.scale.setScalar(village?1.32:1);
    canvas.setAttribute('aria-label',en?'3D Christmas tree. Drag or use the arrow keys to rotate.':'Brad 3D rotativ. Trage stânga sau dreapta ori folosește săgețile.');
  }

  let drag=null,spin=0,offset=0;
  canvas.tabIndex=0;
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();spin+=(e.key==='ArrowLeft'?-1:1)*PI/6;
    }
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    const tree=Math.abs(e.clientX-innerWidth*.5)<Math.min(innerHeight*.36,innerWidth*.45)&&e.clientY<innerHeight*.76;
    drag={tree,x:e.clientX,spin,offset};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.x;
    if(drag.tree)spin=drag.spin+dx*2*PI/Math.min(innerWidth,innerHeight*.9);
    else offset=Math.min(.75,Math.max(-.75,drag.offset-2*dx/innerWidth));
  };
  canvas.onlostpointercapture=()=>drag=null;

  const projected=new V(),eye=new V(),aim=new V();
  let elapsedIntro=0,previous=0;
  function anchor(button,pos,width){
    projected.copy(pos).project(camera);
    const diameter=Math.max(64,width*innerHeight/(2*Math.tan(camera.fov*PI/360)*pos.distanceTo(camera.position)));
    const pad=Math.min(innerWidth*.5,diameter*.5);
    const x=Math.min(innerWidth-pad,Math.max(pad,(1+projected.x)*innerWidth*.5));
    button.style.left=x+'px';
    button.style.top=(1-projected.y)*50+'%';
    button.style.width=button.style.height=diameter+'px';
  }
  function frame(now,stage,elapsed,reduced,starButton,giftButton){
    const dt=previous?Math.min(.08,Math.max(0,(now-previous)/1000)):0;
    previous=now;
    const t=reduced?0:now/1000;
    if(stage===0)elapsedIntro+=dt;
    const opening=reduced?1:ease(elapsedIntro/5.5);
    const progress=stage===0?0:stage===1?ease(elapsed/summitAt):1;
    const age=stage===0?-1:stage===1?elapsed-summitAt:10;
    const rise=stage===0?0:stage===1?ease(elapsed/(summitAt+.5)):1;
    const close=stage<1?0:stage===1?ease((elapsed-approachAt)/2.8):stage===2?ease((2.5+elapsed-giftAt)/2.8):1;
    const end=stage===3?ease(elapsed/3.6):0;
    const {far,near,up,gift,end:final}=positions;
    eye.lerpVectors(far.eye,near.eye,opening).lerp(up.eye,rise).lerp(gift.eye,close).lerp(final.eye,end);
    aim.lerpVectors(far.aim,near.aim,opening).lerp(up.aim,rise).lerp(gift.aim,close).lerp(final.aim,end);
    if(!drag)offset*=Math.exp(-dt*.7);
    fir.rotation.y+=(spin-fir.rotation.y)*(reduced?1:1-Math.exp(-dt*17));
    const orbit=offset+sin(.21*t)*(.09-.045*end);
    const x=eye.x-aim.x,z=eye.z-aim.z;
    camera.position.set(aim.x+x*cos(orbit)+z*sin(orbit),eye.y+.04*sin(.33*t),aim.z+z*cos(orbit)-x*sin(orbit));
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    const moving=reduced?0:dt;
    foliageKit.wind.value=t;
    const starY=star(t,moving,stage,progress,age,Math.atan2(camera.position.x,camera.position.z),reduced);
    lightTree(t,stage===0?-1:age>=0?10:starY+.1,reduced);
    const lit=.4*progress+.6*clamp(age/.9);
    skylight.intensity=.42+.12*lit;
    amber.forEach((lamp,i)=>lamp.intensity=lit*(mobile?11:6.5)*(.93+.07*sin(3*t+2*i)));
    world.update(t,moving,lit,age,stage===3?clamp(elapsed/4):0);
    gifts.animate(stage,t,moving,elapsed,reduced);
    if(stage===0)anchor(starButton,starStart,.59);
    if(stage===1||stage===2)anchor(giftButton,giftPoint,.74);
    film.draw(dt);
  }
  return {frame,setTheme,giftAt,letterAt};
}
