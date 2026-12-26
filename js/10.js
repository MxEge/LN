
const T=THREE,$=s=>document.querySelector(s);T.ColorManagement.legacyMode=false;
// kontrol
const arrow=(d,l)=>`<button data-k="${d}" aria-label="${l}"><svg class="arrow" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#161616"/><circle cx="50" cy="50" r="40" fill="none" stroke="#fff" stroke-width="2"/><path fill="#fff" ${d=='L'?'transform="rotate(180 50 50)"':''} d="M25 31L55 50L25 69L32 50ZM50 31L80 50L50 69L57 50Z"/></svg></button>`;
let slot='';for(let i=0;i<6;i++)slot+=`<rect x="22" y="${36+i*22}" width="38" height="9" rx="4.5" transform="rotate(-35 41 ${40+i*22})"/>`;
let dots='';for(let i=0;i<3;i++)for(let x of[24,58])dots+=`<rect x="${x}" y="${22+i*17}" width="18" height="9" rx="4.5"/>`;
$('#l').innerHTML=arrow('L','Belok kiri')+arrow('R','Belok kanan');
$('#r').innerHTML=`<button data-k="B" aria-label="Rem"><svg id="brk" viewBox="0 0 100 90"><path d="M12 4H88Q97 4 96 14L90 72Q88 86 74 86H26Q12 86 10 72L4 14Q3 4 12 4Z" fill="#f4f4f4"/><g fill="#555">${dots}</g></svg></button><button data-k="G" aria-label="Gas"><svg id="gas" viewBox="0 0 84 190"><path d="M28 4H72Q80 4 80 12V178Q80 186 72 186H12Q4 186 4 178V32Z" fill="#f4f4f4"/><g fill="#555">${slot}</g></svg></button>`;
const K={},ptr={};
const sync=()=>{for(const b of document.querySelectorAll('.c button')){const k=b.dataset.k,v=Object.values(ptr).includes(k);b.classList.toggle('on',v||!!K[k])}};
const down=k=>K[k]||Object.values(ptr).includes(k);
const at=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.c button');ptr[e.pointerId]=b?.dataset.k;sync()};
addEventListener('pointerdown',at);addEventListener('pointermove',e=>{if(e.pointerId in ptr)at(e)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{delete ptr[e.pointerId];sync()});
addEventListener('contextmenu',e=>e.preventDefault());
const map={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'G',KeyW:'G',ArrowDown:'B',KeyS:'B',Space:'B'};
for(const n of['keydown','keyup'])addEventListener(n,e=>{const k=map[e.code];if(k){K[k]=n=='keydown';e.preventDefault();sync()}});
addEventListener('blur',()=>{for(const k in K)K[k]=false;for(const k in ptr)delete ptr[k];sync()});
// dunia
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1));document.body.prepend(R.domElement);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const noise=(base,vary,n)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=`rgb(${base},${base},${base})`;x.fillRect(0,0,256,256);for(let i=0;i<n;i++){const v=base+(Math.random()-.5)*vary|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*3)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const S=new T.Scene();S.background=new T.Color(0x9fcdec);S.fog=new T.Fog(0xbfdbe6,90,520);
const C=new T.PerspectiveCamera(65,1,.08,1500);
const size=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.fov=C.aspect<1?82:62;C.updateProjectionMatrix()};addEventListener('resize',size);size();
const hemi=new T.HemisphereLight(0xdcefff,0x4d5a36,.5),sun=new T.DirectionalLight(0xffedc8,2);S.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,far:250});sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;
const U={top:{value:new T.Color()},hor:{value:new T.Color()},sc:{value:new T.Color()},dir:{value:new T.Vector3()},mist:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1200,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 top,hor,sc,dir;varying vec3 d;void main(){vec3 n=normalize(d);float s=max(dot(n,dir),0.);vec3 c=mix(hor,top,pow(max(n.y,0.),.55))+sc*(pow(s,900.)*4.+pow(s,8.)*.25);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));
const tw=z=>(.5+.5*Math.sin(z/230+4))**2; // ruas lurus vs berkelok
let pantai=false,tol=false,gunung=false,lintas='desa';const SEA=-1.2;
const rx0=z=>22*Math.sin(z/95)+10*Math.sin(z/47+2)+7*tw(z)*Math.sin(z/27), rx=z=>gunung?rxGunung(z):rx0(z)*(tol?.3:pantai?.75+.35*Math.sin(z/610):1), ry=z=>gunung?ryGunung(z):tol?1.5+2*Math.sin(z/160):pantai?1.6+.9*Math.sin(z/90)+.3*Math.sin(z/37)+6*rentangP(z,[3,9],250):7*Math.sin(z/170)+2.6*Math.sin(z/61)+.7*tw(z+300)*Math.sin(z/19);
// kawasan pantai berganti tiap 100 m: 0 wisata, 1 nelayan, 2 dermaga, 3 tebing, 4 kebun kelapa, 5 bakau
const tebing=z=>rentangP(z,[3],25);
// Prosiwangi Gending-Ketapang 176,4 km. Jenis ruas: 0 gerbang tol, 1 sawah-tebu, 2 jembatan, 3 bukit, 4 PLTU Paiton, 5 Besuki, 6 Baluran, 7 rest area
const PUTARAN_T=176400,GT=[[0,'GENDING'],[12.9,'KRAKSAAN'],[24.1,'PAITON'],[49.7,'BESUKI'],[92,'SITUBONDO'],[108.7,'ASEMBAGUS'],[146.2,'BAJULMATI'],[176.4,'KETAPANG']];
// pemandangan di antara dua gerbang: [jenis, panjang dalam ratusan meter], diulang sampai gerbang berikutnya
const POLA=[[[1,7],[2,5],[3,7]],[[1,7],[3,7],[2,5]],[[4,6],[3,7],[1,7],[5,8]],[[5,8],[1,7],[2,5],[7,6],[3,7]],[[1,7],[5,8],[2,5]],[[6,7],[3,7],[6,7],[2,5],[7,6]],[[6,7],[3,7],[1,7],[2,5]]];
const DENAH=[],MULAI=[],AKHIR=[],isi=(j,n)=>{const a=DENAH.length;for(let i=0;i<n;i++){DENAH.push(j);MULAI.push(a);AKHIR.push(a+n)}};
POLA.forEach((pola,g)=>{isi(0,4);const batasnya=g<6?Math.round(GT[g+1][0]*10)-1:1760;for(let i=0;DENAH.length<batasnya;i++){const[j,n]=pola[i%pola.length];isi(j,Math.min(n,batasnya-DENAH.length))}});isi(0,4);
const kmTol=z=>bolak(z,PUTARAN_T);
const tepi=(z,i,l)=>{const p=kmTol(z),c=Math.floor(p/100);return DENAH[c]!=i?0:Math.max(0,Math.min(1,Math.min(p-MULAI[c]*100,AKHIR[c]*100-p)/l))};
const ruas=(z,i)=>tepi(z,i,30);
// jarak (m) dari ruas PLTU terdekat, negatif bila berada di dalamnya
const PLTU=DENAH.indexOf(4),jarakPLTU=z=>{const p=kmTol(z);return Math.max(PLTU*100-p,p-AKHIR[PLTU]*100)};
// seberapa tinggi jalan tol berada di atas bukit pada ruas Paiton (0..1, peralihan 130 m)
const DASAR_PLTU=-24,bukitPaiton=z=>{const t=tepi(z,4,130);return t*t*(3-2*t)};
const ground=(u,z)=>{const a=Math.abs(u);
 if(gunung)return tanahGunung(u,z);
 if(tol){const luar=u>0?u-8.5:-17.5-u;let y=ry(z)-(u>-16.5&&u<7.5?.08:.35)+Math.max(0,a-40)*(.1+.05*Math.sin(z/61+u/37))-ruas(z,2)*14+(luar>0?ruas(z,3)*Math.min(13+2*Math.sin(z/9+u/4),luar*1.3):0);
  const w=bukitPaiton(z);if(w){if(u>9){const q=Math.min(1,(u-9)/62),t=w*q*q*(3-2*q);y=y*(1-t)+(u>150?DASAR_PLTU-6:DASAR_PLTU)*t}else if(u<-26)y+=w*Math.min(14,(-u-26)*.35)}return y}
 if(pantai){if(u>7)return u<18?ry(z)-.25+(SEA-.1-ry(z)+.25)*(u-7)/11:Math.max(-6,SEA-.1-(u-18)*.25);return ry(z)-(a>4.6?.25:.05)+(u<0?Math.max(0,a-35)*(.17+.07*Math.sin(z/53+u/31))+tebing(z)*Math.max(0,Math.min(1,(a-6.5)/7))*(12+2.5*Math.sin(z/6.3)+1.5*Math.sin(u/2.1+z/3.7)):0)}return ry(z)-(a>4.6?.25:.05)+Math.max(0,a-28)*(.24+.14*Math.sin(z/53+u/31)+.07*Math.sin(z/19+u/13))};
const L=c=>new T.MeshStandardMaterial({color:c,roughness:.85});
const trunkG=new T.CylinderGeometry(.18,.28,3,6).translate(0,1.5,0),pineG=new T.ConeGeometry(1.8,5,7).translate(0,4.6,0),
palmG=new T.CylinderGeometry(.14,.24,7,6).translate(0,3.5,0),leafG=new T.ConeGeometry(2.8,1.3,7).translate(0,7.3,0),
wallG=new T.BoxGeometry(6,3,5).translate(0,1.5,0),roofG=new T.ConeGeometry(4.9,2.4,4).rotateY(Math.PI/4).translate(0,4.2,0),
doorG=new T.BoxGeometry(1,2,5.1).translate(0,1,0),postG=new T.BoxGeometry(.18,.9,.18).translate(0,.45,0);
const M={trunk:L(0x6b4a30),pine:L(0x2f6b3a),leaf:L(0x3f8f35),wall:L(0xf1e6c8),roof:L(0xb5472f),door:L(0x2e7c84),post:L(0xf5f5f0),
ground:new T.MeshStandardMaterial({vertexColors:true,map:noise(215,80,9000),roughness:1}),yellow:L(0xf0b81e),road:new T.MeshStandardMaterial({roughness:.8}),line:L(0xe8e8de),
win:new T.MeshStandardMaterial({color:0x223344,emissive:0xffc163,emissiveIntensity:0}),bulb:new T.MeshStandardMaterial({color:0xdddddd,emissive:0xffd590,emissiveIntensity:0}),grass:L(0x6f9a3a)};
const tuftG=new T.ConeGeometry(.12,.45,4).translate(0,.2,0),pine2G=new T.ConeGeometry(1.4,3.6,7).translate(0,6.5,0),winG=new T.BoxGeometry(6.1,.9,1).translate(0,1.7,1.5),
pjuG=new T.CylinderGeometry(.07,.11,6,6).translate(0,3,0),armG=new T.BoxGeometry(1.6,.1,.1).translate(-.7,6,0),bulbG=new T.BoxGeometry(.5,.18,.3).translate(-1.45,5.9,0);
const merge=list=>{const g=new T.BufferGeometry(),ns=list.map(q=>q.index?q.toNonIndexed():q);for(const[n,s]of[['position',3],['normal',3],['uv',2]])g.setAttribute(n,new T.Float32BufferAttribute(ns.flatMap(q=>Array.from(q.attributes[n].array)),s));return g};
const bx=(w,hh,d,x,y,z,rz=0,rx_=0)=>new T.BoxGeometry(w,hh,d).rotateZ(rz).rotateX(rx_).translate(x,y,z);
const tex=(w,hh,draw,rep=1,rep2=rep)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep2);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const roadT=tex(512,1024,g=>{g.fillStyle='#55585b';g.fillRect(0,0,512,1024);for(const x of[75,185,325,435]){const q=g.createLinearGradient(x-38,0,x+38,0);q.addColorStop(0,'#0000');q.addColorStop(.5,'#0004');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(x-38,0,76,1024)}
 for(let i=0;i<26000;i++){const v=40+Math.random()*100|0;g.fillStyle=`rgb(${v},${v},${v+4})`;g.fillRect(Math.random()*512,Math.random()*1024,2,2)}
});
const tileT=tex(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);for(let y=0;y<8;y++)for(let x=0;x<9;x++){g.fillStyle=`hsl(0,0%,${70+Math.random()*30}%)`;g.beginPath();g.arc(x*16+(y%2)*8,y*16+6,9,0,3.15);g.fill();g.strokeStyle='#0007';g.stroke()}},2,3);
const V_={tile:new T.MeshStandardMaterial({color:0xb4513a,map:tileT,roughness:.7}),plaster:new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),white:L(0xeeeae0),wood:L(0x5a3a22),floor:L(0x9a8f84),dome:new T.MeshStandardMaterial({color:0x1f8a6d,metalness:.6,roughness:.3}),
 water:new T.MeshStandardMaterial({color:0x6d7f62,metalness:.6,roughness:.12}),mud:L(0x6e5a3c),gravel:new T.MeshStandardMaterial({color:0xa89880,map:noise(170,150,16000),roughness:1}),rice:L(0x9fbe3a),banana:new T.MeshStandardMaterial({color:0x4f9a34,side:T.DoubleSide,roughness:.8}),wire:new T.MeshBasicMaterial({color:0x222222,side:T.DoubleSide})};
// rumah: depan = +z
const gable=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-3,3),new T.Vector2(3,3),new T.Vector2(0,4.7)]),{depth:5,bevelEnabled:false}).translate(0,0,-2.5);
const wins=[-2,2];
const H=[[merge([bx(6,3,5,0,1.5,0),gable]),V_.plaster],
[merge([bx(3.9,.16,6,-1.65,3.93,0,.516),bx(3.9,.16,6,1.65,3.93,0,-.516),bx(6.6,.12,2.3,0,2.75,3.5,0,.22)]),V_.tile],
[merge([...wins.flatMap(x=>[bx(1.5,.1,.14,x,2.25,2.55),bx(1.5,.1,.14,x,1.05,2.55),bx(.1,1.2,.14,x-.7,1.65,2.55),bx(.1,1.2,.14,x,1.65,2.55),bx(.1,1.2,.14,x+.7,1.65,2.55)]),...[-3,-1,1,3].map(x=>bx(.16,2.5,.16,x,1.25,4.4)),...Array.from({length:24},(_,i)=>i).filter(i=>i<10||i>13).map(i=>bx(.09,.8,.09,-3.6+i*.313,.4,6.2)),bx(2.9,.07,.07,-2.2,.65,6.2),bx(2.9,.07,.07,2.2,.65,6.2)]),V_.white],
[merge([bx(1,2.1,.1,0,1.15,2.53),bx(.3,.9,.1,-2.95,1.65,2.6),bx(.3,.9,.1,2.95,1.65,2.6)]),V_.wood],
[merge(wins.map(x=>bx(1.4,1.2,.06,x,1.65,2.5))),M.win],[merge([bx(6.4,.25,2.2,0,.12,3.5),bx(6.2,.4,5.2,0,.1,0)]),V_.floor]];
const MQ=[[merge([bx(8,4,8,0,2,0),new T.CylinderGeometry(.7,.8,11,10).translate(5.2,5.5,2)]),V_.white],[merge([new T.SphereGeometry(2.9,20,12,0,6.29,0,1.75).translate(0,4.4,0),new T.ConeGeometry(.95,2,10).translate(5.2,12,2),new T.ConeGeometry(.15,1.6,6).translate(0,8,0)]),V_.dome],[merge([-2.6,0,2.6].map(x=>bx(1.3,2.6,.1,x,1.3,4.03))),M.win],[bx(9,.4,9,0,.1,0),V_.floor]];
const frond=merge(Array.from({length:9},(_,i)=>merge([bx(1.8,.04,.7,.9,.25,0,.3),bx(1.7,.04,.45,2.4,.02,0,-.55)]).rotateY(i*.698).translate(0,7,0)));
const bananaG=merge(Array.from({length:7},(_,i)=>new T.CircleGeometry(.5,10).scale(.8,2.4,1).translate(0,1.1,0).rotateX(.35+(i%3)*.3).rotateY(i*.9).translate(0,1,0)));
const stemG=new T.CylinderGeometry(.08,.12,1.6,6).translate(0,.8,0),riceG=merge([-.3,0,.3].map(x=>new T.ConeGeometry(.1,.5,4).translate(x,.22,0))),
poleG=merge([new T.CylinderGeometry(.09,.13,8,8).translate(0,4,0),bx(1.3,.1,.1,0,7.6,0),bx(.9,.1,.1,0,7,0)]);
// vegetasi: kartu daun dua sisi dengan normal lembut
const soft=(g,cy)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,nm=g.attributes.normal,v=new T.Vector3();
 for(let i=0;i<p.count;i++){if(cy==null)v.set(0,1,0);else v.set(p.getX(i),p.getY(i)-cy+1,p.getZ(i)).normalize();nm.setXYZ(i,v.x,v.y,v.z)}
 const out=g.clone();for(const k of['position','normal','uv']){const a=g.attributes[k],n=a.itemSize,s=Array.from(a.array),b=s.slice();for(let t=0;t<a.count;t+=3)for(let j=0;j<n;j++){b[(t+1)*n+j]=s[(t+2)*n+j];b[(t+2)*n+j]=s[(t+1)*n+j]}out.setAttribute(k,new T.Float32BufferAttribute(s.concat(b),n))}return out};
const leafMat=(map,vary=true)=>{const m=new T.MeshStandardMaterial({map,alphaTest:.38,roughness:.82,emissive:0x081203});m.userData.vary=vary;return m};
const rn=(a,b)=>a+Math.random()*(b-a);
const blades=(hue,light,n,seed)=>tex(256,256,g=>{for(let i=0;i<n;i++){const x=rn(50,206),tx=x+rn(-75,75),ty=rn(8,150),w=rn(3,7);g.fillStyle=`hsl(${hue+rn(-14,14)},${rn(42,65)}%,${light+rn(-9,13)}%)`;g.beginPath();g.moveTo(x-w,256);g.quadraticCurveTo(x-w/2+(tx-x)*.2,(256+ty)/2,tx,ty);g.quadraticCurveTo(x+w/2+(tx-x)*.35,(256+ty)/2+14,x+w,256);g.fill()}
 if(seed){g.fillStyle='#d6c25a';for(let i=0;i<140;i++){g.beginPath();g.ellipse(rn(40,216),rn(20,100),2.5,6,rn(-.8,.8),0,6.29);g.fill()}}},1);
const sprig=(hue,light,w,len)=>tex(512,160,g=>{g.strokeStyle='#4a3a1c';g.lineWidth=5;g.beginPath();g.moveTo(0,80);g.lineTo(500,80);g.stroke();for(let x=10;x<500;x+=w)for(const s of[-1,1]){const L_=len*Math.sin(Math.PI*(x/560+.08));g.strokeStyle=`hsl(${hue+rn(-10,10)},45%,${light+rn(-7,11)}%)`;g.lineWidth=w*.75;g.beginPath();g.moveTo(x,80);g.quadraticCurveTo(x+22,80+s*L_*.6,x+48,80+s*L_);g.stroke()}},1);
const clusterT=tex(256,256,g=>{for(let i=0;i<520;i++){const a=rn(0,6.29),d=Math.sqrt(Math.random())*116,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d;g.fillStyle=`hsl(${rn(78,118)},${rn(38,62)}%,${rn(14,30)+(128-y)*.11}%)`;g.beginPath();g.ellipse(x,y,rn(6,10),rn(2.5,4.5),rn(0,3.14),0,6.29);g.fill()}},1);
const grassM=leafMat(blades(92,30,110)),riceM=leafMat(blades(74,40,130,true)),foliage=leafMat(clusterT),pineM=leafMat(sprig(128,22,9,70)),frondM=leafMat(sprig(96,30,13,76)),
bananaM=leafMat(tex(512,160,g=>{g.fillStyle='#4f9a30';g.beginPath();g.ellipse(256,80,252,74,0,0,6.29);g.fill();g.strokeStyle='#2f6a1e';g.lineWidth=2;for(let x=20;x<490;x+=16){g.beginPath();g.moveTo(x,80);g.lineTo(x+40,rn(0,20));g.moveTo(x,80);g.lineTo(x+40,rn(140,160));g.stroke()}g.fillStyle='#b9d77a';g.fillRect(0,76,500,7);for(let i=0;i<6;i++){g.globalCompositeOperation='destination-out';const x=rn(90,430),s=i%2?-1:1;g.beginPath();g.moveTo(x,80+s*14);g.lineTo(x+40,80+s*90);g.lineTo(x+52,80+s*90);g.fill()}g.globalCompositeOperation='source-over'},1),false);
const cards=(w,hh,n)=>soft(merge(Array.from({length:n},(_,i)=>new T.PlaneGeometry(w,hh).translate(0,hh/2-.03,0).rotateY(i*3.14/n+.3))),null);
const grassG=cards(1.1,.6,3),riceG2=cards(.95,.7,3);
// daun melengkung memanjang ke +x
const arch=(len,wid,up,droop)=>{const g=new T.PlaneGeometry(len,wid,6,2).rotateX(-Math.PI/2).translate(len/2,0,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i)/len;p.setY(i,len*(up*t-droop*t*t)-Math.abs(p.getZ(i))*.35)}g.computeVertexNormals();return g};
const palmLeaf=soft(merge(Array.from({length:14},(_,i)=>arch(rn(3.2,4),1.4,[.9,.5,.15][i%3],[.9,.8,.6][i%3]).rotateY(i*2.4).translate(0,7,0))),5);
const bananaG2=soft(merge(Array.from({length:8},(_,i)=>arch(rn(1.8,2.4),.8,1.3-(i%3)*.3,.9).rotateY(i*2.4).translate(0,1.4,0))),.5);
const pineG3=soft(merge(Array.from({length:40},(_,i)=>{const t=i/40,l=2.8*(1-t)+.6;return arch(l,l*.6,.05,.35).rotateY(i*2.4).translate(0,1.6+t*6.8,0)}).concat(cards(.9,1.3,2).translate(0,7.9,0))),4);
const crownG2=soft(merge(Array.from({length:42},(_,i)=>{const y=1-(i+.5)/21,q=Math.sqrt(1-y*y),a=i*2.4,k=rn(.55,1.15);return new T.PlaneGeometry(1.5,1.5).rotateX(rn(-1,1)).rotateY(rn(0,6.28)).translate(Math.cos(a)*q*2*k,4.3+y*1.6*k,Math.sin(a)*q*2*k)})),3.6);
const bushG2=crownG2.clone().translate(0,-2.7,0);
const limb=(r0,r1,l,y,rz,ry_)=>new T.CylinderGeometry(r1,r0,l,6).translate(0,l/2,0).rotateZ(rz).rotateY(ry_).translate(0,y,0);
const woodG=merge([limb(.3,.16,3.6,0,0,0),limb(.14,.05,2,2.4,.7,0),limb(.12,.04,1.9,2.8,-.8,1),limb(.1,.04,1.7,3.2,.6,2.6),limb(.45,.28,.4,0,0,0)]);
const barkT=tex(64,256,g=>{g.fillStyle='#8a735c';g.fillRect(0,0,64,256);for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#4d3b2a99':'#b09c8288';g.fillRect(rn(0,64),rn(0,256),rn(1,3),rn(4,18))}},2,1);
function ribbon(z0,us,yf,cf,mat,zstep=5,len=100){const p=[],c=[],ix=[],n=us.length,col=new T.Color();
 for(let j=0;j<=len/zstep;j++){const z=z0+j*zstep;for(const u of us){p.push(rx(z)+u,yf(u,z),z);if(cf){col.set(cf(u,z));c.push(col.r,col.g,col.b)}}}
 for(let j=0;j<len/zstep;j++)for(let i=0;i<n-1;i++){const a=j*n+i,d=a+n;ix.push(a,d,a+1,a+1,d,d+1)}
 const g=new T.BufferGeometry();g.setAttribute('uv',new T.Float32BufferAttribute(p.filter((_,i)=>i%3!=1).map((v,i)=>i%2?v/4:v/4),2));g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(cf)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;return m}
// suasana tepi jalan
const C_=(r,h_,x,y,z,n=8)=>new T.CylinderGeometry(r,r,h_,n).translate(x,y,z);
const red=L(0xc8202c),white=L(0xf4f1ea),wood=L(0x8a623a),stone=L(0x8d8a80),hay=L(0xd8b45a),blue=L(0x2471a8),orange=L(0xe8821e);
const flameM=leafMat(tex(256,256,g=>{for(let i=0;i<520;i++){const a=Math.random()*6.29,d=Math.sqrt(Math.random())*116;g.fillStyle=`hsl(${4+Math.random()*28},85%,${38+Math.random()*24}%)`;g.beginPath();g.arc(128+Math.cos(a)*d,128+Math.sin(a)*d,5+Math.random()*7,0,7);g.fill()}}),false);
const gapura=[[merge([-1,1].flatMap(k=>[bx(1.1,1,1.1,k*6.2,.5,0),bx(.7,5,.7,k*6.2,3,0),bx(1,.35,1,k*6.2,5.6,0)])),white],[merge([bx(13.4,.8,.4,0,6.1,0),bx(1.2,.5,1.2,-6.2,1.2,0),bx(1.2,.5,1.2,6.2,1.2,0)]),red]];
const flagPole=[[C_(.04,4.4,0,2.2,0),wood],[bx(.6,1.3,.03,.32,3.7,0),red],[bx(.6,1.3,.03,.32,2.4,0),white]];
const bunting=c=>merge(Array.from({length:10},(_,i)=>new T.ConeGeometry(.24,.55,3).rotateX(Math.PI).translate(-5.4+c*.6+i*1.2,5.1,0)));
const line_=[[bx(12,.03,.03,0,5.4,0),wood],[bunting(0),red],[bunting(1),white],[merge([C_(.07,5.5,-6,2.75,0),C_(.07,5.5,6,2.75,0)]),wood]];
const warung=[[merge([...[-1.4,1.4].flatMap(x=>[C_(.07,2.4,x,1.2,-.9),C_(.07,2.4,x,1.2,.9)]),bx(3,.9,.8,0,.45,.6)]),wood],[bx(3.5,.12,2.5,0,2.5,0,0,.16),blue],[merge(Array.from({length:9},(_,i)=>new T.SphereGeometry(.17,8,6).translate(-1.2+i*.3,1.05,.6))),orange]];
const wall_=[[merge(Array.from({length:8},(_,i)=>bx(.55,.5+(i%3)*.08,1.18,0,.25,i*1.25-4.4))),stone]];
const haystack=[[new T.ConeGeometry(1.1,2.2,10).translate(0,1.1,0),hay],[C_(.05,.7,0,2.4,0),wood]];
function scenery(k,z0,inst){if(k<0||((k%70)+70)%70!=50)return;
 const at=(dz,u)=>{const z=z0+dz;return[rx(z)+u,u?ground(u,z):ry(z),z,Math.atan((rx(z+1)-rx(z-1))/2),1]};
 inst([at(1,0),at(49,0)],gapura);inst([7,15,23,31,39].flatMap(d=>[at(d,-5.9),at(d,5.9)]),flagPole);
}
function jalan(g,k,z0){
 {const rd=ribbon(z0,[-4.4,-2.2,0,2.2,4.4],(u,z)=>ry(z),roadTone,M.road,2.5),a=rd.geometry.attributes;for(let i=0;i<a.uv.count;i++)a.uv.setXY(i,(i%5)/4,a.position.getZ(i)/20);g.add(rd);roadDetail(g,k)}
 for(const u of[-5.6,4.4])g.add(ribbon(z0,[u,u+1.2],(u,z)=>ry(z)-.03,null,V_.gravel,2.5));
 for(const u of[-4,3.86])g.add(ribbon(z0,[u,u+.14],(u,z)=>ry(z)+.02,null,M.line,2.5));
 for(let d=0;d<100;d+=10)g.add(ribbon(z0+d,[-.07,.07],(u,z)=>ry(z)+.02,null,M.yellow,2.5,5));}
function chunk(k){let s=(k*9301+49297)%233280;s=Math.abs(s);const rnd=()=>(s=(s*9301+49297)%233280)/233280;
 const z0=k*100,g=new T.Group();
 if(pantai)return pantaiChunk(k,g,z0,rnd);
 if(tol)return tolChunk(k,g,z0,rnd);
 if(gunung)return gunungChunk(k,g,z0,rnd);
 g.add(ribbon(z0,[-190,-135,-90,-60,-40,-28,-18,-9,-4.6,4.6,9,18,28,40,60,90,135,190],ground,(u,z)=>{const a=Math.abs(u),h=Math.sin(Math.floor(z/15)*7.3+Math.sign(u)*3+Math.floor(a/9)*5);
  return a<9?0x76a63f:a<30?(h>.3?0xc9bc4e:h>-.4?0x8fbc45:0x5f9c46):a<75?0x548a3b:0x3d7040},M.ground));
 jalan(g,k,z0);const zona=((k%70)+70)%70,village=k<0||zona<50; // true = sawah
 const o=new T.Object3D(),inst=(list,parts)=>{for(const[geo,mat]of parts){const m=new T.InstancedMesh(geo,mat,list.length);list.forEach((t,i)=>{o.position.set(t[0],t[1],t[2]);o.rotation.y=t[3];o.scale.setScalar(t[4]);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(mat.userData.vary)m.setColorAt(i,new T.Color().setHSL(.22+((i*37)%11)/110,.35,.55+((i*13)%7)/20));if(mat==V_.plaster)m.setColorAt(i,new T.Color([0xf3ead2,0xa9d4c4,0xf2c9a0,0xbcd3ea,0xf4f4ee,0xe8d67a][t[5]]))});m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;g.add(m)}};
 const spot=(a,b,sc,rot)=>{const u=(rnd()<.5?-1:1)*(a+rnd()*(b-a)),z=z0+rnd()*100;return[rx(z)+u,ground(u,z),z,rot??rnd()*6,sc]};
 const many=(n,f)=>Array.from({length:n},f);
 inst(many(45,()=>spot(27,120,.8+rnd())),[[trunkG,M.trunk],[pineG3,pineM]]);
 const forest=!village;
 const crown=(n,a,b)=>inst(many(n,()=>spot(a,b,.7+rnd()*.8)),[[woodG,M.trunk],[crownG2,foliage]]);
 if(forest){crown(70,6.5,27);inst(many(24,()=>spot(6.5,27,.7+rnd()*.7)),[[trunkG,M.trunk],[pineG3,pineM]]);inst(many(8,()=>spot(6.5,20,.8+rnd()*.4)),[[palmG,M.trunk],[palmLeaf,frondM]]);inst(many(28,()=>spot(5.8,12,.6+rnd()*.6)),[[bananaG2,bananaM]])}
 else crown(10,28,40);
 crown(30,30,110);
 inst(many(40,()=>spot(6.2,8.8,.18+rnd()*.2)),[[bushG2,foliage]]);
 if(!forest)for(const s of[-1,1]){for(const[a,b]of[[9,16.5],[17.5,26]])g.add(ribbon(z0,s>0?[a,b]:[-b,-a],(u,z)=>ry(z)-.19,null,V_.water));
  for(const u of[8.7,17,26.3])g.add(ribbon(z0,[s*u-.3,s*u+.3],(u,z)=>ry(z)-.08,null,V_.mud));
  inst(many(300,(_,i)=>{const col=i%12,u=s*((col<6?9.7:18.2)+(col%6)*1.2),zz=z0+Math.floor(i/12)*4+rnd()*3;return[rx(zz)+u,ry(zz)-.2,zz,0,.8+rnd()*.5]}),[[riceG2,riceM]])}
 inst(many(40,(_,i)=>{const zz=z0+Math.floor(i/2)*5,u=i%2?5.3:-5.3;return[rx(zz)+u,ry(zz)-.2,zz,0,1]}),[[postG,M.post]]);
 inst(many(forest?450:300,()=>spot(5.4,forest?16:8.6,.6+rnd()*.8)),[[grassG,grassM]]);
 scenery(k,z0,inst);
 S.add(g);return g}
M.road.map=roadT;M.road.vertexColors=true;
// ragam aspal: nada warna per ruas + tambalan, retak, oli, pasir, bekas rem, dan daun
const roadTone=(u,z)=>{const q=z/55+.35*Math.sin(z/23),i=Math.floor(q),f=Math.min(1,(q-i)*9),P=[0xffffff,0xb4b8c2,0xfff0d8,0xd6d6d6,0x989a9f,0xf2e6cf],
 p=n=>P[Math.floor(hash(n,7)*P.length)],c=new T.Color(p(i-1)).lerp(new T.Color(p(i)),f);return c.multiplyScalar(.95+.09*Math.sin(z/7.3+u*1.7)*Math.sin(z/3.9-u))};
const decalMat=(w,h,draw)=>{const t=tex(w,h,draw);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2})};
const R_=(a,b)=>a+Math.random()*(b-a);
const speck=(g,w,h,n,col,r)=>{g.fillStyle=col;for(let i=0;i<n;i++)g.fillRect(R_(0,w),R_(0,h),R_(1,r),R_(1,r))};
const blob=(g,x,y,rad,col)=>{const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2)};
const patch=(base,edge)=>decalMat(128,192,g=>{g.beginPath();[[10,8],[64,4],[118,12],[122,96],[114,184],[60,188],[8,180],[5,90]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+R_(-4,4),y+R_(-4,4)));g.closePath();g.fillStyle=base;g.fill();g.save();g.clip();speck(g,128,192,1100,'#ffffff22',2);speck(g,128,192,900,'#00000044',3);g.restore();g.strokeStyle=edge;g.lineWidth=4;g.stroke()});
const crack=decalMat(256,256,g=>{g.strokeStyle='#141517dd';const walk=(x,y,a,n,w)=>{for(let j=0;j<n;j++){g.lineWidth=w*(1-j/n)+.6;g.beginPath();g.moveTo(x,y);a+=R_(-.8,.8);x+=Math.cos(a)*14;y+=Math.sin(a)*14;g.lineTo(x,y);g.stroke();if(w>2&&Math.random()<.3)walk(x,y,a+(Math.random()<.5?-1.1:1.1),n>>1,w*.6)}};for(let i=0;i<3;i++)walk(R_(90,166),R_(90,166),i*2.1+R_(0,1),7,3.5)});
const DECAL=[ // [bahan, lebar min-maks, panjang min-maks, posisi tepi?]
 [patch('#26282cf0','#0e0f11cc'),1,2.6,1.4,4],
 [patch('#77797ad8','#4a4b4dbb'),.9,2,1.2,3],
 [crack,1.8,3.4,2,4.5],
 [decalMat(128,128,g=>{for(let i=0;i<7;i++)blob(g,R_(40,88),R_(40,88),R_(12,34),'#0b0a0c99')}),.7,1.6,1,2.6],
 [decalMat(128,256,g=>{for(let i=0;i<1500;i++){const y=R_(10,246),x=128-Math.abs(R_(-1,1)*R_(0,1))*118*Math.sin(Math.PI*y/256);g.fillStyle=['#b9a178cc','#8f7a58cc','#d0bc94aa'][i%3];g.fillRect(x-4,y,R_(2,5),R_(2,5))}}),1.1,1.9,5,11,true],
 [decalMat(128,512,g=>{for(const x of[34,94]){const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#0000');q.addColorStop(.7,'#0b0b0ccc');q.addColorStop(1,'#0000');g.strokeStyle=q;g.lineWidth=13;g.beginPath();g.moveTo(x,6);g.bezierCurveTo(x+4,170,x-8,340,x+6,506);g.stroke()}}),1.8,2,7,14],
 [decalMat(128,256,g=>{for(let i=0;i<70;i++){g.save();g.translate(R_(10,118),R_(10,246));g.rotate(R_(0,6.3));g.fillStyle=['#8a6a2c','#a9842f','#6f7a2e','#7a4f26'][i%4];g.beginPath();g.ellipse(0,0,R_(4,7),R_(2,3.5),0,0,7);g.fill();g.restore()}}),1,1.8,2.5,5,true]];
function roadDetail(g,k){const z0=k*100;for(let i=0;i<14;i++){const rnd=n=>hash(k*31+i*7+n,i+n*3.7),[mat,w0,w1,l0,l1,edge]=DECAL[(i+Math.floor(rnd(1)*3))%DECAL.length],
 w=w0+rnd(2)*(w1-w0),len=l0+rnd(3)*(l1-l0),side=rnd(4)<.5?-1:1,u=side*(edge?4.35-w/2:.25+w/2+rnd(5)*Math.max(0,3.4-w)),z=z0+i*7+rnd(6)*4,n=Math.max(1,Math.ceil(len/1.5));
 const m=ribbon(z,side<0&&edge?[u+w/2,u,u-w/2]:[u-w/2,u,u+w/2],(q,zz)=>ry(zz)+.008,null,mat,len/n,len),uv=m.geometry.attributes.uv;
 for(let j=0;j<uv.count;j++)uv.setXY(j,(j%3)/2,Math.floor(j/3)/n);m.renderOrder=1;g.add(m)}}
M.trunk.map=barkT;M.trunk.color.set(0xffffff);
const chunks=new Map();
function stream(z){const c=Math.floor(z/100);for(let k=c-1;k<=c+3;k++)if(!chunks.has(k))chunks.set(k,chunk(k));
 for(const[k,g]of chunks)if(k<c-1||k>c+3){S.remove(g);g.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.isMesh)m.geometry.dispose()});chunks.delete(k)}}
// gunung & awan, ikut kamera
const far=new T.Group();S.add(far);
const hash=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),w=g*g*(3-2*g);return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-w)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*w};
const fbm=(x,y,n=5)=>{let s=0,a=.5;for(let k=0;k<n;k++){s+=a*vn(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const haze=k=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,fog:false,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.haze=U.hor;s.uniforms.mist=U.mist;s.fragmentShader='uniform vec3 haze;uniform float mist;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,min(1.,'+k.toFixed(2)+'+mist));\n#include <tonemapping_fragment>')};m.customProgramCacheKey=()=>'haze'+k;return m};
const C3=c=>new T.Color(c),forest=C3(0x1f3d22),field=C3(0x55722f),rock=C3(0x6b5f55),ash=C3(0x8a7d74);
function land(na,nr,fn,mat){const p=[],c=[],ix=[],col=new T.Color();
 for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const[x,y,z,t]=fn(i/na*6.283,j/nr);p.push(x,y,z);const n=fbm(x*.03,z*.03,4);
  col.copy(forest).lerp(field,Math.max(0,Math.min(1,(n-.45)*5*(1-t))));col.lerp(rock,Math.max(0,Math.min(1,(t-.55+(n-.5)*.7)*4)));col.lerp(ash,Math.max(0,Math.min(1,(t-.82)*7)));col.multiplyScalar(.7+fbm(x*.11,z*.11,3)*.7);c.push(col.r,col.g,col.b)}
 for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const q=j*(na+1)+i,d=q+na+1;ix.push(q,q+1,d,q+1,d+1,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();far.add(new T.Mesh(g,mat))}
// perbukitan berlapis
for(const[r0,w,hh,hz,seed]of[[430,150,95,.22,3],[590,180,170,.42,11]])land(240,18,(a,t)=>{const r=r0+t*w,x=Math.sin(a)*r,z=Math.cos(a)*r,prof=Math.pow(Math.sin(t*Math.PI),1.3),peak=fbm(Math.sin(a)*4+seed,Math.cos(a)*4+seed),ridge=1-Math.abs(fbm(x*.016+seed,z*.016,4)*2-1);
 const y=hh*prof*(peak*1.3+ridge*.4-.25);return[x,y-25,z,Math.max(0,y/hh-.45)]},haze(hz));
// gunung api
for(const[az,d,H_,R_,hz]of[[.15,850,330,430,.5],[2.3,880,250,380,.62],[4.4,860,290,400,.55]])land(160,44,(a,t)=>{const r=18+t*R_,gul=Math.abs(fbm(Math.cos(a)*9+az,Math.sin(a)*9+t*1.5,4)*2-1),mid=Math.sin(Math.min(1,t*1.4)*Math.PI);
 const e=Math.pow(1-t,1.7),y=H_*e-gul*38*mid+(fbm(a*14,t*14,4)-.5)*26*(1-t*.5)-(t<.02?14:0);return[Math.sin(az)*d+Math.sin(a)*r,y-30,Math.cos(az)*d+Math.cos(a)*r,y/H_]},haze(hz));
const puff=tex(256,128,g=>{for(let i=0;i<70;i++){const x=55+Math.random()*146,y=52+Math.random()*30,q=14+Math.random()*30,d=g.createRadialGradient(x,y,0,x,y,q);d.addColorStop(0,'#ffffff55');d.addColorStop(1,'#ffffff00');g.fillStyle=d;g.fillRect(x-q,y-q,q*2,q*2)}},1);
const cloudM=new T.SpriteMaterial({map:puff,fog:false,transparent:true,depthWrite:false});
for(let i=0;i<46;i++){const m=new T.Sprite(cloudM),a=i*2.4;m.position.set(Math.sin(a)*700,150+(i*53)%230,Math.cos(a)*700);m.scale.set(230+(i*29)%180,80+(i*17)%55,1);far.add(m)}
const sp=[];for(let i=0;i<900;i++){const a=Math.random()*6.283,e=.08+Math.random()*1.45;sp.push(Math.cos(a)*Math.cos(e)*1000,Math.sin(e)*1000,Math.sin(a)*Math.cos(e)*1000)}
const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(sp,3)),new T.PointsMaterial({size:1.6,sizeAttenuation:false,fog:false}));far.add(stars,sky);
// mobil
const dec=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const car=new T.Group(),model=new T.Group(),holder=new T.Group();car.rotation.order='YXZ';S.add(car);car.add(holder);holder.add(model);
holder.rotation.y=Math.PI;holder.scale.setScalar(.01);model.position.set(8.2,.6,-30);
const paint={body:[0xd9dde1,.55],kaca:[0x274250,.9,.28],kaca_lampu:[0xddeeff,.9,.3],lampu:[0xfff6d0,.6],lampu_merah:[0xb3121b,.4],ban:[0x17181a,0],velg:[0xbfc3c8,.7],karet:[0x1b1c1e,0],metal:[0xc4c8cc,.8]};
const parts={},bodyM=[];
// lensa lampu depan menyala dari dalam: DRL di lensa atas, lampu utama di lensa bawah
const uDrl={value:0},uUtama={value:0};
const lensa=(m,kuat)=>{m.onBeforeCompile=sh=>{sh.uniforms.uDrl=uDrl;sh.uniforms.uUtama=uUtama;
 sh.vertexShader='varying vec3 vLensa;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLensa=position;');
 sh.fragmentShader='uniform float uDrl,uUtama;varying vec3 vLensa;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vLensa.z<-70.0)totalEmissiveRadiance+=vec3(1.0,0.93,0.78)*'+kuat+'*(vLensa.y>25.0&&vLensa.y<85.4?uUtama:uDrl);')};m.customProgramCacheKey=()=>'lensa'+kuat};
for(const d of CAR.g){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(dec(d.p,d.w==2?Int16Array:Int32Array),v=>v/100),3));
 geo.setAttribute('normal',new T.BufferAttribute(dec(d.n,Int8Array),3,true));geo.setIndex(new T.BufferAttribute(dec(d.i,Uint32Array),1));
 const q=paint[d.mat],c=CAR.cols[d.mat];
 const mat=new (d.mat=='body'?T.MeshPhysicalMaterial:T.MeshStandardMaterial)({color:q?q[0]:new T.Color(c[0]/255,c[1]/255,c[2]/255).convertSRGBToLinear(),metalness:d.mat=='body'?.45:d.mat=='velg'||d.mat=='metal'?.9:0,roughness:q?.[1]?.3:.75,...(d.mat=='body'&&{clearcoat:1,clearcoatRoughness:.08}),forceSinglePass:true,side:T.DoubleSide,transparent:!!q?.[2],opacity:q?.[2]??1,depthWrite:!q?.[2]});
 const me=new T.Mesh(geo,mat);if(d.mat=='body')bodyM.push(mat);if(d.mat=='lampu')lensa(mat,'1.6');if(d.mat=='kaca_lampu')lensa(mat,'0.9');me.castShadow=!q?.[2]&&d.part=='body'&&['body','karet','metal','lampu','lampu_merah'].includes(d.mat);me.receiveShadow=true;(parts[d.part]??=[]).push(me)}
const wheels=[];let steerW;
for(const[n,ms]of Object.entries(parts)){if(n=='body'){model.add(...ms);continue}
 const box=new T.Box3();ms.forEach(m=>{m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox)});const c=box.getCenter(new T.Vector3());
 const piv=new T.Group(),spin=new T.Group();piv.position.copy(c);piv.add(spin);ms.forEach(m=>{m.position.copy(c).negate();spin.add(m)});model.add(piv);
 if(n.startsWith('ban_'))wheels.push({piv,spin,front:n.includes('depan')});else steerW=spin}

// ikon
const icon=p=>`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#161616"/><circle cx="50" cy="50" r="41" fill="none" stroke="#fff" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${p}</g></svg>`;
const SUN='<circle cx="50" cy="50" r="12" fill="#fff"/><path d="M50 22v7M50 71v7M22 50h7M71 50h7M30 30l5 5M65 65l5 5M30 70l5-5M65 35l5-5"/>',MOON='<path fill="#fff" d="M58 25A26 26 0 1 0 75 62A22 22 0 0 1 58 25Z"/>';
const lampI=y=>`<path d="M50 32Q76 32 76 50T50 68Z"/><path d="M24 36l17 ${y}M24 50l17 ${y}M24 64l17 ${y}"/>`;
const ICON={cam:'<path d="M24 37h13l5-8h16l5 8h13v34H24Z"/><circle cx="50" cy="53" r="10"/>',
auto:'<circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="5" fill="#fff"/><path d="M27 47l18 3M73 47l-18 3M50 56v17"/>',
snd:'<path fill="#fff" d="M27 42h11l15-13v42L38 58H27Z"/><path d="M63 39q9 11 0 22M71 31q15 19 0 38"/>',
hz:'<path d="M50 26L76 70H24Z"/><path d="M50 43v11M50 62v1"/>',
sl:'<path fill="#fff" d="M22 50L48 27v13h28v20H48v13Z"/>',sr:'<path fill="#fff" d="M78 50L52 27v13H24v20h28v13Z"/>',
kota:'<path d="M43 40q14 0 14 10T43 60ZM66 40l10-6M66 50h11M66 60l10 6M34 40l-10-6M34 50H23M34 60l-10 6"/>',
dekat:'<path d="M50 30Q78 30 78 50T50 70Z"/><path d="M41 34L23 43M41 47L23 56M41 60L23 69"/>',jauh:lampI(0),
ccm:'<path d="M32 50h36"/>',ccp:'<path d="M32 50h36M50 32v36"/>',
ccb:'<path d="M26 64A27 27 0 1 1 74 64M50 56L64 40"/><circle cx="50" cy="56" r="5" fill="#fff"/>'};
for(const k in ICON)$('#'+k).innerHTML=icon(ICON[k]);
$('#rad').innerHTML=icon('<path d="M26 42h48v30H26ZM32 42l30-16"/><circle cx="40" cy="57" r="7"/><path d="M57 52h9M57 62h9"/>');
$('#zm').innerHTML=icon('<circle cx="45" cy="45" r="17"/><path d="M58 58l14 14M37 45h16M45 37v16"/>');
$('#mob').innerHTML=icon('<path d="M27 62V52l8-15h30l8 15v10ZM30 52h40M34 62v8M66 62v8"/>');$('#wip').innerHTML=icon('<path d="M23 48Q50 24 77 48M50 70L33 40M28 70h44"/>');
// antena shark fin di atap belakang (ikut warna bodi)
{const f=new T.Shape();f.moveTo(.13,0);f.quadraticCurveTo(.02,.035,-.075,.105);f.quadraticCurveTo(-.105,.118,-.11,.09);f.lineTo(-.095,0);f.closePath();
 const geo=new T.ExtrudeGeometry(f,{depth:.02,bevelEnabled:true,bevelThickness:.014,bevelSize:.008,bevelSegments:4,curveSegments:16}).translate(0,0,-.01).rotateY(-Math.PI/2);
 const fm=new T.MeshPhysicalMaterial({color:paint.body[0],metalness:.45,roughness:.3,clearcoat:1,clearcoatRoughness:.08});bodyM.push(fm);
 const fin=new T.Mesh(geo,fm);fin.position.set(0,1.729,-1.55);fin.castShadow=true;car.add(fin)}
// warna, plat, wiper
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};
const COL=[['Putih',0xd9dde1],['Silver',0x9aa0a6],['Hitam',0x0c0d10],['Abu-abu',0x4a4f55],['Merah',0xa30f18],['Biru',0x14408f],['Hijau',0x1d5b3a],['Kuning',0xe0a80c]];
const paintCar=i=>{window.catLain?.(COL[i][1]);document.body.style.setProperty('--cat','#'+COL[i][1].toString(16).padStart(6,'0'));bodyM.forEach(m=>m.color.setHex(COL[i][1]));[...$('#sw').children].forEach((b,j)=>b.classList?.toggle('on',i==j));store('warna',i)};
COL.forEach(([n,c],i)=>{const b=document.createElement('button');b.style.background='#'+c.toString(16).padStart(6,'0');b.title=n;b.setAttribute('aria-label',n);b.onclick=()=>paintCar(i);$('#sw').append(b)});
paintCar(+store('warna')||0);
const pc=document.createElement('canvas');pc.width=430;pc.height=135;const pt=new T.CanvasTexture(pc);pt.encoding=T.sRGBEncoding;pt.anisotropy=8;
function plate(s){const g=pc.getContext('2d');g.fillStyle='#f4f4f4';g.fillRect(0,0,430,135);g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(9,9,412,117);g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.font='900 84px "Arial Black",Arial,sans-serif';g.strokeStyle='#000';g.lineWidth=3.5;g.lineJoin='round';g.fillStyle='#000';g.strokeText(s,215,60,388);g.fillText(s,215,60,388);g.font='900 23px Arial,sans-serif';g.fillText('12 · 31',215,110);pt.needsUpdate=true}
const plM=new T.MeshStandardMaterial({map:pt,emissive:0xffffff,emissiveMap:pt,emissiveIntensity:.18,roughness:.5});
for(const[y,z,ry_]of[[.55,2.305,0],[.98,-2.285,Math.PI]]){const m=new T.Mesh(new T.PlaneGeometry(.52,.163),plM);m.position.set(0,y,z);m.rotation.y=ry_;car.add(m)}
$('#plat').value=store('plat')||'N 1234 XP';plate($('#plat').value);
$('#plat').oninput=e=>{const s=e.target.value.toUpperCase();plate(s);store('plat',s)};
for(const n of['keydown','keyup','pointerdown'])$('#panel').addEventListener?.(n,e=>e.stopPropagation());
$('#mob').onclick=()=>{const p=$('#panel');p.hidden=!p.hidden;if(!p.hidden)$('#radio').hidden=true;$('#mob').classList.toggle('on',!p.hidden)};
const blackM=new T.MeshStandardMaterial({color:0x0b0b0c,roughness:.6});
const GY=[1.12,1.17,1.25,1.35,1.45,1.55,1.65],GZ=[1.45,1.415,1.33,1.15,.95,.74,.52];
const glassZ=(x,y)=>{let i=0;while(i<5&&y>GY[i+1])i++;return GZ[i]+(GZ[i+1]-GZ[i])*(y-GY[i])/(GY[i+1]-GY[i])-Math.max(0,Math.min(.3,(y-1.17)*.9))*x*x};
const segG=new T.BoxGeometry(1,1,1),X1=new T.Vector3(1,0,0),pa=new T.Vector3(),pb=new T.Vector3();
// sopir (kanan mobil) bilah 26 inci, penumpang 16 inci
const wipers=[[-.62,.76,.66],[.02,.56,.41]].map(([px,len,blade])=>({px,len,blade,seg:Array.from({length:10},()=>{const m=new T.Mesh(segG,blackM);car.add(m);return m})}));
let wlen=+store('wiper')||1;
function poseWipers(a){for(const w of wipers){const L_=w.len*wlen,a0=L_-w.blade*wlen,mid=a0+w.blade*wlen/2,pt_=(u,v)=>{const x=w.px+Math.cos(a)*u,y=1.17+Math.sin(a)*u*.5;v.set(x,y,glassZ(x,y)+.024)};
 w.seg.forEach((m,i)=>{const arm=i<3,u0=arm?mid*i/3:a0+(L_-a0)*(i-3)/7,u1=arm?mid*(i+1)/3:a0+(L_-a0)*(i-2)/7;pt_(u0,pa);pt_(u1,pb);if(arm){pa.z+=.012;pb.z+=.012}const d=pb.sub(pa),n=d.length(),t=arm?.013:.027;m.position.copy(pa).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(X1,d.normalize());m.scale.set(n*1.04,t,t*.6)})}}
// wiper belakang: tinggi permukaan kaca diukur sekali saat dimuat
car.updateMatrixWorld(true);
const rearZ=(()=>{const glass=(parts.body||[]).filter(m=>m.material.transparent),rc_=new T.Raycaster(),o=new T.Vector3(),d=new T.Vector3(0,0,1),tab=[];
 for(let i=0;i<=24;i++){tab[i]=[];for(let j=0;j<=18;j++){o.set(-.6+i*.05,1.3+j*.02,-4);rc_.set(o,d);const hit=rc_.intersectObjects(glass)[0];tab[i][j]=hit&&hit.point.z<-1.6?hit.point.z:null}}
 for(const col of tab){for(let j=1;j<=18;j++)col[j]??=col[j-1];for(let j=17;j>=0;j--)col[j]??=col[j+1]}
 return(x,y)=>{const i=Math.max(0,Math.min(23.999,(x+.6)/.05)),j=Math.max(0,Math.min(17.999,(y-1.3)/.02)),a=i|0,b=j|0,u=i-a,w=j-b,g=(p,q)=>tab[p][q]??-2.2;
  return(g(a,b)*(1-u)+g(a+1,b)*u)*(1-w)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*w}})();
const rear=Array.from({length:10},()=>{const m=new T.Mesh(segG,blackM);car.add(m);return m});
{const hub=new T.Mesh(new T.SphereGeometry(.028,12,8),blackM);hub.position.set(.04,1.335,rearZ(.04,1.335)-.02);car.add(hub)}
function poseRear(a){const pt_=(u,v)=>{const x=.04-Math.cos(a)*u,y=1.335+Math.sin(a)*u*.5;v.set(x,y,rearZ(x,y)-.022)};
 rear.forEach((m,i)=>{const arm=i<3,u0=arm?.32*i/3:.14+.36*(i-3)/7,u1=arm?.32*(i+1)/3:.14+.36*(i-2)/7;pt_(u0,pa);pt_(u1,pb);if(arm){pa.z-=.012;pb.z-=.012}const d=pb.sub(pa),n=d.length(),t=arm?.013:.024;m.position.copy(pa).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(X1,d.normalize());m.scale.set(n*1.04,t,t*.6)})}
poseWipers(0);poseRear(.08);
$('#wlen').value=wlen*100;$('#wlen').oninput=e=>{wlen=e.target.value/100;store('wiper',wlen);poseWipers(0)};
let wiping=false,wt=0;
const setWipe=v=>{wiping=v;$('#wip').classList.toggle('on',v)};$('#wip').onclick=()=>setWipe(!wiping);
addEventListener('keydown',e=>{if(e.code=='KeyV'&&!e.repeat)setWipe(!wiping)});
// radio: musik dibuat langsung di game, atau file dari perangkat
let ra,rg_,timer,src,next=0,step=0,station=-1;
const ST=[['Gamelan desa',.27],['Santai sore',.36],['Petikan pagi',.22]];
function note(f,at,len,vol,type='sine'){const o=ra.createOscillator(),g=ra.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g).connect(rg_);o.start(at);o.stop(at+len+.05)}
const hz=s=>220*Math.pow(2,s/12);
function play(at,n){if(station==0){const sl=[0,2.4,4.8,7.2,9.6,12,14.4,16.8],f=hz(sl[[0,2,3,4,3,2,1,2,5,4,3,4,6,5,4,2][n%16]]+3);note(f,at,1.3,.2);note(f*2.76,at,.35,.04);if(n%8==0)note(hz(-21),at,2.6,.35);if(n%2)note(hz(sl[n%5]+15),at,.5,.06)}
 else if(station==1){const ch=[[0,4,7,11],[-3,0,4,7],[5,9,12,16],[7,11,14,17]][(n>>3)%4];if(n%8==0){ch.forEach(s=>note(hz(s),at,2.8,.07,'triangle'));note(hz(ch[0]-12),at,2.4,.2)}if(n%2==0&&Math.random()<.6)note(hz(ch[Math.random()*4|0]+12),at,.9,.09)}
 else{const root=[0,-5,-3,-7][(n>>3)%4],arp=[0,7,12,16,19,16,12,7][n%8];note(hz(root+arp),at,.6,.13,'triangle');if(n%8==0)note(hz(root-12),at,1.6,.2)}}
let net=null,netBtn=null,netList=[],netReq=0;
function stopNet(){netReq++;if(net){net.onplaying=net.onerror=net.onwaiting=null;net.pause();net.removeAttribute('src');net.load();net=null}netBtn?.classList.remove('on');netBtn=null}
function playNet(url,name,btn){radio(-1);netBtn=btn;btn?.classList.add('on');$('#rad').classList.add('on');$('#now').textContent='Menyambung: '+name;
 const a=net=new Audio(),gagal=()=>{if(a===net)$('#now').textContent='Siaran tidak bisa diputar. Coba stasiun lain.'};
 a.volume=$('#vol').value/100;a.onplaying=()=>{if(a===net)$('#now').textContent='Memutar: '+name};a.onwaiting=()=>{if(a===net)$('#now').textContent='Menunggu sinyal: '+name};a.onerror=gagal;a.src=url;a.play().catch(gagal)}
function showNet(){const q=$('#cari').value.toLowerCase(),box=$('#online');box.textContent='';netBtn=null;
 for(const r of netList.filter(r=>r.name.toLowerCase().includes(q))){const b=document.createElement('button');b.textContent=r.name;b.onclick=()=>playNet(r.url,r.name,b);if(net&&net.src==r.url){b.className='on';netBtn=b}box.append(b)}}
let loading=false;
async function loadNet(){if(loading)return;loading=true;$('#online').textContent='Mengambil daftar radio Indonesia...';
 const hls=new Audio().canPlayType('application/vnd.apple.mpegurl');
 for(const h_ of['de1','fi1','all']){try{const c=new AbortController(),to=setTimeout(()=>c.abort(),8000);
  const res=await fetch('https://'+h_+'.api.radio-browser.info/json/stations/search?countrycode=ID&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=80',{signal:c.signal});
  const j=await res.json();clearTimeout(to);const seen=new Set();
  netList=j.filter(r=>r.url_resolved?.startsWith('https:')&&(hls||!r.hls)).map(r=>({name:r.name.trim(),url:r.url_resolved})).filter(r=>r.name&&!seen.has(r.url)&&seen.add(r.url));
  if(netList.length){showNet();loading=false;return}}catch(e){}}
 loading=false;$('#online').textContent='Daftar gagal dimuat. Periksa internet, lalu tekan Muat ulang.'}
$('#load').onclick=loadNet;$('#cari').oninput=showNet;
$('#playurl').onclick=()=>{const u=$('#url').value.trim();if(u.startsWith('https://'))playNet(u,'alamat sendiri');else $('#now').textContent='Alamat harus diawali https://'};
function radio(i){stopNet();if(!ra){ra=new AudioContext();rg_=ra.createGain();rg_.connect(ra.destination)}ra.resume();rg_.gain.value=$('#vol').value/100;
 clearInterval(timer);try{src?.stop()}catch(e){}src=null;station=i;step=0;next=ra.currentTime+.1;
 [...$('#stations').children].forEach((b,j)=>b.classList?.toggle('on',i==j));$('#rad').classList.toggle('on',i>=0);$('#now').textContent=i<0?'':i<3?'Memutar: '+ST[i][0]:'Memutar lagu Anda';
 if(i>=0&&i<3)timer=setInterval(()=>{if(next<ra.currentTime)next=ra.currentTime;while(next<ra.currentTime+1.2){play(next,step++);next+=ST[i][1]}},200)}
$('#vol').oninput=e=>{if(rg_)rg_.gain.value=e.target.value/100;if(net)net.volume=e.target.value/100};
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;radio(3);try{const buf=await ra.decodeAudioData(await f.arrayBuffer());if(station!=3)return;try{src?.stop()}catch(x){}src=ra.createBufferSource();src.buffer=buf;src.loop=true;src.connect(rg_);src.start();$('#now').textContent='Memutar: '+f.name}catch(x){$('#now').textContent='File ini tidak bisa diputar. Coba MP3 atau WAV lain.'}};
{const b=document.createElement('button');b.textContent='Matikan radio';b.onclick=()=>radio(-1);$('#stations').append(b)}
for(const n of['keydown','keyup','pointerdown'])$('#radio').addEventListener?.(n,e=>e.stopPropagation());
$('#rad').onclick=()=>{const p=$('#radio');p.hidden=!p.hidden;if(!p.hidden&&!netList.length)loadNet();if(!p.hidden)$('#panel').hidden=true};
// cruise control
let cc=0;
const paintCC=()=>$('#ccb').classList.toggle('on',cc>0);
let ccTolak=0,gigi='D',parkir=false,bbm=100;
const toggleCC=()=>{if(cc)cc=0;else if(eng&&!parkir&&(gigi=='D'||gigi=='S')&&v*3.6>=29.5)cc=Math.min(180,Math.max(30,Math.round(v*3.6/5)*5));else ccTolak=performance.now()+1500;paintCC()};
const stepCC=d=>{if(cc){cc=Math.max(20,Math.min(180,cc+d));paintCC()}};
$('#ccb').onclick=toggleCC;$('#ccm').onclick=()=>stepCC(-5);$('#ccp').onclick=()=>stepCC(5);
addEventListener('keydown',e=>{if(e.code=='KeyK'&&!e.repeat)toggleCC();if(e.code=='Minus')stepCC(-5);if(e.code=='Equal')stepCC(5)});
// jarak kamera
let kj=(+store('cjar')||100)/100,kt=(+store('ctin')||100)/100;
const setCam=(j,t_)=>{kj=Math.max(.6,Math.min(2.3,j));kt=Math.max(.45,Math.min(2.2,t_));$('#cjar').value=Math.round(kj*100);$('#ctin').value=Math.round(kt*100);store('cjar',Math.round(kj*100));store('ctin',Math.round(kt*100))};
setCam(kj,kt);
$('#cjar').oninput=e=>setCam(e.target.value/100,kt);$('#ctin').oninput=e=>setCam(kj,e.target.value/100);$('#creset').onclick=()=>setCam(1,1);
$('#zoom').addEventListener?.('pointerdown',e=>e.stopPropagation());
$('#zm').onclick=()=>{const p=$('#zoom');p.hidden=!p.hidden;$('#zm').classList.toggle('on',!p.hidden);if(!p.hidden){$('#panel').hidden=$('#radio').hidden=true;if(cab)setKamera(0)}};
addEventListener('wheel',e=>setCam(kj*(e.deltaY>0?1.08:.93),kt),{passive:true});
// spidometer & gps
const sg=$('#spd').getContext('2d'),mg=$('#map').getContext('2d');sg.scale(2,2);mg.scale(2,2);
function gauge(g,cx,cy,r,val,max,step,big,unit,ac){const a=n=>Math.PI*(5/6+4/3*Math.max(0,Math.min(max,n))/max),line=(c,w,f,t,R_=r)=>{g.beginPath();g.arc(cx,cy,R_,f,t);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 g.textAlign='center';g.textBaseline='middle';g.lineCap='round';
 const face=g.createRadialGradient(cx,cy,r*.1,cx,cy,r*1.12);face.addColorStop(0,'#232a36f2');face.addColorStop(1,'#07090df2');g.beginPath();g.arc(cx,cy,r*1.12,0,7);g.fillStyle=face;g.fill();line('#8b93a5',1.5,0,7,r*1.11);
 line('#ffffff1f',r*.11,a(0),a(max));line('#ff3b3066',r*.11,a(max*.82),a(max));
 const grad=g.createLinearGradient(cx-r,cy,cx+r,cy);grad.addColorStop(0,ac);grad.addColorStop(.6,'#b45cff');grad.addColorStop(1,'#ff3b30');
 if(val>0){g.globalAlpha=.25;line(grad,r*.24,a(0),a(val));g.globalAlpha=1;line(grad,r*.11,a(0),a(val))}
 g.lineCap='butt';g.fillStyle='#cfd6e4';g.font=`700 ${r*.12}px system-ui`;
 for(let n=0,i=0;n<=max+.01;n+=step/2,i++){const q=a(n),c=Math.cos(q),sn=Math.sin(q),big_=i%2==0;g.beginPath();g.moveTo(cx+c*r*.9,cy+sn*r*.9);g.lineTo(cx+c*r*(big_?.8:.85),cy+sn*r*(big_?.8:.85));g.strokeStyle=big_?'#fff':'#ffffff66';g.lineWidth=big_?r*.025:r*.012;g.stroke();if(big_)g.fillText(n,cx+c*r*.66,cy+sn*r*.66)}
 const q=a(val),c=Math.cos(q),sn=Math.sin(q);g.beginPath();g.moveTo(cx+c*r*.5,cy+sn*r*.5);g.lineTo(cx+c*r*.98,cy+sn*r*.98);g.strokeStyle='#fff';g.lineWidth=r*.04;g.stroke();
 g.fillStyle='#fff';g.font=`italic 900 ${r*.4}px system-ui`;g.fillText(big,cx,cy+r*.02);g.fillStyle=ac;g.font=`700 ${r*.13}px system-ui`;g.fillText(unit,cx,cy+r*.29)}
const gear=k=>k<1?'P':'D'+Math.min(5,1+Math.floor(k/25));
function dash(kmh){const g=sg,t=(s,x,y,f,c)=>{g.font=f+' system-ui,sans-serif';g.fillStyle=c;g.fillText(s,x,y)},
 garis=(x0,y0,x1,y1,c,w)=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.strokeStyle=c;g.lineWidth=w;g.stroke()},
 kotak=(x,y,w,h_,r_,c)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h_,r_):g.rect(x,y,w,h_);g.fillStyle=c;g.fill()};
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,500,146);g.textAlign='center';g.textBaseline='middle';g.lineCap='butt';
 kotak(2,2,496,142,71,'#8b9096');kotak(6,6,488,134,67,'#17181bf5');
 const cx=96,cy=76,a=n=>Math.PI*(.75+1.5*Math.max(0,Math.min(180,n))/180),pt=(n,r_)=>[cx+Math.cos(a(n))*r_,cy+Math.sin(a(n))*r_];
 g.beginPath();g.arc(cx,cy,64,a(0),a(180));g.strokeStyle='#e8eaed';g.lineWidth=3;g.stroke();g.beginPath();g.arc(cx,cy,64,a(140),a(180));g.strokeStyle='#e5322d';g.lineWidth=4;g.stroke();
 for(let n=0;n<=180;n+=10){const big=n%30==0;garis(...pt(n,61),...pt(n,big?52:56),'#fff',big?2.5:1);if(big)t(n,...pt(n,40),'700 11px','#fff')}
 garis(cx,cy,...pt(kmh,54),'#ff2d20',4);g.beginPath();g.arc(cx,cy,9,0,7);g.fillStyle='#3a3d42';g.fill();
 t(Math.round(kmh),260,54,'800 46px','#fff');if(cc||performance.now()<ccTolak)t(cc?'CC '+cc:'CC ≥ 30',260,86,'700 13px','#4dff6a');
 garis(338,24,338,98,'#ffffff44',1.5);
 const aktif=parkir||!eng?'P':gigi;t(aktif,412,52,'800 48px','#35e04a');
 [...'PRNDS'].forEach((c,i)=>t(c,376+i*18,92,'700 16px',c==aktif?'#35e04a':'#e8eaed'));
 g.strokeStyle=g.fillStyle='#fff';g.lineWidth=2.5;g.strokeRect(172,108,13,22);g.fillRect(175,112,7,6);garis(169,131,188,131,'#fff',2.5);garis(186,116,193,122,'#fff',2);garis(193,122,193,128,'#fff',2);
 kotak(202,111,240,18,6,'#050607');for(let i=0;i<8;i++)if(bbm>i*12.5)kotak(206+i*29.3,114,26,12,2,bbm<20?'#ff4a3d':'#ffd21f')}
function gps(x,z,h){const g=mg,s=Math.sin(h),c=Math.cos(h),pt=(px,pz)=>{const dx=px-x,dz=pz-z;return[70-(dx*c-dz*s)*.6,66-(dx*s+dz*c)*.6]};
 g.fillStyle='#2f5a2c';g.fillRect(0,0,140,104);g.beginPath();for(let d=-90;d<=190;d+=6)g.lineTo(...pt(rx(z+d),z+d));
 g.lineJoin='round';g.strokeStyle='#1d2b1c';g.lineWidth=9;g.stroke();g.strokeStyle='#e8eaed';g.lineWidth=5;g.stroke();
 g.fillStyle='#1e90ff';g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(70,56);g.lineTo(82,82);g.lineTo(70,76);g.lineTo(58,82);g.closePath();g.fill();g.stroke();
 const nx=70+Math.sin(h)*56,ny=52-Math.cos(h)*38;g.fillStyle='#17181b';g.beginPath();g.arc(nx,ny,10,0,7);g.fill();g.fillStyle='#fff';g.font='800 14px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('N',nx,ny+1)}
// lampu
const gc=document.createElement('canvas');gc.width=gc.height=64;{const x=gc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.2,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)}
const glowT=new T.CanvasTexture(gc);
const glow=(c,x,y,z,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.set(x,y,z);m.scale.setScalar(s);m.visible=false;car.add(m);return m};
const pair=(c,x,y,z,s)=>[glow(c,x,y,z,s),glow(c,-x,y,z,s)];
const gKota=[...pair(0xdfeaff,.7,.98,2.06,.14),...pair(0xff2010,.66,1.3,-2.29,.28)],gDekat=pair(0xfff0c8,.79,.75,2.14,.36),gJauh=pair(0xe4efff,.76,.66,2.08,.7),
gRem=[...pair(0xff1500,.66,1.34,-2.32,.75),glow(0xff1500,0,1.62,-2.2,.3)],seinL=[glow(0xff9000,.86,.92,2.12,.55),glow(0xff9000,.84,1.18,-2.3,.55),glow(0xff9000,1.08,1.16,.95,.25)],seinR=[glow(0xff9000,-.86,.92,2.12,.55),glow(0xff9000,-.84,1.18,-2.3,.55),glow(0xff9000,-1.08,1.16,.95,.25)];
const beam=new T.SpotLight(0xfff0d0,0,45,.55,.6,1),tail=new T.PointLight(0xff1500,0,9);beam.position.set(0,.74,2.2);beam.target.position.set(0,0,14);tail.position.set(0,1,-2.8);car.add(beam,beam.target,tail);
const on={kota:false,dekat:false,jauh:false};let sein=0,blinkPrev=false,eng=false,engAt=0;
const autoLamp=()=>{on.kota=on.dekat=eng&&(tod==1||tod==2||wx>0);on.jauh=false;paintBtn()};
const paintBtn=()=>{for(const k in on)$('#'+k).classList.toggle('on',on[k]);$('#sl').classList.toggle('on',sein==1);$('#sr').classList.toggle('on',sein==-1);$('#hz').classList.toggle('on',sein==2)};
const lamp=k=>{on[k]=!on[k];if(k=='dekat'&&on.dekat)on.kota=true;if(k=='kota'&&!on.kota)on.dekat=false;paintBtn()};
for(const k in on)$('#'+k).onclick=()=>lamp(k);
let sudahBelok=false;const turn=n=>{sein=sein==n?0:n;sudahBelok=false;paintBtn()};$('#sl').onclick=()=>turn(1);$('#sr').onclick=()=>turn(-1);$('#hz').onclick=()=>turn(2);
// waktu
const TIME=[['siang',0x2f73c4,0xbcd9ec,0xfff2d6,[-.45,.75,.35],2.1,.45,1,0],['senja',0x34477e,0xf29a62,0xffa040,[.25,.13,.96],1.3,.3,.95,1],['malam',0x02050f,0x101a30,0x9fb4e0,[-.3,.55,.78],.18,.1,.9,2.2],['pagi',0x5b8fd0,0xf6d9c0,0xffe0b0,[.6,.3,.5],1.5,.45,.95,0]];
const pm=new T.PMREMGenerator(R),dir=new T.Vector3();let tod=0,env;
const WX=[['cerah',1,0,90,560,.8,0],['mendung',.25,.75,70,430,1,.12],['hujan',.15,.85,30,250,1,.28],['berkabut',.3,.75,6,120,.6,.6]];let wx=0;
const RN=4200,drop=Array.from({length:RN},()=>[Math.random()*36,Math.random()*16,Math.random()*36,.75+Math.random()*.5]),rp=new Float32Array(RN*6),rc=new Float32Array(RN*8);
for(let i=0;i<RN;i++){const a=.12+Math.random()*.3;rc.set([.75,.82,.9,a,.75,.82,.9,0],i*8)}
const rg=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(rp,3)).setAttribute('color',new T.BufferAttribute(rc,4));
const rain=new T.LineSegments(rg,new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));rain.frustumCulled=false;rain.visible=false;S.add(rain);
// percikan di aspal
const SN=260,sd=Array.from({length:SN},()=>({t:Math.random(),u:0,z:0})),sv=new Float32Array(SN*3);
const sc_=document.createElement('canvas');sc_.width=sc_.height=64;{const g=sc_.getContext('2d');g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.ellipse(32,32,26,9,0,0,6.29);g.stroke()}
const splash=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(sv,3)),new T.PointsMaterial({map:new T.CanvasTexture(sc_),size:.2,color:0xcfdae6,transparent:true,opacity:.35,depthWrite:false}));splash.frustumCulled=false;splash.visible=false;S.add(splash);
let wind=0;
function setTime(i){tod=i;const[n,top,hor,sc,d,si,hi,ex,glowI]=TIME[i];U.top.value.set(top);U.hor.value.set(hor);U.sc.value.set(sc);dir.set(...d).normalize();U.dir.value.copy(dir);
 S.fog.color.set(hor);sun.color.set(sc);sun.intensity=si;hemi.intensity=hi;R.toneMappingExposure=ex;M.win.emissiveIntensity=M.bulb.emissiveIntensity=glowI;stars.visible=i==2;cloudM.color.set(i==2?0x1b2438:i==1?0xffb48a:i==3?0xffe2c4:0xffffff);
 far.children.forEach(m=>{if(m.material&&m.material.flatShading)m.material.emissive.set(hor).multiplyScalar(.18)});
 const[wn,sm,gm,near,fd,co,mist]=WX[wx];for(const q of[U.top,U.hor]){const c=q.value,l=c.r*.3+c.g*.55+c.b*.15;c.lerp(new T.Color(l,l,l*1.08),gm)}U.sc.value.multiplyScalar(1-gm);U.mist.value=mist;
 S.fog.color.copy(U.hor.value);S.fog.near=near;S.fog.far=fd;sun.intensity*=sm;hemi.intensity*=1+gm*.6;cloudM.opacity=co;if(wx)cloudM.color.multiplyScalar(wx==2?.35:.65);stars.visible=i==2&&!wx;
 if(i==3&&!wx){U.mist.value=.2;S.fog.near=40;S.fog.far=420}
 const wet=wx==2;M.road.roughness=wet?.18:.8;M.road.metalness=wet?.45:0;M.road.color.setScalar(wet?.55:1);rain.visible=splash.visible=wet;
 const es=new T.Scene();es.add(new T.Mesh(sky.geometry,sky.material));env?.dispose();env=pm.fromScene(es,0,1,2000);S.environment=env.texture;
 $('#day').innerHTML=icon(i==2?MOON:SUN);$('#day').title='Waktu: '+n;autoLamp()}
const WI=['<circle cx="50" cy="50" r="13" fill="#fff"/><path d="M50 22v8M50 70v8M22 50h8M70 50h8"/>','<path fill="#fff" d="M33 65a12 12 0 0 1 2-24a17 17 0 0 1 32 3a11 11 0 0 1-2 21Z"/>','<path fill="#fff" d="M33 55a11 11 0 0 1 2-22a16 16 0 0 1 31 3a10 10 0 0 1-2 19Z"/><path d="M36 65l-4 10M51 65l-4 10M66 65l-4 10"/>','<path d="M24 36h52M30 50h46M24 64h40"/>'];
const nextWx=()=>{wx=(wx+1)%4;setWipe(wx==2);const d=sun.intensity;setTime(tod);$('#wx').innerHTML=icon(WI[wx]);$('#wx').title='Cuaca: '+WX[wx][0]};
$('#wx').innerHTML=icon(WI[0]);$('#wx').onclick=nextWx;addEventListener('keydown',e=>{if(e.code=='KeyC'&&!e.repeat)nextWx()});
$('#day').onclick=()=>setTime((tod+1)%4);setTime(0);
addEventListener('keydown',e=>{if(e.repeat||e.shiftKey)return;const f={KeyQ:()=>turn(1),KeyE:()=>turn(-1),KeyH:()=>turn(2),KeyL:()=>lamp('dekat'),KeyJ:()=>lamp('jauh'),KeyT:()=>setTime((tod+1)%4)}[e.code];f?.()});
// kokpit: panel spido & head unit
const screen=(w,h,px,py,x,y,z)=>{const c=document.createElement('canvas');c.width=px;c.height=py;const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,toneMapped:false,fog:false}));m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.set(-.21,Math.PI,0);car.add(m);return{g:c.getContext('2d'),tx,m}};
const clu=screen(.29,.118,580,236,-.392,1.057,.916),hu=screen(.168,.092,840,460,.02,1.07,.87);
const cabin=new T.PointLight(0xffffff,0,1.8);cabin.position.set(0,1.45,.45);car.add(cabin);
// warna lampu latar: siang, senja, malam
const THEME=[['#ffffff','#10151c',0,0],['#ffb347','#1a1008',0xff9a40,.45],['#38d9ff','#040914',0x3a7bff,.6],['#ffd27a','#161207',0,0]];
let drawn=0,cluKey='',huKey='';
function cockpit(t,kmh,blink){cabin.intensity=eng&&cab?THEME[tod][3]:0;cabin.color.setHex(THEME[tod][2]);window.lampuHz?.(sein==2);
 if(!cab||t-drawn<66)return;drawn=t;
 const[ac,bg]=THEME[tod],age=(t-engAt)/1000,sweep=eng&&age<1.2?Math.sin(age/1.2*Math.PI):0;
 const ck=[gigi,parkir,tod,eng,Math.round(kmh),(kmh%25).toFixed(0),blink,sein,cc,on.kota,on.jauh,on.dekat,sweep.toFixed(2)].join();
 let g=clu.g;if(ck!=cluKey){cluKey=ck;g.textAlign='center';g.textBaseline='middle';g.fillStyle=eng?bg:'#030405';g.fillRect(0,0,580,236);
 const rpm=kmh<1?.8:1+(kmh%25)/25*2.4+kmh/60,col=ac=='#ffffff'?'#38d9ff':ac;
 if(eng){gauge(g,112,122,102,Math.max(kmh,sweep*200),200,20,Math.round(kmh),'km/jam',col);gauge(g,468,122,102,Math.max(rpm,sweep*8),8,1,rpm.toFixed(1),'x1000 rpm',col)}
 if(eng){const ico=(x,y,txt,c,act)=>{g.fillStyle=act?c:'#333a';g.font='800 24px system-ui';g.fillText(txt,x,y)};
  ico(250,30,'◀','#4dff6a',blink&&(sein==1||sein==2));ico(330,30,'▶','#4dff6a',blink&&(sein==-1||sein==2));
  g.fillStyle='#4dff6a';g.font='800 62px system-ui';g.fillText(parkir?'P':gigi=='D'?'D'+Math.min(5,1+Math.floor(kmh/25)):gigi,290,102);
  ico(250,166,'KOTA','#4dff6a',on.kota);ico(330,166,'JAUH','#3b8cff',on.jauh);ico(290,198,cc?'CRUISE '+cc:'DEKAT','#4dff6a',cc||on.dekat)}
 clu.tx.needsUpdate=true}
 const hk=[tod,wx,eng,age<1.4,$('#km').textContent,$('#now').textContent,Math.floor(t/500)].join();if(hk==huKey)return;huKey=hk;
 g=hu.g;g.setTransform(2,0,0,2,0,0);g.textAlign='left';g.textBaseline='middle';
 const kartu=(x,y,w,h_,r,isi)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h_,r);g.arcTo(x+w,y+h_,x,y+h_,r);g.arcTo(x,y+h_,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fillStyle=isi;g.fill()},
  huruf=(isi,x,y,f_,c,w)=>{g.font=f_+' system-ui,sans-serif';g.fillStyle=c;g.fillText(isi,x,y,w)};
 g.fillStyle='#030405';g.fillRect(0,0,420,230);
 if(eng){const dasar=g.createLinearGradient(0,0,420,230);dasar.addColorStop(0,'#182230');dasar.addColorStop(1,'#0a0e15');g.fillStyle=dasar;g.fillRect(0,0,420,230);
  if(age<1.4){g.textAlign='center';huruf('XPANDER',210,104,'italic 800 44px','#fff');huruf('Selamat jalan',210,146,'500 18px',ac)}
  else{
   // bilah samping
   g.fillStyle='#05080d';g.fillRect(0,0,46,230);g.textAlign='center';
   g.lineWidth=2.5;g.strokeStyle='#cfd8e6';g.lineJoin='round';
   g.beginPath();g.moveTo(23,52);g.lineTo(33,76);g.lineTo(23,70);g.lineTo(13,76);g.closePath();g.fillStyle=ac=='#ffffff'?'#38d9ff':ac;g.fill();
   g.beginPath();g.moveTo(18,126);g.lineTo(18,104);g.lineTo(32,101);g.lineTo(32,122);g.stroke();for(const[x_,y_]of[[15,126],[29,122]]){g.beginPath();g.arc(x_,y_,4,0,7);g.stroke()}
   for(const x_ of[13,25])for(const y_ of[166,178])g.strokeRect(x_,y_,8,8);
   // peta navigasi
   g.save();kartu(52,6,212,218,12,'#22303f');g.clip();g.drawImage($('#map'),49,6,218,218);g.restore();
   kartu(58,12,150,30,9,'#0f7a45ee');g.textAlign='left';huruf('↑  '+(gunung?(arahBalik(z,PUTARAN)?'Probolinggo':'Bromo'):tol?(arahBalik(z,PUTARAN_T)?'Probolinggo':'Banyuwangi'):pantai?'Pesisir':'Desa'),66,28,'700 14px','#fff',136);
   kartu(58,190,96,28,9,'#05080dd9');huruf($('#km').textContent,68,205,'700 14px','#fff',80);
   // musik
   const judul=!bgm.paused?['Before the World Wakes','Rain Streaked Glass','Westbound at Midnight'][bgmI]:($('#now').textContent||'Tidak ada musik');
   kartu(270,6,144,142,12,'#1d2836');const seni=g.createLinearGradient(280,16,340,76);seni.addColorStop(0,'#f08a4b');seni.addColorStop(1,'#1f5a7a');kartu(280,16,60,60,8,seni);
   huruf('♫',298,47,'700 30px','#fff');huruf(!bgm.paused?'BGM':'Radio',348,26,'600 11px','#8fa3bb',60);huruf(judul,280,92,'700 13px','#fff',126);huruf('Lintas Nusantara',280,110,'500 11px','#8fa3bb',126);
   const maju=!bgm.paused&&bgm.duration?bgm.currentTime/bgm.duration:0;kartu(280,126,124,5,2.5,'#3a4759');if(maju>.02)kartu(280,126,124*maju,5,2.5,ac=='#ffffff'?'#38d9ff':ac);
   kartu(270,154,144,70,12,'#1d2836');huruf(TIME[tod][0],282,190,'700 24px','#fff',126);huruf(WX[wx][0],282,214,'500 12px','#8fa3bb',126)}
  // pantulan tipis pada kaca layar
  const kilap=g.createLinearGradient(0,0,260,230);kilap.addColorStop(0,'#ffffff1c');kilap.addColorStop(.42,'#ffffff08');kilap.addColorStop(.43,'#ffffff00');g.fillStyle=kilap;g.fillRect(0,0,420,230)}
 hu.tx.needsUpdate=true}
// start/stop
const startSfx=new Audio('audio/suara1.mp3');startSfx.preload='auto';
// suara mesin 4 silinder: dua rekaman buatan (stasioner & putaran tinggi) yang disilang menurut rpm
function buatMesin(ac,keluar){
 const rekam=(letup,redam,desis)=>{const sr=ac.sampleRate,n=sr*2,buf=ac.createBuffer(1,n,sr),d=buf.getChannelData(0),banyak=letup*2,kuat=[1,.985,.995,.98];
  for(let k=0;k<banyak;k++){const mulai=Math.round((k+(Math.random()-.5)*.004)*n/banyak),a=kuat[k%4]*(.993+Math.random()*.014);let ns=0;
   for(let i=0;i<sr*.09;i++){const t=i/sr,e=Math.exp(-t*redam);ns+=(Math.random()*2-1-ns)*.12;
    d[((mulai+i)%n+n)%n]+=a*e*Math.min(1,t*350)*(.75*Math.sin(6.283*88*t)+.22*Math.sin(6.283*176*t+1)+.03*Math.sin(6.283*352*t+2)+desis*ns)}}
  let puncak=0;for(const q of d)puncak=Math.max(puncak,Math.abs(q));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/puncak*.7)*1.15;return buf},
 saring=ac.createBiquadFilter(),badan=ac.createBiquadFilter(),kompres=ac.createDynamicsCompressor();
 saring.type='lowpass';saring.Q.value=0;saring.frequency.value=700;badan.type='peaking';badan.frequency.value=160;badan.gain.value=3;
 saring.connect(badan).connect(keluar).connect(kompres).connect(ac.destination);
 const lapis=[[rekam(30,32,.04),30],[rekam(90,72,.025),90]].map(([buf,hz])=>{const src=ac.createBufferSource(),g=ac.createGain();src.buffer=buf;src.loop=true;g.gain.value=0;src.connect(g).connect(saring);src.start();return{src,g,hz}});
 let rpm=850,lalu_=ac.currentTime;
 return{buf:lapis.map(l=>l.src.buffer),get rpm(){return rpm},set(target,beban){const t=ac.currentTime,dt=Math.min(.1,t-lalu_);lalu_=t;rpm+=(target-rpm)*(1-Math.exp(-dt*(target>rpm?3.5:2.5)));
  const hz=rpm/30,c=Math.max(0,Math.min(1,(rpm-1300)/1700));
  lapis.forEach((l,i)=>{l.src.playbackRate.setTargetAtTime(hz/l.hz,t,.07);l.g.gain.setTargetAtTime(i?Math.sin(c*1.571):Math.cos(c*1.571),t,.05)});
  saring.frequency.setTargetAtTime(360+rpm*.16+(beban?250:0),t,.18)}}}
// putaran mesin mengikuti kecepatan dan perpindahan gigi
function rpmMesin(kmh,injak){if(kmh<1.5)return injak?2100:850;const batas=[0,22,42,68,98,135,190];let i=1;while(i<6&&kmh>batas[i])i++;
 const lo=batas[i-1],p=Math.max(0,Math.min(1,(kmh-lo)/(batas[i]-lo)));return(i==1?1000+p*2500:1700+p*1900)+(injak?250:-150)}
// suasana tol: empat suara untuk kendaraan terdekat (volume, arah kiri/kanan, efek doppler) dan deru ban
let suasana=null;
function suaraLalu(){if(!au||!osc)return;const t=au.currentTime,hidup=tol&&sound&&!document.hidden&&!paused;
 if(!suasana){if(!hidup)return;
  const n=au.sampleRate*2,nb=au.createBuffer(1,n,au.sampleRate),d=nb.getChannelData(0);let q=0;for(let i=0;i<n;i++){q+=(Math.random()*2-1-q)*.35;d[i]=q}
  const desis=(hz,q_)=>{const src=au.createBufferSource(),f=au.createBiquadFilter();src.buffer=nb;src.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=q_;src.connect(f);src.start(0,Math.random());return f};
  const induk=au.createGain();induk.connect(au.destination);
  const suara=Array.from({length:4},()=>{const src=au.createBufferSource(),lp=au.createBiquadFilter(),ban=au.createGain(),g=au.createGain(),pan=au.createStereoPanner?au.createStereoPanner():au.createGain();
   src.buffer=osc.buf[0];src.loop=true;lp.frequency.value=500;src.connect(lp).connect(g);desis(900,.5).connect(ban).connect(g);g.gain.value=0;g.connect(pan).connect(induk);src.start();return{src,lp,ban,g,pan,a:null}});
  const jalan=au.createGain();jalan.gain.value=0;desis(420,.4).connect(jalan).connect(induk);suasana={induk,suara,jalan}}
 const{induk,suara,jalan}=suasana;induk.gain.setTargetAtTime(hidup?1:0,t,.1);if(!hidup)return;
 jalan.gain.setTargetAtTime(Math.min(.22,v*.0055),t,.3);
 const jarak=a=>Math.hypot(a.z-z,rx(a.z)+a.u-x),dekat=LALU.filter(a=>a.o.visible&&jarak(a)<75).sort((a,b)=>jarak(a)-jarak(b)).slice(0,4);
 for(const s of suara)if(s.a&&!dekat.includes(s.a)){s.g.gain.setTargetAtTime(0,t,.15);s.a=null}
 for(const a of dekat)if(!suara.some(s=>s.a==a)){const s=suara.find(s=>!s.a);if(s){s.a=a;s.g.gain.cancelScheduledValues(t);s.g.gain.setValueAtTime(0,t)}}
 for(const s of suara){const a=s.a;if(!a)continue;const d=jarak(a),besar=a.len>5.5,laju=a.arah>0?a.v:a.vt,
  dekati=((a.z>z?1:-1)*(v-laju*a.arah)),dop=Math.max(.82,Math.min(1.22,1+dekati/220));
  s.src.playbackRate.setTargetAtTime((besar?.8:1.35)*(.7+laju/40)*dop,t,.08);s.lp.frequency.setTargetAtTime(besar?380:650,t,.1);
  s.ban.gain.setTargetAtTime((besar?1.3:.8)*Math.min(1,laju/20),t,.1);s.g.gain.setTargetAtTime((besar?.42:.27)/(1+(d/9)**2),t,.08);
  s.pan.pan?.setTargetAtTime(Math.max(-1,Math.min(1,-(rx(a.z)+a.u-x)/6)),t,.08)}}
for(const n of['play','pause','ended'])startSfx.addEventListener(n,()=>syncBgm());
function starter(){startSfx.currentTime=0;startSfx.play().catch(()=>{})}
const engine=()=>{eng=!eng;engAt=performance.now();$('#engine').classList.toggle('on',eng);$('#engine').setAttribute('aria-pressed',eng);$('#spd').classList.toggle('off',!eng);if(eng){if(!sound&&!muted)$('#snd').click();au?.resume();starter()}else{startSfx.pause();cc=0;paintCC();if(ra||net)radio(-1)}autoLamp()};
$('#engine').onclick=engine;$('#spd').classList.add('off');
addEventListener('keydown',e=>{if(e.code=='KeyI'&&!e.repeat)engine()});
// sentuh head unit untuk membuka radio
const ray=new T.Raycaster();R.domElement.addEventListener('pointerdown',e=>{if(!cab||!eng)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},C);if(ray.intersectObject(hu.m).length)$('#rad').click()});
// tombol
let cab=false,auto=false,au=null,osc,gain,rainG;
// ===== kamera luar bebas + rekam video =====
const orbit={on:false,putar:false,yaw:Math.PI/2,naik:.18,jarak:7.5};
{const kv=R.domElement,jari=new Map();kv.style.touchAction='none';
 const jepit=(v,a,b)=>Math.max(a,Math.min(b,v)),lebar=()=>{const[a,b]=[...jari.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
 kv.addEventListener('pointerdown',e=>{if(!orbit.on)return;kv.setPointerCapture(e.pointerId);jari.set(e.pointerId,[e.clientX,e.clientY])});
 kv.addEventListener('pointermove',e=>{const q=jari.get(e.pointerId);if(!q)return;const lama=jari.size>1?lebar():0,dx=e.clientX-q[0],dy=e.clientY-q[1];jari.set(e.pointerId,[e.clientX,e.clientY]);
  if(jari.size>1)orbit.jarak=jepit(orbit.jarak*lama/Math.max(1,lebar()),3.5,30);else{orbit.yaw-=dx*.008;orbit.naik=jepit(orbit.naik+dy*.006,0,1.45)}});
 for(const n of['pointerup','pointercancel'])kv.addEventListener(n,e=>jari.delete(e.pointerId));
 kv.addEventListener('wheel',e=>{if(orbit.on)orbit.jarak=jepit(orbit.jarak*(1+e.deltaY*.001),3.5,30)},{passive:true});
 const kotak=document.createElement('div');kotak.style.cssText='position:fixed;left:70px;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:6;display:none;gap:6px';document.querySelector('#go').addEventListener('click',()=>kotak.style.display='flex');
 const ikon=d=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
 const IKON_PUTAR=ikon('<path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5"/>'),IKON_REKAM=ikon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" fill="#ff3b30" stroke="none"/>'),IKON_STOP=ikon('<circle cx="12" cy="12" r="9"/><rect x="8.5" y="8.5" width="7" height="7" rx="1" fill="#ff3b30" stroke="none"/>');
 const tombol=(isi,label,aksi)=>{const b=document.createElement('button');b.innerHTML=isi;b.title=label;b.setAttribute('aria-label',label);b.style.cssText='width:46px;height:46px;line-height:0;text-align:center;color:#fff;background:#15181ddd;border:2px solid #b9bcc2;border-radius:12px;padding:0';b.onclick=()=>aksi(b);kotak.append(b);return b};
 let rek=null;
 const letak=()=>{const r=$('#pbtn').getBoundingClientRect();if(r.width){kotak.style.left=r.right+10+'px';kotak.style.top=r.top+(r.height-46)/2+'px'}};addEventListener('resize',()=>setTimeout(letak,200));
 orbit.set=v=>{letak();orbit.on=v;putar.hidden=!v;rekam.hidden=!v&&!rek;snap=true};
 const putar=tombol(IKON_PUTAR,'Putar otomatis',b=>{orbit.putar=!orbit.putar;b.style.borderColor=orbit.putar?'#ffc233':'#b9bcc2'});
 const rekam=tombol(IKON_REKAM,'Rekam video',b=>{if(rek){rek.stop();return}
  if(!window.MediaRecorder||!kv.captureStream){b.textContent='Pakai perekam layar HP';return}
  const jenis=['video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),potong=[],aliran=kv.captureStream(30);
  rek=new MediaRecorder(aliran,{mimeType:jenis,videoBitsPerSecond:8e6});rek.ondataavailable=e=>potong.push(e.data);
  rek.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(potong,{type:jenis}));a.download='LintasNusantara-'+Date.now()+(jenis.includes('mp4')?'.mp4':'.webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);aliran.getTracks().forEach(t=>t.stop());rek=null;b.innerHTML=IKON_REKAM;rekam.hidden=!orbit.on};
  rek.start();b.innerHTML=IKON_STOP});
 putar.hidden=rekam.hidden=true;document.body.append(kotak);orbit.panel=kotak}
const setKamera=m=>{cab=m==1;orbit.set(m==2);$('#cam').classList.toggle('on',m>0)};
$('#cam').onclick=e=>setKamera(((orbit.on?2:+cab)+1)%3)
$('#auto').onclick=e=>{auto=!auto;$('#auto').classList.toggle('on',auto)};
let sound=false,muted=false;$('#snd').onclick=e=>{sound=!sound;muted=!sound;$('#snd').classList.toggle('on',sound);
 if(!au){au=new AudioContext();gain=au.createGain();gain.gain.value=0;osc=buatMesin(au,gain);
 const nb=au.createBuffer(1,au.sampleRate*2,au.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=au.createBufferSource(),lp=au.createBiquadFilter();ns.buffer=nb;ns.loop=true;lp.frequency.value=1700;lp.Q.value=.3;const hp=au.createBiquadFilter();hp.type='highpass';hp.frequency.value=350;rainG=au.createGain();rainG.gain.value=0;ns.connect(hp).connect(lp).connect(rainG).connect(au.destination);ns.start()}au.resume();syncBgm()};
// jalan
let z=10,x=rx(10)+1.9,h=Math.atan(rx(11)-rx(10)),v=0,st=0,dist=0,last=performance.now();
const camP=new T.Vector3(),tmp=new T.Vector3(),look=new T.Vector3(),axis=new T.Vector3(0,.41,.912).normalize();let first=true,snap=false;
let hudT=0,slow=0;
// kilat: jeda acak 4-15 detik, hanya saat hujan
const flashEl=document.createElement('div');flashEl.style.cssText='position:fixed;inset:0;background:#dfe8ff;opacity:0;pointer-events:none';R.domElement.after(flashEl);
const bolt=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:12},()=>new T.Vector3())),new T.LineBasicMaterial({color:0xffffff,fog:false}));bolt.frustumCulled=false;bolt.visible=false;far.add(bolt);
let nextBolt=0,boltAt=-1e4;
function thunder(delay){if(!au||!sound||document.hidden)return;
 const len=4,sr=au.sampleRate,buf=au.createBuffer(1,sr*len,sr),d=buf.getChannelData(0);let b=0;
 for(let i=0;i<d.length;i++){const x=i/sr;b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.5*Math.min(1,x*8)*Math.exp(-x*.9)*(.7+.3*Math.sin(x*11)*Math.sin(x*4.3))}
 const src=au.createBufferSource(),f=au.createBiquadFilter(),g=au.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=420;g.gain.value=.6;src.connect(f).connect(g).connect(au.destination);src.start(au.currentTime+delay)}
function lightning(t){if(wx!=2){flashEl.style.opacity=0;bolt.visible=false;nextBolt=0;return}
 if(!nextBolt)nextBolt=t+6000+Math.random()*10000;
 if(t>nextBolt){boltAt=t;nextBolt=t+20000+Math.random()*25000;thunder(.6+Math.random()*1.8);
  const a=h+(Math.random()-.5)*1.4,p_=bolt.geometry.attributes.position;let px=Math.sin(a)*450,pz=Math.cos(a)*450;
  for(let i=0;i<12;i++){p_.setXYZ(i,px,230-i*19,pz);px+=(Math.random()-.5)*30;pz+=(Math.random()-.5)*30}p_.needsUpdate=true}
 const d=t-boltAt,f=d<90?1:d<160?.15:d<260?.7:Math.max(0,.5*(1-(d-260)/300));
 bolt.visible=d<300&&(d<90||d>160);flashEl.style.opacity=(f*.4).toFixed(2)}
function loop(t){if(paused&&!first){last=t;R.render(S,C);requestAnimationFrame(loop);return}if(t-last>30&&!document.hidden){if(++slow==90&&R.getPixelRatio()>1){R.setPixelRatio(1);size()}}else slow=Math.max(0,slow-1);const dt=Math.max(0,Math.min((t-last)/1000,.05));last=t;
 const gas=eng&&down('G'),brk=down('B'),arah=gigi=='R'?-1:1,dorong=gas&&gigi!='N'&&!parkir;
 if(eng){bbm=Math.max(0,bbm-(v*.0007+.003)*dt);if(!bbm)engine()}else if(v<.5)bbm=Math.min(100,bbm+8*dt);
 if(cc&&(parkir||gigi=='R'||gigi=='N')){cc=0;paintCC()}
 if(!eng&&cc){cc=0;paintCC()}
 if(brk&&cc){cc=0;paintCC()}
 if(parkir)v-=14*dt;else if(cc&&!gas){const d=cc/3.6-v;v+=Math.max(-1.2*dt,Math.min(4*dt,d))}else v+=(brk?-12:dorong?(gigi=='S'?8:5.5)*(1-v/58):-1.2)*dt;
 v=Math.max(0,Math.min(arah<0?6:50,v));
 let inp=(down('L')?1:0)-(down('R')?1:0);
 const road=Math.atan((rx(z+1)-rx(z-1))/2);
 if(auto&&!inp&&arah>0){const ah=z+8+v*.4;inp=Math.max(-1,Math.min(1,(Math.atan2(rx(ah)+1.9-x,ah-z)-h)*4))}
 st+=(inp-st)*Math.min(1,dt*6);
 if(sein==1||sein==-1){if(st*sein>.5&&v>1)sudahBelok=true;else if(sudahBelok&&Math.abs(st)<.1){sein=0;sudahBelok=false;paintBtn()}}
 h+=arah*st*Math.min(v/7,1)*Math.max(.9-v*.018,v*.019)*dt;
 h=Math.max(road-1,Math.min(road+1,h));
 x+=arah*Math.sin(h)*v*dt;z+=arah*Math.cos(h)*v*dt;dist+=v*dt;
 const off=x-rx(z);const lo=tol?-4.3:-4.7,hi=tol?5.6:4.7;if(off<lo||off>hi){x=rx(z)+(off<lo?lo:hi);v*=1-dt*1.2;h+=(road-h)*Math.min(1,dt*3)}
 if(z<0){z=0;v=0}putar(rodaSaya,arah*v*dt);if(tol){lalu(dt);gerakPalang(dt)}stream(z);
 const y=ry(z),slope=(ry(z+1.4)-ry(z-1.4))/2.8;
 car.position.set(x,y,z);car.rotation.set(-Math.atan(slope*Math.cos(h-road)),h,0);bayangSaya.scale.set(KENDARAAN[pilih].len>6?3.3:2.5,1,KENDARAAN[pilih].len*1.2);car.updateMatrixWorld();
 for(const w of wheels){w.spin.rotation.x-=arah*v*dt/.36;if(w.front)w.piv.rotation.y=st*.45}
 if(steerW)steerW.quaternion.setFromAxisAngle(axis,st*2.2);
 
 for(const w of wheels)w.piv.visible=!cab;
 if(cab){if(spionTengah){const px=C.aspect<1?-.2:.01;spionTengah.position.set(px,1.615,.86);spionTengah.rotation.set(.08,Math.atan2(-.41-px,.1-.86),0,'YXZ');spionTengah.visible=true}C.position.copy(car.localToWorld(tmp.set(-.41,1.45,.1)));C.lookAt(car.localToWorld(look.set(-.3,.86,6)));if(pilih){const k=KENDARAAN[pilih];C.position.copy(car.localToWorld(tmp.set(0,k.tinggi*.78,k.len/2+.2)));C.lookAt(car.localToWorld(look.set(0,k.tinggi*.55,k.len/2+9)))}snap=true;first=false}
 else{const far_=(C.aspect<1?8.5:7.2)*kj*Math.max(1,KENDARAAN[pilih].len/5.2);tmp.set(x-Math.sin(h)*far_,y+3*kt+Math.max(0,KENDARAAN[pilih].tinggi-1.9),z-Math.cos(h)*far_);if(first||snap){camP.copy(tmp);first=snap=false}camP.lerp(tmp,1-Math.exp(-dt*(7+v*.3)));C.position.copy(camP);C.lookAt(x+Math.sin(h)*5,y+1,z+Math.cos(h)*5)}
 if(orbit.on&&!cab){if(orbit.putar)orbit.yaw+=dt*.35;const a=h+orbit.yaw,d=orbit.jarak*Math.max(1,KENDARAAN[pilih].len/5.2),m=d*Math.cos(orbit.naik);C.position.set(x-Math.sin(a)*m,y+.7+d*Math.sin(orbit.naik),z-Math.cos(a)*m);C.lookAt(x,y+.9,z);snap=true}
 far.position.set(C.position.x,gunung?C.position.y-6:0,C.position.z);
 {const w=gunung?Math.max(0,Math.min(1,Math.min(urut(z)-33000,47000-urut(z))/300)):tol?0:1;
  for(const m of gunungApi){m.visible=w>0;m.position.y=(w-1)*420}bromo.visible=gunung&&w>0;bromo.position.y=(w-1)*420}
 if(gunung)for(const q of chunks.values()){const p=q.userData.palang;if(p){const jarak=p.userData.z-z;p.rotation.z+=((jarak<22&&jarak>-9?-1.45:0)-p.rotation.z)*Math.min(1,dt*4)}}
 sun.target.position.set(x,y,z);sun.position.copy(dir).multiplyScalar(100).add(sun.target.position);
 const blink=sein!=0&&t%700<350,show=(a,v)=>a.forEach(s=>s.visible=v);
 show(gKota,on.kota);show(gDekat,on.dekat);show(gJauh,on.jauh);uDrl.value=on.kota||on.dekat||on.jauh?.8:0;uUtama.value=on.jauh?1.5:on.dekat?1:0;for(const k of[...gDekat,...gJauh])k.material.opacity=.6;show(gRem,brk);show(seinL,blink&&(sein==1||sein==2));show(seinR,blink&&(sein==-1||sein==2));
 beam.intensity=on.jauh?5:on.dekat?3:0;beam.distance=on.jauh?130:45;beam.angle=on.jauh?.42:.6;beam.target.position.set(0,on.jauh?.8:0,on.jauh?40:14);tail.intensity=brk?2.5:on.kota&&tod?.6:0;
 if(au&&sound&&sein&&blink!=blinkPrev){const o=au.createOscillator(),g=au.createGain();o.frequency.value=blink?1500:1100;g.gain.value=.05;o.connect(g).connect(au.destination);o.start();o.stop(au.currentTime+.03)}blinkPrev=blink;
 if(t-hudT>66){hudT=t;dash(v*3.6);gps(x,z,h)}cockpit(t,v*3.6,blink);$('#km').textContent=tol?infoTol(z):(dist/1000).toFixed(1).replace('.',',')+' km';
 if(au)suaraLalu();if(au){osc.set(rpmMesin(v*3.6,gas),gas);gain.gain.setTargetAtTime(eng&&t-engAt>1600&&(gas||v>1||startSfx.ended||startSfx.paused)&&sound&&!document.hidden?(gas?.5:.36):0,au.currentTime,.15)}
 if(rainG)rainG.gain.setTargetAtTime(sound&&wx==2&&!document.hidden?.05:0,au.currentTime,.4);
 lightning(t);if(pantai)ombak(t);
 if(rain.visible){wind=1.1+.6*Math.sin(t/2300)+.3*Math.sin(t/710);const wrap=(a,c)=>c+((((a-c)%36)+54)%36)-18;
  for(let i=0;i<RN;i++){const d=drop[i],sp=13*d[3];d[1]-=sp*dt;d[0]+=wind*dt;if(d[1]<0){d[1]+=16;d[0]=Math.random()*36;d[2]=Math.random()*36}
   const px=wrap(d[0],C.position.x),pz=wrap(d[2],C.position.z),py=y-1+d[1],k=.028*d[3],hide=(px-x)**2+(pz-z)**2<6.8&&py<y+2.2;
   rp.set(hide?[0,-99,0,0,-99,0]:[px,py,pz,px-wind*k,py+sp*k,pz],i*6)}
  sd.forEach((s,i)=>{s.t+=dt*5;if(s.t>1){s.t=Math.random()*.3;s.u=Math.random()*8.6-4.3;s.z=z+Math.random()*34-9}const sx=rx(s.z)+s.u;sv.set((sx-x)**2+(s.z-z)**2<6?[0,-99,0]:[sx,ry(s.z)+.04+s.t*.05,s.z],i*3)});
  rg.attributes.position.needsUpdate=true;splash.geometry.attributes.position.needsUpdate=true}
 if(wiping||wt){wt+=dt*3.6;if(!wiping&&wt%6.283<dt*3.6)wt=0;const a=(1-Math.cos(wt))*.85;poseWipers(a);poseRear(.08+a*1.45)}
 document.body.classList.toggle('cab',cab);if(spionTengah)spionTengah.visible=cab;{pantul();const b0=beam.intensity,flash=window.flashNyala?.();if(flash){beam.intensity=Math.max(b0,7);beam.distance=130}R.render(S,C);beam.intensity=b0};requestAnimationFrame(loop)}

// musik latar: tiga lagu bergantian, ikut tombol suara, mengalah pada radio
const BGM=[
'audio/suara2.mp3',
'audio/suara3.mp3',
'audio/suara4.mp3'];
// pilihan: -1 bergantian, 0-2 satu lagu diulang, 3 tanpa BGM
let bgmPick=-1,bgmI=0;const bgm=new Audio();bgm.preload='none';bgm.src=BGM[0];bgm.volume=.35;
function pickBgm(p){bgmPick=p;const i=p>=0&&p<3?p:p<0?bgmI:-1;if(i>=0&&i!=bgmI){bgmI=i;bgm.src=BGM[i]}bgm.loop=p>=0;store('bgm',p)}
function syncBgm(){if(au&&sound&&!paused&&!document.hidden&&au.state!='running')au.resume();bgm.volume=!startSfx.paused&&!startSfx.ended?.04:eng?.2:.35;const awal=!$('#start').hidden,want=bgmPick!=3&&!muted&&(awal||!paused)&&station<0&&!document.hidden;if(want&&bgm.paused)bgm.play().then(()=>{$('#bgmhint').hidden=true}).catch(()=>{if(bgm.paused&&awal)$('#bgmhint').hidden=false});else if(!want&&!bgm.paused)bgm.pause()}
bgm.onended=()=>{bgmI=(bgmI+1)%BGM.length;bgm.src=BGM[bgmI];syncBgm()};
setInterval(syncBgm,200);
['Semua lagu bergantian','Before the World Wakes','Rain Streaked Glass','Westbound at Midnight','Tanpa BGM'].forEach((n,j)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{if(station>=0)radio(-1);if(j<4)muted=false;pickBgm(j-1);[...$('#bgmpick').children].forEach(c=>c.classList.toggle('on',c==b));syncBgm()};$('#bgmpick').append(b)});
{const p=store('bgm'),n=p===null?-1:+p;pickBgm(n);$('#bgmpick').children[n+1]?.classList.add('on')}
for(const n of['pointerdown','pointerup','keydown'])addEventListener(n,syncBgm,true);
// jeda
let paused=true,pausedAt=0,held=[],sure=false;
function setPause(o){if(o==paused)return;paused=o;$('#pause').hidden=!o;
 if(o){bgm.pause();pausedAt=performance.now();if(cc){cc=0;paintCC()}dash(v*3.6);drawn=0;cockpit(pausedAt,v*3.6,false);$('#spd').setAttribute('aria-label','Spidometer');dispatchEvent(new Event('blur'));held=[net,startSfx].filter(a=>a&&!a.paused);held.forEach(a=>a.pause());ra?.suspend();au?.suspend();$('#resume').focus()}
 else{engAt+=performance.now()-pausedAt;held.forEach(a=>a.play().catch(()=>{}));ra?.resume();au?.resume();sure=false;$('#restart').textContent='Mulai ulang';document.activeElement?.blur()}}
$('#go').onclick=()=>{$('#start').hidden=true;setPause(false);};$('#go').focus();
$('#pbtn').onclick=()=>setPause(true);$('#resume').onclick=()=>setPause(false);
$('#restart').onclick=()=>{if(sure)location.reload();else{sure=true;$('#restart').textContent='Tekan lagi untuk mengulang'}};
addEventListener('keydown',e=>{if(!$('#start').hidden){e.stopImmediatePropagation();return}const typing=e.target.matches?.('input');if((e.code=='KeyP'&&!typing)||(e.code=='Escape'&&paused)){if(!e.repeat)setPause(!paused);e.stopImmediatePropagation()}else if(paused)e.stopImmediatePropagation()},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true)});
// ===== scene Lintas Pantai =====
const sandC=(u,z)=>{const m=etapePantai(Math.floor(z/100)*100+50).jenis;if(u<-5&&u>-17&&tebing(z)>.3)return[0x9a8d7c,0x7b6e60,0xaa9b86][((Math.floor(z/5)+Math.floor(u/4))%3+3)%3];
 if(u>15)return m==5?0x7d6c4c:m==3?0x8f8572:0xb59b6e;if(u>6.5)return m==5?0xa8956a:m==3?0xbfae8c:m==0?0xf3e2b4:0xe4cf9e;if(u>4)return 0xd9c690;if(u>-11)return m==1?0xcdb684:0xd6c48c;
 if(u>-45)return Math.sin(Math.floor(z/13)*5.1+Math.floor(u/9)*3)>.2?0x8fae4a:0x6f9a40;return 0x4c8038};
const rockG=new T.DodecahedronGeometry(1,0).scale(1,.65,1),rockM=L(0x77706a),thatch=L(0xb89550);
const payung=c=>[[C_(.05,2.3,0,1.15,0),wood],[new T.ConeGeometry(1.5,.55,10).translate(0,2.35,0),c],[bx(.7,.12,1.8,.9,.35,0),white]];
const hull=c=>new T.SphereGeometry(1,14,8,0,6.29,1.45,1.7).scale(.55,.75,2.8).translate(0,.75,0);
const jukung=c=>[[hull(),c],[bx(.95,.08,4.2,0,.66,0),wood],[merge([bx(4,.08,.1,0,.8,1),bx(4,.08,.1,0,.8,-1)]),wood],[merge([-2,2].map(x=>C_(.1,4,0,0,0).rotateX(Math.PI/2).translate(x,.45,0))),white],[C_(.04,2.4,0,1.8,.4),wood],[new T.ConeGeometry(1,2.2,3).scale(.08,1,1).translate(0,2.2,-.1),c]];
const menara=[[new T.CylinderGeometry(1.1,1.8,13,12).translate(0,6.5,0),white],[merge([3.5,8.5].map(y=>new T.CylinderGeometry(1.62-y*.052,1.72-y*.052,2,12).translate(0,y,0))),red],[new T.CylinderGeometry(1,1,1.6,10).translate(0,13.8,0),M.win],[new T.ConeGeometry(1.4,1.3,12).translate(0,15.2,0),red]];
const pulau=new T.SphereGeometry(1,14,8,0,6.29,0,1.6),pulauM=L(0x3f6b45);
const foamT=tex(64,256,g=>{for(let i=0;i<700;i++){const y=Math.random()*256,x=32+(Math.random()-.5)*30+14*Math.sin(y/256*12.57);g.fillStyle=`rgba(255,255,255,${.25+Math.random()*.7})`;g.beginPath();g.arc(x,y,1+Math.random()*3.5,0,7);g.fill()}});
const foamM=new T.MeshStandardMaterial({map:foamT,transparent:true,depthWrite:false,emissive:0x222a2c});
const kelapaM=L(0x6f8a2e);
const gazebo=[[merge([-1,1].flatMap(x=>[-1,1].map(q=>C_(.08,2.2,x,1.1,q)))),wood],[bx(2.5,.2,2.5,0,.4,0),wood],[new T.ConeGeometry(2.2,1.1,4).rotateY(.785).translate(0,2.75,0),thatch]];
const panggung=[[merge([-1.2,0,1.2].flatMap(x=>[-1.4,1.4].map(q=>C_(.1,1.6,x,.6,q)))),wood],[bx(3,1.7,3.4,0,2.2,0),V_.plaster||white],[bx(3.3,.15,3.7,0,1.35,0),wood],[new T.ConeGeometry(2.9,1.5,4).rotateY(.785).translate(0,3.8,0),thatch],[bx(.1,1.1,.7,-1.52,1.95,.6),wood]];
const dermaga=[[merge(Array.from({length:34},(_,i)=>bx(.85,.14,3,i*.95,2.25,0))),wood],[merge(Array.from({length:9},(_,i)=>[-1.35,1.35].map(q=>C_(.14,4,i*3.9,.4,q))).flat()),wood],[merge(Array.from({length:8},(_,i)=>[-1.4,1.4].map(q=>bx(.09,.9,.09,i*4.4+.4,2.75,q))).flat()),white],[merge([-1.4,1.4].map(q=>bx(31,.09,.09,15.8,3.2,q))),white],[merge([-2,0,2].flatMap(q=>[bx(.3,.14,.3,32.5,2.25,q)])),wood],[C_(.07,3.2,32,3.9,0),white],[new T.SphereGeometry(.3,8,6).translate(32,5.6,0),orange]];
function pantaiChunk(k,g,z0,rnd){
 {let s=((((z0%PUTARAN_P)+PUTARAN_P)%PUTARAN_P)/100*7919+4321)%233280;rnd=()=>(s=(s*9301+49297)%233280)/233280}
 g.add(ribbon(z0,[-190,-130,-90,-60,-45,-30,-18,-15,-11,-7,-4.6,4.6,7,11,15,18,24,45],ground,sandC,M.ground,2.5));
 jalan(g,k,z0);
 const buih=ribbon(z0,[15.8,18.6],()=>SEA+.04,null,foamM,2.5),uv=buih.geometry.attributes.uv,p=buih.geometry.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,p.getZ(i)/20);g.add(buih);
 const o=new T.Object3D(),inst=(list,parts)=>{for(const[geo,mat]of parts){const m=new T.InstancedMesh(geo,mat,list.length);list.forEach((t,i)=>{o.position.set(t[0],t[1],t[2]);o.rotation.y=t[3];o.scale.setScalar(t[4]);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(mat.userData.vary)m.setColorAt(i,new T.Color().setHSL(.22+((i*37)%11)/110,.35,.55+((i*13)%7)/20));if(mat==V_.plaster)m.setColorAt(i,new T.Color([0xf3ead2,0xa9d4c4,0xf2c9a0,0xbcd3ea][i%4]))});m.frustumCulled=false;m.receiveShadow=true;g.add(m)}};
 const at=(u,zz,sc=1,rot=rnd()*6.28,y)=>{const z=z0+zz;return[rx(z)+u,y??ground(u,z),z,rot,sc]},many=(n,f)=>Array.from({length:n},f),R2=(a,b)=>a+rnd()*(b-a);
 const{jenis:m,nama,dalam}=etapePantai(z0+50),ladang=m==6||m==8,kelapa=list=>inst(list,[[palmG,M.trunk],[palmLeaf,frondM]]),h_=zz=>Math.atan((rx(z0+zz+1)-rx(z0+zz-1))/2);
 // dasar semua kawasan
 kelapa(many(m==4?16:m==3?2:6,(_,i)=>at(R2(6.6,11),i*(m==4?6:m==3?48:16)+R2(0,5),R2(.7,1.15))));
 kelapa(many(m==4?75:m==3?14:22,()=>at(-R2(ladang?38:m==3?16:7,ladang?60:45),R2(0,100),R2(.65,1.3))));
 inst(many(m==3?80:220,()=>at(-R2(5.6,m==3||ladang?8:20),R2(0,100),R2(.35,.9))),[[grassG,grassM]]);
 inst(many(45,()=>at(R2(4.9,6.6),R2(0,100),R2(.3,.6))),[[grassG,grassM]]);
 inst(many(m==3?70:40,()=>at(-R2(ladang?38:m==3?14:9,75),R2(0,100),R2(.3,.9))),[[bushG2,foliage]]);
 inst(many(30,()=>at(-R2(45,160),R2(0,100),R2(.9,1.5))),[[woodG,M.trunk],[crownG2,foliage]]);
 inst(many(8,()=>at(R2(14,21),R2(0,100),R2(.2,.7))),[[rockG,rockM]]);
 inst([at(R2(30,75),R2(5,95),1,R2(0,6),SEA-.25)],jukung([red,blue,orange][((k%3)+3)%3]));
 if(m==0){ // pantai wisata
  [red,blue,orange,white].forEach((c,i)=>inst([0,1].map(n=>at(R2(8.5,13),8+i*12+n*48+R2(0,4))),payung(c)));
  inst(many(10,(_,i)=>at(R2(9,12.5),10+i*9,1,h_(10+i*9)+R2(-.2,.2))),[[merge([bx(1.9,.12,.65,0,.35,0),bx(.6,.1,.65,-.95,.6,0).rotateZ(0)]),wood]]);
  for(const[d,c]of[[18,red],[52,orange],[86,blue]])inst([at(6.9,d,1,0)],[[C_(.04,3.4,0,1.7,0),white],[bx(.04,1,.55,0,2.85,.3),c]]);
  for(const d of[34,74])inst([at(11,d,1,h_(d))],gazebo)}
 if(m==1){ // kampung nelayan
  for(const d of[14,40,68,90])inst([at(R2(9.5,11),d,1,h_(d))],panggung);
  [red,blue,orange].forEach((c,i)=>inst([0,1,2].map(n=>at(R2(14.5,16.5),6+i*11+n*32,.85,h_(50)+1.57+R2(-.3,.3))),jukung(c)));
  inst(many(5,(_,i)=>at(R2(7.3,8.2),12+i*19,1,h_(12+i*19))),[[merge([bx(.08,1.6,.08,0,.8,-1.3),bx(.08,1.6,.08,0,.8,1.3),bx(.08,.08,2.8,0,1.55,0)]),wood],[merge([-1,-.5,0,.5,1].map(q=>bx(.05,.5,.22,0,1.25,q))),orange]]);
  for(const d of[22,56,82])inst([at(-11.5,d,1,h_(d)+Math.PI/2)],warung)}
 if(m==2){ // dermaga
  inst([at(9,50,1,h_(50),SEA)],dermaga);
  for(const[du,dz,c]of[[22,45,red],[30,56,blue],[38,44,orange],[17,57,blue]])inst([at(du,dz,1,h_(dz)+1.57,SEA-.2)],jukung(c));
  for(const d of[16,30,76,90])inst([at(R2(9,13),d)],payung(d<50?orange:blue));
  inst([at(-11.5,30,1,h_(30)+Math.PI/2)],warung)}
 if(m==3){ // tebing karang
  inst(many(22,()=>at(R2(17,42),R2(3,97),R2(1,3.6),R2(0,6),SEA)),[[rockG,rockM]]);
  inst(many(30,()=>at(R2(7,13),R2(3,97),R2(.35,1.3))),[[rockG,rockM]]);
  inst(many(28,()=>at(-R2(7,11),R2(10,90),R2(.6,2))),[[rockG,rockM]]);
  if(dalam>=1000&&dalam<1100){inst([at(40,50,1,0,SEA)],menara);inst([at(40,50,1,0,SEA-.4)],[[rockG.clone().scale(5,3,5),rockM]])}}
 if(m==4){ // kebun kelapa
  for(const d of[30,72]){inst([at(-10,d,1,h_(d)+Math.PI/2)],warung);inst(many(14,(_,i)=>at(-7.4-(i%2)*.35,d-5+(i%7)*.4,1,0,ground(-7.4,z0+d)+Math.floor(i/7)*.3)),[[new T.SphereGeometry(.2,8,6).translate(0,.2,0),kelapaM]])}
  inst(many(4,(_,i)=>at(R2(9,12),18+i*21)),payung(white))}
 if(m==5){ // hutan bakau
  const akar=many(48,()=>at(R2(17,34),R2(2,98),R2(.55,1.1),R2(0,6),SEA-.1));
  inst(akar,[[merge([0,1,2,3].map(n=>new T.CylinderGeometry(.05,.07,1.5,5).rotateZ(.55).translate(-.35,.6,0).rotateY(n*1.57))),M.trunk],[bushG2.clone().scale(1.6,1.5,1.6).translate(0,1.1,0),foliage]]);
  inst(many(70,()=>at(R2(8,15),R2(0,100),R2(.5,1))),[[grassG,grassM]]);
  inst([at(10,50,1,h_(50))],gazebo)}
 if(ladang){const petak=(a,b,y,mat,za,p)=>g.add(ribbon(z0+za,[a,b],(u,z)=>ry(z)+y,null,mat,2.5,p));
  for(const[a,b]of[[-20,-9],[-33,-22]]){
   if(m==8){petak(a,b,-.19,V_.water,0,100);inst(many(240,(_,i)=>at(a+.7+(i%8)*1.3,Math.floor(i/8)*3.3+R2(0,1),R2(.8,1.3),0,ry(z0+Math.floor(i/8)*3.3)-.2)),[[riceG2,riceM]])}
   else for(let d=0;d<100;d+=20)petak(a,b,-.19,(d/20+(a<-21?1:0))%2?V_.water:garamM,d+1.25,17.5)}
  for(const u of[-33.4,-21,-8.6])petak(u-.3,u+.3,-.08,V_.mud,0,100);
  if(m==6)inst(many(14,()=>at(-R2(10,31),R2(3,97),R2(.6,1.2),0,ry(z0+50)-.2)),[[new T.ConeGeometry(1,1,10).translate(0,.5,0),garamM]]);
  inst([at(-21,R2(20,80),1,h_(50))],gazebo)}
 if(m==7){ // pelabuhan ikan
  [red,blue,orange,white].forEach((c,i)=>inst([0,1,2].map(n=>at(R2(20,42),5+i*8+n*31,R2(1.2,2),h_(50)+R2(-.25,.25),SEA-.1)),jukung(c)));
  for(const d of[20,70]){inst([at(-12,d,1,h_(d))],[[bx(7,.2,14,0,3.4,0),red],[merge([-3,3].flatMap(x=>[-6,0,6].map(q=>C_(.14,3.4,x,1.7,q)))),wood],[merge([-4,0,4].map(q=>bx(2.4,.9,1.4,0,.45,q))),blue]]);
   inst(many(16,(_,i)=>at(-7+(i%2)*.8,d-6+i*.8,1,0,ry(z0+d)-.2+Math.floor(i/8)*.45)),[[bx(.7,.42,.6,0,.21,0),orange]])}
  if(dalam<100)inst([at(9,60,1,h_(60),SEA)],dermaga)}
 if(m==9){ // tanjung mercusuar
  inst(many(26,()=>at(R2(18,45),R2(3,97),R2(1,3.4),R2(0,6),SEA)),[[rockG,rockM]]);
  inst(many(20,()=>at(-R2(7,14),R2(3,97),R2(.4,1.6))),[[rockG,rockM]]);
  if(dalam%500>=200&&dalam%500<300){const d=50,u=24;inst([at(u,d,1,0,SEA+1)],menara);inst([at(u,d,1,0,SEA-.4)],[[rockG.clone().scale(5,2.4,5),rockM]])}
  inst([at(-12,25,1,h_(25))],gazebo)}
 if(dalam<100){const papanM=papanDaerah(nama);for(const d of[-2,2])inst([at(-7.4+d,45,1,h_(45))],[[C_(.08,3.2,0,1.4,0),white]]);
  const q=new T.Mesh(new T.PlaneGeometry(4.8,1.5),papanM),zz=z0+44.9;q.position.set(rx(zz)-7.4,ry(zz)+3.1,zz);q.rotation.y=h_(45)+Math.PI;g.add(q)}
 if(k%2==0){const sc=R2(14,42);inst([at(R2(190,330),R2(0,100),sc,0,SEA-sc*R2(.3,.6))],[[pulau,pulauM]])}
 inst(many(20,(_,i)=>at(i%2?5.3:-5.3,Math.floor(i/2)*10,1,0)),[[postG,M.post]]);
 S.add(g);return g}
const garamM=L(0xf4f2ea);
// ===== scene Lintas Tol =====
const beton=L(0xc4c2bb),baja=new T.MeshStandardMaterial({color:0xb9c0c6,metalness:.6,roughness:.35}),hijau=L(0x0f7a45),bahu=L(0x55585c),lampuTol=new T.MeshStandardMaterial({color:0xfff2c0,emissive:0xffd47a,emissiveIntensity:.6});
const papan=(w,hh,bg,draw)=>{const t=tex(w,hh,g=>{g.fillStyle=bg;g.fillRect(0,0,w,hh);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(8,8,w-16,hh-16);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';draw(g)});t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22})};
const teks=(g,v,x,y,px,w)=>{g.font=`700 ${px}px system-ui,sans-serif`;g.fillText(v,x,y,w)};
const gtDepan=z=>{const p=kmTol(z)/1000;if(arahBalik(z,PUTARAN_T)){let j=GT.length-1;while(j>0&&GT[j][0]>p-.05)j--;return j}let i=GT.findIndex(g=>g[0]>p+.05);return i<0?GT.length-1:i};
const rambu=z=>{const i=gtDepan(z),daftar=[GT[i],GT[Math.max(0,Math.min(i+(arahBalik(z,PUTARAN_T)?-1:1),GT.length-1))]].filter((g,n,a)=>!n||g!=a[0]).map(([km,n])=>[n,Math.max(1,Math.round(Math.abs(km-kmTol(z)/1000)))]);
 return sekali('arah'+daftar.join(),()=>papan(512,192,'#0f7a45',g=>daftar.forEach(([n,km],b)=>teks(g,n+'  '+km+' km',256,daftar.length>1?66+b*68:96,52,470))))};
const gerbang=z=>{const p=kmTol(z)/1000,[,n]=GT.reduce((a,b)=>Math.abs(b[0]-p)<Math.abs(a[0]-p)?b:a);return sekali('gt'+n,()=>papan(1024,128,'#0b3f7a',g=>teks(g,'GERBANG TOL '+n,512,66,70,980)))};
const batas=papan(128,128,'#ffffff00',g=>{g.clearRect(0,0,128,128);g.beginPath();g.arc(64,64,58,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=14;g.strokeStyle='#d8261c';g.stroke();g.fillStyle='#111';teks(g,'100',64,68,46,84)});batas.transparent=true;
const sisi=m=>{m.side=T.DoubleSide;return m};
const dinding=sisi(L(0x8f8d86)),plafon=sisi(new T.MeshBasicMaterial({color:0x3a3b3d})),panel=sisi(new T.MeshBasicMaterial({color:0x8d8672})),neon=new T.MeshBasicMaterial({color:0xffe9b0}),
 bukitM=sisi(L(0x4f8440)),airM=new T.MeshStandardMaterial({color:0x3f8f9c,metalness:.35,roughness:.2}),lumpur=new T.MeshStandardMaterial({color:0x7fa9a0,metalness:.3,roughness:.25}),merah=L(0xb8332a),
 kaca_=[0xcfd6dd,0xe8d9bd,0x9fb8cc,0xd9a58a,0xb9c4a8].map(c=>{const t=tex(64,128,g=>{g.fillStyle='#'+c.toString(16);g.fillRect(0,0,64,128);g.fillStyle='#32475c';for(let y=8;y<120;y+=14)for(let x=6;x<58;x+=14)g.fillRect(x,y,9,8)});t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return new T.MeshStandardMaterial({map:t,roughness:.7})}),
 iklan=[['#0b5fa5','SELAMAT DATANG','TOL PROSIWANGI'],['#c2451e','ISTIRAHAT DULU','BILA MENGANTUK'],['#1c7c54','SUNRISE OF JAVA','BANYUWANGI'],['#5a2d82','UTAMAKAN','KESELAMATAN']].map(([bg,a,b])=>papan(512,224,bg,g=>{teks(g,a,256,80,52,470);teks(g,b,256,150,52,470)}));
const jerami=L(0xd2b45a);
const kuning=L(0xf2b51d),biru=L(0x1d5fa8),krem=L(0xefe3c6),genteng=L(0x8f4a32),kacaP=new T.MeshStandardMaterial({color:0x1f3a4d,metalness:.5,roughness:.2});
const simpanan=new Map(),PALANG_=0,sekali=(k_,buat)=>simpanan.get(k_)||(simpanan.set(k_,buat()),simpanan.get(k_)),PARKIR=[],karet=L(0x17181a);
const PALANG=[];
function infoTol(z){const[km,n]=GT[gtDepan(z)],s=Math.abs(km-kmTol(z)/1000),m=Math.max(1,Math.ceil(s/80*60));
 return n[0]+n.slice(1).toLowerCase()+' '+s.toFixed(1).replace('.',',')+' km, '+(m<60?m+' mnt':Math.floor(m/60)+' j '+m%60+' mnt')}
function tolChunk(k,g,z0,rnd){
 const c_=Math.floor(kmTol(z0)/100),blok=DENAH[c_],ke=c_-MULAI[c_],awal=ke%2==0,datar=d=>(u,z)=>ry(z)+d,pita=(a,b,d,mat)=>g.add(ribbon(z0,[a,b],datar(d),null,mat,2.5));
 const warna=(u,z)=>{const q=Math.sin(Math.floor(z/23)*5.7+Math.floor(u/15)*3.1),luar=u>0?u-8.5:-17.5-u;
  if(ruas(z,3)>.3&&luar>0&&luar<10)return[0x9a7a58,0x856446,0xb08f69][((Math.floor(z/6)+Math.floor(u/3))%3+3)%3];
  if(ruas(z,1)>.3&&Math.abs(u)>18)return[0x9cc53f,0x7fb53c,0xc9c24a,0x6fa84a][((Math.floor(z/18)*3+Math.floor(u/14))%4+4)%4];
  // tebing di ujung ruas Paiton berwarna bukit hijau
  {const d=jarakPLTU(z);if(u>30&&d>-40&&d<260)return q>0?0x4f8440:0x5f9a48}
  if(ruas(z,5)>.3)return Math.abs(u)<30?0x8f938c:q>0?0x7a8f62:0x9b9a92;
  if(ruas(z,6)>.3)return q>.3?0xc9a94f:q>-.4?0xb8a256:0x9c9148;
  if(ruas(z,4)>.3&&u>9)return u>135?0xd9c48e:u>66?0x9b9a92:q>0?0x558a3f:0x6f9c45;
  return Math.abs(u)<20?0x6f9c45:q>.35?0xb5bd52:q>-.35?0x7fae47:0x558a3f};
 g.add(ribbon(z0,[-190,-130,-80,-40,-30,-24,-19,-17.5,-16.5,-6,4.4,7.5,9,11,15,19,25,33,40,52,64,80,130,150,152,190],ground,warna,M.ground,2.5));
 for(const us of[[-4.4,-2.2,0,2.2,4.4],[-15,-12.75,-10.5,-8.25,-6]]){const rd=ribbon(z0,us,datar(0),roadTone,M.road,2.5),a=rd.geometry.attributes;for(let i=0;i<a.uv.count;i++)a.uv.setXY(i,(i%5)/4,a.position.getZ(i)/20);g.add(rd)}
 pita(4.4,6.8,-.01,bahu);pita(-6,-4.4,-.02,bahu);pita(-16.2,-15,-.01,bahu);pita(6.8,7.5,-.04,beton);pita(-16.9,-16.2,-.04,beton);
 for(const u of[3.9,-14.6])pita(u,u+.15,.02,M.line);for(const u of[-4.05,-6.5])pita(u,u+.15,.02,M.yellow);
 for(let d=0;d<100;d+=12.5)for(const u of[0,-10.5])g.add(ribbon(z0+d,[u-.08,u+.08],datar(.02),null,M.line,2.5,5));
 const o=new T.Object3D(),inst=(list,parts)=>{for(const[geo,mat]of parts){const q=new T.InstancedMesh(geo,mat,list.length);list.forEach((t,i)=>{o.position.set(t[0],t[1],t[2]);o.rotation.y=t[3];o.scale.setScalar(t[4]);o.updateMatrix();q.setMatrixAt(i,o.matrix);if(mat.userData.vary)q.setColorAt(i,new T.Color().setHSL(.24+((i*37)%11)/120,.35,.52+((i*13)%7)/22))});q.frustumCulled=false;q.receiveShadow=true;g.add(q)}};
 const hd=zz=>Math.atan((rx(z0+zz+1)-rx(z0+zz-1))/2),at=(u,zz,sc=1,rot,y)=>{const z=z0+zz;return[rx(z)+u,y??ground(u,z),z,rot??hd(zz),sc]},many=(n,f)=>Array.from({length:n},f),R2=(a,b)=>a+rnd()*(b-a),deret=(us,jarak,y=0)=>us.flatMap(u=>many(Math.round(100/jarak),(_,i)=>at(u,i*jarak+jarak/2,1,undefined,ry(z0+i*jarak+jarak/2)+y)));
 const acak=(n,a,b,sc0,sc1,parts,kiri=1,kanan=1)=>inst(many(n,()=>{const d=rnd()<.5?1:-1,q=R2(a,b);return at(d>0?q*kiri:-9-q*kanan,R2(0,100),R2(sc0,sc1),R2(0,6))}),parts);
 const pohon=[[woodG,M.trunk],[crownG2,foliage]],pinus=[[trunkG,M.trunk],[pineG3,pineM]],semak=[[bushG2,foliage]];
 const pasang=(geo,mat,u,zz,y,balik)=>{const q=new T.Mesh(geo,mat),z=z0+zz;q.position.set(rx(z)+u,ry(z)+y,z);q.rotation.y=hd(zz)+(balik?Math.PI:0);g.add(q);return q};
 const tiang=(u,zz,hh)=>pasang(C_(.18,hh,0,hh/2,0),baja,u,zz,0);
 const rambuAtas=(zz,i)=>{for(const u of[7.3,-5.25])tiang(u,zz,7.6);pasang(bx(12.8,.22,.22,0,0,0),baja,1,zz,7.5);pasang(new T.PlaneGeometry(7.4,2.8),rambu(z0+zz),.6,zz-.2,6.5,true);pasang(bx(7.5,2.9,.1,0,0,0),baja,.6,zz-.05,6.5)};
 const baliho=(u,zz,i)=>{for(const d of[-2.5,2.5])tiang(u+d,zz,6);pasang(new T.PlaneGeometry(8,3.5),iklan[((i%4)+4)%4],u,zz-.15,7,true);pasang(bx(8.2,3.7,.15,0,0,0),baja,u,zz,7)};
 // perlengkapan jalan (terowongan punya sendiri)
 inst(deret([-5.25],4),[[merge([bx(.55,.35,4.05,0,.17,0),bx(.28,.6,4.05,0,.62,0)]),beton]]);
 {inst(deret(blok==7&&ke>=2&&ke<=4?[-16.4]:[7.1,-16.4],4),[[merge([bx(.08,.28,4.05,0,.68,0),bx(.12,.75,.12,0,.37,0)]),baja]]);
  inst(deret([-5.25],33.34),[[merge([C_(.11,8,0,4.6,0),bx(3.4,.1,.1,0,8.6,0)]),baja],[merge([-1.7,1.7].map(x=>bx(.55,.16,.3,x,8.5,0))),lampuTol]])}
 if(blok==0){ // gerbang tol
  acak(30,12,26,.8,1.3,pohon);acak(36,28,100,.9,1.7,pinus);acak(60,9,16,.3,.8,semak);
  if(ke==1){ // gerbang tol: kanopi, pulau loket di antara lajur, palang, dan rambu lajur
   for(const u of[7.8,-5.25,-17.2])for(const d of[42,54])pasang(bx(.6,7.2,.6,0,3.6,0),white,u,d,-.3);
   pasang(bx(27,1.1,15,0,0,0),white,-4.7,48,7.6);pasang(bx(27.2,.45,15.2,0,0,0),hijau,-4.7,48,8.3);pasang(bx(27.2,.14,15.2,0,0,0),merah,-4.7,48,7);
   pasang(new T.PlaneGeometry(12,1.5),gerbang(z0),0,40.3,7.65,true);
   for(const u of[0,6,-4.6,-6.2,-10.5,-16]){pasang(bx(.8,.24,13,0,.12,0),beton,u,48,0);for(let i=0;i<5;i++)pasang(bx(.85,.26,.3,0,.13,0),i%2?karet:kuning,u,41.6+i*.32,0);
    pasang(C_(.09,1,0,.5,0),kuning,u,43.8,0);pasang(C_(.09,1,0,.5,0),kuning,u,52.5,0)}
   const layar=sekali('tap',()=>papan(192,192,'#10253f',q=>{teks(q,'TEMPEL',96,48,36,170);teks(q,'KARTU',96,90,36,170);q.fillStyle='#4dff88';teks(q,'▮ )))',96,146,40,170)}));
   [[2.15,0,1],[-2.15,-4.6,1],[-8.25,-6.2,-1],[-12.75,-10.5,-1]].forEach(([lajur,pulau,arah],n)=>{
    const no=sekali('gto'+n,()=>papan(384,224,'#0b4a9e',q=>{teks(q,'GTO',192,62,76,350);teks(q,'UANG ELEKTRONIK',192,126,34,350);q.fillStyle='#3dff7a';teks(q,'↓  GARDU 0'+(n+1),192,182,36,350)}));
    pasang(new T.PlaneGeometry(2.8,1.63),no,lajur,arah>0?40.2:55.8,5.9,arah>0);
    const dm=arah>0?47:49;
    pasang(bx(.5,1.5,.6,0,.75,0),biru,pulau,dm,.2);pasang(bx(.54,.14,.66,0,0,0),kuning,pulau,dm,1.75);pasang(new T.PlaneGeometry(.46,.46),layar,pulau,dm-arah*.32,1.3,arah>0);
    // palang: porosnya di pulau, lengannya melintang di lajur
    const tiang_=pasang(bx(.34,1.1,.34,0,.55,0),kuning,pulau,50,0),sisi_=Math.sign(lajur-pulau),
     lengan=new T.Group();lengan.position.set(rx(z0+50)+pulau,ry(z0+50)+1.05,z0+50);
    for(let i=0;i<8;i++){const q=new T.Mesh(bx(.42,.11,.08,sisi_*(.21+i*.42),0,0),i%2?white:merah);lengan.add(q)}
    g.add(lengan);PALANG.push({m:lengan,u:lajur,arah,sisi:sisi_,z:z0+50,buka:0})});
   for(const u of[9,-18.5])pasang(bx(2.4,3,7,0,1.5,0),kaca_[1],u,50,-.3)}
  else rambuAtas(70,0)}
 if(blok==1){ // persawahan
  for(let i=0;i<10;i++){const d=i%2?1:-1,zz=5+i*9+R2(0,4);pasang(bx(9,.06,13,0,0,0),lumpur,d>0?R2(24,48):-R2(34,58),zz,-.27)}
  inst(many(320,()=>at((rnd()<.5?R2(10,40):-R2(20,50)),R2(0,100),R2(.5,.9),R2(0,6))),[[grassG,grassM]]);
  inst(many(16,()=>at(rnd()<.5&&blok!=4?R2(15,60):-R2(25,70),R2(0,100),R2(.8,1.2),R2(0,6))),[[palmG,M.trunk],[palmLeaf,frondM]]);
  inst([at(R2(18,28),R2(15,45)),at(-R2(26,36),R2(55,85))],[[merge([-1,1].flatMap(x=>[-1,1].map(q=>C_(.08,2,x,1,q)))),wood],[bx(2.6,.15,2.6,0,.8,0),wood],[new T.ConeGeometry(2.3,1,4).rotateY(.785).translate(0,2.5,0),L(0xb89550)]]);
  inst(many(260,(_,i)=>at(-(20+(i%10)*1.6),Math.floor(i/10)*3.8+R2(0,.6),R2(1.8,2.4),R2(0,6))),[[grassG,M.tebu||(M.tebu=L(0x8fb04a))]]);
  inst(many(150,(_,i)=>at(13+(i%6)*1.8,Math.floor(i/6)*4+1,R2(.45,.6),R2(0,6))),[[bushG2,foliage]]);
  baliho(awal?17:-27,60,k)}
 if(blok==2){ // jembatan lengkung di atas sungai
  pasang(bx(420,.1,100,0,0,0),airM,0,50,-11);
  for(const u of[7.4,-16.8]){pasang(bx(.5,1.5,100.5,0,0,0),beton,u,50,-.7);
   const N=20,arkus=[],gantung=[];for(let i=0;i<N;i++){const za=i*5,zb=za+5,ya=Math.sin(za/100*Math.PI)*11+.8,yb=Math.sin(zb/100*Math.PI)*11+.8,len=Math.hypot(5,yb-ya);arkus.push(new T.BoxGeometry(.55,.55,len+.15).rotateX(-Math.atan2(yb-ya,5)).translate(0,(ya+yb)/2,za+2.5));if(i)gantung.push(bx(.14,ya,.14,0,ya/2,za))}
   const q=pasang(merge(arkus),merah,u,0,0),r=pasang(merge(gantung),baja,u,0,0);for(const m of[q,r]){m.position.x=rx(z0)+u;m.rotation.y=Math.atan((rx(z0+100)-rx(z0))/100)}}
  for(const zz of[2,50,98])for(const u of[5,-14])pasang(bx(2,14,2.4,0,-7,0),beton,u,zz,-.3);
  pasang(bx(24,.7,2.6,0,0,0),beton,-4.7,50,-.8);
  inst(many(70,()=>at(rnd()<.5?R2(20,110):-R2(30,120),R2(0,100),R2(.9,1.7),R2(0,6),undefined)).map(t=>(t[1]=Math.max(t[1],ry(t[2])-11),t)),pohon);
  inst(many(14,()=>at(rnd()<.5?R2(12,50):-R2(22,60),R2(5,95),R2(.6,1.8),R2(0,6),ry(z0+50)-11)),[[new T.DodecahedronGeometry(1,0).scale(1.6,.8,1.3),dinding]])}
 if(blok==3){ // bukit terpotong
  for(const u of[8.3,-17.3])pasang(bx(.6,1,100,0,.5,0),dinding,u,50,-.3);
  inst(many(90,()=>at(rnd()<.5?R2(18,45):-R2(28,55),R2(5,95),R2(.7,1.4),R2(0,6))),rnd()<.5?pinus:pohon);
  inst(many(60,()=>at(rnd()<.5?R2(10,19):-R2(19,28),R2(8,92),R2(.4,1),R2(0,6))),semak);
  if(!awal){pasang(merge([bx(32,.9,6,0,0,0),bx(32,.9,.2,0,.8,-3),bx(32,.9,.2,0,.8,3)]),beton,-4.6,60,8.2);for(const u of[8,-5.25,-17.2])pasang(bx(1,8,3,0,4,0),beton,u,60,0)}}
 if(blok==4){ // PLTU Paiton di tepi Selat Madura
  pasang(bx(400,.1,100,0,0,0),airM,350,50,DASAR_PLTU-3-ry(z0+50));
  inst(many(25,()=>at(-R2(19,33),R2(0,100),R2(.6,1),R2(0,6))),pohon);inst(many(30,()=>at(-R2(38,120),R2(0,100),R2(.9,1.5),R2(0,6))),pohon);
  inst(many(40,()=>at(R2(10,30),R2(0,100),R2(.3,.6),R2(0,6))),[[bushG2,foliage]]);
  inst(many(20,()=>at(R2(45,62),R2(0,100),R2(.6,.9),R2(0,6))),pohon);
  if(ke==2||ke==3){const dasar=d=>DASAR_PLTU-ry(z0+d);for(const d of[25,75]){pasang(new T.CylinderGeometry(1.6,2.6,44,16).translate(0,22,0),beton,112,d,dasar(d));for(const y of[30,36,41])pasang(new T.CylinderGeometry(1.95,2,3,16),merah,112,d,y+dasar(d))}
   for(const d of[20,55,86])pasang(bx(16,R2(10,18),24,0,6,0),kaca_[0],90,d,dasar(d));pasang(bx(56,1,100,0,0,0),dinding,104,50,dasar(50))}
  if(ke==1){tiang(9,50,4);pasang(new T.PlaneGeometry(6,2.2),papan(512,192,'#0b3f7a',q=>{teks(q,'PLTU PAITON',256,98,72,470)}),9,49.8,5,true)}
  inst([at(R2(165,240),R2(5,95),2.2,R2(0,6),DASAR_PLTU-3)],[[new T.ConeGeometry(.3,2.4,3).scale(.1,1,1).translate(0,1.4,0),white],[bx(.5,.3,2.4,0,.15,0),merah]])}
 if(blok==5){ // permukiman Besuki
  for(let i=0;i<20;i++){const d=i%2?1:-1,u=d>0?R2(14,48):-R2(24,58),zz=5+i*4.7,c=(i+k*3&1023)%5;pasang(bx(6,3,5,0,1.5,0),kaca_[c],u,zz,-.4);pasang(new T.ConeGeometry(4.7,2.2,4).rotateY(.785),merah,u,zz,3.7)}
  if(ke%3==1){const u=awal?26:-36;pasang(bx(10,5,10,0,2.5,0),white,u,50,-.4);pasang(new T.SphereGeometry(3.6,16,10,0,6.29,0,1.6),hijau,u,50,4.6);for(const d of[-6.5,6.5]){pasang(C_(.6,11,0,5.5,0),white,u+d,45,-.4);pasang(new T.ConeGeometry(.9,1.8,8),hijau,u+d,45,11.4)}}
  acak(45,10,70,.7,1.1,pohon);inst(many(14,()=>at(rnd()<.5?R2(10,40):-R2(19,45),R2(0,100),R2(.8,1.1),R2(0,6))),[[palmG,M.trunk],[palmLeaf,frondM]]);
  baliho(awal?14:-25,35,k+1);if(awal)rambuAtas(58,2)}
 if(blok==6){ // sabana Baluran
  const akasia=[[new T.CylinderGeometry(.18,.3,3.6,7).translate(0,1.8,0),M.trunk],[new T.SphereGeometry(2.8,10,7).scale(1,.3,1).translate(0,4,0),foliage]];
  acak(16,11,45,.7,1.4,akasia);acak(30,45,130,.9,1.6,akasia);
  inst(many(420,()=>at(rnd()<.5?R2(8,42):-R2(18,52),R2(0,100),R2(.5,1.1),R2(0,6))),[[grassG,jerami]]);
  if(ke==1){tiang(7.8,40,2.4);pasang(new T.PlaneGeometry(3.4,1.6),papan(512,240,'#7a4a1d',q=>{teks(q,'TN BALURAN',256,82,62,470);teks(q,'Africa van Java',256,164,46,470)}),7.8,39.8,3.2,true)}
  if(ke==3)rambuAtas(50,3)}
 if(blok==7){ // rest area Situbondo
  const papanKecil=(teksnya,bg)=>sekali(teksnya+bg,()=>papan(384,96,bg,q=>teks(q,teksnya,192,50,54,360)));
  const tanda=(t_,bg,u,zz,y,w,samping)=>{const m=pasang(new T.PlaneGeometry(w,w/4),papanKecil(t_,bg),u,zz,y,!samping);if(samping)m.rotation.y-=Math.PI/2};
  const lampuTaman=(u,zz)=>{pasang(C_(.08,4.5,0,2.25,0),baja,u,zz,-.3);pasang(new T.SphereGeometry(.28,8,6),lampuTol,u,zz,4.3)};
  const parkir=(u,z_,n,seed)=>{for(let i=0;i<=n;i++)pasang(bx(5.2,.02,.12,0,0,0),M.line,u,z_+i*3.2,.02);for(let i=0;i<n;i++){const k_=PARKIR[(seed+i*5)%(PARKIR.length||1)];if(!k_||(seed+i)%4==0)continue;const q=k_.clone(true);q.position.set(rx(z0+z_+i*3.2+1.6)+u,ry(z0+z_+i*3.2+1.6),z0+z_+i*3.2+1.6);q.rotation.y=Math.PI/2+hd(z_);g.add(q)}};
  const toko=(u,zz,nama,warna,atap)=>{pasang(bx(5,3,7,0,1.5,0),krem,u,zz,-.3);pasang(bx(.1,1.8,5.6,0,1,0),kacaP,u-2.52,zz,-.3);
   for(const d of[-1,1])pasang(bx(3.4,.2,7.6,0,0,0).rotateZ(d*.42),atap,u+d*1.45,zz,3.35);pasang(bx(1.6,.12,7,0,0,0).rotateZ(.2),warna,u-3.2,zz,2.35);tanda(nama,'#7a2a12',u-2.6,zz,2.75,5,true)};
  if(ke>=2&&ke<=4){pasang(bx(36,.1,100,0,0,0),bahu,27,50,-.06);
   for(let d=ke==2?30:0;d<(ke==4?70:100);d+=5){pasang(bx(1.3,.22,4.9,0,0,0),beton,8.4,d+2.5,.02);if(d%20==0)inst([at(8.4,d+2.5,.7,0,ry(z0+d)+.1)],[[bushG2,foliage]])}
   for(const d of[20,60,96])lampuTaman(10,d);acak(14,47,56,.9,1.3,pohon,1,0)}
  else{if(ke==0)rambuAtas(30,2);baliho(-27,70,k);acak(30,14,30,.8,1.3,pohon);if(ke==1){for(const u of[9,14])tiang(u,80,3.4);pasang(new T.PlaneGeometry(6,2.2),sekali('masuk',()=>papan(512,192,'#0b3f7a',q=>{teks(q,'REST AREA',256,66,70,470);teks(q,'SITUBONDO  ←',256,134,54,470)})),11.5,79.8,4.2,true)}}
  if(ke==2){ // SPBU
   for(const d of[44,62])for(const u of[17,27])pasang(bx(.45,5,.45,0,2.5,0),white,u,d,-.3);pasang(bx(14,.55,24,0,0,0),white,22,53,5);pasang(bx(14.1,.3,24.1,0,0,0),merah,22,53,4.6);
   for(const u of[19,25])for(const d of[47,57]){pasang(bx(1.2,.18,3,0,.09,0),beton,u,d,0);pasang(bx(.6,1.5,.8,0,.9,0),merah,u,d,0);pasang(bx(.62,.4,.6,0,1.35,0),white,u,d,0)}
   tanda('SPBU  24 JAM','#b3261e',22,40.9,4.85,7);toko(37,53,'MINIMARKET','#1c7c54'&&hijau,merah);
   pasang(bx(.5,5,.5,0,2.5,0),baja,11.5,36,-.3);for(const[t_,y]of[['PERTALITE',5],['PERTAMAX',4.2],['SOLAR',3.4]])tanda(t_,'#123c5a',11.5,35.7,y,3);parkir(33,70,8,k)}
  if(ke==3){ // parkir, musala, toilet
   parkir(16,8,12,k+3);parkir(27,8,12,k+9);parkir(16,56,10,k+1);
   pasang(bx(9,4,11,0,2,0),white,38,40,-.3);pasang(new T.SphereGeometry(3.2,18,10,0,6.29,0,1.6),hijau,38,40,3.7);pasang(new T.ConeGeometry(.2,1.2,8),kuning,38,40,7.4);tanda('MUSALA','#0f7a45',33.4,40,3,5,true);
   pasang(bx(6,3,12,0,1.5,0),krem,38,68,-.3);pasang(bx(6.8,.3,13,0,0,0),biru,37.8,68,2.9);for(const d of[64,68,72])pasang(bx(.1,2.1,1.2,0,1.05,0),biru,34.95,d,-.3);tanda('TOILET','#0b3f7a',34.8,68,2.55,4,true)}
  if(ke==4){ // pusat kuliner
   [['SOTO AYAM',kuning,merah],['BAKSO',merah,genteng],['KOPI KAPAL',biru,genteng],['OLEH-OLEH',hijau,merah]].forEach(([n,w_,at_],i)=>toko(33,11+i*17,n,w_,at_));
   for(let i=0;i<7;i++){const d=9+i*9;pasang(C_(.05,2.2,0,1.1,0),baja,23,d,-.3);pasang(new T.ConeGeometry(1.5,.6,10),[merah,kuning,hijau,biru][i%4],23,d,2);pasang(C_(.7,.1,0,.75,0),white,23,d,-.3)}
   parkir(15,8,16,k+5)}
  acak(20,60,90,.9,1.5,pohon,1,1)}
 S.add(g);return g}
// laut & daratan dasar
const seaT=tex(256,256,g=>{g.fillStyle='#2b9bb0';g.fillRect(0,0,256,256);for(let i=0;i<420;i++){const x=Math.random()*256,y=Math.random()*256;g.strokeStyle=i%3?'#57c2cc88':'#1b7a9599';g.lineWidth=1+Math.random()*2.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+6,y+9,x+2,y+10+Math.random()*16);g.stroke()}},1);
seaT.repeat.set(1245/24,2400/24);
const bidang=(x0,x1,mat)=>{const m=new T.Mesh(new T.PlaneGeometry(x1-x0,2400).rotateX(-Math.PI/2),mat);m.position.set((x0+x1)/2,SEA,0);m.visible=false;S.add(m);return m};
const laut=bidang(-45,1200,new T.MeshStandardMaterial({map:seaT,metalness:.35,roughness:.22})),darat=bidang(-1200,-45,L(0x4c8038));darat.position.y=SEA-.05;
// gunung hanya di sisi daratan saat di pantai
const bukit=far.children.filter(m=>m.isMesh&&m.geometry.attributes.color).map(m=>({g:m.geometry,y:m.geometry.attributes.position.array.slice()}));
const camarM=new T.MeshBasicMaterial({color:0xf4f6f8,side:T.DoubleSide}),camarG=new T.BufferGeometry();
camarG.setAttribute('position',new T.Float32BufferAttribute([0,0,.18,-1,.3,-.12,-.12,0,-.14,0,0,.18,.12,0,-.14,1,.3,-.12],3));
const camar=Array.from({length:9},()=>{const m=new T.Mesh(camarG,camarM);m.visible=false;S.add(m);return m});
function ombak(t){camar.forEach((b,i)=>{const q=t/5200+i*.9;b.position.set(rx(C.position.z)+16+i*2.6+5*Math.sin(q),9+(i%4)*1.7+Math.sin(q*1.7),C.position.z+38+(i%5)*9+8*Math.cos(q));b.rotation.y=Math.cos(q)*.9;b.scale.set(.8,Math.sin(t/170+i*2),.8)});laut.position.z=darat.position.z=C.position.z;seaT.offset.set(.02*Math.sin(t/2600),-C.position.z/24+t/14000);foamT.offset.set(.09*Math.sin(t/900),t/22000);foamM.opacity=.7+.3*Math.sin(t/900)}
// ===== Lintas Gunung =====
const gunungApi=far.children.filter(m=>m.isMesh&&m.geometry.attributes.color).slice(2);
const bromo=new T.Group();bromo.visible=false;far.add(bromo);
// kerucut beralur; kawah>0 berarti puncaknya berlubang
function kerucut(az,jarak,rDasar,rPuncak,tinggi,alur,kawah,warna){const na=120,nr=30,p=[],c=[],ix=[],col=new T.Color(),cx=Math.sin(az)*jarak,cz=Math.cos(az)*jarak;
 for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const a=i/na*6.283,t=j/nr,dalam=t>.86,q=dalam?(t-.86)/.14:t/.86,
  lekuk=Math.abs(Math.sin(a*alur+2.5*fbm(Math.cos(a)*3,Math.sin(a)*3+az)))*(dalam?0:Math.sin(q*Math.PI)),
  rad=dalam?rPuncak*(1-q*(kawah?.75:1)):rDasar+(rPuncak-rDasar)*Math.pow(q,.72)-lekuk*rDasar*.09,
  y=dalam?tinggi-kawah*q:tinggi*Math.pow(q,1.25)+(q>.97?(fbm(a*5,az,3)-.5)*8:0);
  p.push(cx+Math.sin(a)*rad,y-22,cz+Math.cos(a)*rad);col.set(warna(q,lekuk,dalam)).multiplyScalar(.82+fbm(a*9,t*12,3)*.36);c.push(col.r,col.g,col.b)}
 for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const q=j*(na+1)+i,d=q+na+1;ix.push(q,q+1,d,q+1,d+1,d)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(ix);geo.computeVertexNormals();bromo.add(new T.Mesh(geo,haze(.14)))}
kerucut(.3,390,150,22,135,11,0,(q,l)=>q<.25?0x5b6b3c:l>.55?0x4a5a33:0x7d7a55);              // Gunung Batok
kerucut(-.24,400,185,62,105,17,30,(q,l,d)=>d?0x5d5049:l>.6?0x6f665e:q>.9?0xb5a797:0x968a7f); // kawah Bromo
{const asapM=new T.SpriteMaterial({map:puff,color:0xe9e6e2,transparent:true,opacity:.85,depthWrite:false,fog:false});
 for(let i=0;i<7;i++){const s=new T.Sprite(asapM),az=-.24;s.position.set(Math.sin(az)*400-i*9,92+i*17,Math.cos(az)*400);s.scale.set(55+i*22,34+i*13,1);bromo.add(s)}}
const baja_=L(0x8d9399);
const gn={cemara:L(0x2c5232),batang:L(0x5b4330),sayur:L(0x6fae3d),sayur2:L(0x3f8f55),tanah:L(0x8a6a46),pasir:L(0x8f857a),batu:L(0x5e5852),
 dinding:L(0xf1e7d0),atap:L(0xa8432f),pintu:L(0x3f5f7a),rel:L(0xe8e6e0),merah:L(0xc8202c),ban:L(0x17181a),kuda:L(0x6b442a),
 jip:[L(0xc8202c),L(0xe3b21c),L(0x2471a8),L(0x3d7d4a)]};
const gnCemara=merge([0,1,2].map(i=>new T.ConeGeometry(2.1-i*.5,3,8).translate(0,2.8+i*1.7,0))),
 gnTanaman=new T.IcosahedronGeometry(.32,0).scale(1,.7,1).translate(0,.18,0),
 gnBadan=merge([bx(1.8,.75,3.6,0,.95,0),bx(1.7,.75,2,0,1.68,-.6)]),gnAtap=bx(1.82,.12,2.15,0,2.12,-.6),
 gnRoda=merge([-1,1].flatMap(x=>[-1.2,1.2].map(q=>new T.CylinderGeometry(.46,.46,.34,12).rotateZ(Math.PI/2).translate(x*.92,.46,q)))),
 gnKuda=merge([bx(.5,.6,1.3,0,1.15,0),bx(.25,.75,.3,0,1.6,.65,0,.5),bx(.26,.28,.55,0,1.95,.95),...[-.16,.16].flatMap(x=>[-.5,.5].map(q=>bx(.13,.9,.13,x,.45,q)))]);
const papanGn=(teks_,warna)=>new T.MeshBasicMaterial({map:tex(512,160,q=>{q.fillStyle=warna;q.fillRect(0,0,512,160);q.strokeStyle='#fff';q.lineWidth=8;q.strokeRect(10,10,492,140);q.fillStyle='#fff';q.font='800 52px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(teks_,256,82,460)})}),
 papanBromo=papanGn('BROMO  ↑',"#0f6b3f"),papanTNBTS=papanGn('TN BROMO TENGGER SEMERU','#6d4520'),papanCemoro=papanGn('CEMORO LAWANG','#0b3f7a'),
 papanResmi=papanGn('TN BROMO TENGGER SEMERU',"#0f6b3f"),papanTiket=papanGn('TIKET RESMI','#0b3f7a'),papanLoket200=papanGn('LOKET TIKET 200 M','#6d4520'),
 chevron=new T.MeshBasicMaterial({map:tex(128,128,q=>{q.fillStyle='#f4c20d';q.fillRect(0,0,128,128);q.strokeStyle='#111';q.lineWidth=22;q.beginPath();q.moveTo(38,20);q.lineTo(88,64);q.lineTo(38,108);q.stroke()})});
const papanTempat={},papanDaerah=n=>papanTempat[n]||(papanTempat[n]=papanGn(n,'#0b3f7a'));
function gunungChunk(k,g,z0,rnd){const tengah=z0+50,p=pasirDi(tengah),ke=etapeKe(tengah),[km,jenis]=ETAPE[ke],dalam=urut(tengah)-km*1000,flat=datarDi(tengah)>.5;
 // benih per posisi dalam putaran, sehingga putaran berikutnya sama persis
 {let s=((urut(z0)/100|0)*7919+1234)%233280;rnd=()=>(s=(s*9301+49297)%233280)/233280}
 g.add(ribbon(z0,[-190,-135,-90,-60,-40,-28,-18,-11,-7,-4.6,4.6,7,11,18,28,40,60,90,135,190],tanahGunung,(u,z)=>{const s=Math.sin(Math.floor(z/11)*5.1+Math.floor(u/8)*3.7),
  hijau=new T.Color(jenis=='savana'?(Math.abs(u)<7?0x93a04a:s>.3?0xa9a84c:s>-.4?0x8c9c44:0x6f8c3e):Math.abs(u)<7?0x6f8f45:s>.4?0x5c8a3c:s>-.2?0x49773a:jenis=='desa'||jenis=='ladang'?0x86693f:0x3b6536);return hijau.lerp(new T.Color(s>0?0x8d8378:0x827970),pasirDi(z)).getHex()},M.ground,5));
 const o=new T.Object3D(),inst=(list,parts)=>{if(!list.length)return;for(const[geo,mat]of parts){const q=new T.InstancedMesh(geo,mat,list.length);list.forEach((t,i)=>{o.position.set(t[0],t[1],t[2]);o.rotation.y=t[3];o.scale.setScalar(t[4]);o.updateMatrix();q.setMatrixAt(i,o.matrix);if(mat.userData.vary)q.setColorAt(i,new T.Color().setHSL(.22+((i*37)%11)/110,.35,.55+((i*13)%7)/20))});q.frustumCulled=false;q.receiveShadow=true;g.add(q)}},
  hd=z=>Math.atan((rx(z+1)-rx(z-1))/2),at=(u,zz,sc=1,rot,y)=>{const z=z0+zz;return[rx(z)+u,y??tinggiTanah(u,z)-.05,z,rot??hd(z),sc]},
  // tinggi terendah dan tertinggi tanah di bawah tapak bangunan
  tapak=(u,zz,lebar,panjang,arah)=>{const z=z0+zz,cx=rx(z)+u,c=Math.cos(arah),s=Math.sin(arah),h_=[];
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const dx=i*lebar/4,dz=j*panjang/4,pz=z-dx*s+dz*c,px=cx+dx*c+dz*s;h_.push(tinggiTanah(px-rx(pz),pz))}return[Math.min(...h_),Math.max(...h_)]},
  fondasi=(u,zz,lebar,panjang,arah,dasar,atas)=>{const q=new T.Mesh(bx(lebar,atas-dasar+.3,panjang,0,(atas+dasar-.3)/2,0),gn.batu),z=z0+zz;q.position.set(rx(z)+u,0,z);q.rotation.y=arah;g.add(q)},
  banyak=(n,f)=>Array.from({length:n},(_,i)=>f(i)),acak=(a,b)=>a+rnd()*(b-a),sisi=()=>rnd()<.5?-1:1,
  pasang=(geo,mat,u,zz,y,putar_=0)=>{const q=new T.Mesh(geo,mat),z=z0+zz;q.position.set(rx(z)+u,ry(z)+y,z);q.rotation.y=hd(z)+putar_;g.add(q);return q},
  tanda=(mat,u,zz,w=5)=>{for(const d of[-w/2+.3,w/2-.3])pasang(C_(.08,6,0,0,0),baja_,u+d,zz,-.2);pasang(new T.PlaneGeometry(w,w*.31),mat,u,zz-.1,3.2,Math.PI)};
 if(p<.5){jalan(g,k,z0);
  if(!flat){
  // pagar pengaman di sisi jurang
  inst(banyak(25,i=>at(-5.9,i*4+2,1,undefined,ry(z0+i*4+2))),[[bx(.16,1,.16,0,.45,0),gn.rel],[bx(.19,.22,.19,0,.86,0),gn.merah]]);
  for(let d=0;d<100;d+=4){const za=z0+d,zb=za+4,dx=rx(zb)-rx(za),dy=ry(zb)-ry(za),rel=new T.Mesh(new T.BoxGeometry(.08,.22,Math.hypot(dx,4,dy)),gn.rel);
   rel.position.set((rx(za)+rx(zb))/2-5.9,(ry(za)+ry(zb))/2+.66,za+2);rel.rotation.order='YXZ';rel.rotation.set(-Math.atan2(dy,Math.hypot(dx,4)),Math.atan2(dx,4),0);g.add(rel)}
  // rambu chevron di tikungan tajam
  for(let d=5;d<100;d+=10){const z=z0+d,lengkung=rx(z+4)-2*rx(z)+rx(z-4);if(Math.abs(lengkung)>.3){const luar=lengkung>0?-1:1;
    pasang(C_(.06,1.4,0,.7,0),baja_,luar*6.6,d,-.2);pasang(new T.PlaneGeometry(1,1),chevron,luar*6.6,d,1.7,Math.PI).scale.x=luar}}
  }
  const desa=jenis=='desa',ladang=desa||jenis=='ladang';
  if(jenis!='savana'){
  inst(banyak(ladang?35:110,()=>at((jenis=='danau'?1:sisi())*acak(ladang?22:8,75),acak(0,100),acak(.7,1.5),rnd()*6)),[[trunkG,gn.batang],[gnCemara,gn.cemara]]);
  inst(banyak(60,()=>at((jenis=='danau'?1:sisi())*acak(75,150),acak(0,100),acak(1.2,2.2),rnd()*6)),[[gnCemara,gn.cemara]]);
  }
  inst(banyak(jenis=='savana'?900:260,()=>at(sisi()*acak(5,jenis=='savana'?45:8),acak(0,100),acak(.6,1.3),rnd()*6)),[[grassG,grassM]]);
  inst(banyak(45,()=>at(sisi()*acak(6.6,13),acak(0,100),acak(.25,.6),rnd()*6)),[[bushG2,foliage]]);
  if(ladang){ // ladang sayur berteras
   for(const s of[-1,1])inst(banyak(190,i=>at(s*(9.5+(i%10)*1.15),Math.floor(i/10)*5.2+acak(0,.6),acak(.8,1.2),0)),[[gnTanaman,s>0?gn.sayur:gn.sayur2]]);
   }
  const loket=urut(z0+50)-50==32900,jumlahRumah=loket||jenis=='savana'?0:desa||jenis=='danau'?2:(z0/100|0)%3==0?1:0;
  if(jumlahRumah){ // rumah warga
   const rumah=banyak(jumlahRumah,i=>{const d=18+i*46+acak(0,14),kiri=jenis=='danau'||jumlahRumah==1||i%2;const u=(kiri?1:-1)*acak(8.5,10),arah=hd(z0+d)+(kiri?0:Math.PI),[bawah,atas]=tapak(u,d,4.7,4,arah);fondasi(u,d,4.7,4,arah,bawah,atas);return at(u,d,.75,arah,atas)});
   inst(rumah,[[wallG,gn.dinding],[roofG,gn.atap],[doorG,gn.pintu]])}
  if(jenis=='danau'&&danauDi(z0)>.99&&danauDi(z0+100)>.99)g.add(ribbon(z0,[-55,-30,-11],(u,z)=>ry(z)-2.3,null,V_.water));
  if(urut(z0+50)-50==32700)tanda(papanLoket200,8,50,5);
  if(loket){const Z=60;
   for(const u of[-6.8,6.8])pasang(bx(.45,5.6,.45,0,2.8,0),gn.merah,u,Z,0);
   pasang(bx(14.6,.3,4.4,0,0,0),gn.atap,0,Z,5.75);pasang(bx(14.2,1.5,.2,0,0,0),gn.rel,0,Z-2,5);
   pasang(new T.PlaneGeometry(13.8,1.3),papanResmi,0,Z-2.12,5,Math.PI);
   for(const u of[-8.6,8.6]){const[bawah,atas]=tapak(u,Z,3,3.2,hd(z0+Z)),lantai=Math.max(atas,ry(z0+Z));fondasi(u,Z,3,3.2,hd(z0+Z),bawah,lantai);const naik=lantai-ry(z0+Z);
    for(const q of[pasang(bx(2.8,2.7,3,0,1.35,0),gn.dinding,u,Z,0),pasang(bx(3.4,.25,3.6,0,2.85,0),gn.atap,u,Z,0),
    pasang(new T.PlaneGeometry(2,.9),gn.pintu,u,Z-1.52,1.7,Math.PI),pasang(new T.PlaneGeometry(2.4,.55),papanTiket,u,Z-1.54,2.5,Math.PI)])q.position.y+=naik}
   const palang=new T.Group();palang.position.set(rx(z0+Z)+4.8,ry(z0+Z)+1.05,z0+Z);palang.userData.z=z0+Z;
   for(let i=0;i<9;i++){const s=new T.Mesh(bx(.52,.14,.14,-.26-i*.52,0,0),i%2?gn.rel:gn.merah);palang.add(s)}
   g.add(palang);g.userData.palang=palang;pasang(bx(.3,1.2,.3,0,.6,0),gn.batu,4.95,Z,0)}
  if(k%8==1&&!loket)tanda(papanBromo,7.6,30,3.6);
  if(dalam<100){tanda(papanDaerah(ETAPE[ke][2]),7.8,45,4.8);if(ETAPE[ke][2]=='CEMORO LAWANG')tanda(papanTNBTS,-9,70,6)}
 }else{ // lautan pasir
  if(dalam<100)tanda(papanDaerah(ETAPE[ke][2]),7.8,45,4.8);
  g.add(ribbon(z0,[-4.4,-2.2,0,2.2,4.4],(u,z)=>ry(z)+.01,null,gn.pasir,2.5));
  for(const u of[-2.7,-1.2,1.2,2.7])g.add(ribbon(z0,[u-.18,u+.18],(q,z)=>ry(z)+.03,null,gn.batu,2.5));
  inst(banyak(50,i=>at((i%2?1:-1)*5.4,i*2,acak(.6,1),0)),[[bx(.14,.7,.14,0,.35,0),gn.rel]]);
  inst(banyak(90,()=>at(sisi()*acak(7,90),acak(0,100),acak(.12,.7),rnd()*6)),[[new T.DodecahedronGeometry(1,0).scale(1,.6,1),gn.batu]]);
  inst(banyak(120,()=>at(sisi()*acak(7,60),acak(0,100),acak(.7,1.4),rnd()*6)),[[grassG,grassM]]);
  for(let i=0;i<3;i++){const t=at(sisi()*acak(8,20),12+i*30+acak(0,8),1,acak(-.5,.5)+(rnd()<.5?0:Math.PI/2));inst([t],[[gnBadan,gn.jip[(((k+i)%4)+4)%4]],[gnAtap,gn.rel],[gnRoda,gn.ban]])}
  inst(banyak(5,()=>at(sisi()*acak(9,28),acak(0,100),acak(.9,1.1),rnd()*6)),[[gnKuda,gn.kuda]]);
  if(ETAPE[ke][2]=='LAUTAN PASIR'&&dalam>=1200&&dalam<1300){ // Pura Luhur Poten
   for(const[w,y]of[[13,.4],[11,1]])pasang(bx(w,.7,w,0,0,0),gn.batu,-22,50,y);
   for(const d of[-3,3])pasang(merge([0,1,2,3].map(i=>bx(2.4-i*.45,1.2,1.6-i*.2,0,i*1.2,0))),gn.batu,-17,50+d,1.8);
   pasang(merge([0,1,2,3,4].map(i=>new T.ConeGeometry(2.4-i*.3,.8,4).rotateY(.785).translate(0,i*1.1,0))),gn.batang,-25,50,3)}
 }
 S.add(g);return g}
function setScene(n){const p=n=='pantai';pantai=p;tol=n=='tol';gunung=n=='gunung';lintas=gunung?'gunung':tol?'tol':p?'pantai':'desa';bromo.visible=gunung;store('scene',lintas);
 for(const[k,g]of chunks){S.remove(g);g.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.isMesh)m.geometry.dispose()})}chunks.clear();
 laut.visible=darat.visible=p;for(const b of camar)b.visible=p;
 for(const b of bukit){const a=b.g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),r=Math.hypot(x,a.getZ(i))||1,q=p?Math.max(0,Math.min(1,(x/r+.05)/.3)):0;a.setY(i,b.y[i*3+1]*(1-q)-60*q)}a.needsUpdate=true;b.g.computeVertexNormals()}
 x=rx(z)+1.9;h=Math.atan(rx(z+1)-rx(z));v=0;st=0;cc=0;paintCC();gigi='D';parkir=false;sein=0;paintBtn();first=true;aturLalu();
 for(const b of document.querySelectorAll('.lintas button'))b.setAttribute('aria-pressed',b.dataset.s==lintas)}
for(const b of document.querySelectorAll('.lintas button'))b.onclick=()=>{if(b.dataset.s!=lintas)setScene(b.dataset.s)};
// ===== garasi & lalu lintas =====
// bayangan kontak di bawah kendaraan (tetap ada saat malam) dan lampu kendaraan lain
const bulat=stops=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);stops.forEach(([t,w])=>r.addColorStop(t,w));g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)};
const alasK=(tx,opsi)=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...opsi}));m.position.y=.02;return m};
const bayangTx=bulat([[0,'rgba(0,0,0,.75)'],[.6,'rgba(0,0,0,.55)'],[1,'rgba(0,0,0,0)']]),cahayaTx=bulat([[0,'rgba(255,255,255,1)'],[.3,'rgba(255,255,255,.6)'],[1,'rgba(255,255,255,0)']]);
const kilau=(warna,x,y,z,sk)=>{const q=new T.Sprite(new T.SpriteMaterial({map:cahayaTx,color:warna,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));q.position.set(x,y,z);q.scale.set(sk,sk,1);return q};
const bayangSaya=alasK(bayangTx);car.add(bayangSaya);
function hiasi(a){const besar=a.len>6,l=besar?2.5:1.85,d=a.len/2,y=besar?1.05:.75,b=alasK(bayangTx);b.scale.set(l*1.35,1,a.len*1.2);
 a.lampu=new T.Group();for(const x of[-l*.33,l*.33])a.lampu.add(kilau(0xfff1cc,x,y,d+.08,1.1),kilau(0xff1a0a,x,y+.1,-d-.08,.75));
 const sorot=alasK(cahayaTx,{color:0xffdf9e,opacity:.35,blending:T.AdditiveBlending});sorot.scale.set(l*2,1,9);sorot.position.set(0,.04,d+4.5);a.lampu.add(sorot);a.o.add(b,a.lampu)}
// palang gerbang tol terbuka otomatis saat ada kendaraan di lajurnya
function gerakPalang(dt){for(let i=PALANG.length-1;i>=0;i--){const p=PALANG[i];if(!p.m.parent||!p.m.parent.parent){PALANG.splice(i,1);continue}
 const dekat=(vz,vx,arah)=>{const d=(p.z-vz)*arah;return d>-7&&d<24&&Math.abs(vx-p.u)<2},
  ada=(p.arah>0&&dekat(z,x-rx(z),1))||LALU.some(a=>a.arah==p.arah&&dekat(a.z,a.u,p.arah));
 p.buka+=Math.max(-2*dt,Math.min(4*dt,(ada?1:0)-p.buka));p.m.rotation.z=p.sisi*p.buka*1.45}}
const KENDARAAN=[{nama:'Xpander',len:4.5,tinggi:1.75}];
let pilih=0,LALU=[],gantiModel=()=>{};
const asli=[];car.traverse(m=>{if(m.isMesh||m.isSprite)asli.push(m)});
const wadah=new T.Group();car.add(wadah);
function pakai(i){const k=KENDARAAN[i];if(!k)return;pilih=i;store('mobil',i);
 for(const m of asli)m.layers.set(i?1:0);wadah.clear();if(i){const o=k.obj.clone(true),baru=new Map(),warna=store('cat-'+k.nama);
  o.traverse(q=>{if(q.isMesh&&q.material.userData.bodi){if(!baru.has(q.material)){const c=q.material.clone();if(warna!==null)c.color.setHex(+warna);baru.set(q.material,c)}q.material=baru.get(q.material)}});wadah.add(o)}rodaSaya=cariRoda(wadah);
 for(const e of document.querySelectorAll('.garasi b'))e.textContent=k.nama;first=true;aturLalu()}
for(const b of document.querySelectorAll('.garasi button'))b.onclick=()=>pakai((pilih+ +b.dataset.d+KENDARAAN.length)%KENDARAAN.length);
function aturLalu(){LALU.forEach((a,i)=>{const n=i>>1;a.z=z+(a.arah>0?[28,60,100,140,185,230,-45][n]:[25,65,105,150,195,240,285][n]);a.v=a.vt});if(tol)lalu(0);else for(const a of LALU)a.o.visible=false}
function lalu(dt){const me=KENDARAAN[pilih].len;
 for(const a of LALU){
  if(a.arah>0){let gap=1e9,lv=a.vt;
   for(const b of LALU)if(b!=a&&b.arah>0&&b.u==a.u&&b.z>a.z){const q=b.z-a.z-(a.len+b.len)/2;if(q<gap){gap=q;lv=b.v}}
   if(Math.abs(x-rx(z)-a.u)<2&&z>a.z){const q=z-a.z-(a.len+me)/2-5;if(q<gap){gap=q;lv=v}}
   const target=gap<7?Math.min(a.vt,lv*.8):Math.min(a.vt,lv+(gap-7)*.4);a.v=Math.max(0,a.v+Math.max(-14*dt,Math.min(3*dt,target-a.v)));a.z+=a.v*dt;
   if(a.z<z-70){gantiModel(a);a.z=z+200+Math.random()*100;a.v=a.vt}else if(a.z>z+320){a.z=z-60;a.v=a.vt}
   // kendaraan pemain tidak menembus kendaraan lain
   const dz=a.z-z,du=x-rx(z)-a.u,perlu=(a.len+me)/2;
   if(Math.abs(du)<2&&Math.abs(dz)<perlu){if(gigi=='R'&&dz<0){z=a.z+perlu;v=0}else if(dz>0&&dz>perlu-1.6){z=a.z-perlu;v=Math.min(v,a.v)}else if(Math.abs(dz)<perlu-1.6){x=rx(z)+a.u+(du<0?-2:2);v*=.97}}
  }else{a.z-=a.vt*dt;if(a.z<z-40){gantiModel(a);a.z+=330+Math.random()*30}else if(a.z>z+380)a.z-=330}
  putar(a.roda,(a.arah>0?a.v:a.vt)*dt);a.o.position.set(rx(a.z)+a.u,ry(a.z),a.z);a.o.rotation.y=Math.atan((rx(a.z+1)-rx(a.z-1))/2)+(a.arah>0?0:Math.PI);a.o.visible=tol&&a.z-z<230&&z-a.z<60;a.lampu.visible=tod==1||tod==2||wx>0}}
// cat bodi bawaan untuk model tanpa tekstur warna yang benar
const BODI={'BMW i7':[0x1f3157,/^M_2023_BMW_i7_(0000|Black_Sapphire|Sparkling_Copper|crp|Matte__FF)(?!.*trans)/],'Land Cruiser':[0xecebe6,/^Paint$/],'Bus Jetbus HDD':[0xd8342c,/^BODI$/]};
function catAwal(nama,mt){const b=BODI[nama],n=mt.name;
 if(nama=='BMW i7'){if(/Windows|trans/i.test(n))mt.color.setHex(0x1b2633);else if(/shader_brake|shader_rear/.test(n))mt.color.setHex(0x9f1414);else if(/shader_turn/.test(n))mt.color.setHex(0xd98a12)}
 if(b&&b[1].test(n)){mt.color.setHex(b[0]);mt.userData.bodi=true;mt.metalness=.15;mt.roughness=.32}}
// pilihan warna cat berlaku untuk kendaraan yang sedang dipakai
window.catLain=hex=>{if(!pilih)return;wadah.traverse(o=>{if(o.isMesh&&o.material.userData.bodi)o.material.color.setHex(hex)});store('cat-'+KENDARAAN[pilih].nama,hex)};
// roda dipisah dari bodi supaya bisa berputar (jari-jari per model, meter)
const RODA={'Sport GT':.35,'Crossover':.36,'Muscle Klasik':.34,'Jeep Mungil':.37,'Land Cruiser':.42,'BMW i7':.37,'Tesla Model S':.36,'Bus Jetbus HDD':.54};
function pisahRoda(obj,r){obj.updateMatrixWorld(true);const jala=[];obj.traverse(o=>{if(o.isMesh)jala.push(o)});
 const kotak=new T.Box3().setFromObject(obj),separuh=(kotak.max.x-kotak.min.x)/2,p=new T.Vector3(),bawah=[];
 const geo=jala.map(m=>{const g=m.geometry.clone().applyMatrix4(m.matrixWorld),a=g.attributes.position;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i);if(p.y<r*.12&&Math.abs(p.x)>separuh*.5)bawah.push(p.z)}return g});
 bawah.sort((a,b)=>a-b);const gugus=[];for(const q of bawah){const t=gugus[gugus.length-1];if(t&&q-t[t.length-1]<r)t.push(q);else gugus.push([q])}
 const pusat=gugus.filter(t=>t.length>2).map(t=>(t[0]+t[t.length-1])/2),badan=new T.Group(),roda=pusat.flatMap(z=>[-1,1].map(sisi=>{const g=new T.Group();g.name='roda';g.userData.r=r;g.position.set(sisi*separuh*.7,r,z);return g}));
 jala.forEach((m,n)=>{const g=geo[n],a=g.attributes.position,idx=g.index?g.index.array:[...Array(a.count).keys()],bagian=new Map();
  for(let i=0;i<idx.length;i+=3){const tri=[idx[i],idx[i+1],idx[i+2]];
   const k=roda.findIndex(w=>tri.every(j=>{p.fromBufferAttribute(a,j);return p.x*Math.sign(w.position.x)>separuh*.52&&Math.hypot(p.y-r,p.z-w.position.z)<r*1.04}));
   if(!bagian.has(k))bagian.set(k,[]);bagian.get(k).push(...tri)}
  for(const[k,daftar]of bagian){const h=g.clone();h.setIndex(daftar);
   if(k>=0){const c=roda[k].position;h.translate(-c.x,-c.y,-c.z)}
   const q=new T.Mesh(h,m.material);q.castShadow=true;(k<0?badan:roda[k]).add(q)}});
 badan.add(...roda);return badan}
const putar=(daftar,jarak)=>{for(const w of daftar)w.rotation.x=(w.rotation.x+jarak/w.userData.r)%(Math.PI*2)};
const cariRoda=o=>{const d=[];o.traverse(q=>{if(q.name=='roda')d.push(q)});return d};
let rodaSaya=[];
// warna bervariasi untuk lalu lintas
const WARNA=[0xc62f2a,0x1f4f9c,0xf0efea,0x23262b,0x8d949c,0xe0a020,0x2f7a52,0x7a1f3d,0x1796a3,0xd8641f];
function warnaiUlang(tekstur,geser,warna){const im=tekstur.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
 const d=g.getImageData(0,0,c.width,c.height),a=d.data,cs=Math.cos(geser),sn=Math.sin(geser);let jenuh=0;
 for(let i=0;i<a.length;i+=4){const R_=a[i],G=a[i+1],B=a[i+2];if(Math.max(R_,G,B)-Math.min(R_,G,B)>60){jenuh++;const Y=.299*R_+.587*G+.114*B,I=.596*R_-.274*G-.322*B,Q=.211*R_-.523*G+.312*B,I2=I*cs-Q*sn,Q2=I*sn+Q*cs;a[i]=Y+.956*I2+.621*Q2;a[i+1]=Y-.272*I2-.647*Q2;a[i+2]=Y-1.106*I2+1.703*Q2}}
 if(jenuh<a.length/50){const w=new T.Color(warna),k=[w.r,w.g,w.b];for(let i=0;i<a.length;i+=4){const Y=(a[i]+a[i+1]+a[i+2])/3;if(Y>55&&Y<200)for(let j=0;j<3;j++)a[i+j]=a[i+j]*.35+Math.min(255,Y*1.7*k[j])*.65}}
 g.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.flipY=tekstur.flipY;t.encoding=tekstur.encoding;t.wrapS=tekstur.wrapS;t.wrapT=tekstur.wrapT;return t}
function catLalu(o,i){const baru=new Map();o.traverse(q=>{if(!q.isMesh)return;const lama=q.material;if(!baru.has(lama)){let c=lama;
  if(lama.userData.bodi){c=lama.clone();c.color.setHex(WARNA[i%WARNA.length])}
  else if(lama.map){c=lama.clone();try{c.map=warnaiUlang(lama.map,(1+i%5)*1.15+i*.11,WARNA[i%WARNA.length])}catch(e){c=lama}}
  baru.set(lama,c)}q.material=baru.get(lama)})}
// pelat nomor Jawa Timur acak: putih (pribadi) atau kuning (bus & truk)
function pasangPlat(obj,len){const acak=n=>Math.floor(Math.random()*n),huruf=()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[acak(24)],
 teksPlat=['L','W','N','P','S','M','AE','AG'][acak(8)]+' '+(1000+acak(8999))+' '+huruf()+huruf(),niaga=len>5.5;
 const t=tex(256,80,g=>{g.fillStyle=niaga?'#f2c318':'#f4f4f2';g.fillRect(0,0,256,80);g.strokeStyle='#111';g.lineWidth=5;g.strokeRect(5,5,246,70);g.fillStyle=g.strokeStyle='#000';g.textAlign='center';g.textBaseline='middle';g.font='900 52px "Arial Black",Arial,sans-serif';g.lineWidth=2;g.lineJoin='round';g.strokeText(teksPlat,128,42,234);g.fillText(teksPlat,128,42,234)});
 t.wrapS=t.wrapT=T.ClampToEdgeWrapping;const mat=new T.MeshBasicMaterial({map:t,color:0xd8d8d8}),sinar=new T.Raycaster(),p=new T.Vector3(),arah=new T.Vector3();
 obj.updateMatrixWorld(true);
 for(const sisi of[1,-1]){let kena=null;for(const y of niaga?[.95,.8,1.15,1.35,.65]:[.6,.72,.5,.85,1]){sinar.set(p.set(0,y,sisi*(len/2+2)),arah.set(0,0,-sisi));const h_=sinar.intersectObject(obj,true)[0];if(h_&&Math.abs(h_.point.z)>len*.3){kena=h_.point;break}}
  const m=new T.Mesh(new T.PlaneGeometry(niaga?.62:.48,niaga?.19:.15),mat);m.position.set(0,kena?kena.y:.7,(kena?kena.z:sisi*len/2)+sisi*.035);m.rotation.y=sisi>0?0:Math.PI;obj.add(m)}
 return obj}
// model garasi dan lalu lintas (besar) diunduh di belakang layar setelah game siap
const muatData=src=>new Promise(ok=>{const e=document.createElement('script');e.src=src;e.onload=e.onerror=ok;document.body.append(e)});
(async()=>{const hasil=[];
 await Promise.all([muatData('js/08.js?v=6'),muatData('js/09.js?v=6')]);
 for(const[nama,len,putar,b64]of(typeof GLB=='undefined'?[]:GLB)){try{
  const buf=await new Response(new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const g=await new Promise((ok,no)=>new T.GLTFLoader().parse(buf,'',ok,no)),m=g.scene,dalam=new T.Group(),obj=new T.Group();
  m.rotation.y=putar;dalam.add(m);dalam.updateMatrixWorld(true);
  const kotak=new T.Box3().setFromObject(dalam),uk=kotak.getSize(new T.Vector3()),sk=len/uk.z,c=kotak.getCenter(new T.Vector3());
  dalam.scale.setScalar(sk);dalam.position.set(-c.x*sk,-kotak.min.y*sk,-c.z*sk);obj.add(dalam);
  obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material.metalness=Math.min(o.material.metalness,.15);o.material.roughness=Math.max(o.material.roughness,.42);catAwal(nama,o.material);o.material.side=T.DoubleSide}});
  hasil.push(KENDARAAN.length);KENDARAAN.push({nama,len,tinggi:uk.y*sk,obj:pisahRoda(obj,RODA[nama])})}catch(e){console.warn('model gagal',nama,e)}}
 const antre=[];
 for(const[panjang,b64]of(typeof PAKET=='undefined'?[]:PAKET)){try{
  const buf=await new Response(new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const g=await new Promise((ok,no)=>new T.GLTFLoader().parse(buf,'',ok,no));
  for(const m of[...g.scene.children]){const len=panjang[+m.name.slice(1)];if(!len)continue;
   const dalam=new T.Group();let obj=new T.Group();dalam.add(m);dalam.updateMatrixWorld(true);
   const kotak=new T.Box3().setFromObject(dalam),uk=kotak.getSize(new T.Vector3()),sk=len/uk.z,c=kotak.getCenter(new T.Vector3());
   dalam.scale.setScalar(sk);dalam.position.set(-c.x*sk,-kotak.min.y*sk,-c.z*sk);obj.add(dalam);
   const roda=m.children.filter(q=>q.name.startsWith('roda'));
   obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material.metalness=Math.min(o.material.metalness,.15);o.material.roughness=Math.max(o.material.roughness,.5);o.material.side=T.DoubleSide}});
   if(roda.length)for(const q of roda){q.userData.r=Math.max(.3,q.position.y+m.position.y-kotak.min.y)*sk;q.userData.r=Math.min(.6,q.userData.r);q.name='roda'}
   else obj=pisahRoda(obj,len>6?.55:.34);
   antre.push({obj:pasangPlat(obj,len),len});if(len<5.5)PARKIR.push(obj.clone(true))}}catch(e){console.warn('model gagal paket',e)}}
 hasil.forEach((h,i)=>{const k=KENDARAAN[h],o=k.obj.clone(true);catLalu(o,i);antre.splice(i*4+2,0,{obj:pasangPlat(o,k.len),len:k.len})});
 const siapkan=(a,m)=>{a.o=m.obj;a.len=m.len;a.roda=cariRoda(a.o);a.vt=(m.len>6?17:22)+Math.random()*5;a.o.visible=false;hiasi(a);S.add(a.o);return a};
 // kendaraan yang sudah tertinggal ditukar dengan yang lain dari antrean
 gantiModel=a=>{if(!antre.length)return;S.remove(a.o);antre.push({obj:a.o,len:a.len});siapkan(a,antre.shift())};
 {const n=antre.length,urut=antre.map((_,i)=>antre[(i*11+9)%n]);if(n%11)antre.splice(0,n,...urut)}
 if(antre.length)LALU=Array.from({length:Math.min(14,antre.length)},(_,i)=>{const n=i>>1,arah=i%2?-1:1;
  return siapkan({arah,u:arah>0?(n%2?-2.15:2.15):(n%2?-8.25:-12.75),v:0,z:0},antre.shift())});
 pakai(0);if(tol)setScene('tol')})();
setScene(store('scene'));
// ===== menu pengaturan: pilih langsung, panel tetap terbuka =====
{const menu=$('#top'),daftar=[],
 baris=(judul,nama,aktif,pilihNya)=>{const d=document.createElement('div');d.className='atur';d.setAttribute('role','group');d.setAttribute('aria-label',judul);
  nama.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{if(aktif()!=i)pilihNya(i);segar()};d.append(b);daftar.push([b,aktif,i])});menu.insertBefore(d,$('#cam'))},
 segar=()=>{for(const[b,aktif,i]of daftar)b.setAttribute('aria-pressed',aktif()==i)},
 besar=t=>t[0].toUpperCase()+t.slice(1);
 baris('Kamera',['Luar','Kokpit','Bebas'],()=>orbit.on?2:+cab,i=>setKamera(i));
 baris('Waktu',TIME.map(t=>besar(t[0])),()=>tod,i=>setTime(i));
 baris('Cuaca',WX.map(w=>besar(w[0])),()=>wx,i=>{while(wx!=i)nextWx()});
 {const d=document.createElement('div');d.className='atur';
  for(const[nama,aktif,klik]of[['Suara',()=>sound,()=>$('#snd').click()],['Setir otomatis',()=>auto,()=>$('#auto').onclick()]]){const b=document.createElement('button');b.textContent=nama;b.onclick=()=>{klik();segar()};d.append(b);daftar.push([b,()=>+aktif(),1])}menu.insertBefore(d,$('#cam'))}
 $('#burger').addEventListener('click',segar);
 for(const id of['radio','panel','zoom']){const p=$('#'+id),b=document.createElement('button');b.className='kembali';b.textContent='‹ Kembali';
  b.onclick=()=>{p.hidden=true;for(const t of['rad','mob','zm'])$('#'+t).classList.remove('on');$('#burger').click()};p.prepend(b)}}
// ===== klakson keong: dua nada, berbunyi selama ditekan =====
{const tombol=$('#klakson');let ac,bunyi=null;
 const mulai=()=>{if(bunyi||paused)return;ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();
  const t=ac.currentTime,g=ac.createGain(),f=ac.createBiquadFilter(),kompres=ac.createDynamicsCompressor();f.type='lowpass';f.frequency.value=2600;f.Q.value=3;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.025);g.connect(f).connect(kompres).connect(ac.destination);
  const os=[[405,'sawtooth'],[408,'square'],[508,'sawtooth'],[512,'square']].map(([hz,jenis])=>{const o=ac.createOscillator();o.type=jenis;o.frequency.setValueAtTime(hz*.95,t);o.frequency.exponentialRampToValueAtTime(hz,t+.06);o.connect(g);o.start();return o});
  bunyi={g,os};tombol.classList.add('on')},
 henti=()=>{if(!bunyi)return;const{g,os}=bunyi,t=ac.currentTime;bunyi=null;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.09);for(const o of os)o.stop(t+.1);tombol.classList.remove('on')};
 tombol.addEventListener('pointerdown',e=>{e.preventDefault();tombol.setPointerCapture?.(e.pointerId);mulai()});
 for(const n of['pointerup','pointercancel','lostpointercapture','contextmenu'])tombol.addEventListener(n,e=>{e.preventDefault();henti()});
 addEventListener('keydown',e=>{if(e.code=='KeyB'&&!e.repeat&&e.target.tagName!='INPUT')mulai()});addEventListener('keyup',e=>{if(e.code=='KeyB')henti()});
 addEventListener('blur',henti);$('#pbtn').addEventListener('click',henti)}
// ===== layar penuh & HUD bersih =====
{const akar=document.documentElement,minta=akar.requestFullscreen||akar.webkitRequestFullscreen,keluar=document.exitFullscreen||document.webkitExitFullscreen,
 penuh=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),menu=$('#top'),d=document.createElement('div');
 d.className='atur';d.innerHTML='<button id="fs">Layar penuh</button><button id="hudb">HUD bersih</button>';menu.insertBefore(d,$('#cam'));
 const fs=d.querySelector('#fs'),tandai=()=>{fs.textContent=penuh()?'Keluar layar penuh':'Layar penuh';fs.setAttribute('aria-pressed',penuh())};
 fs.onclick=async()=>{try{if(penuh())await keluar.call(document);else await minta.call(akar,{navigationUI:'hide'})}catch(e){fs.textContent='Tidak didukung'}};
 if(!minta)fs.hidden=true;else{for(const n of['fullscreenchange','webkitfullscreenchange'])addEventListener(n,tandai);tandai()}
 const bersih=on=>{document.body.classList.toggle('bersih',on);if(on){menu.hidden=true;$('#burger').setAttribute('aria-expanded','false');$('#burger').textContent='☰'}};
 d.querySelector('#hudb').onclick=()=>bersih(true);$('#lihat').onclick=()=>bersih(false);
 addEventListener('keydown',e=>{if(e.code=='KeyH'&&e.shiftKey&&e.target.tagName!='INPUT')bersih(!document.body.classList.contains('bersih'))})}
// ===== flash lampu jauh: menyala selama ditekan =====
{const tombol=$('#jauh'),tx=tex(128,512,g=>{g.clearRect(0,0,128,512);const q=g.createLinearGradient(0,512,0,0);q.addColorStop(0,'rgba(225,238,255,.85)');q.addColorStop(1,'rgba(225,238,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(34,512);g.lineTo(94,512);g.lineTo(128,0);g.lineTo(0,0);g.fill()});
 tx.wrapS=tx.wrapT=T.ClampToEdgeWrapping;
 const bahan=new T.MeshBasicMaterial({map:tx,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:.6,polygonOffset:true,polygonOffsetFactor:-4}),
  sorot=new T.Mesh(new T.PlaneGeometry(6,22).rotateX(-Math.PI/2).rotateY(Math.PI),bahan);sorot.position.set(0,.07,13.3);sorot.visible=false;car.add(sorot);
 const silau=[-.62,.62].map(px=>glow(0xdcecff,px,.8,2.32,1.5));
 let tekan=false,sampai=0;
 const atur=()=>{const on=!paused&&(tekan||performance.now()<sampai);sorot.visible=on;for(const k of silau)k.visible=on;tombol.classList.toggle('kedip',on);return on},
 mulai=()=>{if(paused)return;tekan=true;sampai=performance.now()+220},henti=()=>{tekan=false};
 let turun=0;tombol.onclick=e=>{if(!e.detail)lamp('jauh')}; // keyboard: nyala/mati
 window.flashNyala=atur;
 tombol.addEventListener('pointerdown',e=>{e.preventDefault();tombol.setPointerCapture?.(e.pointerId);turun=performance.now();mulai()});
 // sentuh sebentar = lampu jauh nyala/mati, tahan = flash
 tombol.addEventListener('pointerup',()=>{if(turun&&performance.now()-turun<300){sampai=0;lamp('jauh')}turun=0});tombol.addEventListener('pointercancel',()=>{turun=0});
 for(const n of['pointerup','pointercancel','lostpointercapture','contextmenu'])tombol.addEventListener(n,e=>{e.preventDefault();henti()});
 addEventListener('keydown',e=>{if(e.code=='KeyF'&&!e.repeat&&e.target.tagName!='INPUT')mulai()});addEventListener('keyup',e=>{if(e.code=='KeyF')henti()});addEventListener('blur',henti)}
// ===== kaca spion (tanpa pantulan hidup): kaca samping di rumah spion + spion tengah model asli =====
let spionTengah,giliran=0;const PANTUL=[],lihat=new T.Vector3();
// satu kaca diperbarui tiap frame agar tetap ringan, hanya di kokpit
function pantul(){if(!cab||!PANTUL.length)return;const m=PANTUL[giliran++%PANTUL.length];car.updateMatrixWorld();
 m.cam.position.copy(car.localToWorld(lihat.copy(m.pos)));m.cam.lookAt(car.localToWorld(lihat.copy(m.arah)));
 for(const q of PANTUL)q.kaca.visible=false;R.shadowMap.autoUpdate=false;R.setRenderTarget(m.rt);R.render(S,m.cam);R.setRenderTarget(null);R.shadowMap.autoUpdate=true;for(const q of PANTUL)q.kaca.visible=true}
{const tx=tex(256,128,g=>{const q=g.createLinearGradient(0,0,90,128);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#d3d8dc');q.addColorStop(1,'#9aa1a7');g.fillStyle=q;g.fillRect(0,0,256,128);g.fillStyle='#ffffff55';g.beginPath();g.moveTo(40,0);g.lineTo(100,0);g.lineTo(46,128);g.lineTo(0,128);g.fill()});
 tx.wrapS=tx.wrapT=T.ClampToEdgeWrapping;
 const kaca=new T.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:.8,metalness:.1,roughness:.18,side:T.DoubleSide}),bingkai=new T.MeshStandardMaterial({color:0x17191c,roughness:.5,side:T.DoubleSide}),abu=new T.MeshStandardMaterial({color:0x8a8f95,roughness:.55});
 const bidang=(titik,mat)=>{const sh2=new T.Shape(titik),geo=new T.ShapeGeometry(sh2,8),p=geo.attributes.position,uv=geo.attributes.uv;geo.computeBoundingBox();const b=geo.boundingBox;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-b.min.x)/(b.max.x-b.min.x),(p.getY(i)-b.min.y)/(b.max.y-b.min.y));return new T.Mesh(geo,mat)};
 // spion samping: bidang kaca mengikuti permukaan belakang rumah spion bawaan mobil
 // pantulan: tiap kaca punya kamera belakang sendiri
 const pantulan=(lebar,tinggi,fov,pos,arah)=>{const rt=new T.WebGLRenderTarget(lebar,tinggi,{type:T.HalfFloatType}),m={rt,mat:new T.MeshBasicMaterial({map:rt.texture,color:0xdfe6ea,side:T.DoubleSide,fog:false}),cam:new T.PerspectiveCamera(fov,lebar/tinggi,.12,700),pos:new T.Vector3(...pos),arah:new T.Vector3(...arah),kaca:null};PANTUL.push(m);return m};
 // garis luar kaca diukur dari muka belakang rumah spion: sinar digeser dari tengah sampai keluar dari muka itu
 car.updateMatrixWorld(true);const sinar=new T.Raycaster(),asal=new T.Vector3(),maju_=new T.Vector3(0,0,1).transformDirection(car.matrixWorld),nor=new T.Vector3(),balikM=car.matrixWorld.clone().invert();
 const kena=(sisi,x,y)=>{sinar.set(car.localToWorld(asal.set(sisi*x,y,.3)),maju_);const h_=sinar.intersectObject(holder,true).find(q=>!q.object.material.transparent);if(!h_)return null;
  nor.copy(h_.face.normal).transformDirection(h_.object.matrixWorld).transformDirection(balikM);const z_=h_.point.clone().applyMatrix4(balikM).z;return Math.abs(nor.z)>.55&&z_>.66&&z_<.8?z_:null};
 for(const sisi of[-1,1]){const P=pantulan(256,220,30,[sisi*1.11,1.245,.67],[sisi*2.1,.72,-11]),cx=.966,cy=1.242,N=56;
  let jari=Array.from({length:N},(_,i)=>{const t=i/N*6.2832;let r=0;while(r<.13&&kena(sisi,cx+Math.cos(t)*(r+.003),cy+Math.sin(t)*(r+.003))!==null)r+=.003;return r});
  jari=jari.map((r,i)=>{const t=[jari[(i+N-1)%N],r,jari[(i+1)%N]].sort((p,q)=>p-q)[1];return Math.max(.04,t)});
  for(const[skala,mat,maju]of[[.985,bingkai,.005],[.9,P.mat,.008]]){const pos=[],uv=[],idx=[],tambah=(x,y)=>{const z_=kena(sisi,x,y)??.74-(x-.88)*.222;pos.push(sisi*x,y,z_-maju);uv.push((sisi*x-sisi*cx)/.18+.5,(y-cy)/.15+.5)},cincin=6;
   tambah(cx,cy);for(let c=1;c<=cincin;c++)jari.forEach((r,i)=>{const t=i/N*6.2832,q=r*skala*c/cincin;tambah(cx+Math.cos(t)*q,cy+Math.sin(t)*q)});
   for(let i=0;i<N;i++){const j=(i+1)%N;idx.push(0,1+i,1+j);for(let c=0;c<cincin-1;c++){const p=1+c*N,q=p+N;idx.push(p+i,q+i,q+j,p+i,q+j,p+j)}}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
   const m=new T.Mesh(geo,mat);car.add(m);if(mat===P.mat)P.kaca=m}}
 // spion tengah: persegi membulat, tangkai, dan dudukan di atas kaca depan
 const bulat=(w,hh,r)=>{const sh2=new T.Shape(),x0=-w/2,y0=-hh/2;sh2.moveTo(x0+r,y0);sh2.lineTo(-x0-r,y0);sh2.quadraticCurveTo(-x0,y0,-x0,y0+r);sh2.lineTo(-x0,-y0-r);sh2.quadraticCurveTo(-x0,-y0,-x0-r,-y0);sh2.lineTo(x0+r,-y0);sh2.quadraticCurveTo(x0,-y0,x0,-y0-r);sh2.lineTo(x0,y0+r);sh2.quadraticCurveTo(x0,y0,x0+r,y0);return sh2.getPoints(10)};
 const g=spionTengah=new T.Group(),badan=new T.Mesh(new T.ExtrudeGeometry(new T.Shape(bulat(.25,.078,.026)),{depth:.022,bevelThickness:.006,bevelSize:.006,bevelSegments:2}),bingkai);badan.position.z=-.03;
 const PT=pantulan(448,120,15,[0,1.55,-2.6],[0,.95,-22]),muka=bidang(bulat(.236,.064,.021),PT.mat);muka.position.z=.0005;PT.kaca=muka;{const uv=muka.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))}
 const tangkai=new T.Mesh(new T.CylinderGeometry(.008,.011,.05,10),abu);tangkai.position.set(0,.064,-.03);
 const dudukan=new T.Mesh(new T.BoxGeometry(.062,.026,.03),abu);dudukan.position.set(0,.098,-.036);
 const tuas=new T.Mesh(new T.BoxGeometry(.026,.016,.014),bingkai);tuas.position.set(0,-.05,-.018);
 g.add(badan,muka,tangkai,dudukan,tuas);car.add(g)}

// ===== HUD =====
{const hud=document.createElement('div');hud.id='hud';document.body.append(hud);
 const svg=(p,vb='0 0 48 48')=>`<svg viewBox="${vb}" aria-hidden="true">${p}</svg>`,
 buat=(id,label,isi,klik)=>{const b=document.createElement('button');b.id=id;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=isi;if(klik)b.onclick=klik;return b},
 grup=(id,...isi)=>{const d=document.createElement('div');d.id=id;d.append(...isi);hud.append(d);return d},
 ubah=(id,isi)=>{const b=$('#'+id);b.innerHTML=isi;b.className='k';return b};
 const lampu=buat('lampu','Lampu depan',svg('<path d="M26 12c22 0 22 24 0 24zM6 15h14M6 21h14M6 27h14M6 33h14"/>'),()=>{
  if(on.jauh){on.jauh=on.dekat=on.kota=false}else if(on.dekat)on.jauh=true;else on.dekat=on.kota=true;paintBtn()});lampu.className='k';
 const kiri=ubah('sl',svg('<path d="M5 24 23 8v9h20v14H23v9z"/>')),hazard=ubah('hz',svg('<path d="M24 7 44 40H4zM24 19l-8 14h16z"/>')),
 kanan=ubah('sr',svg('<path d="M43 24 25 8v9H5v14h20v9z"/>')),wiper=ubah('wip',svg('<path d="M4 16q20-10 40 0l-7 20H11zM15 36l12-22M31 36 19 24"/>'));
 grup('kiri',lampu,kiri,hazard,kanan,wiper);
 const gantiGigi=()=>{const urut=v<.5?['D','S','R','N']:['D','S'];if(urut.includes(gigi))gigi=urut[(urut.indexOf(gigi)+1)%urut.length];dash(v*3.6)},
 kamera=buat('kam','Ganti kamera',svg('<path d="M5 14h10l4-6h10l4 6h10v26H5z"/><circle cx="24" cy="26" r="8"/>'),()=>$('#cam').onclick()),
 tuas=buat('gigi','Ganti gigi D S R N',svg('<path d="M8 16h32M30 7l10 9-10 9M40 32H8M18 23 8 32l10 9"/>'),gantiGigi),klakson=$('#klakson');
 kamera.className=tuas.className=klakson.className='k';klakson.innerHTML=svg('<path d="M5 19v10h7l18 6V13l-18 6zM30 13l12-7v36l-12-7M14 31v9h7v-7"/>');
 grup('kanan',kamera,tuas,klakson);
 const info=(id,p)=>{const d=document.createElement('div');d.id=id;d.innerHTML=svg(p)+'<b></b>';return d};
 grup('atas',info('bbm','<path d="M10 42V8h20v34M6 42h28M15 13h10v9H15zM30 18l8 6v12a3 3 0 0 0 6 0V16l-7-7"/>'));
 $('#map').width=280;$('#map').height=208;mg.setTransform(2,0,0,2,0,0);$('#spd').width=1000;$('#spd').height=292;
 hud.append($('#nav'),$('#spd'),$('#pbtn'),$('#engine'),$('#l'),$('#r'));
 hud.append(buat('rparkir','Rem parkir',svg('<circle cx="24" cy="24" r="13"/><path d="M20 31V17h6a4.5 4.5 0 0 1 0 9h-6M8 10q-9 14 0 28M40 10q9 14 0 28"/>'),()=>{parkir=!parkir;$('#rparkir').classList.toggle('on',parkir);dash(v*3.6)}));
 const segitiga=d=>svg(`<path d="${d}"/>`),titik=[0,1,2,3].flatMap(j=>[0,1,2].map(i=>`<circle cx="${22+i*23}" cy="${30+j*27}" r="7"/>`)).join(''),
 bilah=Array.from({length:8},(_,i)=>`<rect x="16" y="${20+i*21}" width="68" height="10" rx="5"/>`).join('');
 const isi={L:segitiga('M10 24 36 8v32z'),R:segitiga('M38 24 12 8v32z'),B:svg(titik,'0 0 90 140'),G:svg(bilah,'0 0 100 200')};
 for(const b of document.querySelectorAll('#hud .c button')){const k=b.dataset.k;b.innerHTML=isi[k];b.id='k'+k}
 // semua isi menu menjadi tombol
 const tombol=(id,label,p,klik)=>{const t=buat(id,label,svg(p),klik);t.className='k';return t},
 panel=(p,asal)=>()=>{const buka=$(p).hidden;for(const[q,t]of[['#radio','#rad'],['#panel','#mob'],['#zoom','#zm']]){$(q).hidden=true;$(t).classList.remove('on')}if(buka)$(asal).onclick()};
 const AWAN='<path d="M13 32a8 8 0 0 1 1-16 11 11 0 0 1 21 2 7 7 0 0 1-1 14z"/>',
 IW=['<circle cx="30" cy="17" r="8"/><path d="M30 2v3M44 17h-3M41 6l-2 2M19 6l2 2M10 39a7 7 0 0 1 1-13 9 9 0 0 1 17 2 6 6 0 0 1-1 11z"/>',AWAN,
  '<g transform="translate(0 -5)">'+AWAN+'</g><path d="M16 33l-4 9M26 33l-4 9M36 33l-4 9"/>','<path d="M8 14h30M14 23h28M6 32h32M16 41h22"/>'],
 IT=['<circle cx="24" cy="24" r="9"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M10 38l4-4M34 14l4-4"/>',
  '<path d="M6 34h36M12 42h24M14 34a10 10 0 0 1 20 0M24 6v12M18 13l6 6 6-6"/>','<path d="M30 8a17 17 0 1 0 11 27A15 15 0 0 1 30 8z"/>',
  '<path d="M6 34h36M12 42h24M14 34a10 10 0 0 1 20 0M24 19V7M18 12l6-6 6 6"/>'];
 grup('bar',
  tombol('bmobil','Warna dan plat mobil','<path d="M8 34V25l6-12h20l6 12v9zM10 25h28M13 34v6M35 34v6"/>',panel('#panel','#mob')),
  tombol('bradio','Radio dan musik','<path d="M7 18h34v22H7zM11 18l24-11M29 26h7M29 33h7"/><circle cx="18" cy="29" r="5"/>',panel('#radio','#rad')),
  tombol('bsuara','Suara','',()=>$('#snd').click()),
  tombol('bwaktu','Ganti waktu',IT[0],()=>setTime((tod+1)%4)),
  tombol('bcuaca','Ganti cuaca',IW[0],()=>nextWx()),
  tombol('bpenuh','Layar penuh','<path d="M8 18V8h10M30 8h10v10M40 30v10H30M18 40H8V30"/>',()=>$('#fs').click()),
  tombol('bbersih','Sembunyikan tombol','<path d="M4 24s8-13 20-13 20 13 20 13-8 13-20 13S4 24 4 24zM8 40 40 8"/>',()=>$('#hudb').click()));
 if($('#fs').hidden)$('#bpenuh').remove();
 grup('kanan2',
  tombol('bjarak','Jarak kamera','<circle cx="21" cy="21" r="13"/><path d="M31 31l11 11M15 21h12M21 15v12"/>',panel('#zoom','#zm')),
  tombol('bccp','Tambah kecepatan cruise','<path d="M11 24h26M24 11v26"/>',()=>stepCC(5)),
  tombol('bcc','Cruise control','<path d="M9 37a19 19 0 1 1 30 0M24 29l9-11"/><circle cx="24" cy="29" r="3"/>',toggleCC),
  tombol('bccm','Kurangi kecepatan cruise','<path d="M11 24h26"/>',()=>stepCC(-5)));
 hud.append(tombol('bauto','Setir otomatis','<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="4"/><path d="M7 21l13 3M41 21l-13 3M24 28v14"/>',()=>$('#auto').onclick()));
 for(const b of document.querySelectorAll('.kembali')){b.textContent='✕ Tutup';b.onclick=()=>{b.parentNode.hidden=true;for(const t of['#rad','#mob','#zm'])$(t).classList.remove('on')}}
 let kunci='';const segarkan=()=>{const k=[tod,wx,sound].join();if(k!=kunci){kunci=k;$('#bwaktu').innerHTML=svg(IT[tod]);$('#bcuaca').innerHTML=svg(IW[wx]);
   $('#bsuara').innerHTML=svg('<path d="M6 18h8l12-10v32L14 30H6z"/>'+(sound?'<path d="M33 16q7 8 0 16M38 10q12 14 0 28"/>':'<path d="M32 18l12 12M44 18 32 30"/>'))}
  for(const[id,n]of[['bauto',auto],['bcc',cc>0],['bmobil',!$('#panel').hidden],['bradio',!$('#radio').hidden],['bjarak',!$('#zoom').hidden]])$('#'+id).classList.toggle('on',n)};
 setInterval(segarkan,200);segarkan();
 // tombol dikelompokkan per fungsi; tiap kelompok dibuka-tutup sendiri
 {const induk=grup('fungsi'),buka=(store('buka')||'').split(','),
  DAFTAR=[['lampu','Lampu dan wiper','<path d="M17 31a13 13 0 1 1 14 0v5H17zM18 42h12"/>',['#lampu','#wip'],()=>on.dekat||on.kota||on.jauh||wiping],
   ['sein','Sein dan hazard','<path d="M4 24 18 12v24zM44 24 30 12v24z"/>',['#sl','#hz','#sr'],()=>sein!=0],
   ['setir','Cruise dan setir otomatis','<path d="M7 42 18 6M41 42 30 6M24 9v5M24 21v6M24 34v7"/>',['#bccm','#bcc','#bccp','#bauto'],()=>cc>0||auto],
   ['audio','Radio dan suara','<path d="M18 36V10l22-4v26"/><circle cx="12" cy="36" r="6"/><circle cx="34" cy="32" r="6"/>',['#bradio','#bsuara'],()=>!$('#radio').hidden],
   ['tampil','Tampilan dan mobil','<path d="M6 12h36M6 24h36M6 36h36M16 7v10M32 19v10M20 31v10"/>',['#bjarak','#bwaktu','#bcuaca','#bmobil','#bpenuh','#bbersih'],()=>!$('#panel').hidden||!$('#zoom').hidden]];
  const kelompok=DAFTAR.map(([nama,label,ikon,isi,aktif])=>{const baris=document.createElement('div'),isiB=document.createElement('div');baris.className='fn';isiB.className='isi';
   isiB.append(...isi.map(s=>$(s)).filter(Boolean));
   const k=tombol('g'+nama,label,ikon,()=>{isiB.hidden=!isiB.hidden;k.setAttribute('aria-expanded',!isiB.hidden);store('buka',kelompok.filter(q=>!q.isiB.hidden).map(q=>q.nama).join())});
   isiB.hidden=!buka.includes(nama);k.setAttribute('aria-expanded',!isiB.hidden);baris.append(k,isiB);induk.append(baris);return{nama,k,isiB,aktif}});
  for(const id of['#kiri','#bar','#kanan2'])$(id).remove();
  const tandai=()=>{for(const q of kelompok)q.k.classList.toggle('aktif',!!q.aktif())};setInterval(tandai,200);tandai()}
 addEventListener('keydown',e=>{if(e.repeat||e.target.tagName=='INPUT')return;if(e.code=='KeyG')gantiGigi();if(e.code=='KeyN')$('#rparkir').click()});
 setInterval(()=>{$('#bbm b').textContent=Math.ceil(bbm)+'%';
  $('#lampu').classList.toggle('on',on.dekat||on.kota);$('#lampu').classList.toggle('jauh',on.jauh);$('#rparkir').classList.toggle('on',parkir)},250);
 dash(0)}
syncBgm();
requestAnimationFrame(loop);
{const b=document.getElementById('go');b.disabled=false;b.textContent='Mulai';b.focus()}
