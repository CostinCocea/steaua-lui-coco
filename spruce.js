import * as T from './three.module.min.js';

const {sin,cos,PI}=Math, TAU=2*PI;
const first=.62, height=4.5;
export const clamp=t=>Math.max(0,Math.min(1,t));
export function rng(seed) {
  // Stable across openings of a shared card.
  return (lo=0,hi=1)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
}

export function paint(width,height,draw) {
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  draw(canvas.getContext('2d'));
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

// Measurements from the VivaTok x7 spruce, in local tree units.
// Each whorl has an outward pitch at the base and points up near the tip.
function whorl(y) {
  const h=clamp((y-first)/(height-first));
  return {h,length:.07+1.5*(1-h)**.9,pitch:.3-h**1.4};
}

export function onBough(progress,angle,fraction) {
  const y=first+progress*(height-first);
  const {length,pitch}=whorl(y);
  const radius=fraction*length;
  return new T.Vector3(sin(angle)*radius, y-radius*(Math.tan(pitch)+.16*fraction), cos(angle)*radius);
}

function needles() {
  const random=rng(616);
  const map=paint(256,512,ctx=>{
    const flakes=[];
    ctx.lineCap='round';
    function line(x,y,dx,dy,ink,width){
      ctx.strokeStyle=ink;
      ctx.lineWidth=width;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+dx,y+dy);
      ctx.stroke();
    }
    function twig(x,y,length,heading,size,weight) {
      const dx=length*cos(heading),dy=length*sin(heading);
      line(x,y,dx,dy,'#2a1c10',1.2*weight);
      const n=Math.floor(length/1.7);
      for(let i=0;i<n;i++){
        const s=i/n,px=x+dx*s,py=y+dy*s;
        const span=size*(.45+.55*sin(PI*Math.min(1,.2+.9*s)))*random(.75,1.1);
        for(const sign of [-1,1]){
          const a=heading+sign*random(.55,.95);
          line(px,py,span*cos(a),span*sin(a),'hsl('+random(124,148)+','+random(58,78)+'%,'+random(19,41)+'%)',weight);
        }
        if(random()<.05)flakes.push([px+random(-3,3),py+random(-3,3),size*random(3.5,7.5)/16]);
      }
    }
    for(let i=0;i<9;i++){
      const len=116-i*86/9;
      for(const side of [-1,1])twig(128,492-i*50+random(-10,10),len,side*random(.8,1.02)-PI/2,17,3);
    }
    twig(128,508,492,-PI/2,21,3.2);
    for(const [x,y,r] of flakes){
      ctx.fillStyle='rgba('+Math.floor(random(214,240))+','+Math.floor(random(226,246))+',255,'+random(.6,.9)+')';
      ctx.beginPath();
      ctx.ellipse(x,y,1.25*r,r,random(0,PI),0,TAU);
      ctx.fill();
    }
  });
  map.anisotropy=4;
  return map;
}

// Two curved ribbons meet along a stem. Keeping the same normals on both
// faces lets the backlit underside show through gaps in adjacent sprays.
export function sprayGeometry() {
  const pos=[],uv=[],normal=[],indices=[];
  for(const upright of [false,true]){
    const offset=pos.length/3;
    for(let section=0;section<=6;section++) {
      const s=section/6, bend=s*(.05-.2*s);
      for(const side of [-1,1]){
        pos.push(upright?0:side*.31,bend+(upright?.21*side:.03),s);
        uv.push((side+1)*.5,s);
        normal.push(side*(upright?.25:.30),.8,.52);
      }
      if(section===6)break;
      const a=offset+2*section,b=a+1,c=a+2,d=c+1;
      indices.push(a,b,c, c,b,d, a,c,b, c,d,b);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,values,count] of [['position',pos,3],['uv',uv,2],['normal',normal,3]])
    geo.setAttribute(key,new T.Float32BufferAttribute(values,count));
  geo.setIndex(indices);
  return geo;
}

export function branches() {
  const random=rng(42798), result=[];
  for(let y=first;y<height-.1;y+=.082) {
    const {h,length,pitch}=whorl(y);
    const count=Math.round(6+11*length/1.5), phase=random(0,TAU);
    for(let k=0;k<count;k++){
      result.push([y+random(-.04,.04),phase+k*TAU/count+random(-.2,.2),pitch+random(-.1,.1),length*random(.86,1.08),h,1]);
    }
    if(h<.85)for(let k=0;k<Math.ceil(count/2);k++){
      result.push([y+.05,random(0,TAU),pitch-.25,length*random(.5,.7),h,.6]);
    }
  }
  for(let k=0;k<6;k++)result.push([height-.16,k*TAU/6,-1.1,.24,1,1]);
  return result;
}

export function foliage() {
  const wind={value:0},texture=needles(),geometry=sprayGeometry();
  function material(){
    const m=new T.MeshStandardMaterial({map:texture,alphaTest:.36,alphaToCoverage:true,roughness:.82});
    m.onBeforeCompile=shader=>{
      shader.uniforms.seconds=wind;
      shader.vertexShader='uniform float seconds;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float phase = dot(instanceMatrix[3].xy,vec2(2.3,3.1)) + 5.0*instanceMatrix[0].x;
        vec2 drift = sin(seconds * vec2(.9,1.4) + phase * vec2(1.7,1.));
        transformed.xy += uv.y * uv.y * drift * vec2(.02,.028);
      `);
    };
    return m;
  }
  const random=rng(90);
  const obj=new T.Object3D(), tint=new T.Color();
  obj.rotation.order='YXZ';
  function main(parent) {
    const layout=branches();
    const sprays=new T.InstancedMesh(geometry,material(),layout.length);
    layout.forEach(([y,az,pitch,length,level,light],i)=>{
      const scale=length/cos(pitch);
      obj.position.set(0,y,0);
      obj.rotation.set(pitch,az,random(-.22,.22));
      obj.scale.set(scale*random(.85,1.1),scale,scale);
      obj.updateMatrix();
      sprays.setMatrixAt(i,obj.matrix);
      const g=light*random(.85,1.2)*(.95+.3*level);
      sprays.setColorAt(i,tint.setRGB(g*random(.9,1.02),g,g*random(.92,1.02)));
    });
    const trunk=new T.Mesh(new T.CylinderGeometry(.05,.19,4.4,8),new T.MeshStandardMaterial({color:0x2b1a0e,roughness:1}));
    const inner=new T.Mesh(new T.ConeGeometry(.95,3.85,14),new T.MeshStandardMaterial({color:0x0b2a14,roughness:1}));
    trunk.position.y=2.2;
    inner.position.y=2.175;
    parent.add(inner,trunk,sprays);
    return sprays.material;
  }
  function background(scene,trees){
    const sprays=new T.InstancedMesh(geometry,material(),trees.length*36);
    const trunks=new T.InstancedMesh(new T.CylinderGeometry(.05,.16,4.2,5),new T.MeshStandardMaterial({color:0x150d07,roughness:1}),trees.length);
    const cones=new T.InstancedMesh(new T.ConeGeometry(.75,4,7),new T.MeshStandardMaterial({color:0x050f0b,roughness:1}),trees.length);
    trees.forEach(([x,y,z,scale],i)=>{
      obj.rotation.set(0,0,0);
      obj.scale.setScalar(scale);
      obj.position.set(x,y+2.1*scale,z);
      obj.updateMatrix();
      trunks.setMatrixAt(i,obj.matrix);
      obj.position.y=y+2.3*scale;
      obj.updateMatrix();
      cones.setMatrixAt(i,obj.matrix);
      for(let j=0;j<36;j++){
        const a=first+(j+.5)*3.68/36, k=i*36+j;
        const {length,pitch}=whorl(a);
        const size=length*scale*random(.9,1.15)/cos(pitch);
        obj.position.set(x,y+a*scale,z);
        obj.rotation.set(pitch,2.4*j+i,0);
        obj.scale.set(1.25*size,size,size);
        obj.updateMatrix();
        sprays.setMatrixAt(k,obj.matrix);
        const v=random(.45,.7);
        sprays.setColorAt(k,tint.setRGB(v,v,v*1.08));
      }
    });
    scene.add(cones,trunks,sprays);
  }
  return {main,background,wind};
}

// A small light studio, filtered once into a reflection map for the metal.
export function reflections(renderer) {
  const studio=new T.Scene();
  studio.add(new T.Mesh(new T.SphereGeometry(20,16,8),new T.MeshBasicMaterial({side:T.BackSide,color:0x0a1226})));
  const lamps=[
    [5,4,3,0xffb060,6],[-6,2,5,0xffd9a0,5],[-5,8,-6,0x6f9bff,3],
    [6,-2,-4,0xff5b4d,3],[-3,-4,6,0x7dff8a,2],[0,10,0,0xffffff,2.5],[2,0,8,0xffc070,5]
  ];
  const sphere=new T.SphereGeometry(1.6,10,8);
  for(const [x,y,z,color,gain] of lamps){
    const mesh=new T.Mesh(sphere,new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(gain)}));
    mesh.position.set(x,y,z);
    studio.add(mesh);
  }
  const pmrem=new T.PMREMGenerator(renderer);
  const texture=pmrem.fromScene(studio,.22).texture;
  pmrem.dispose();
  studio.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});
  return texture;
}

export function ornaments(seed=45051) {
  const random=rng(seed);
  return Array.from({length:40},(_,i)=>{
    const scale=random(.8,1.3);
    const point=onBough(random(.1,3.18)/3.88,i*TAU*4.3/40+random(-.3,.3),random(.84,.97));
    point.y-=scale*.13;
    return {point,scale};
  });
}
export function decorate(parent,envMap) {
  const baubles=new T.InstancedMesh(new T.SphereGeometry(.1,20,14),new T.MeshStandardMaterial({roughness:.2,metalness:1,envMap,envMapIntensity:1.5}),40);
  const caps=new T.InstancedMesh(new T.CylinderGeometry(.022,.026,.035,8),new T.MeshStandardMaterial({color:0xd9b45a,metalness:1,roughness:.3,envMap}),40);
  const obj=new T.Object3D();
  ornaments().forEach(({scale,point},i)=>{
    obj.position.copy(point);
    obj.scale.setScalar(scale);
    obj.updateMatrix();
    baubles.setMatrixAt(i,obj.matrix);
    obj.position.y+=.1*scale+.012;
    obj.updateMatrix();
    caps.setMatrixAt(i,obj.matrix);
  });
  const traditional=[0xd0142c,0xe8b23a,0xe6e9f2,0x2a63c9,0xd0142c,0xe8b23a,0x8a1fb0];
  const ice=[0x86cfff,0xffffff,0x315eab,0xe4efff,0xffd67b];
  parent.add(baubles,caps);
  return village=>{
    const colors=village?ice:traditional;
    for(let i=0;i<40;i++)baubles.setColorAt(i,new T.Color(colors[i%colors.length]));
    baubles.instanceColor.needsUpdate=true;
  };
}

export function spiral() {
  const points=[];
  let previous,total=0;
  for(let p=.015;p<.93;p+=.0007) {
    const v=onBough(p,7*TAU*p,.95);
    v.y+=.04*sin(400*p);
    if(previous)total+=v.distanceTo(previous);
    if(total>=.2){points.push(v);total=0}
    previous=v;
  }
  return points;
}
export function illuminate(parent,glow) {
  const colors=[0xffc76a,0xff4a3d,0x4fc8ff,0xffc76a,0x5dff7a,0xff72d0].map(c=>new T.Color(c));
  const path=spiral(), count=path.length;
  const lights=new T.InstancedMesh(new T.SphereGeometry(.034,8,6),new T.MeshBasicMaterial(),count);
  const obj=new T.Object3D(), color=new T.Color(), rand=rng(1266);
  const started=path.map(()=>-1),phase=path.map(()=>rand(0,TAU));
  const geom=new T.BufferGeometry().setFromPoints(path);
  const glowColors=new T.BufferAttribute(new Float32Array(count*3),3);
  geom.setAttribute('color',glowColors);
  const halos=new T.Points(geom,new T.PointsMaterial({map:glow,vertexColors:true,size:.34,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  path.forEach((v,i)=>{
    obj.position.copy(v);
    obj.updateMatrix();
    lights.setMatrixAt(i,obj.matrix);
    lights.setColorAt(i,color.copy(colors[i%6]).multiplyScalar(.05));
  });
  parent.add(lights,halos);
  halos.visible=false;
  return (time,litHeight,reduced)=>{
    if(litHeight<0)return;
    halos.visible=true;
    for(let i=0;i<count;i++){
      if(started[i]<0){
        if(path[i].y>litHeight)continue;
        started[i]=time;
      }
      const pulse=reduced?1:(.75+.25*sin(2.4*time+phase[i]))*(1+1.6*clamp(1-(time-started[i])/.45));
      color.copy(colors[i%6]).multiplyScalar(pulse);
      glowColors.setXYZ(i,.4*color.r,.4*color.g,.4*color.b);
      lights.setColorAt(i,color.multiplyScalar(2.6));
    }
    lights.instanceColor.needsUpdate=glowColors.needsUpdate=true;
  };
}
