import * as T from './three.module.min.js';
const {sin,cos,PI,pow}=Math, TAU=2*PI,V=T.Vector3;
let seed=62251;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function geom(pos,rgb){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 return g
}
export function pine(sparse=false){
 const pos=[],rgb=[];
 function blade(ax,ay,az,bx,by,bz,wx,wy,wz,L,frost){
  pos.push(ax+wx,ay+wy,az+wz, ax-wx,ay-wy,az-wz,bx,by,bz);
  const c=frost?[.32,.42,.55]:[.022,.094,.058];
  for(let n of [.38,.73,1.3])rgb.push(c[0]*L*n,c[1]*L*n,c[2]*L*n)
 }
 const levels=sparse?15:24;
 for(let l=0;l<levels;l++){
  let h=(l+.8)/levels,y=5.75-h*4.85,N=Math.floor((sparse?7:9)+h*(sparse?6:14));
  for(let j=0;j<N;j++){
   let a=(j+random()*.46)*TAU/N+l*2.39,c=cos(a),s=sin(a);
   let radius=(.09+1.68*pow(h,.88))*(.68+random()*.42),drop=radius*(.23+random()*.22);
   if(!sparse){
    drop=Math.min(drop,Math.max(.06,y-.94));
    // Solid tapered wood beneath each spray. Two rings per section.
    function joint(t,k){
     const u=t*radius,w=(.009+.028*h)*(1-.88*t),a=k*TAU/5;
     return [u*s+w*c*cos(a),y-drop*t+.115*t*t*t+w*sin(a),u*c-w*s*cos(a)]
    }
    for(let section=0;section<3;section++)for(let k=0;k<5;k++){
     const a=joint(section/3,k),b=joint(section/3,k+1),d=joint((section+1)/3,k),e=joint((section+1)/3,k+1);
     pos.push(...a,...b,...d,...d,...b,...e);
     for(let v=0;v<6;v++)rgb.push(.064,.029,.012)
    }
   }
   let lum=.135+random()*.84,steps=sparse?7:12;
   for(let p=0;p<steps;p++){
    let t=p/steps,r=radius*t,X=r*s,Y=y-drop*t+.115*t*t*t,Z=r*c;
    let size=(.07+.31*radius)*(1-.68*t);
    for(let side of [-1,1]){
     let x=size*(s+side*c*.78),z=size*(c-side*s*.78),dy=size*(random()*.69-.67)+.035;
     let light=lum*(.24+.85*t);
     blade(X,Y,Z,X+x,Y+dy,Z+z,.035*c,.023,-.035*s,light*.55,false);
     let count=sparse?2:16;
     for(let k=0;k<count;k++){
      let m=k/count,u=side*(k%2?1:-1),length=(.05+size*.29)*(1-.32*m);
      let i=X+x*m,q=Y+dy*m,b=Z+z*m;
      let dx=length*(s+u*c*1.35),dz=length*(c-u*s*1.35);
      let f=random()<.125&&dy>-.12;
      blade(i,q,b,i+dx,q+length*(random()-.28),b+dz,.009*s,.009,-.009*c,light*(.4+random()),f)
     }
    }
   }
  }
 }
 if(sparse){
  // Continuous inner crown and trunk keep distant silhouettes intact.
  for(let i=0;i<12;i++){
   const a=tau(i),b=tau(i+1);
   function tau(k){return k*Math.PI/6}
   for(let j=0;j<9;j++){
    const k=j/9,y=5.84-k*4.85,low=4.5-k*4.85,r=.23+k*.91;
    pos.push(0,y,0,r*sin(a),low,r*cos(a),r*sin(b),low,r*cos(b));
    rgb.push(1,1,1,1,1,1,1,1,1)
   }
   const x=.145*sin(a),z=.145*cos(a),u=.145*sin(b),v=.145*cos(b);
   pos.push(x,-1,z,u,-1,v,x,2,z,u,-1,v,u,2,v,x,2,z);
   for(let q=0;q<18;q++)rgb.push(1)
  }
 }
 if(!sparse)for(let i=0;i<pos.length;i+=3){
  const r=Math.hypot(pos[i],pos[i+2]);
  if(r>1.02&&pos[i+1]<.94)pos[i+1]=.94+(pos[i+1]-.94)*.14;
 }
 const g=geom(pos,rgb);g.computeVertexNormals();return g
}
export function sky(scene){
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{time:{value:0}},vertexShader:`
 varying vec3 d;
 void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform float time;varying vec3 d;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){
 vec3 n=normalize(d);float x=atan(n.x,-n.z),y=n.y;
 vec3 sky=mix(vec3(.205,.285,.48),vec3(.035,.058,.155),smoothstep(.0,.54,y));
 float t=time*.08;
 float arc=.108+.033*sin(x*5.+t)+.018*sin(11.*x-t);
 float wave=x+.012*sin(13.*x+t)+.021*sin(y*5.+t);
 float bands=.52+.19*sin(33.*wave)+.11*sin(69.*wave+t)+.07*sin(144.*wave)+.05*sin(253.*wave);
 float curtain=smoothstep(arc-.018,arc+.022,y)*exp(-max(0.,y-arc)*9.)*bands*(.72+.28*sin(x*6.-t));
 sky+=curtain*vec3(.14,.69,.49);
 vec2 p=vec2(x,asin(y))*55.;float h=hash(floor(p));
 sky+=vec3(smoothstep(.90,1.,h)*(1.-smoothstep(.01,.072,length(fract(p)-.5)))*(.72+.24*sin(time*1.4+500.*h)));
 float r=distance(n,normalize(vec3(-.235,.33,-1.)));
 sky+=vec3(.98,.94,.85)*(1.-smoothstep(.024,.026,r)) + vec3(.56,.59,.65)*exp(-r*22.) + vec3(.35,.34,.29)*exp(-r*52.);
 gl_FragColor=vec4(sky,1.);
 }`});
 const dome=new T.Mesh(new T.SphereGeometry(110,48,32),skyMat);dome.renderOrder=-5;scene.add(dome);
 const ground=new T.Mesh(new T.PlaneGeometry(185,185,170,170),new T.ShaderMaterial({uniforms:{lit:{value:0}},vertexShader:`
 varying vec3 wp;
 void main(){wp=(modelMatrix*vec4(position,1.)).xyz;float r=length(wp.xz);
 wp.y+=smoothstep(3.,16.,r)*(.43*sin(wp.x*.41+wp.z*.22)+.38*cos(wp.z*.65)+.17*sin(wp.x*.96));
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,fragmentShader:`
 varying vec3 wp;uniform float lit;
 void main(){
 float r=length(wp.xz-vec2(0.,1.4));
 vec3 c=mix(vec3(.175,.208,.42),vec3(.075,.115,.28),smoothstep(1.,24.,length(wp.xz)));
 c+=wp.y*.045;
 c+=vec3(.42,.27,.11)*exp(-r*r*.133)*(.32+lit*.42);
 c+=vec3(.46,.29,.12)*exp(-.2*distance(wp.xz,vec2(-5.,-6.))*distance(wp.xz,vec2(-5.,-6.)));
 c*=1.-.49*exp(-dot(wp.xz,wp.xz)*.62);
 c+=.008*fract(sin(dot(gl_FragCoord.xy,vec2(13.13,77.7)))*43521.);
 gl_FragColor=vec4(c,1.);}`}));
 ground.rotation.x=-PI/2;scene.add(ground);
 const trees=pine(true),mat=new T.MeshBasicMaterial({color:0x0b1328,side:T.DoubleSide});
 const line=new T.InstancedMesh(trees,mat,45),dummy=new T.Object3D();
 for(let i=0;i<45;i++){
  const a=i/45*TAU,r=(cos(a)>.65?30:15)+random()*15,k=.45+random()*1.08;
  dummy.position.set(sin(a)*r,-.6,cos(a)*r);dummy.scale.set(k*.88,k,k*.88);dummy.rotation.y=a;dummy.updateMatrix();line.setMatrixAt(i,dummy.matrix)
 }
 scene.add(line);
 const near=new T.InstancedMesh(trees,new T.MeshBasicMaterial({color:0x040918,side:T.DoubleSide}),6);
 [[-7.6,-5,1.22],[7.6,-5,1.13],[-5.7,-10,.85],[-4.5,-11,1],[4.4,-13,.68],[11,1,1.3]].forEach(([x,z,k],i)=>{dummy.position.set(x,-.25,z);dummy.scale.set(k*.83,k,k*.83);dummy.updateMatrix();near.setMatrixAt(i,dummy.matrix)});
 scene.add(near);
 return (time,lit,cam)=>{dome.position.copy(cam.position);skyMat.uniforms.time.value=time;ground.material.uniforms.lit.value=lit}
}
export function flakes(scene){
 const p=[],col=[];
 for(let i=0;i<2700;i++){p.push(random()*28-14,random()*14,random()*29-12);col.push(random(),random(),random())}
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:`
 uniform float t;attribute vec3 color;varying float a;
 void main(){vec3 p=position;p.y=mod(p.y-t*(.25+.41*color.x),14.);
 p.x+=sin(t*.56+color.z*65.)*.36;
 vec4 v=modelViewMatrix*vec4(p,1.);a=(.24+.68*color.y)*smoothstep(0.,.45,p.y)*smoothstep(.25,1.7,-v.z);
 gl_PointSize=clamp((8.+color.x*23.)/max(-v.z,.1),1.2,12.);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.91,.97,1.,a*(1.-smoothstep(.08,.5,r)));}`});
 const mesh=new T.Points(geom(p,col),mat);mesh.frustumCulled=false;scene.add(mesh);return time=>mat.uniforms.t.value=time
}
