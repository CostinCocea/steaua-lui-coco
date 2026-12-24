import * as T from './three.module.min.js';
import {paint,clamp,onBough,rng} from './spruce.js?v=1';
const {sin,cos,PI}=Math,TAU=2*PI;
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const add=(parent,geometry,mat,x=0,y=0,z=0)=>{
  const mesh=new T.Mesh(geometry,mat);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
};
function glowSprite(parent,map,color,opacity) {
  const sprite=new T.Sprite(new T.SpriteMaterial({map,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  parent.add(sprite);
  return sprite;
}

export const starStart=new T.Vector3(.2,.17,2.05);
const top=new T.Vector3(0,5,0);
export function flight(progress){
  const launch=smooth(progress*10);
  const position=onBough(progress,.12+progress*3*TAU,1.22);
  const origin=starStart.clone();
  origin.y+=.7*sin(PI*launch);
  return origin.lerp(position,launch).lerp(top,smooth((progress-.92)/.08));
}

export function treeStar(scene,envMap,glow) {
  const star=new T.Group();
  scene.add(star);
  const shape=new T.Shape();
  for(let i=0;i<10;i++) {
    const angle=i*PI/5,r=i%2?.098:.24;
    shape[i?'lineTo':'moveTo'](-r*sin(angle),r*cos(angle));
  }
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:.035,bevelSegments:2,bevelSize:.03,bevelThickness:.045});
  geometry.center();
  const metal=new T.MeshStandardMaterial({color:0xffc640,emissive:0xff9a00,metalness:1,roughness:.22,envMap,envMapIntensity:1.6});
  add(star,geometry,metal);
  const aura=glowSprite(star,glow,0xffb84a,.45);
  const rays=[0,1].map(()=>glowSprite(star,glow,0xffcf7a,0));
  const light=new T.PointLight(0xffb850,2,9,1.6);
  scene.add(light);
  const sparks=particles(scene,glow,420,0xffd469,.081);
  const rand=rng(2572);
  let emitted=false,credit=0;
  function animate(t,dt,stage,p,age,az,reduced){
    rays.forEach(s=>s.visible=age>=0);
    if(stage===0){
      star.position.copy(starStart);
      star.position.y+=.05+.035*sin(2.2*t);
      star.rotation.set(-1,.2,.35+.12*sin(1.3*t));
      star.scale.setScalar(.8);
      const pulse=.5+.5*sin(4.2*t);
      aura.scale.setScalar(.9+.3*pulse);
      light.intensity=1.6+pulse;
      metal.emissiveIntensity=.5+.6*pulse;
    }else if(age<0){
      star.position.copy(flight(p));
      star.rotation.set(smooth(10*p)-1,7*t,.35*(1-p));
      star.scale.setScalar(.8+.2*p);
      aura.scale.setScalar(1.2);
      light.intensity=5;
      metal.emissiveIntensity=1.3;
      credit+=dt*240;
      while(credit>=1){
        sparks.send(star.position,rand(-.45,.45),rand(-.2,.5),rand(-.45,.45),rand(.6,1.4),.8);
        credit--;
      }
    }else{
      const burst=1-clamp(age/.7);
      star.position.copy(top);
      star.rotation.set(0,az,0);
      star.scale.setScalar(1.45+.8*burst);
      aura.scale.setScalar(1.3+3*burst+.12*sin(t*3));
      light.intensity=3+30*burst;
      metal.emissiveIntensity=1.5+3*burst;
      const len=2.4+.5*sin(2.3*t);
      rays[0].scale.set(len,.16,1);
      rays[1].scale.set(.16,len*1.15,1);
      for(const ray of rays)ray.material.opacity=.32;
      if(!emitted&&!reduced){
        emitted=true;
        sparks.burst(top,120,3.4,1.5,1.6);
      }
    }
    light.position.copy(star.position);
    light.position.y+=.5;
    light.position.z+=.25;
    sparks.draw(t,dt);
    return star.position.y;
  }
  return animate;
}

function wrapping() {
  const map=paint(128,128,c=>{
    c.fillStyle='#b3141f';
    c.fillRect(0,0,128,128);
    c.fillStyle='rgba(255,225,150,.9)';
    for(let row=0;row<4;row++)for(let col=-1;col<4;col++){
      const x=16+32*col+16*(row%2),y=16+32*row;
      c.beginPath();
      for(let j=0;j<10;j++){
        const a=j*PI/5,r=j%2?2.4:6;
        c.lineTo(x+r*sin(a),y-r*cos(a));
      }
      c.fill();
    }
  });
  map.anisotropy=4;
  return map;
}

export const giftPoint=new T.Vector3(.95,.3,1.75);
export function parcels(scene,envMap,glow){
  const gold=new T.MeshStandardMaterial({color:0xf0bd45,metalness:1,roughness:.25,envMap,envMapIntensity:1.3});
  const red=new T.MeshStandardMaterial({map:wrapping(),roughness:.42,metalness:.1,envMap,envMapIntensity:.5});
  const box=(parent,w,h,d,m,x,y,z)=>add(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
  function gift(x,z,a){
    const g=new T.Group();
    g.position.set(x,0,z);
    g.rotation.y=a;
    scene.add(g);
    return g;
  }
  for(const [x,z,a,w,h,color] of [[-1.05,1.5,.5,.5,.32,0x146b3f],[.3,1.45,-.9,.36,.5,0x1d4fa6],[-.45,1.95,.2,.3,.22,0xe6e9f2]]){
    const g=gift(x,z,a);
    box(g,w,h,w,new T.MeshStandardMaterial({color,roughness:.4,metalness:.15,envMap,envMapIntensity:.6}),0,h/2,0);
    box(g,w+.012,h+.006,.07,gold,0,h/2,0);
    box(g,.07,h+.006,w+.012,gold,0,h/2,0);
  }
  const main=gift(giftPoint.x,giftPoint.z,-.34);
  const lid=new T.Group();
  main.add(lid);
  for(const sign of [-1,1]){
    box(main,.56,.38,.018,red,0,.19,.271*sign);
    box(main,.018,.38,.524,red,.271*sign,.19,0);
    box(main,.1,.384,.012,gold,0,.19,.28*sign);
    box(main,.012,.384,.1,gold,.28*sign,.19,0);
  }
  box(main,.524,.024,.524,red,0,.012,0);
  const rim=box(main,.6,.02,.6,new T.MeshBasicMaterial({color:0}),0,.385,0);
  box(lid,.62,.11,.62,red,0,0,0);
  box(lid,.632,.116,.11,gold,0,0,0);
  box(lid,.11,.116,.632,gold,0,0,0);
  for(const side of [-1,1]){
    const loop=add(lid,new T.TorusGeometry(.085,.03,8,18),gold,side*.085,.125,0);
    loop.rotation.z=-side*.7;
    loop.scale.set(1,.75,1.6);
  }
  add(lid,new T.SphereGeometry(.045,10,8),gold,0,.085,0);
  const tag=paint(384,192,()=>{});
  tag.anisotropy=4;
  add(main,new T.PlaneGeometry(.46,.23),new T.MeshStandardMaterial({map:tag,roughness:.8,emissive:0xffffff,emissiveMap:tag,emissiveIntensity:.12}),0,.19,.292);
  function label(name,en){
    const ctx=tag.image.getContext('2d');
    ctx.clearRect(0,0,384,192);
    ctx.beginPath();ctx.roundRect(4,4,376,184,26);
    ctx.fillStyle='#fff3d6';ctx.fill();
    ctx.strokeStyle='#c8922e';ctx.lineWidth=7;ctx.stroke();
    ctx.fillStyle='#9c1622';ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.font='600 44px Georgia,serif';ctx.fillText(en?'From:':'De la:',192,54);
    ctx.font='italic 700 78px Georgia,serif';
    const px=Math.floor(78*Math.min(1,340/Math.max(1,ctx.measureText(name).width)));
    ctx.font='italic 700 '+px+'px Georgia,serif';ctx.fillText(name,192,124,340);
    tag.needsUpdate=true;
  }
  const light=new T.PointLight(0xffb850,0,8,1.6);
  light.position.set(.95,.7,1.75);
  scene.add(light);
  const shaftMap=paint(4,64,c=>{
    const g=c.createLinearGradient(0,0,0,64);
    g.addColorStop(0,'black');g.addColorStop(1,'white');c.fillStyle=g;c.fillRect(0,0,4,64);
  });
  const shaft=add(scene,new T.CylinderGeometry(.9,.14,11,20,1,true),new T.MeshBasicMaterial({
    map:shaftMap,color:0xffc86a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false
  }),.95,5.8,1.75);
  const confetti=particles(scene,glow,1050,0xffcc55,.095);
  const fireworks=[[1,-2,7.4,-5,0xffbd53],[1.6,2.2,8.2,-4,0xff6961],[2.2,.2,9.4,-6,0xffe6aa],[2.9,-2.8,6.2,-3,0xffb856],[3.5,2.7,6.6,-5,0xff8178]];
  const rand=rng(5822);
  let emitted=0,credit=0,started=false;
  function animate(stage,t,dt,age,reduced){
    const pulse=stage===2&&!reduced?Math.max(0,sin(t*3.4)):0;
    main.rotation.z=.05*sin(t*17)*pulse;
    main.position.y=.05*pulse;
    const opened=stage===3;
    shaft.visible=opened&&age<2.8;
    if(!opened){
      lid.position.set(0,.445+.02*pulse,0);
      light.intensity=stage===2?.5+1.2*pulse:0;
      rim.material.color.setRGB(2.6,1.7,.6).multiplyScalar(stage===2?.3+pulse:0);
      return;
    }
    const a=Math.min(age,1.55);
    lid.position.set(-.53*a,Math.max(.06,.445+4.8*a-3.25*a*a),-1.4*a);
    lid.rotation.set(-5*a,0,2.2*a);
    if(age>=1.55)lid.rotation.set(.12,.5,0);
    light.intensity=8*Math.max(.2,1-age/4);
    rim.material.color.setRGB(2.6,1.8,.6);
    rim.scale.setScalar(.87);
    rim.position.y=.385-.2*smooth(age/.25);
    shaft.material.opacity=.32*smooth(age/.25)*(1-smooth((age-.9)/1.8));
    if(reduced)return;
    if(!started){started=true;credit=110}
    if(age<2.6)credit+=300*dt;
    while(credit>=1){
      confetti.send(new T.Vector3(.95+rand(-.12,.12),.5,1.75+rand(-.12,.12)),rand(-.45,.45),rand(3,8),rand(-.45,.45),rand(.64,1.4),1.6);
      credit--;
    }
    while(emitted<fireworks.length&&age>=fireworks[emitted][0]){
      const [,x,y,z,ink]=fireworks[emitted++];
      const origin=new T.Vector3(x,y,z);
      confetti.burst(origin,150,4.2,2,1,ink);
      confetti.burst(origin,60,2.2,1.6,1,0xffedb5);
    }
    confetti.draw(t,dt);
  }
  return {animate,label};
}

function particles(scene,map,count,color,size){
  const random=rng(101+count),geo=new T.BufferGeometry();
  const positions=new T.BufferAttribute(new Float32Array(count*3),3);
  const colors=new T.BufferAttribute(new Float32Array(count*3),3);
  geo.setAttribute('position',positions);
  geo.setAttribute('color',colors);
  const points=new T.Points(geo,new T.PointsMaterial({map,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true}));
  points.frustumCulled=false;
  scene.add(points);
  const items=[];
  let index=0;
  function send(pos,x,y,z,life,gravity,ink=color){
    const slot=index++%count;
    const p=items[slot]??={pos:new T.Vector3(),v:new T.Vector3(),color:new T.Color()};
    p.pos.copy(pos);p.v.set(x,y,z);p.color.set(ink);
    p.remaining=p.life=life;p.gravity=gravity;
  }
  function burst(pos,n,speed,duration,gravity,ink){
    for(let i=0;i<n;i++){
      const a=random(0,TAU),y=random(-1,1),v=speed*random(.3,1),r=v*Math.sqrt(1-y*y);
      send(pos,r*sin(a),y*v,r*cos(a),duration*random(.6,1),gravity,ink);
    }
  }
  function draw(t,dt){
    if(!items.length)return;
    const drag=Math.exp(-1.5*dt);
    let active=0;
    for(let i=0;i<items.length;i++){
      const p=items[i];
      if(p.remaining<=0)continue;
      p.remaining-=dt;
      p.v.multiplyScalar(drag);
      p.v.y-=p.gravity*dt;
      p.pos.addScaledVector(p.v,dt);
      const k=clamp(p.remaining/p.life)**2*(.65+.35*sin(t*34+i));
      positions.setXYZ(i,p.pos.x,p.pos.y,p.pos.z);
      colors.setXYZ(i,k*p.color.r,k*p.color.g,k*p.color.b);
      if(k>0)active++;
    }
    points.visible=active>0;
    colors.needsUpdate=positions.needsUpdate=true;
  }
  return {draw,send,burst};
}
