import * as T from './three.module.min.js';
import {rng,clamp,paint} from './spruce.js?v=1';

const {sin,cos,PI}=Math,TAU=PI*2;
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const groundHeight=(x,z)=>{
  const d=Math.hypot(x,z);
  return smooth((d-3.4)/7)*(.5*sin(.31*x+1)*cos(.27*z)+.18*sin(.9*x+.7*z)+.03*d)+.09*Math.exp(-d*d/2.2);
};

function sky(scene,glow) {
  const rand=rng(692);
  const shader=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{time:{value:0},intensity:{value:.55}},
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float time,intensity;
      varying vec3 ray;
      float sampleAt(vec2 uv) { return fract(sin(dot(uv,vec2(127.1,311.7)))*43758.5453); }
      float interpolateSky(vec2 p) {
        vec2 st=smoothstep(0.,1.,fract(p));
        vec2 i=floor(p);
        vec2 left=vec2(sampleAt(i),sampleAt(i+vec2(0,1)));
        vec2 right=vec2(sampleAt(i+vec2(1,0)),sampleAt(i+vec2(1)));
        vec2 s=mix(left,right,st.x);
        return mix(s.x,s.y,st.y);
      }
      void main(){
        vec3 n=normalize(ray);
        float y=max(-.1,n.y);
        float a=atan(n.x,-n.z);
        vec2 p=vec2(2.2*a+.03*time,.045*time);
        float fold=0.;
        for(int i=0;i<4;i++){fold+=interpolateSky(p)*exp2(-1.-float(i));p*=2.03;}
        float arc=.13+.1*fold;
        float curtain=pow(interpolateSky(vec2(9.*a+5.*fold,.07*time)),2.2);
        float detail=.55+.45*interpolateSky(vec2(60.*a+14.*fold,3.*y-.25*time));
        float strength=smoothstep(0.,.035,y-arc)*exp(5.5*(arc-y))*(.6+.4*smoothstep(-.3,.6,-n.z));
        vec3 tint=mix(vec3(.1,1.,.5),vec3(.5,.25,1.),smoothstep(0.,.42,y-arc));
        vec3 night=mix(vec3(.05,.1,.23),vec3(.004,.008,.028),pow(clamp(y*1.25,0.,1.),.55));
        gl_FragColor=vec4(night+tint*strength*curtain*detail*intensity,1.);
        #include <colorspace_fragment>
      }`
  });
  const skyMesh=new T.Mesh(new T.SphereGeometry(300,32,20),shader);
  skyMesh.renderOrder=-10;
  scene.add(skyMesh);
  const stars=[],rgb=[];
  for(let i=0;i<900;i++){
    const a=rand(0,TAU),y=rand(.06,1),r=280*Math.sqrt(1-y*y),l=.25+rand()**2.5*1.6;
    stars.push(r*cos(a),280*y,r*sin(a));
    rgb.push(l*rand(.8,1),l*rand(.85,1),l);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  scene.add(new T.Points(geo,new T.PointsMaterial({fog:false,vertexColors:true,map:glow,transparent:true,size:3.2,sizeAttenuation:false,blending:T.AdditiveBlending,depthWrite:false})));
  const moonMap=paint(128,128,c=>{
    const g=c.createRadialGradient(54,50,4,64,64,64);
    g.addColorStop(0,'white');g.addColorStop(.8,'#e6ecff');g.addColorStop(1,'#c9d4f5');
    c.fillStyle=g;c.fillRect(0,0,128,128);
    c.fillStyle='rgba(150,165,205,.35)';
    for(const [x,y,r] of [[44,50,13],[78,40,8],[70,80,16],[36,84,7],[92,66,6]]){
      c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    }
  });
  const moon=new T.Mesh(new T.CircleGeometry(8.5,40),new T.MeshBasicMaterial({fog:false,map:moonMap,color:new T.Color().setScalar(1.6)}));
  moon.position.set(-58,92,-230);
  moon.lookAt(0,2,12);
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color:0x8fb0ff,opacity:.55,transparent:true,fog:false,depthWrite:false,blending:T.AdditiveBlending}));
  halo.position.copy(moon.position);
  halo.scale.set(120,120,1);
  scene.add(halo,moon);
  return (time,end)=>{
    shader.uniforms.time.value=time;
    shader.uniforms.intensity.value=.55+.5*end;
  };
}

function ground(scene,glow) {
  const rand=rng(981);
  const surface=new T.PlaneGeometry(260,260,110,110);
  surface.rotateX(-PI/2);
  const pos=surface.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,groundHeight(pos.getX(i),pos.getZ(i)));
  surface.computeVertexNormals();
  const texture=paint(256,256,ctx=>{
    ctx.fillStyle='#808080';ctx.fillRect(0,0,256,256);
    for(let i=0;i<2600;i++){
      const g=Math.floor(rand(96,160));
      ctx.fillStyle='rgb('+g+','+g+','+g+')';
      ctx.beginPath();ctx.arc(rand(0,256),rand(0,256),rand(1,5),0,TAU);ctx.fill();
    }
  });
  texture.colorSpace=T.NoColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(60,60);
  scene.add(new T.Mesh(surface,new T.MeshStandardMaterial({color:0x93a3c9,bumpMap:texture,bumpScale:.6,roughness:.88})));
  const pool=new T.Mesh(new T.PlaneGeometry(11,11),new T.MeshBasicMaterial({map:glow,color:0xff8a2c,blending:T.AdditiveBlending,transparent:true,opacity:0,depthWrite:false}));
  pool.rotation.x=-PI/2;
  pool.position.y=.07;
  const ring=new T.Mesh(new T.RingGeometry(.86,1,64),new T.MeshBasicMaterial({color:0xffc46a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  ring.rotation.x=-PI/2;
  ring.position.y=.09;
  scene.add(pool,ring);
  const dust=[],phase=[];
  for(let i=0;i<420;i++){
    const a=rand(0,TAU),r=.8+9*rand()**.7,x=r*sin(a),z=r*cos(a)+1.5;
    dust.push(x,groundHeight(x,z)+.03,z);
    phase.push(rand(0,TAU));
  }
  const geo=new T.BufferGeometry();
  const color=new T.BufferAttribute(new Float32Array(dust.length),3);
  geo.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  geo.setAttribute('color',color);
  scene.add(new T.Points(geo,new T.PointsMaterial({map:glow,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,size:.075})));
  return (t,power,age)=>{
    pool.material.opacity=power*.2;
    ring.visible=age>=0&&age<1.3;
    if(ring.visible){
      const u=age/1.3;
      ring.scale.setScalar(.5+13*u*(2-u));
      ring.material.opacity=.45*(1-u);
    }
    for(let i=0;i<phase.length;i++){
      const v=Math.max(0,sin(t*1.7+phase[i]))**14*(.5+1.6*power);
      color.setXYZ(i,v,v*.95,v*.85);
    }
    color.needsUpdate=true;
  };
}

function cottage(scene) {
  const house=new T.Group();
  const wall=new T.MeshStandardMaterial({color:0x2c1a10,roughness:1});
  const roof=new T.MeshStandardMaterial({color:0xb9c5e2,roughness:.9});
  const glass=new T.MeshBasicMaterial({color:new T.Color(0xffb04a).multiplyScalar(2.6)});
  const part=(geometry,material,x,y,z)=>{
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    house.add(mesh);
    return mesh;
  };
  part(new T.BoxGeometry(3.2,1.7,2.6),wall,0,.85,0);
  const cap=part(new T.CylinderGeometry(.02,2.05,1.25,4),roof,0,2.3,0);
  cap.rotation.y=PI/4;
  cap.scale.set(1.18,1,.98);
  part(new T.BoxGeometry(.4,1,.4),wall,.9,2.5,0);
  for(const x of [-.85,.85])part(new T.PlaneGeometry(.6,.6),glass,x,.95,1.31);
  part(new T.PlaneGeometry(.5,1.05),wall,0,.6,1.31);
  const lamp=new T.PointLight(0xffa040,9,9,1.6);
  lamp.position.set(0,.8,2.3);
  house.add(lamp);
  house.position.set(-5.4,groundHeight(-5.4,-12.5)-.1,-12.5);
  house.rotation.y=.42;
  scene.add(house);
  return house;
}

function flakes(scene,glow) {
  const rand=rng(795),n=1300;
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(n*3),3),speed=[];
  for(let i=0;i<n;i++){
    pos.setXYZ(i,rand(-10,10),rand(0,12),rand(-8,18));
    speed.push(rand(.4,1.05));
  }
  geo.setAttribute('position',pos);
  const points=new T.Points(geo,new T.PointsMaterial({map:glow,color:0xb9c8ee,size:.085,transparent:true,opacity:.7,depthWrite:false}));
  points.frustumCulled=false;
  scene.add(points);
  return (t,dt)=>{
    if(!dt)return;
    for(let i=0;i<n;i++){
      const y=pos.getY(i)-dt*speed[i];
      pos.setX(i,y<0?rand(-10,10):pos.getX(i)+Math.sin(.7*t+i)*dt*.14);
      pos.setY(i,y<0?12:y);
    }
    pos.needsUpdate=true;
  };
}

export function landscape(scene,foliage,glow) {
  const rand=rng(3805),trees=[[-15.3,-13.7,2.8],[8.65,-14.5,1.66],[15.2,-16.3,2.8],[-11.8,-18,1.5]];
  while(trees.length<42){
    const a=rand(0,TAU),r=rand(11,70),x=sin(a)*r,z=cos(a)*r-4;
    if(Math.hypot(x,z)<21 || z<0&&Math.abs(x)<.68*(6-z))continue;
    trees.push([x,z,rand(1.5,3.4)]);
  }
  const skyTime=sky(scene,glow),land=ground(scene,glow),snow=flakes(scene,glow);
  foliage.background(scene,trees.map(([x,z,k])=>[x,groundHeight(x,z)-.1,z,k]));
  const house=cottage(scene);
  return {house,update(t,dt,lit,age,end){skyTime(t,end);land(t,lit,age);snow(t,dt)}};
}
