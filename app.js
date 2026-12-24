const bells='https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a6/Windglockenspiel.Koshi.ogg/Windglockenspiel.Koshi.ogg.mp3';
const $=q=>document.querySelector(q), world=$('#world'),star=$('#star'),gift=$('#gift'),snow=$('#snow'),lights=$('#lights'),ctx=snow.getContext('2d'),lc=lights.getContext('2d'),audio=$('audio'),settings=$('#settings'),dialog=$('dialog'),mute=$('#mute'),params=new URLSearchParams(location.search);
const defaults={tree:'brad',sender:'Coco',headline:'Crăciun fericit!',wish:'Să ai mereu lumină, pace și iubire în viață!',music:bells}
let config,stage=0,start=0,last=0,base,tip,width,gx,gy,en=false,flakes=[],sparks=[],next=0,preview=false;
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*t;
function resize(){
 let d=Math.min(devicePixelRatio,2);
 snow.width=innerWidth*d;snow.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);
 lights.width=1440;lights.height=810;
 flakes=Array.from({length:Math.min(480,innerWidth*.45)},()=>[Math.random()*innerWidth,Math.random()*innerHeight,Math.random()**3*2+.45]);
}
onresize=resize;resize();
function fit(el,text,max){el.textContent=text;el.style.fontSize=text.length>max?'min('+Math.round(145/text.length)+'vw,7vh)':''}
function render(c){
 let village=c.tree==='sat';[tip,base,width,gx,gy]=village?[.25,.84,.143,.574,.855]:[.085,.79,.219,.622,.823];
 document.body.style.setProperty('--pic','url("'+(village?'sat':'brad')+'.jpg")');
 gift.style.left=gx*100+'%';gift.style.top=gy*100+'%';
 let name=(params.get('de')?.trim()||c.sender).slice(0,32);
 fit($('#intro b'),name,8);fit($('#letter b'),name,8);
 $('#tag b').textContent=name;$('#tag b').style.fontSize=Math.min(3,17/name.length)+'vh';
 $('#letter h1').textContent=en?'Merry Christmas!':c.headline;
 $('#letter span').textContent=en?'May your days be filled with light, peace and love!':c.wish;
 $('#letter small').textContent=en?'with love,':'cu drag,';
 $('#intro span').textContent=en?'left you a Christmas surprise 🎄':'ți-a lăsat o surpriză de Crăciun 🎄';
 $('#star .hint').textContent=en?'Touch the star ✨':'Atinge steaua ✨';
 $('#gift .hint').textContent=en?'Touch the gift 🎁':'Atinge cadoul 🎁';
 $('#tag').firstChild.data=en?'From:':'De la:';
 $('#send').firstChild.data=en?'💙 Send it with your name':'💙 Trimite-o cu numele tău';
 $('#send input').placeholder=en?'👉 Your name':'👉 Numele tău aici';
 $('#share').firstChild.data=en?'This is your tree 🎄':'Acesta e bradul tău 🎄';
 $('#copy').textContent=en?'Copy link':'Copiază linkul';
}
let pausedByVisitor=false;
audio.volume=.58;
audio.onerror=()=>{if(audio.getAttribute('src')===bells){audio.src='https://upload.wikimedia.org/wikipedia/commons/a/a6/Windglockenspiel.Koshi.ogg';if(stage)playMusic()}};
function music(src){
 audio.pause();audio.removeAttribute('src');if(src)audio.src=src;audio.hidden=mute.hidden=!src;
 pausedByVisitor=false;
}
function indicate(playing){
 mute.textContent=playing?'Ⅱ':'♫';
 mute.classList.toggle('playing',playing);
 mute.setAttribute('aria-label',playing?'Pune muzica pe pauză':'Pornește muzica');
 mute.title=mute.getAttribute('aria-label');
}
audio.onplay=()=>indicate(true);
audio.onpause=()=>indicate(false);
async function playMusic(){
 if(audio.hasAttribute('src')&&audio.paused&&!pausedByVisitor){
  try{await audio.play()}catch{indicate(false);mute.title='Apasă pentru a porni muzica'}
 }
}
mute.onclick=()=>{
 pausedByVisitor=!audio.paused;
 if(pausedByVisitor)audio.pause();else playMusic()
};
function glow(c,x,y,r,color){
 c.fillStyle=color;c.shadowColor=color;c.shadowBlur=r*3;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.shadowBlur=0
}

// Cache small luminous sprites. The garlands use the tree's projected radius at each height.
const bulbs=['#ffbb51','#ffe5a0','#fff2c2','#ef7e89','#75eaca','#98ceff'].map(color=>{
 const b=document.createElement('canvas');b.width=b.height=96;
 const c=b.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
 for(let [k,v] of [[0,'white'],[.085,'#fffed9'],[.13,color],[.24,color+'80'],[.5,color+'2a'],[1,color+'00']])g.addColorStop(k,v);
 c.fillStyle=g;c.fillRect(0,0,96,96);return b
});
function illuminate(now,a,fast){
 lc.clearRect(0,0,1440,810);lc.globalCompositeOperation='lighter';
 const tick=fast?0:now/1000;
 for(let i=0;i<195;i++){
   let h=(i+1)/196,angle=h*34.8+.65,z=Math.cos(angle);
   if(z<-.12)continue;
   let px=720+Math.sin(angle)*width*1440*(.032+h*.885);
   let py=810*(tip+.048+(base-tip-.086)*h+(.01+.025*h)*z);
   let pulse=.5+.5*Math.sin(i*42.1+tick*(1.9+i%3*.47));
   let lit=clamp((a+h-1)*11),strength=(.39+.61*lit)*(.66+.34*pulse);
   let diameter=(21+32*h+9*z+12*pulse)*(.70+lit*.21)*(.64+.36*z);if(h<.29&&i%2)continue;
   lc.globalAlpha=strength*(.65+.35*z);
   lc.drawImage(bulbs[lit>.1&&i%3===0?3+(i%7)%3:i%3],px-diameter/2,py-diameter/2,diameter,diameter);
   if(pulse>.96&&i%4===0){
    lc.globalAlpha=(pulse-.96)*18;
    lc.fillStyle='#ffefb9';lc.fillRect(px-.6,py-10,1.2,20);lc.fillRect(px-7,py-.6,14,1.2)
   }
 }
 lc.globalAlpha=1;
}
function animate(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;
 let t=(now-start)/1000,fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(fast)t+=20;
 let a=stage===1?ease(t/3.6):stage?1:0,b=stage===2?ease((t-3.8)/2.1):stage>2?1:0,u=stage===3?ease(t/2.5):0;
 if(stage===1&&t>3.8){stage=2;start=now;t=0}
 if(stage===2&&t>2.1){document.body.className='ready';gift.disabled=false}
 let aspect=innerWidth/innerHeight,scale=Math.min(1,aspect/.9+.25);
 let zoom=mix(mix(1.035,1,a),1.42,b)*scale;
 zoom=mix(zoom,.337/(base-tip),u);
 let x=mix(.5,.53-(gx-.5)*zoom*1.778/aspect,b);x=mix(x,.5,u);
 let y=mix(mix(.47,.54,a),.63-(gy-.5)*zoom,b);y=mix(y,.407+(.5-tip)*zoom,u);
 world.style.transform='translate(-50%,-50%) translate('+(x-.5)*innerWidth+'px,'+(y-.5)*innerHeight+'px) scale('+zoom+')';
 $('#photo').style.filter='brightness('+(.83+.27*a)+')';
 star.style.top=(mix(.827,tip,a))*100+'%';star.style.left=(mix(.46,.5,a)+.127*Math.sin(a*15)*Math.sin(a*Math.PI)) *100+'%';
 star.style.scale=1-.19*a;star.style.rotate=(a*360)+'deg';
 illuminate(now,a,fast);
 ctx.clearRect(0,0,innerWidth,innerHeight);
 for(let f of flakes){
 if(!fast){f[1]+=dt*(13+f[2]*18);f[0]+=dt*(6+9*Math.sin(now/1800+f[1]/100));if(f[1]>innerHeight)f[1]=0;if(f[0]>innerWidth)f[0]=0}
 ctx.fillStyle='rgba(233,246,255,'+(.31+.15*f[2])+')';ctx.beginPath();ctx.arc(f[0],f[1],f[2],0,7);ctx.fill()
 }
 if(stage===3&&!fast&&now>next){
 next=now+750;let fx=(.1+.8*Math.random())*innerWidth,fy=(.08+.39*Math.random())*innerHeight,c=['#ffdc82','#ff90a2','#98e4ff'][Math.floor(Math.random()*3)];
 for(let i=0;i<64;i++){let v=30+Math.random()*115;sparks.push([fx,fy,Math.sin(i*4)*v,Math.cos(i*4)*v,1,c])}
 }
 if(stage===1&&!fast){let r=star.getBoundingClientRect();for(let i=0;i<3;i++)sparks.push([r.x+r.width/2,r.y+r.height/2,120*Math.random()-60,100*Math.random()-50,1,'#ffde87'])}
 for(let f of sparks){f[0]+=dt*f[2];f[1]+=dt*f[3];f[3]+=dt*60;f[4]-=dt*.85;ctx.globalAlpha=clamp(f[4]);glow(ctx,f[0],f[1],1.7,f[5])}
 ctx.globalAlpha=1;sparks=sparks.filter(f=>f[4]>0);
 if(stage===3&&t>2.6){$('#letter').hidden=$('footer').hidden=false}
 requestAnimationFrame(animate)
}
star.onclick=()=>{stage=1;start=performance.now();star.disabled=true;$('#intro').hidden=$('#star .hint').hidden=$('#lang').hidden=true;$('#again').hidden=false;playMusic()}
gift.onclick=()=>{playMusic();stage=3;start=performance.now();gift.disabled=true;document.body.className='open'}
$('#again').onclick=()=>location.reload();
$('#lang').onclick=()=>{en=!en;render(config)};
$('#send').onsubmit=e=>{
 e.preventDefault();let name=$('#send input').value.trim();if(!name)return;
 let url=new URL(location.href);url.searchParams.delete('admin');url.hash='';url.searchParams.set('de',name);
 $('#url').value=url.href;$('#links a').href='https://wa.me/?text='+encodeURIComponent('🎄 '+url.href);$('#links a+a').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url.href);
 $('#send').hidden=true;$('#share').hidden=false
}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#url').value);$('#copy').textContent=en?'Copied!':'Copiat!'}catch{$('#url').hidden=false;$('#url').select()}}
let file=null,removed=false,restore=false;
const msg=s=>$('#status').textContent=s;
function admin(){
 for(let key of ['sender','tree','headline','wish'])settings.elements[key].value=config[key];
 file=null;removed=false;restore=false;$('#track').value='';msg('Poți testa modificările aici. Doar proprietarul poate actualiza site-ul prin GitHub.');dialog.showModal()
}
$('#admin').onclick=admin;$('#close').onclick=()=>dialog.close();
$('#track').onchange=e=>{let f=e.target.files[0];if(!f)return;if(f.size>10000000||!f.type.startsWith('audio/')){msg('Alege un fișier audio de maximum 10 MB.');e.target.value='';return}file=f;removed=false;restore=false;music(URL.createObjectURL(f))}
$('#bells').onclick=()=>{file=null;restore=true;removed=false;$('#track').value='';music(bells);playMusic()};
$('#remove').onclick=()=>{restore=false;removed=true;file=null;$('#track').value='';music('')};
dialog.onclose=()=>{render(config);music(config.music)};
settings.elements.tree.onchange=e=>render({...config,tree:e.target.value});
$('#quick').onclick=async()=>{
 if(!settings.reportValidity())return;
 let url=new URL(location.href);url.search='';url.hash='';
 for(let [key,k] of Object.entries({de:'sender',brad:'tree',titlu:'headline',urare:'wish'}))url.searchParams.set(key,settings.elements[k].value.trim());
 $('#quickLink').hidden=false;$('#quickLink').value=url.href;
 try{await navigator.clipboard.writeText(url.href);msg('Link copiat. Include bradul și textele. Muzica se actualizează separat prin GitHub.')}catch{$('#quickLink').select();msg('Copiază linkul selectat. Include bradul și textele.')}
};
settings.onsubmit=async e=>{
 e.preventDefault();let c=Object.fromEntries(new FormData(settings));for(let k in c){c[k]=c[k].trim();if(!c[k])return msg('Completează toate câmpurile.')}
 c.music=restore?bells:removed?'':config.music;
 if(file)c.music=await new Promise((ok,fail)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(file)});
 config=c;render(c);music(c.music);
 let link=document.createElement('a');link.download='settings.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}));link.click();
 msg('Am pregătit settings.json. Pentru publicare, încarcă fișierul în GitHub și apasă „Commit changes”.');
 $('#upload').hidden=false;$('#save').textContent='Descarcă din nou'
}
async function boot(){
 config=defaults;
 try{let r=await fetch('settings.json?v=5',{cache:'no-store'});if(r.ok)config={...defaults,...await r.json()}}catch{}
 if(!params.has('admin')){
  if(['sat','brad'].includes(params.get('brad')))config.tree=params.get('brad');
  config.headline=params.get('titlu')?.trim().slice(0,55)||config.headline;
  config.wish=params.get('urare')?.trim().slice(0,150)||config.wish;
 }
 render(config);music(config.music);requestAnimationFrame(animate);
 if(location.hash==='#admin'||params.has('admin')){$('#admin').hidden=false;admin()}
}
boot()
