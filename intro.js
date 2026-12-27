/* intro screen as pixel art: one coarse pixel grid shared by the scene, the logo and the control icons.
   A limited night palette, ordered (Bayer) dithering instead of gradients, animation stepped at 12 frames a second.
   The scene reads the load progress from #near's --p: the island grows as the ferry comes in. */
(()=>{
const near=document.getElementById('near'),intro=document.getElementById('intro');if(!near||!intro)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
const rgba=c=>(255<<24)|(c[2]<<16)|(c[1]<<8)|c[0];
const ramp=a=>a.map(h=>rgba(hex(h)));
// palette
const SKY=ramp(['#07050f','#0c0819','#140c26','#1e1135','#2c1742','#3e1f4c','#562953','#723756','#8e4a5a']);
const SEA=ramp(['#020408','#04080f','#080f1a','#0e1725','#152133','#1f2d44']);
const ISL=rgba(hex('#0b0812')),ISL2=rgba(hex('#181220')),ISL3=rgba(hex('#241a2c'));
const CITY=rgba(hex('#120b1c'));
const WARM=rgba(hex('#ffcf86')),WARM2=rgba(hex('#b8875a')),WARM3=rgba(hex('#5e4636')),PINK=rgba(hex('#ff5ea8')),PINK2=rgba(hex('#7a2f5a'));
const LAMP=rgba(hex('#fff2c4')),BEAM=rgba(hex('#e9d6a8')),BEAM2=rgba(hex('#8f7f78'));
const HULL=rgba(hex('#d8d4c8')),HULL2=rgba(hex('#9e998e')),DECK=rgba(hex('#2a2024')),DECK2=rgba(hex('#3b2e33')),RAIL=rgba(hex('#b9b5aa')),RED=rgba(hex('#ff4a3a')),RED2=rgba(hex('#7a2620'));
const MOON=rgba(hex('#efe6d2')),MOON2=rgba(hex('#a89c94')),SNOW=rgba(hex('#e6e2ee')),SNOW2=rgba(hex('#8a849c')),STAR=rgba(hex('#d9d2e8')),STAR2=rgba(hex('#6d6584'));
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bay=(x,y)=>B4[(y&3)*4+(x&3)];
const hash=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};

const cv=document.createElement('canvas');cv.id='npx';cv.setAttribute('aria-hidden','true');near.innerHTML='';near.appendChild(cv);
const cx=cv.getContext('2d');
let P=4,W=0,H=0,img=null,buf=null;
const pxSize=()=>Math.max(2,Math.round(Math.min(innerHeight/150,innerWidth/240)));
const size=()=>{P=pxSize();W=Math.ceil(innerWidth/P);H=Math.ceil(innerHeight/P);cv.width=W;cv.height=H;cv.style.width=W*P+'px';cv.style.height=H*P+'px';img=cx.createImageData(W,H);buf=new Uint32Array(img.data.buffer);stars=null;flakes=null;logo&&logo.build();icons()};
const put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)buf[y*W+x]=c};
const dith=(x,y,a)=>a>bay(x,y);// true with probability a: a dithered alpha
const line=(x0,y0,x1,y1,c)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){put(x0,y0,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};

// island outline from the old drawing, in its own units (x -260..260, up negative)
const ISO=[[-260,0],[-200,-18],[-170,-30],[-130,-60],[-96,-88],[-62,-96],[-40,-110],[-18,-104],[0,-92],[20,-80],[34,-62],[56,-58],[80,-55],[96,-41],[120,-36],[150,-30],[170,-24],[200,-12],[240,-3],[260,0]];
const isoH=u=>{if(u<=-260||u>=260)return 0;for(let i=0;i<ISO.length-1;i++){const a=ISO[i],b=ISO[i+1];if(u<=b[0]){const t=(u-a[0])/(b[0]-a[0]);return-(a[1]+(b[1]-a[1])*t)}}return 0};
const ILIGHTS=[[-112,-14,WARM],[-90,-12,WARM],[-58,-30,WARM],[24,-24,WARM],[70,-20,WARM],[150,-10,WARM],[180,-6,WARM],[-140,-8,WARM],[110,-14,WARM],[210,-6,PINK],[222,-4,PINK]];
const IHOUSE=[[-122,-100,-24],[-96,-84,-30],[-70,-58,-44],[6,22,-40],[40,52,-48],[128,146,-22],[160,172,-20]];

let stars=null,flakes=null,pd=0,last=0,acc=0,t=0;
const progress=()=>{const v=parseFloat(near.style.getPropertyValue('--p'));return isFinite(v)?v:0};
const frame=()=>{
 const hz=Math.round(H*.711),cxm=W/2;
 if(!stars){stars=[];for(let i=0;i<W*hz/90;i++){const x=Math.floor(hash(i,1)*W),y=Math.floor(hash(i,2)*hz*.8);stars.push([x,y,hash(i,3)])}}
 if(!flakes){flakes=[];for(let i=0;i<Math.round(W*H/420);i++)flakes.push([hash(i,7)*W,hash(i,8)*H,.35+hash(i,9)*.9,hash(i,10)*6.28,hash(i,11)<.25])}
 // sky: dithered ramp, glow toward the horizon
 for(let y=0;y<hz;y++){const v=Math.pow(y/hz,1.6)*(SKY.length-1);for(let x=0;x<W;x++){const g=Math.exp(-Math.pow((x-cxm)/(W*.6),2))*.6;let k=Math.floor(v*(.82+.18*g)+bay(x,y));buf[y*W+x]=SKY[Math.min(SKY.length-1,k)]}}
 // stars, some of them twinkling
 for(const[x,y,r]of stars){const tw=r<.3?Math.sin(t*(2+r*9)+r*40)>.2:true;if(!tw)continue;put(x,y,r>.85?STAR:STAR2)}
 // moon, a thin crescent with a dithered halo
 {const mx=Math.round(W*.79),my=Math.round(hz*.24),R=Math.max(3,Math.round(H/34));for(let y=-R*4;y<=R*4;y++)for(let x=-R*4;x<=R*4;x++){const d=Math.hypot(x,y);if(d<=R){const d2=Math.hypot(x-R*.45,y+R*.2);put(mx+x,my+y,d2>R*.92?(d>R-1.2?MOON2:MOON):SKY[1])}else if(d<R*4&&dith(mx+x,my+y,.22*(1-d/(R*4))))put(mx+x,my+y,SKY[Math.min(SKY.length-1,Math.floor((my+y)/hz*SKY.length)+2)])}}
 // distant city on the left of the horizon, windows blinking
 for(let x=0;x<W*.24;x++){const b=Math.floor(x/5),h=Math.floor(2+hash(b,21)*Math.max(3,H/30))*(1-x/(W*.24))+1;for(let y=hz-h;y<hz;y++)put(x,y,CITY);if(hash(x,22)<.18){const wy=hz-1-Math.floor(hash(x,23)*(h-1));if(Math.sin(t*.7+x)>-.6)put(x,wy,hash(x,24)<.8?WARM3:WARM2)}}
 // sea: dithered ramp
 for(let y=hz;y<H;y++){const v=(y-hz)/(H-hz);for(let x=0;x<W;x++){let k=Math.floor((1-Math.pow(v,.7))*(SEA.length-1.4)+bay(x,y)*.95);buf[y*W+x]=SEA[Math.max(0,Math.min(SEA.length-1,k))]}}
 // swell: short bright dashes drifting, slower and denser near the horizon
 for(let y=hz+1;y<H;y++){const v=(y-hz)/(H-hz),len=2+Math.round(v*9),sp=(2+v*10)*(y%2?1:-1);for(let x=0;x<W;x++){const cell=Math.floor((x+t*sp)/len);if(hash(cell,y*3)>.93-.04*(1-v))put(x,y,SEA[SEA.length-1-(v>.5?1:0)])}}
 // island, grows with progress
 const s=.35+pd*2.1,ux=W/1600*s,uy=H/900*s;
 const ix=u=>cxm+u*ux,iy=v=>hz+v*uy;
 {const x0=Math.floor(ix(-260)),x1=Math.ceil(ix(260));for(let x=x0;x<=x1;x++){const u=(x-cxm)/ux,h=isoH(u)*uy;for(let y=Math.floor(hz-h);y<hz;y++)put(x,y,ISL);if(h>1)put(x,Math.floor(hz-h),ISL2)}
  // houses on the shoulders
  for(const[a,b,top]of IHOUSE){const xa=Math.round(ix(a)),xb=Math.round(ix(b)),yt=Math.round(iy(top));const base=Math.round(hz-isoH((a+b)/2)*uy*.5);for(let x=xa;x<=xb;x++)for(let y=Math.min(yt,base);y<hz;y++)put(x,y,x===xa?ISL3:ISL2)}
  // lights, each with its broken reflection on the water
  for(const[a,b,c]of ILIGHTS){const x=Math.round(ix(a)),y=Math.round(iy(b));const on=hash(a,b)>.15||Math.sin(t*1.3+a)>0;if(!on)continue;put(x,y,c);if(s>1.3){put(x+1,y,c===PINK?PINK2:WARM2)}const L=Math.round((H-hz)*(.25+.25*hash(a,5)));for(let k=2;k<L;k++){const yy=hz+k;if(Math.sin(k*1.7+t*4+a)>.35-.5*(k/L)){put(x+(Math.sin(k*.9+t*3)>.6?1:0),yy,k<L*.4?(c===PINK?PINK2:WARM2):WARM3)}}}
  // lighthouse at the east point: tower, lamp, sweeping beam
  const lx=Math.round(ix(238)),lt=Math.round(iy(-34)),lb=Math.round(iy(-2)),lw=Math.max(1,Math.round(5*ux));for(let y=lt;y<=lb;y++)for(let x=lx-Math.floor(lw/2);x<=lx+Math.floor(lw/2);x++)put(x,y,(y-lt)%Math.max(3,Math.round(9*uy))<Math.max(1,Math.round(3*uy))?RED2:HULL2);
  const ly=lt-1,th=t*.9,sw=Math.sin(th),fc=Math.cos(th);
  if(!RM){const Lb=W*.55*Math.abs(sw),dir=sw>0?1:-1;for(let k=1;k<Lb;k++){const half=k*.09+.5,a=.55*(1-k/Lb)*(.4+.6*Math.abs(sw));for(let j=-Math.ceil(half);j<=Math.ceil(half);j++){const xx=lx+dir*k,yy=ly+j;if(dith(xx,yy,a*(1-Math.abs(j)/(half+1))))put(xx,yy,k<Lb*.3?BEAM:BEAM2)}}}
  const fl=Math.max(0,fc);put(lx,ly,LAMP);put(lx-1,ly,BEAM);put(lx+1,ly,BEAM);
  if(fl>.6){const R=2+fl*5;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const d=Math.hypot(x,y);if(d<R&&dith(lx+x,ly+y,(1-d/R)*fl))put(lx+x,ly+y,d<R*.4?LAMP:BEAM)}}
  // its long reflection
  for(let k=1;k<(H-hz)*.8;k++){if(Math.sin(k*1.3+t*5)>.1+.6*(k/(H-hz)))put(lx+(Math.sin(k*.7+t*2)>.5?1:0),hz+k,k<8?BEAM:BEAM2)}}
 // the bow of the ferry, bobbing a pixel
 {const bob=RM?0:Math.round(Math.sin(t*1.1)),yt=Math.round(H*.747)+bob,yd=Math.round(H*.776)+bob,hw=W*.175,dw=W*.144;
  for(let y=yt;y<H;y++){const d=(y-yt)/(H-yt),w=hw*Math.pow(d,.55);for(let x=Math.round(cxm-w);x<=Math.round(cxm+w);x++)put(x,y,Math.abs(x-cxm)>w-1.5?HULL2:HULL)}
  for(let y=yd;y<H;y++){const d=(y-yd)/(H-yd),w=dw*Math.pow(d,.55);for(let x=Math.round(cxm-w);x<=Math.round(cxm+w);x++)put(x,y,dith(x,y,.18)?DECK2:DECK)}
  const r1=Math.round(H*.844)+bob,r2=Math.round(H*.81)+bob;line(cxm-W*.118,r1+Math.round(H*.07),cxm,Math.round(H*.778)+bob,RAIL);line(cxm,Math.round(H*.778)+bob,cxm+W*.118,r1+Math.round(H*.07),RAIL);line(cxm-W*.094,r1+Math.round(H*.04),cxm,Math.round(H*.793)+bob,RAIL);line(cxm,Math.round(H*.793)+bob,cxm+W*.094,r1+Math.round(H*.04),RAIL);
  const on=RM||Math.sin(t*2.2)>-.3;put(cxm,Math.round(H*.758)+bob,on?RED:RED2);if(on){put(cxm-1,Math.round(H*.758)+bob,RED2);put(cxm+1,Math.round(H*.758)+bob,RED2)}}
 // falling snow over everything
 for(const f of flakes){const[x,y,spd,ph,big]=f;const xx=x+Math.sin(t*.8+ph)*2;put(xx,y,big?SNOW:SNOW2);if(big&&spd>1)put(xx,y+1,SNOW2)}
 cx.putImageData(img,0,0);
};
const step=dt=>{t+=dt;const pt=progress();pd+=(pt-pd)*(1-Math.exp(-dt/(pt<pd?4.5:.7)));if(flakes&&!RM)for(const f of flakes){f[1]+=f[2]*dt*7;if(f[1]>=H){f[1]=-1;f[0]=Math.random()*W}}};
const loop=now=>{requestAnimationFrame(loop);const dt=Math.min(.25,(now-(last||now))/1000);last=now;if(intro.classList.contains('gone')&&getComputedStyle(intro).visibility==='hidden')return;acc+=dt;if(acc<1/12)return;step(acc);acc=0;frame()};

// the logo, redrawn on the same grid: hard alpha, posterised colours with ordered dithering, a solid pixel shadow
const logo=(()=>{const h1=document.getElementById('logo'),im=h1&&h1.querySelector('img');if(!im)return null;const lc=document.createElement('canvas');lc.className='pxlogo';lc.setAttribute('role','img');lc.setAttribute('aria-label',im.alt||'');im.classList.add('pxhide');h1.appendChild(lc);const lx=lc.getContext('2d',{willReadFrequently:true});
 const build=()=>{if(!im.complete||!im.naturalWidth)return;const css=Math.min(innerWidth*.86,900),lw=Math.max(40,Math.round(css/P)),lh=Math.round(lw*im.naturalHeight/im.naturalWidth),pad=3;lc.width=lw+pad;lc.height=lh+pad;lc.style.width=(lw+pad)*P+'px';lc.style.height=(lh+pad)*P+'px';lx.imageSmoothingEnabled=true;lx.imageSmoothingQuality='high';lx.clearRect(0,0,lc.width,lc.height);lx.drawImage(im,0,0,lw,lh);
  const src=lx.getImageData(0,0,lc.width,lc.height),d=src.data,out=lx.createImageData(lc.width,lc.height),o=out.data,Wl=lc.width,Hl=lc.height,L=5;
  const op=new Uint8Array(Wl*Hl);for(let i=0;i<Wl*Hl;i++)op[i]=d[i*4+3]>110?1:0;
  const TONE=['#120a22','#3b2150','#8a3e62','#d9805e','#ffd79a'].map(hex);
  for(let y=0;y<Hl;y++)for(let x=0;x<Wl;x++){const i=y*Wl+x,j=i*4;if(op[i]){const r=d[j]/255,g=d[j+1]/255,bl=d[j+2]/255,mx=Math.max(r,g,bl),mn=Math.min(r,g,bl),lum=.3*r+.59*g+.11*bl;let c;
    if(lum>.8&&mx-mn<.18)c=[246,240,228];/* the white outline stays paper white */else{/* letters filled with the horizon's own sunset, light at the top, plum at the foot; a trace of the photo kept in the grain */const v=1-y/Hl,k=Math.max(0,Math.min(TONE.length-1,Math.floor(v*(TONE.length-.2)-.35+(lum-.35)*.55+(bay(x,y)-.5)*.9)));c=TONE[k]}
    o[j]=c[0];o[j+1]=c[1];o[j+2]=c[2];o[j+3]=255}else{const sx=x-1,sy=y-2;if(sx>=0&&sy>=0&&op[sy*Wl+sx]){o[j]=4;o[j+1]=2;o[j+2]=8;o[j+3]=235}}}
  lx.putImageData(out,0,0)};
 if(im.complete)build();else im.addEventListener('load',build);return{build}})();

// control icons as small pixel sprites in place of emoji
const SPR={'\u{1F6B6}':['....##....','....##....','...####...','..#.##.#..','.#..##..#.','....##....','...#..#...','..#....#..','.#......#.'],
 '\u{1F440}':['...#####...','.##.....##.','#...###...#','#..#####..#','#...###...#','.##.....##.','...#####...'],
 '\u270B':['..#.#.#...','..#.#.#.#.','..#.#.#.#.','#.#######.','.########.','..#######.','..######..','...####...'],
 '\u{1F932}':['.##...##.','#########','#########','.#######.','..#####..','...###...','....#....'],
 '\u{1F5FA}':['###########','#...#...#.#','#.#.#...#.#','#...#.#.#.#','#...#...#.#','###########'],
 '\u{1F4F7}':['...###....','##########','#........#','#..####..#','#.##..##.#','#.##..##.#','#..####..#','##########'],
 '\u{1F3A5}':['#######....','#.....#..##','#.....#.###','#.....#####','#.....#.###','#.....#..##','#######....']};
const sprURL={};const sprite=rows=>{const w=rows[0].length+2,h=rows.length+2,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),id=g.createImageData(w,h),q=id.data;const on=(x,y)=>y>=1&&y<=rows.length&&x>=1&&x<=rows[0].length&&rows[y-1][x-1]==='#';for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4;if(on(x,y)){q[j]=244;q[j+1]=236;q[j+2]=216;q[j+3]=255}else if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)){q[j]=8;q[j+1]=6;q[j+2]=10;q[j+3]=255}}g.putImageData(id,0,0);return[c.toDataURL(),w,h]};
const icons=()=>{const ps=Math.max(2,Math.round(P/2));document.querySelectorAll('.keys b').forEach(b=>{const k=(b.dataset.ic||b.textContent).replace('\uFE0F','').trim();if(!SPR[k])return;b.dataset.ic=k;if(!sprURL[k])sprURL[k]=sprite(SPR[k]);const[u,w,h]=sprURL[k];b.innerHTML='';const i=new Image();i.src=u;i.alt='';i.className='pxi';i.style.width=w*ps+'px';i.style.height=h*ps+'px';b.appendChild(i)})};

size();addEventListener('resize',()=>{clearTimeout(size.t);size.t=setTimeout(size,120)});
frame();requestAnimationFrame(loop);
})();
