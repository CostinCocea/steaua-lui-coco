let scene3D=null;
const bells='https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a6/Windglockenspiel.Koshi.ogg/Windglockenspiel.Koshi.ogg.mp3';
const $=q=>document.querySelector(q), world=$('#world'),star=$('#star'),gift=$('#gift'),lights=$('#lights'),lc=lights.getContext('2d'),audio=$('audio'),settings=$('#settings'),dialog=$('dialog'),mute=$('#mute'),params=new URLSearchParams(location.search);
const defaults={tree:'brad',sender:'Coco',headline:'Crăciun fericit!',wish:'Să ai mereu lumină, pace și iubire în viață!',music:'jingle.wav'}
let config,stage=0,start=0,base,tip,width,gx,gy,en=false;
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*t;
lights.width=1440;lights.height=810;
function fit(el,text,max){el.textContent=text;el.style.fontSize=text.length>max?'min('+Math.round(145/text.length)+'vw,7vh)':''}
function render(c){
 let village=c.tree==='sat';[tip,base,width,gx,gy]=village?[.25,.84,.143,.574,.855]:[.085,.79,.219,.622,.823];
 document.body.style.setProperty('--pic','url("'+(village?'sat':'brad')+'.jpg")');
 $('main').className=village?'village':'winter';
 gift.style.left=gx*100+'%';gift.style.top=gy*100+'%';
 let name=(params.get('de')?.trim()||c.sender).slice(0,32);
 fit($('#intro b'),name,8);fit($('#letter b'),name,8);
 scene3D?.setTheme(name,village,en);$('#tag b').textContent=name;$('#tag b').style.fontSize=Math.min(3,17/name.length)+'vh';
 $('#letter h1').textContent=en?'Merry Christmas!':c.headline;
 $('#letter span').textContent=en?'May your days be filled with light, peace and love!':c.wish;
 $('#letter small').textContent=en?'with love,':'cu drag,';
 $('#intro span').textContent=en?'left you a Christmas surprise':'ți-a lăsat o surpriză de Crăciun';
 $('#star .hint').textContent=en?'Touch the star':'Atinge steaua';
 $('#gift .hint').textContent=en?'Touch the gift':'Atinge cadoul';
 $('#tag').firstChild.data=en?'From:':'De la:';
 $('#send label').textContent=en?'Send it with your name':'Trimite cu numele tău';
 $('#send input').placeholder=en?'Your name':'Numele tău';
 $('#send button').textContent=en?'Continue →':'Continuă →';
 $('#share span').textContent=en?'Your card is ready':'Felicitarea ta e gata';
 $('#editName').textContent=en?'Change name':'Schimbă numele';
 $('#copy').textContent=en?'Copy link':'Copiază linkul';
}
let pausedByVisitor=false;
audio.volume=.43;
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
audio.onplaying=()=>indicate(true);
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
 const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const t=fast?20:(now-start)/1000;
 if(scene3D){
  scene3D.frame(now,stage,t,fast,star,gift);
  if(stage===1&&t>=scene3D.giftAt){stage=2;document.body.className='ready';gift.disabled=false}
  if(stage===3&&t>scene3D.letterAt){$('#letter').hidden=$('footer').hidden=false}
  requestAnimationFrame(animate);return
 }
 const a=stage===1?ease(t/1.85):stage?1:0;
 if(stage===1&&t>=1.85){
   stage=2;document.body.className='ready';gift.disabled=false;
 }
 if(stage<2||star.style.top!==tip*100+'%'){
   star.style.top=mix(.827,tip,a)*100+'%';
   star.style.left=(.46+.04*a-.078*Math.sin(Math.PI*a))*100+'%';
   star.style.scale=1-.32*a;
 }
 illuminate(now,a,fast);
 if(stage===3&&t>.65){$('#letter').hidden=$('footer').hidden=false}
 requestAnimationFrame(animate)
}
star.onclick=()=>{stage=1;start=performance.now();star.disabled=true;$('#intro').hidden=$('#star .hint').hidden=$('#lang').hidden=true;$('#again').hidden=false;playMusic()}
gift.onclick=()=>{playMusic();stage=3;start=performance.now();gift.disabled=true;document.body.className='open'}
$('#again').onclick=()=>location.reload();
$('#lang').onclick=()=>{en=!en;render(config)};
$('#editName').onclick=()=>{$('#share').hidden=true;$('#send').hidden=false;$('#send input').focus()};
$('#continue').onclick=makeLink;$('#sender').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();makeLink()}};
function makeLink(){
 let name=$('#sender').value.trim();if(!name){$('#sender').focus();return};
 let url=new URL(location.href);url.searchParams.delete('admin');url.hash='';url.searchParams.set('de',name);url.searchParams.set('muzica',selected);
 $('#copy').textContent=en?'Copy link':'Copiază linkul';$('#url').value=url.href;$('#links a').href='https://wa.me/?text='+encodeURIComponent('🎄 '+url.href);$('#links a+a').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url.href);
 fit($('#letter b'),name,8);$('#tag b').textContent=name;
 scene3D?.setTheme(name,config.tree==='sat',en);
 $('#send').hidden=true;$('#share').hidden=false
}
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#url').value);$('#copy').textContent=en?'Copied!':'Copiat!'}catch{$('#url').hidden=false;$('#url').select()}}
let file=null,selected='jingle',draft='jingle';
const library=new Map([['jingle',['Jingle Bells','jingle.wav']],['silent',['Silent Night','silent.wav?v=2']],['bells',['Clopoței',bells]],['off',['Fără sunet','']]]);
const playlist=$('#playlist'),standard=$('#standard');
function setupChoices(){
 if(![...library.values()].some(t=>t[1]===config.music)){
  library.delete('off');library.set('custom',['Piesa gazdei',config.music]);library.set('off',['Fără sunet',''])
 }
 standard.replaceChildren();
 for(const [id,[name]] of library)standard.add(new Option(name,id));
 selected=library.has(params.get('muzica'))?params.get('muzica'):[...library].find(([,v])=>v[1]===config.music)[0];
 draft=selected;standard.value=draft;
 showTrack();
}
function showTrack(){
 $('#pick strong').textContent=library.get(selected)[0];
 music(library.get(selected)[1]);indicate(false);
}
function choose(id){
 selected=id;showTrack();
 const address=new URL(location.href);address.searchParams.set('muzica',id);history.replaceState(null,'',address);
 if(!$('#share').hidden)makeLink();
 playlist.close();playMusic()
}
$('#pick').onclick=()=>{
 $('#choices').replaceChildren();
 for(const [id,[name]] of library){
  const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-pressed',String(id===selected));
  button.onclick=()=>choose(id);$('#choices').append(button)
 }
 $('#notice').textContent='Melodia aleasă se păstrează în linkul trimis.';
 playlist.showModal()
}
$('#done').onclick=()=>playlist.close();
playlist.onclick=e=>{if(e.target===playlist){const r=playlist.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)playlist.close()}};
standard.onchange=()=>{
 draft=standard.value;file=null;$('#track').value='';music(library.get(draft)[1]);playMusic()
};
const msg=s=>$('#status').textContent=s;
function admin(){
 for(let key of ['sender','tree','headline','wish'])settings.elements[key].value=config[key];
 file=null;draft=selected;standard.value=selected;$('#track').value='';msg('Poți testa modificările aici. Doar proprietarul poate actualiza site-ul prin GitHub.');dialog.showModal()
}
$('#admin').onclick=admin;$('#close').onclick=()=>dialog.close();
$('#track').onchange=e=>{let f=e.target.files[0];if(!f)return;if(f.size>10000000||!f.type.startsWith('audio/')){msg('Alege un fișier audio de maximum 10 MB.');e.target.value='';return}file=f;standard.selectedIndex=-1;music(URL.createObjectURL(f))}
dialog.onclose=()=>{render(config);showTrack()};
settings.elements.tree.onchange=e=>render({...config,tree:e.target.value});
$('#quick').onclick=async()=>{
 if(!settings.reportValidity())return;
 let url=new URL(location.href);url.search='';url.hash='';
 for(let [key,k] of Object.entries({de:'sender',brad:'tree',titlu:'headline',urare:'wish'}))url.searchParams.set(key,settings.elements[k].value.trim());
 if(!file)url.searchParams.set('muzica',draft);$('#quickLink').hidden=false;$('#quickLink').value=url.href;
 try{await navigator.clipboard.writeText(url.href);msg(file?'Link copiat. Pentru piesa încărcată publică întâi setările.':'Link copiat cu bradul, urarea și muzica alese.')}catch{$('#quickLink').select();msg('Copiază linkul selectat. Include bradul și textele.')}
};
settings.onsubmit=async e=>{
 e.preventDefault();let c=Object.fromEntries(new FormData(settings));for(let k in c){c[k]=c[k].trim();if(!c[k])return msg('Completează toate câmpurile.')}
 c.music=library.get(draft)[1];
 if(file)c.music=await new Promise((ok,fail)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(file)});
 config=c;render(c);let saved=draft;setupChoices();selected=file?'custom':saved;draft=selected;standard.value=selected;showTrack();
 let link=document.createElement('a');link.download='settings.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}));link.click();
 msg('Am pregătit settings.json. Pentru publicare, încarcă fișierul în GitHub și apasă „Commit changes”.');
 $('#upload').hidden=false;$('#save').textContent='Descarcă din nou'
}
async function boot(){
 config=defaults;
 try{let r=await fetch('settings.json?v=6',{cache:'no-store'});if(r.ok)config={...defaults,...await r.json()}}catch{}
 if(!params.has('admin')){
  if(['sat','brad'].includes(params.get('brad')))config.tree=params.get('brad');
  config.headline=params.get('titlu')?.trim().slice(0,55)||config.headline;
  config.wish=params.get('urare')?.trim().slice(0,150)||config.wish;
 }
 render(config);setupChoices();
 try{
  const {winter}=await import('./scene.js?v=9');
  scene3D=winter($('#gl'));
  render(config);scene3D.frame(0,0,0,false,star,gift);
  document.documentElement.classList.add('three');
 }catch(e){scene3D=null;console.error(e)}
 document.documentElement.classList.remove('loading');
 requestAnimationFrame(animate);
 if(location.hash==='#admin'||params.has('admin')){$('#admin').hidden=false;admin()}
}
boot()
