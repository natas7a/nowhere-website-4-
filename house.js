// The yellow house, rebuilt clean: the same ochre palazzo with two domed towers, arched windows, cornices and a balustrade,
// a checkered hall, a red salon, a green dining room, a pink bedroom upstairs and a loggia for the snowboard.
// Floors: ground .95, first 5.02. Walls are real boxes, so what you see is what stops you.
import {U} from './shade.js';
export const buildHouse=({T,S,solids,tint,box,cyl,ball,vc,mat,light,mergeGeometries,ramp})=>{
 const OUT=[],IN=[],GL=[];const solid=g=>solids.push({geometry:g});
 const C={yel:[.44,.32,.13],yel2:[.45,.32,.12],cream:[.74,.67,.52],stone:[.4,.36,.3],roof:[.4,.16,.09],dome:[.46,.33,.16],gold:[1.2,.85,.3],
  hall:[.3,.31,.28],study:[.24,.29,.35],salon:[.36,.11,.09],dine:[.17,.27,.19],bed:[.64,.42,.44],mid:[.26,.31,.4],gal:[.46,.39,.3],lib:[.24,.17,.12],ceil:[.44,.4,.33],wood:[.27,.16,.08],wood2:[.2,.11,.055],plaster:[.8,.77,.72],iron:[.05,.045,.04]};
 const Y0=.95,Y1=5.02,G0=4.75,R0=8.7;
 let INNER=false,PT=0;const add=(arr,g,c,pt)=>{const t=tint(g,...c),n=t.attributes.position.count;t.setAttribute('pat',new T.Float32BufferAttribute(new Float32Array(n).fill(pt??PT),1));(INNER&&arr===OUT?IN:arr).push(t)};
 // a wall along x (at z=c) or along z (at x=c), from a0 to a1, y0..y1, with openings [a,b,oy0,oy1,kind]; kind 'w' window, 'd' door, 'o' open
 // out = +1 if the outside is on the +side, -1 if on the -side, 0 for an interior wall (both faces cin)
 const wall=(ax,c,a0,a1,y0,y1,ops,cout,cin,out,t=.4)=>{ops=[...ops].sort((p,q)=>p[0]-q[0]);
  const piece=(a,b,ya,yb,arr,col,off,th)=>{if(b-a<.005||yb-ya<.005)return;const g=ax==='x'?box(a,b,ya,yb,c+off-th/2,c+off+th/2):box(c+off-th/2,c+off+th/2,ya,yb,a,b);add(arr,g,col,arr===OUT&&!INNER?(col===C.yel?15:8):col===C.plaster?33:col===C.lib?5:col===C.gal?16:col===C.yel?8:9)};
  const both=(a,b,ya,yb)=>{if(out===0){piece(a,b,ya,yb,IN,cin,0,t)}else{piece(a,b,ya,yb,OUT,cout,out*t/4,t/2);piece(a,b,ya,yb,IN,cin,-out*t/4,t/2)}};
  let x=a0;for(const[a,b,oy0,oy1]of ops){both(x,a,y0,y1);both(a,b,y0,oy0);both(a,b,oy1,y1);x=b}both(x,a1,y0,y1);
  // collision: holes only where you can walk through
  let cx=a0;const cs=(a,b,ya,yb)=>{if(b-a<.005||yb-ya<.005)return;solid(ax==='x'?box(a,b,ya,yb,c-t/2,c+t/2):box(c-t/2,c+t/2,ya,yb,a,b))};
  for(const[a,b,oy0,oy1,k]of ops){if(k==='w')continue;cs(cx,a,y0,y1);cs(a,b,y0,oy0);cs(a,b,oy1,y1);cx=b}cs(cx,a1,y0,y1);
  // frames, sills, keystones and glass on the outside face
  if(INNER){for(const[a,b,oy0,oy1,k]of ops)for(const sd of[-1,1]){const fo=sd*(t/2+.03),fr=(p,q,ya,yb)=>add(IN,ax==='x'?box(p,q,ya,yb,c+fo-.03,c+fo+.03):box(c+fo-.03,c+fo+.03,ya,yb,p,q),C.cream);fr(a-.12,a,oy0,oy1+.12);fr(b,b+.12,oy0,oy1+.12);fr(a-.12,b+.12,oy1,oy1+.12)}return}
  for(const[a,b,oy0,oy1,k]of ops){if(k==='o')continue;const fo=out===0?0:out*(t/2+.04),dir=out||1;const fr=(p,q,ya,yb,dd=.08)=>add(OUT,ax==='x'?box(p,q,ya,yb,c+fo-dd/2,c+fo+dd/2):box(c+fo-dd/2,c+fo+dd/2,ya,yb,p,q),C.cream);
   if(out!==0){fr(a-.14,a,oy0-.06,oy1+.12);fr(b,b+.14,oy0-.06,oy1+.12);fr(a-.14,b+.14,oy1,oy1+.14);if(k==='w')fr(a-.22,b+.22,oy0-.14,oy0,.2);fr((a+b)/2-.13,(a+b)/2+.13,oy1+.02,oy1+.3,.12);
    // a round arch over the opening
    const ar=new T.TorusGeometry((b-a)/2+.07,.06,5,16,Math.PI);if(ax==='z')ar.rotateY(Math.PI/2);ar.translate(ax==='x'?(a+b)/2:c+fo,oy1+.12,ax==='x'?c+fo:(a+b)/2);add(OUT,ar,C.cream)}
   if(k==='w'){const gq=new T.PlaneGeometry(b-a,oy1-oy0);if(ax==='z')gq.rotateY(Math.PI/2);gq.translate(ax==='x'?(a+b)/2:c,(oy0+oy1)/2,ax==='x'?c:(a+b)/2);GL.push(gq);
    // glazing bars
    const mb=.035;add(IN,ax==='x'?box((a+b)/2-mb,(a+b)/2+mb,oy0,oy1,c-.03,c+.03):box(c-.03,c+.03,oy0,oy1,(a+b)/2-mb,(a+b)/2+mb),C.cream);for(const f of[.38,.7]){const yy=oy0+(oy1-oy0)*f;add(IN,ax==='x'?box(a,b,yy-mb,yy+mb,c-.03,c+.03):box(c-.03,c+.03,yy-mb,yy+mb,a,b),C.cream)}}}};
 const win=(cs,w,ya,yb)=>cs.map(c=>[c-w/2,c+w/2,ya,yb,'w']);
 const GW=[1.9,4.1],FW=[6,8];
 // ---------- front block: x -9.2..19.4, z 47.5..60.3
 const XA=-9.2,XB=19.4,ZA=47.5,ZB=60.3,top=R0;
 // south facade: door, ground windows; first floor open in the middle for the loggia
 wall('x',ZA,XA,XB,0,Y1,[...win([-2.9,.9],1.25,...GW),[4.25,6.15,Y0,3.75,'d'],...win([9.9,12.9],1.25,...GW)],C.yel,C.hall,-1);
 wall('x',ZA,XA,2.6,Y1,top,win([-2.9,.9],1.2,...FW),C.yel,C.bed,-1);wall('x',ZA,10,XB,Y1,top,win([12.9],1.2,...FW),C.yel,C.plaster,-1);
 // the loggia: an inner wall of arches set back, a balustrade on the front edge with a gap for the board
 wall('x',49.4,2.6,10,Y1,top,[[3.05,4.45,Y1,7.6,'d'],[5.3,7.1,Y1,7.8,'d'],[7.95,9.35,Y1,7.6,'d']],C.yel,C.mid,-1,.36);
 wall('z',2.6,ZA,49.4,Y1,top,[],C.yel,C.bed,1,.4);wall('z',10,ZA,49.4,Y1,top,[],C.yel,C.dine,-1,.4);
 add(OUT,box(2.6,10,Y1-.27,Y1,ZA-.3,49.4),C.stone);solid(box(2.6,10,Y1-.27,Y1,ZA-.3,49.4));
 {const bal=(a,b)=>{add(OUT,box(a,b,Y1,Y1+.12,ZA-.28,ZA-.06),C.cream);add(OUT,box(a,b,Y1+.92,Y1+1.04,ZA-.32,ZA-.02),C.cream);for(let x=a+.15;x<b-.1;x+=.3)add(OUT,cyl(.055,.07,.8,x,Y1+.12,ZA-.17,6),C.cream);solid(box(a,b,Y1,Y1+1.04,ZA-.3,ZA-.04))};bal(2.6,10)}
 // ceiling of the loggia, columns at the front
 add(OUT,box(2.6,10,top-.25,top,ZA-.3,49.4),C.cream);for(const x of[2.9,5.15,7.25,9.7])add(OUT,cyl(.17,.2,top-.25-Y1-1.04,x,Y1+1.04,ZA-.17,10),C.cream);
 // north facade: the stair goes through below, the upper corridor arrives above
 wall('x',ZB,XA,XB,0,Y1,[...win([-7],1.25,...GW),[-.9,.7,Y0,3.7,'d'],[3.2,7.8,Y0,4.6,'o'],...win([17.6],1.25,...GW)],C.yel,C.hall,1);
 wall('x',ZB,XA,XB,Y1,top,[...win([-7],1.2,...FW),[10.6,15.8,Y1,7.6,'o'],...win([17.6],1.2,...FW)],C.yel,C.mid,1);
 // west and east facades
 for(const[x,o,ci0,ci1]of[[XA,-1,C.salon,C.bed],[XB,1,C.dine,C.plaster]]){wall('z',x,ZA,ZB,0,Y1,win([54.6,57.7],1.25,...GW),C.yel,ci0,o);wall('z',x,ZA,ZB,Y1,top,win([54.6,57.7],1.2,...FW),C.yel,ci1,o)}
 // inside, ground floor: hall between the salon and the dining room
 INNER=true;wall('z',2.6,ZA,ZB,Y0,G0,[[52.2,54.2,Y0,3.9,'d']],C.hall,C.salon,1,.3);wall('z',7.8,ZA,58.2,Y0,G0,[[52.2,54.2,Y0,3.9,'d']],C.dine,C.hall,1,.3);INNER=false;
 // first floor: bedroom | middle room | east room (the corridor from the back comes in here)
 INNER=true;wall('z',2.6,49.4,ZB,Y1,top,[[52.2,54.2,Y1,7.9,'d']],C.mid,C.bed,1,.3);wall('z',10,49.4,ZB,Y1,top,[[52.2,54.2,Y1,7.9,'d']],C.plaster,C.mid,1,.3);INNER=false;
 // floors and ceilings
 const slab=(x0,x1,z0,z1,y,th,col,arr=IN)=>{add(arr,box(x0,x1,y-th,y,z0,z1),col,8);solid(box(x0,x1,y-th,y,z0,z1))};
 add(OUT,box(XA-.25,XB+.25,0,Y0-.03,ZA-.25,ZB+.25),C.stone,1);solid(box(XA,XB,0,Y0,ZA,ZB));
 // the hall's chequerboard, parquet elsewhere
 for(let i=0;i<9;i++)for(let j=0;j<21;j++){const x=2.75+i*.56,z=ZA+.2+j*.6;if(x+.56>7.65||z+.6>ZB-.2)continue;add(IN,box(x,x+.56,Y0,Y0+.012,z,z+.6),(i+j)%2?[.06,.055,.05]:[.7,.66,.58],3)}
 const parquet=(x0,x1,z0,z1,y)=>{for(let x=x0,k=0;x<x1-.01;x+=.24,k++)add(IN,box(x,Math.min(x+.24,x1),y,y+.012,z0,z1),C.wood,14)};
 parquet(XA+.2,2.45,ZA+.2,ZB-.2,Y0);parquet(7.95,XB-.2,ZA+.2,ZB-.2,Y0);
 // first floor slab with the hole over nothing: it is whole, the stair leaves through the back wall below it
 slab(XA+.2,XB-.2,49.4,ZB-.2,Y1,.27,C.ceil);slab(XA+.2,2.6,ZA+.2,49.4,Y1,.27,C.ceil);slab(10,XB-.2,ZA+.2,49.4,Y1,.27,C.ceil);
 parquet(XA+.2,2.45,ZA+.2,ZB-.2,Y1);parquet(2.75,9.85,49.6,ZB-.2,Y1);parquet(10.15,XB-.2,ZA+.2,ZB-.2,Y1);
 // the top ceiling and the roof: a balustrade round the edge, low tiled hips behind it
 add(IN,box(XA+.2,XB-.2,top-.25,top,ZA+.2,ZB-.2),C.ceil,8);solid(box(XA,XB,top-.25,top+.4,ZA,ZB));
 // cornices
 for(const[y,h,d]of[[Y0-.1,.16,.12],[G0+.05,.3,.22],[top-.05,.38,.34]]){add(OUT,box(XA-d,XB+d,y,y+h,ZA-d,ZA),C.cream);add(OUT,box(XA-d,XB+d,y,y+h,ZB,ZB+d),C.cream);add(OUT,box(XA-d,XA,y,y+h,ZA,ZB),C.cream);add(OUT,box(XB,XB+d,y,y+h,ZA,ZB),C.cream)}
 // pilasters between the bays
 for(const x of[-1,2.6,10,11.5])for(const z of[ZA,ZB])if(!(z===ZB&&x>-4.4&&x<15.6))add(OUT,box(x-.22,x+.22,Y0,top,z+(z===ZA?-.33:.2),z+(z===ZA?-.2:.33)),C.yel2);
 {const T2=top+.33,bal=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/.32);add(OUT,x0===x1?box(x0-.16,x0+.16,T2+.78,T2+.9,Math.min(z0,z1),Math.max(z0,z1)):box(Math.min(x0,x1),Math.max(x0,x1),T2+.78,T2+.9,z0-.16,z0+.16),C.cream);for(let i=0;i<=n;i++){const u=i/n;add(OUT,cyl(.05,.065,.78,x0+(x1-x0)*u,T2,z0+(z1-z0)*u,6),C.cream)}};
  bal(XA,ZA-.2,XB,ZA-.2);bal(XA,ZB+.2,XB,ZB+.2);bal(XA-.2,ZA,XA-.2,ZB);bal(XB+.2,ZA,XB+.2,ZB);
  const hip=new T.CylinderGeometry(.01,1,1,4,1);hip.rotateY(Math.PI/4);hip.scale((XB-XA-1)/1.414,2.1,(ZB-ZA-1)/1.414);hip.translate((XA+XB)/2,T2+1.05,(ZA+ZB)/2);add(OUT,hip,C.roof,35)}
 // the pediment over the middle, with a round window
 {const x0=1.8,x1=10.8,y0=top+.33,h=2.4,z=ZA-.36;const sh=new T.Shape();sh.moveTo(x0,0);sh.lineTo(x1,0);sh.lineTo((x0+x1)/2,h);sh.lineTo(x0,0);const pg=new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false});pg.translate(0,y0,z);add(OUT,pg,C.yel);
  const fr=new T.TorusGeometry(.55,.09,6,24);fr.translate((x0+x1)/2,y0+.95,z-.02);add(OUT,fr,C.cream);const oc=new T.CircleGeometry(.5,20);oc.rotateY(Math.PI);oc.translate((x0+x1)/2,y0+.95,z-.01);GL.push(oc);
  for(const s of[-1,1]){const e=new T.BoxGeometry(Math.hypot((x1-x0)/2,h)+.3,.22,.6);e.rotateZ(s*Math.atan2(h,(x1-x0)/2));e.translate((x0+x1)/2-s*(x1-x0)/4,y0+h/2+.05,z+.2);add(OUT,e,C.cream)}
  add(OUT,ball(.22,(x0+x1)/2,y0+h+.25,z+.25),C.cream);for(const x of[x0,x1])add(OUT,cyl(.12,.2,.55,x,y0,z+.25,8),C.cream)}
 // the two towers on the front corners: a storey higher, oculi, ribbed domes, finials
 for(const[x0,x1]of[[-9.9,-4.3],[14.1,20.1]]){const z0=46.8,z1=52.6,xc=(x0+x1)/2,zc=(z0+z1)/2,TH=top+3.1;
  const west=x0<0,ox0=west?x0:XB,ox1=west?XA:x1;add(OUT,box(x0,x1,0,TH,z0,ZA-.2),C.yel);solid(box(x0,x1,0,TH,z0,ZA-.2));add(OUT,box(ox0,ox1,0,TH,ZA-.2,z1),C.yel);solid(box(ox0,ox1,0,TH,ZA-.2,z1));add(OUT,box(west?x1-.5:x0,west?x1:x0+.5,top+.3,TH,ZA-.2,z1),C.yel);
  add(OUT,box(x0,x1,top+.3,TH,ZA-.2,z1),C.yel);
  for(const y of[Y0-.1,G0+.05])add(OUT,box(x0-.22,x1+.22,y,y+.3,z0-.22,z0),C.cream),add(OUT,box(west?x0-.22:x1,west?x0:x1+.22,y,y+.3,z0,z1+.22),C.cream),add(OUT,box(west?x0-.22:XB,west?XA:x1+.22,y,y+.3,z1,z1+.22),C.cream);for(const y of[top-.05,TH-.1])add(OUT,box(x0-.22,x1+.22,y,y+.3,z0-.22,z1+.22),C.cream);
  for(const[y,h]of[[GW[0],GW[1]-GW[0]],[FW[0],FW[1]-FW[0]]]){add(OUT,box(xc-.75,xc+.75,y,y+h,z0-.03,z0+.02),[.05,.06,.08]);add(OUT,box(xc-.9,xc-.75,y-.1,y+h+.15,z0-.1,z0),C.cream);add(OUT,box(xc+.75,xc+.9,y-.1,y+h+.15,z0-.1,z0),C.cream);
   const a=new T.TorusGeometry(.82,.08,5,16,Math.PI);a.translate(xc,y+h+.1,z0-.06);add(OUT,a,C.cream);add(OUT,box(xc-1,xc+1,y-.18,y-.04,z0-.25,z0),C.cream)}
  {const o=new T.TorusGeometry(.5,.1,6,20);o.translate(xc,top+1.6,z0-.05);add(OUT,o,C.cream);const g=new T.CircleGeometry(.45,18);g.rotateY(Math.PI);g.translate(xc,top+1.6,z0-.03);GL.push(g)}
  for(const[cx2,cz2,y0]of[[x0,z0,0],[x1,z0,0],[west?x0:x1,z1,0],[west?x1:x0,z1,top+.3]])add(OUT,box(cx2-.3,cx2+.3,y0,TH,cz2-.3,cz2+.3),C.yel2);
  const R=Math.min(x1-x0,z1-z0)/2-.2,dm=new T.SphereGeometry(R,24,12,0,Math.PI*2,0,Math.PI/2);dm.scale(1,1.35,1);dm.translate(xc,TH+.2,zc);add(OUT,dm,C.dome);
  add(OUT,cyl(R+.15,R+.15,.25,xc,TH,zc,24),C.cream);for(let k=0;k<12;k++){const a=k/12*Math.PI*2,rb=new T.TorusGeometry(R+.02,.035,4,12,Math.PI/2);rb.scale(1,1.35,1);rb.rotateY(-a);rb.translate(xc,TH+.2,zc);add(OUT,rb,C.cream)}
  add(OUT,cyl(.16,.22,.6,xc,TH+.2+R*1.35-.05,zc,8),C.cream);add(OUT,ball(.18,xc,TH+.95+R*1.35,zc),C.gold);add(OUT,cyl(.03,.03,.8,xc,TH+1.05+R*1.35,zc,5),C.iron)}
 // the ground round the house: the old scan carried its own, so the plot is filled in, gravel in front
 {const gg=new T.PlaneGeometry(35,33.5,1,1);gg.rotateX(-Math.PI/2);gg.translate(5,0,58.25);add(OUT,gg,[.33,.31,.28]);solid(box(-12.5,22.5,-.4,0,41.5,75));for(const x of[-11.5,21.5])for(let z=44;z<73;z+=2.4)add(OUT,cyl(.18,.22,.5,x,0,z,8),C.stone)}
 // the front steps: wide stone treads up to the door, an even ramp underneath for walking
 for(let i=0;i<5;i++){const z=46.9-i*.52;add(OUT,box(2.2,8.2,0,Y0*(i+1)/5,z-.52,ZA-.2),C.stone)}solid(ramp([2.2,0,44.3,8.2,44.3],[2.2,Y0,47.3,8.2,47.3]));
 for(const x of[2,8.4]){add(OUT,box(x-.2,x+.2,0,1.3,44.3,ZA),C.cream);add(OUT,ball(.25,x,1.55,44.6),C.cream);solid(box(x-.2,x+.2,0,1.3,44.3,ZA))}
 // the door leaves stand open
 for(const[a,b]of[[3.28,4.23],[6.17,7.12]]){add(IN,box(a,b,Y0,3.72,ZA+.21,ZA+.27),[.12,.06,.035]);for(const y of[1.6,2.7])add(IN,box(a+.12,b-.12,y,y+.7,ZA+.27,ZA+.29),[.16,.085,.05])}
 // ---------- the back wing: gallery on the landing, the upper corridor, the stairwell between them
 const XC=-4.4,XD=15.6,ZC=ZB,ZD=72,RT=7.6;
 wall('z',XC,ZC,ZD,0,RT,[...win([63,66.5,70],1.1,...GW),...win([63,66.5,70],1.1,5.7,7.1)],C.yel,C.lib,-1);
 wall('z',XD,ZC,ZD,0,RT,[...win([66,69.6],1.1,5.7,7.1)],C.yel,C.gal,1);
 wall('x',ZD,XC,XD,0,RT,[...win([-1.5,1.5],1.1,...GW),...win([5.8],1.3,4,6.4),[12.5,13.9,Y1,7.25,'d']],C.yel,C.gal,1);
 // the back balcony off the upper corridor, where the snow run now starts: a stone slab on brackets, a balustrade with a gap on the garden side
 add(OUT,box(11.2,15.4,Y1-.27,Y1,ZD+.2,ZD+2.6),C.stone);solid(box(11.2,15.4,Y1-.27,Y1,ZD+.2,ZD+2.6));for(const x of[11.5,13.3,15.1]){add(OUT,box(x-.14,x+.14,Y1-1.2,Y1-.27,ZD+.2,ZD+.9),C.stone);add(OUT,box(x-.12,x+.12,Y1-.75,Y1-.27,ZD+.9,ZD+1.9),C.stone)}
 {const balB=(ax,a,b,c)=>{const B=(p,q,ya,yb,r,s)=>ax==='x'?box(p,q,ya,yb,r,s):box(r,s,ya,yb,p,q);add(OUT,B(a,b,Y1,Y1+.12,c-.11,c+.11),C.cream);add(OUT,B(a,b,Y1+.92,Y1+1.04,c-.15,c+.15),C.cream);for(let t=a+.15;t<b-.1;t+=.3)add(OUT,ax==='x'?cyl(.055,.07,.8,t,Y1+.12,c,6):cyl(.055,.07,.8,c,Y1+.12,t,6),C.cream);solid(B(a,b,Y1,Y1+1.04,c-.13,c+.13))};balB('z',ZD+.25,ZD+2.6,11.3);balB('z',ZD+.25,ZD+2.6,15.3);balB('x',11.2,12.1,ZD+2.48);balB('x',14.3,15.4,ZD+2.48)}
 add(OUT,box(XC-.25,XD+.25,0,Y0-.03,ZC,ZD+.25),C.stone,1);solid(box(XC,XD,0,Y0,ZC,ZD));
 for(const y of[Y0-.1,RT-.35])add(OUT,box(XC-.25,XD+.25,y,y+.3,ZD,ZD+.25),C.cream),add(OUT,box(XC-.25,XC,y,y+.3,ZC,ZD),C.cream),add(OUT,box(XD,XD+.25,y,y+.3,ZC,ZD),C.cream);
 add(OUT,box(XC-.2,XD+.2,RT-.05,RT+.2,ZC,ZD+.2),C.stone);solid(box(XC,XD,RT-.3,RT+.2,ZC,ZD));add(IN,box(XC+.2,XD-.2,RT-.32,RT-.3,ZC,ZD-.2),C.ceil);
 for(let x=XC;x<=XD+.01;x+=.34)add(OUT,cyl(.045,.06,.6,x,RT+.2,ZD+.1,6),C.cream);add(OUT,box(XC,XD,RT+.8,RT+.9,ZD,ZD+.2),C.cream);
 // the library in the back west corner, through a door from the salon
 INNER=true;wall('z',3,ZC,ZD,Y0,RT,[],C.gal,C.lib,1,.3);INNER=false;slab(XC+.2,3,ZC,ZD-.2,G0+.25,.25,C.ceil);parquet(XC+.2,2.85,ZC+.2,ZD-.2,Y0);
 for(const z of[62,64.4,66.8,69.2]){add(IN,box(XC+.2,XC+.6,Y0,3.6,z,z+1.9),C.wood2);for(let k=0;k<4;k++)add(IN,box(XC+.3,XC+.55,Y0+.5+k*.75,Y0+.95+k*.75,z+.1,z+1.8),[[.4,.12,.08],[.12,.2,.3],[.35,.3,.12],[.1,.22,.12]][(k+z|0)%4])}
 add(IN,box(-.6,1.6,Y0,Y0+.78,64.5,66),C.wood);solid(box(-.6,1.6,Y0,Y0+.78,64.5,66));add(IN,box(-.55,1.55,Y0+.02,Y0+.03,64.55,65.95),[.12,.2,.14]);
 // under the gallery: solid; its walls finished
 add(IN,box(3.15,8.45,Y0,2.7,61.3,71.8),C.gal);solid(box(3.15,8.45,0,2.7,61.3,71.8));
 for(let i=0;i<11;i++){const z=58.3+i*3/11,y=1+(i+1)*2.02/11;add(IN,box(3.25,7.8,y-.2,y,z,z+3/11+.02),i%2?C.wood:C.wood2)}
 // gallery floor and the upper corridor floor are the boxes the stairs already use; give them faces
 add(IN,box(3.2,8.4,2.86,3.02,61.3,71.8),C.wood);add(IN,box(10.6,15.6,4.86,5.02,57.6,71.8),C.wood);
 // the floor of the stairwell and the room under the corridor
 parquet(8.45,10.55,60.6,71.8,Y0);add(IN,box(10.55,15.6,Y0,4.86,60.5,68.6),C.gal);solid(box(10.6,15.6,0,4.86,61.3,68.6));add(IN,box(11.9,15.6,Y0,4.86,68.6,71.8),C.gal);solid(box(11.9,15.6,0,4.86,68.6,71.8));
 // ---------- furniture and light
 // hall: an urn on a plinth, two benches, a lantern overhead
 add(IN,box(4.75,5.65,Y0,Y0+.12,55.65,56.55),[.18,.16,.14],3);add(IN,box(4.85,5.55,Y0+.12,1.25,55.75,56.45),C.cream,3);add(IN,box(4.75,5.65,1.25,1.33,55.65,56.55),[.5,.46,.4],3);solid(box(4.75,5.65,Y0,1.33,55.65,56.55));
 {const P=[[0,0],[.16,0],[.12,.06],[.1,.12],[.2,.22],[.3,.38],[.33,.5],[.3,.6],[.24,.66],[.3,.7],[.31,.74],[0,.74]].map(([r,y])=>new T.Vector2(r,y));const u=new T.LatheGeometry(P,20);u.translate(5.2,1.33,56.1);add(IN,u,[.36,.24,.1]);
  add(IN,cyl(.3,.3,.02,5.2,2.06,56.1,20),[.08,.06,.03]);
  for(let i=0;i<26;i++){const a=i*2.39996,r=.08+.22*Math.sqrt(i/26),h=2.12+.38*(1-i/26)+.05*Math.sin(i*3.1);const c=[[.55,.05,.05],[.6,.2,.03],[.5,.06,.18],[.62,.42,.1]][i%4];add(IN,ball(.055+.02*(i%3),5.2+Math.cos(a)*r,h,56.1+Math.sin(a)*r),c)}
  for(let i=0;i<14;i++){const a=i*.449+.2,l=new T.ConeGeometry(.045,.6,4);l.translate(0,.3,0);l.rotateZ(.9+.25*Math.sin(i*1.7));l.rotateY(a);l.translate(5.2,2.06,56.1);add(IN,l,[.06,.16,.05])}}
 for(const x of[3.2,7.2]){add(IN,box(x-.25,x+.25,Y0,Y0+.45,50.2,51.8),C.wood);solid(box(x-.25,x+.25,Y0,Y0+.45,50.2,51.8))}
 const lantern=(x,y,z,col=[1,.6,.28],w=2.2)=>{add(IN,cyl(.012,.012,.9,x,y,z,4),C.iron);add(IN,box(x-.14,x+.14,y-.36,y-.32,z-.14,z+.14),C.iron);add(IN,ball(.13,x,y-.18,z),[col[0]*2.2,col[1]*2.2,col[2]*2.2]);add(IN,box(x-.15,x+.15,y-.04,y,z-.15,z+.15),C.iron);light(x,y-.3,z,w,{col,r:.6})};
 lantern(5.2,G0-.1,55,[1,.6,.3],2);
 // salon: fireplace with embers, sofa, rug, a standing lamp
 {const x=XA+.2,M=[.42,.4,.37];add(IN,box(x,x+.5,Y0,2.05,52.3,52.75),M,3);add(IN,box(x,x+.5,Y0,2.05,54.65,55.1),M,3);add(IN,box(x,x+.5,1.65,2.05,52.75,54.65),M,3);add(IN,box(x,x+.72,2.05,2.16,52.1,55.3),[.5,.47,.43],3);add(IN,box(x,x+.4,Y0,Y0+.12,51.9,55.5),[.12,.11,.11],3);
 for(const z of[52.52,54.88]){add(IN,cyl(.09,.11,.9,x+.52,Y0+.25,z,10),M);add(IN,box(x+.38,x+.66,Y0+1.15,Y0+1.25,z-.14,z+.14),[.85,.6,.24])}
 add(IN,box(x,x+.06,2.35,4.1,52.6,54.8),[.85,.6,.24]);add(IN,box(x+.06,x+.08,2.48,3.97,52.73,54.67),[.32,.4,.45]);for(const[a2,b2]of[[2.35,2.48],[3.97,4.1]])add(IN,box(x+.06,x+.12,a2,b2,52.6,54.8),[.95,.68,.28]);
 add(IN,cyl(.06,.1,.05,x+.55,2.16,52.5,10),[.85,.6,.24]);add(IN,cyl(.06,.1,.05,x+.55,2.16,54.9,10),[.85,.6,.24]);for(const z of[52.5,54.9]){add(IN,cyl(.012,.012,.3,x+.55,2.21,z,6),[.9,.86,.78]);add(IN,ball(.02,x+.55,2.54,z),[2.6,1.4,.45])}}add(IN,box(XA+.55,XA+.8,Y0,1.5,53,54.4),[.03,.02,.02]);add(IN,box(XA+.55,XA+.8,Y0,Y0+.15,53.1,54.3),[2.2,.7,.2]);solid(box(XA,XA+.8,Y0,2.3,52.3,55.1));light(XA+1.1,1.3,53.7,2,{col:[1,.45,.15],r:.5});
 add(IN,box(-3.4,-2.2,Y0,Y0+.45,51.9,55.5),[.28,.07,.05]);add(IN,box(-2.4,-2.2,Y0,Y0+.95,51.9,55.5),[.28,.07,.05]);solid(box(-3.4,-2.2,Y0,Y0+.95,51.9,55.5));
 add(IN,cyl(.02,.03,1.5,-2,Y0,57.6,6),C.iron);add(IN,cyl(.2,.13,.25,-2,Y0+1.5,57.6,12),[1.6,.9,.4]);light(-2,Y0+1.5,57.6,1.6,{col:[1,.6,.3],r:.5});
 lantern(-3.3,G0-.3,53.8,[1,.55,.28],2.2);
 // dining: a long table, chairs, candles
 add(IN,box(11,17,Y0+.72,Y0+.8,52.9,54.5),C.wood);for(const x of[11.2,16.8])for(const z of[53.1,54.3])add(IN,box(x-.05,x+.05,Y0,Y0+.72,z-.05,z+.05),C.wood);solid(box(11,17,Y0,Y0+.8,52.9,54.5));
 for(let x=11.9;x<16.6;x+=1.45)for(const s of[-1,1]){const z=s<0?52.4:55;solid(box(x-.25,x+.25,Y0,Y0+.5,z-.25,z+.25))}
 for(const x of[12.4,14,15.6]){add(IN,cyl(.025,.03,.24,x,Y0+.8,53.7,6),C.cream);add(IN,ball(.025,x,Y0+1.07,53.7),[2.4,1.3,.4])}light(14,Y0+1.4,53.7,1.6,{col:[1,.55,.25],r:.5});
 // bedroom: rug, wardrobe, dressing table, two lamps (the bed itself is placed elsewhere)
 add(IN,box(XA+.2,XA+.85,Y1,Y1+2.3,57,59.4),C.wood2);solid(box(XA+.2,XA+.85,Y1,Y1+2.3,57,59.4));
 add(IN,box(-7.5,-6.2,Y1,Y1+.8,ZA+.25,ZA+.75),C.wood);add(IN,box(-7.2,-6.5,Y1+.8,Y1+1.6,ZA+.22,ZA+.26),[.5,.55,.6]);solid(box(-7.5,-6.2,Y1,Y1+.8,ZA+.25,ZA+.75));
 for(const z of[51.9,55.1]){add(IN,box(-4.55,-4.15,Y1,Y1+.55,z-.2,z+.2),C.wood);add(IN,cyl(.1,.06,.3,-4.35,Y1+.55,z,10),[1.5,.8,.45]);light(-4.35,Y1+.8,z,1.1,{col:[1,.55,.35],r:.4})}
 // middle room upstairs: a piano, plants by the loggia, light
 add(IN,box(3.3,5.1,Y1,Y1+1,56.6,57.9),[.03,.03,.03]);add(IN,box(3.3,5.1,Y1+.75,Y1+.78,56.4,56.6),[.8,.78,.72]);solid(box(3.3,5.1,Y1,Y1+1,56.4,57.9));
 for(const x of[3.4,9.2]){add(IN,cyl(.2,.16,.4,x,Y1,50,10),[.4,.2,.12]);add(IN,ball(.38,x,Y1+.75,50),[.1,.26,.12])}
 // east room upstairs: a white plaster bedroom now, built with the moodboard (world.js)
 // the loggia: two lamps by the arches
 for(const x of[2.95,9.65]){add(OUT,cyl(.03,.04,.4,x,Y1+1.6,49.1,6),C.iron);add(OUT,ball(.14,x,Y1+2.1,49.0),[2.4,1.2,.4]);light(x,Y1+2.1,48.8,2.2,{col:[1,.55,.25],r:.6})}
 // gallery and corridor lights, facade lamps by the door
 lantern(5.8,RT-.4,64,[1,.58,.3],1.6);lantern(5.8,RT-.4,69,[1,.58,.3],1.4);lantern(13.1,RT-.4,60.5,[1,.58,.3],1.4);
 for(const x of[3.6,6.8]){add(OUT,box(x-.08,x+.08,2.3,2.9,ZA-.32,ZA-.2),C.iron);add(OUT,ball(.16,x,3.05,ZA-.45),[2.4,1.3,.45]);light(x,3.05,ZA-.6,2.6,{col:[1,.58,.28],r:.7})}
 // ---------- crystal chandeliers: a gilt stem, three tiers of arms with candle bulbs, crystal drops hanging in swags
 const crystal=(x,yTop,z,R,tiers=3,col=[1,.68,.38],w=2.4)=>{const g=[.95,.68,.26],cr=[1.3,1.35,1.5];add(IN,cyl(.012,.012,.55,x,yTop-.55,z,5),C.iron);let y=yTop-.6;
  for(let t=0;t<tiers;t++){const r=R*(1-t*.28),n=Math.round(8-t*2);add(IN,new T.TorusGeometry(r,.018,5,28).rotateX(Math.PI/2).translate(x,y,z),g);
   for(let k=0;k<n;k++){const a=k/n*Math.PI*2+t*.3,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;add(IN,cyl(.022,.03,.07,px,y,pz,8),g);add(IN,cyl(.012,.012,.1,px,y+.07,pz,6),[.95,.92,.85]);add(IN,ball(.028,px,y+.2,pz),[2.8,1.9,1]);
    for(let d=1;d<=4;d++){const u=d/5,a2=a+Math.PI/n*u*2,rr=r*(1-.12*Math.sin(Math.PI*u)),sx=x+Math.cos(a2)*rr,sz=z+Math.sin(a2)*rr,sy=y-.05-.09*Math.sin(Math.PI*u);add(IN,new T.OctahedronGeometry(.018,0).scale(1,1.6,1).translate(sx,sy,sz),cr)}
    add(IN,new T.OctahedronGeometry(.03,0).scale(1,2.2,1).translate(px,y-.12,pz),cr)}
   add(IN,cyl(.03,.05,.1,x,y-.05,z,10),g);y-=.32}
  add(IN,ball(.07,x,y+.1,z),cr);add(IN,new T.OctahedronGeometry(.05,0).scale(1,2.5,1).translate(x,y-.06,z),cr);light(x,yTop-.9,z,w,{col,r:.9})};
 crystal(5.2,G0,51.4,.62,3,[1,.66,.36],2.6);light(3.75,1.3,53.6,1.5,{col:[1,.28,.42],dark:1});light(6.65,1.3,53.6,1.5,{col:[.28,.62,.95],dark:1});light(5.2,.6,57.6,1.3,{col:[1,.45,.15],dark:1});crystal(6.3,top-.25,54,.55,2,[1,.62,.4],2.2);crystal(14.2,top-.25,54,.5,2,[1,.7,.45],2);crystal(-3,top-.25,55.5,.42,2,[1,.55,.55],1.6);
 // ---------- layered light and the details from the moodboards
 // wall lanterns on brackets, glowing orange, as in the hall of tall windows
 const sconce=(x,y,z,nx,nz,col=[1,.5,.18])=>{const bx=x+nx*.18,bz=z+nz*.18;add(IN,box(Math.min(x,bx)-.03,Math.max(x,bx)+.03,y-.03,y+.03,Math.min(z,bz)-.03,Math.max(z,bz)+.03),C.iron);add(IN,box(bx-.11,bx+.11,y-.42,y-.38,bz-.11,bz+.11),C.iron);add(IN,ball(.1,bx,y-.22,bz),[col[0]*2.6,col[1]*2.6,col[2]*2.6]);const cp=new T.ConeGeometry(.15,.14,4);cp.rotateY(Math.PI/4);cp.translate(bx,y-.02,bz);add(IN,cp,C.iron);light(bx+nx*.2,y-.25,bz+nz*.2,1.3,{col,r:.45,dark:1})};
 for(const z of[50,56.6])sconce(2.75,3.1,z,1,0),sconce(7.65,3.1,z,-1,0);
 // hall: teal wash low in the corners, rose under the stair, a topiary urn at the foot of the stair
 light(3,1.4,48.2,1.6,{col:[.3,.75,.8],r:.7,dark:1});light(7.4,1.4,48.2,1.6,{col:[.3,.75,.8],r:.7,dark:1});light(5.5,1.6,59.6,1.8,{col:[1,.35,.55],r:.8,dark:1});
 for(const x of[3.05,7.55]){add(IN,cyl(.2,.28,.55,x,Y0,57.7,14),[.12,.12,.13]);add(IN,ball(.38,x,Y0+.95,57.7),[.06,.2,.08]);solid(box(x-.3,x+.3,Y0,Y0+1.2,57.4,58))}
 // the stair gets a black iron rail with scrolls
 for(let i=0;i<=11;i++){const z=58.3+i*3/11,y=1+i*2.02/11;add(IN,cyl(.018,.018,.9,3.3,y,z,5),C.iron);if(i%2)add(IN,new T.TorusGeometry(.12,.012,4,10).translate(3.3,y+.45,z).rotateY(0),C.iron)}
 add(IN,new T.TubeGeometry(new T.LineCurve3(new T.Vector3(3.3,1.9,58.3),new T.Vector3(3.3,3.92,61.3)),1,.03,6),C.iron);
 // salon: magenta uplight in the far corner, moonlight at the windows, the fire stays amber
 light(XA+.6,1.2,ZB-.6,1.6,{col:[.9,.25,.6],r:.7,dark:1});light(XA+.8,3,55,1.4,{col:[.4,.5,1],r:.8,dark:1});light(2.3,1.1,48,1.2,{col:[.95,.3,.3],r:.6,dark:1});
 // dining: green-teal at the corners against the candle gold
 light(XB-.6,1.2,ZA+.6,1.4,{col:[.3,.8,.6],r:.7,dark:1});light(XB-.6,1.2,ZB-.6,1.4,{col:[.3,.8,.6],r:.7,dark:1});light(8.3,3.6,53.7,1.3,{col:[1,.45,.25],r:.6,dark:1});
 for(const z of[50.5,56.8])sconce(XB-.22,3.2,z,-1,0,[1,.45,.2]);
 // bedroom: rose and violet with moon at the window
 light(XA+.7,6.2,ZA+.8,1.5,{col:[1,.45,.6],r:.7,dark:1});light(2.2,6.4,ZB-.8,1.5,{col:[.6,.4,1],r:.7,dark:1});light(XA+.8,7,54.6,1.3,{col:[.45,.55,1],r:.8,dark:1});
 // the middle room and the loggia: moon from outside, amber within; white sofa, glass table, a candle
 light(6.3,7.4,49.8,1.6,{col:[.4,.55,1],r:1,dark:1});light(3,6,59.6,1.2,{col:[.3,.7,.75],r:.6,dark:1});
 add(IN,box(4.2,8.4,Y1,Y1+.42,55.4,56.3),[.72,.7,.66]);add(IN,box(4.2,8.4,Y1+.42,Y1+.95,56.15,56.4),[.72,.7,.66]);for(const x of[4.35,8.25])add(IN,box(x-.16,x+.16,Y1+.42,Y1+.68,55.4,56.3),[.72,.7,.66]);for(let i=0;i<4;i++)add(IN,box(4.5+i*1,5.3+i*1,Y1+.42,Y1+.9,55.95,56.15),[[.8,.78,.74],[.55,.6,.7],[.8,.78,.74],[.7,.55,.45]][i]);solid(box(4.2,8.4,Y1,Y1+.6,55.4,56.4));
 add(IN,box(5.3,7.3,Y1+.4,Y1+.43,53.9,54.8),[.5,.6,.65]);for(const[x,z]of[[5.4,54],[7.2,54],[5.4,54.7],[7.2,54.7]])add(IN,box(x-.02,x+.02,Y1,Y1+.4,z-.02,z+.02),[.6,.62,.65]);add(IN,cyl(.035,.035,.1,6.3,Y1+.43,54.35,10),[.85,.8,.7]);add(IN,ball(.02,6.3,Y1+.56,54.35),[2.6,1.4,.45]);light(6.3,Y1+.8,54.35,1,{col:[1,.6,.3],r:.4,dark:1});solid(box(5.3,7.3,Y1,Y1+.43,53.9,54.8));
 // the loggia from the balcony picture: black iron scroll railing, glowing pedestals with clipped trees, square planters, a lounge chair, French doors of glass
 for(const[a,b]of[[2.6,5.25],[7.15,10]]){for(let x=a+.2;x<b-.1;x+=.42){add(IN,box(x-.012,x+.012,Y1+.12,Y1+.92,ZA-.2,ZA-.17),C.iron);const sc=new T.TorusGeometry(.1,.01,4,12);sc.translate(x+.21,Y1+.62,ZA-.185);add(IN,sc,C.iron);const s2=new T.TorusGeometry(.06,.01,4,10);s2.translate(x+.21,Y1+.36,ZA-.185);add(IN,s2,C.iron)}}
 for(const x of[2.95,9.65]){add(IN,box(x-.22,x+.22,Y1,Y1+1.1,48.6,49.04),[1.4,1.15,.8]);light(x,Y1+.9,48.5,1.6,{col:[1,.75,.45],r:.6,dark:1});add(IN,cyl(.16,.2,.25,x,Y1+1.1,48.82,10),[.6,.58,.55]);add(IN,ball(.32,x,Y1+1.6,48.82),[.06,.18,.08])}
 for(const x of[3.7,8.9]){add(IN,box(x-.3,x+.3,Y1,Y1+.6,48,48.6),[.7,.68,.64]);for(let k=0;k<7;k++){const g=new T.ConeGeometry(.04,.75,4);g.rotateZ((k-3)*.25);g.rotateY(k);g.translate(x+(k-3)*.04,Y1+.95,48.3);add(IN,g,[.08,.22,.12])}solid(box(x-.3,x+.3,Y1,Y1+.6,48,48.6))}
 {const x=6.3;add(IN,box(x-.35,x+.35,Y1+.25,Y1+.32,47.9,49.1),[.8,.78,.74]);add(IN,box(x-.35,x+.35,Y1+.32,Y1+.9,49.05,49.2),[.8,.78,.74]);for(const[dx,dz]of[[-.3,47.95],[.3,47.95],[-.3,49.1],[.3,49.1]])add(IN,box(x+dx-.02,x+dx+.02,Y1,Y1+.25,dz-.02,dz+.02),C.iron)}
 // the French doors stand open against the wall, white frames and glass
 for(const[a,b]of[[3.05,4.45],[5.3,7.1],[7.95,9.35]]){const w=(b-a)/2;for(const s of[-1,1]){const x=s<0?a-w-.05:b+.05;add(IN,box(x,x+w,Y1,7.2,49.62,49.68),[.78,.76,.72]);const g=new T.PlaneGeometry(w-.16,7.2-Y1-.3);g.translate(x+w/2,(Y1+7.2)/2,49.7);GL.push(g)}}
 solid(box(-7.6,-6.8,Y0,Y0+.6,51.5,52.3));solid(box(-7.6,-6.8,Y0,Y0+.6,55.2,56));solid(box(6.7,8.5,Y1,Y1+2.7,59.3,60.1));
 // ---------- assemble
 const merge=arr=>mergeGeometries(arr.map(x=>{x=x.index?x.toNonIndexed():x;for(const k of Object.keys(x.attributes))if(!['position','normal','color','pat'].includes(k))x.deleteAttribute(k);return x}));
 // coved cornices and ceiling roses in every room: the ceilings curve down into the walls instead of meeting them at a hard edge
 {const V=(x,y,z)=>new T.Vector3(x,y,z);const cove=(x0,x1,z0,z1,H,rose=true)=>{const r=.32,cq=(L,th,cx,cz,ax)=>{const g=new T.CylinderGeometry(r,r,L,8,1,true,th,Math.PI/2);if(ax==='x')g.rotateZ(Math.PI/2);else g.rotateX(Math.PI/2);g.translate(cx,H-r,cz);add(IN,g,C.cream,0)};
   cq(x1-x0,0,(x0+x1)/2,z1-r,'x');cq(x1-x0,Math.PI/2,(x0+x1)/2,z0+r,'x');cq(z1-z0,Math.PI/2,x1-r,(z0+z1)/2,'z');cq(z1-z0,Math.PI,x0+r,(z0+z1)/2,'z');
   // a framed ceiling as in the plaster references: a beaded frame set in from the cove, acanthus scrolls in each inner corner
   {const m=.6,y=H-.03,fx0=x0+m,fx1=x1-m,fz0=z0+m,fz1=z1-m;if(fx1-fx0>1.4&&fz1-fz0>1.4){const rect=(o,r)=>{const P=[V(fx0+o,y,fz0+o),V(fx1-o,y,fz0+o),V(fx1-o,y,fz1-o),V(fx0+o,y,fz1-o)];for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];add(IN,new T.TubeGeometry(new T.LineCurve3(a,b),1,r,5),C.cream,0)}};
     rect(0,.05);rect(.18,.03);rect(-.1,.022);for(const[a,b,c,d]of[[fx0+.08,fx1-.08,fz0+.08,0],[fx0+.08,fx1-.08,fz1-.08,0],[fz0+.16,fz1-.16,fx0+.08,1],[fz0+.16,fz1-.16,fx1-.08,1]])for(let t=a;t<=b;t+=.24){const g=new T.SphereGeometry(.026,5,3);g.scale(1,.6,1);g.translate(d?c:t,y-.005,d?t:c);add(IN,g,C.cream,0)}
     for(const[cx,cz,sx,sz]of[[fx0+.16,fz0+.16,1,1],[fx1-.16,fz0+.16,-1,1],[fx1-.16,fz1-.16,-1,-1],[fx0+.16,fz1-.16,1,-1]]){for(const ax of[0,1]){const P=[],L=Math.min(1.1,(ax?fz1-fz0:fx1-fx0)*.22);for(let i=0;i<=26;i++){const t=i/26;let px,pz;if(t<.45){const u=t/.45;px=u*L;pz=Math.sin(u*Math.PI)*.12}else{const u=(t-.45)/.55,a=-Math.PI/2+u*Math.PI*2.3,r=.24*(1-u*.75);px=L+Math.cos(a)*r;pz=.24+Math.sin(a)*r}
        P.push(ax?V(cx+sx*pz,y-.01,cz+sz*px):V(cx+sx*px,y-.01,cz+sz*pz))}add(IN,new T.TubeGeometry(new T.CatmullRomCurve3(P),20,.032,5),C.cream,0);
        for(let k=1;k<5;k++){const u=k/5*.45,px=u/.45*L,pz=Math.sin(u/.45*Math.PI)*.12,lf=new T.SphereGeometry(1,5,3);lf.scale(.13,.03,.05);lf.rotateY(ax?(sz>0?-1:1)*Math.PI/2+.5*sx:(sx>0?0:Math.PI)-.5*sz);lf.translate(ax?cx+sx*(pz+.06):cx+sx*px,y-.015,ax?cz+sz*px:cz+sz*(pz+.06));add(IN,lf,C.cream,0)}}
       for(let k=-2;k<=2;k++){const a=Math.atan2(sz,sx)+k*.32,lf=new T.SphereGeometry(1,5,3);lf.scale(.16,.02,.045);lf.rotateY(-a);lf.translate(cx+Math.cos(a)*.13,y-.015,cz+Math.sin(a)*.13);add(IN,lf,C.cream,0)}}}}
   if(rose){const R=Math.min(.75,Math.min(x1-x0,z1-z0)*.09),cx=(x0+x1)/2,cz=(z0+z1)/2,lg=new T.LatheGeometry([[0,0],[R,0],[R*.95,-.03],[R*.78,-.05],[R*.7,-.035],[R*.48,-.06],[R*.3,-.1],[R*.15,-.12],[0,-.125]].map(p=>new T.Vector2(p[0],p[1])),24);lg.translate(cx,H-.002,cz);add(IN,lg,C.cream,0);for(let i=0;i<22;i++){const a=i/22*Math.PI*2,lf=new T.SphereGeometry(1,5,3);lf.scale(R*.28,.03,R*.09);lf.rotateY(-a);lf.translate(cx+Math.cos(a)*R*1.25,H-.03,cz+Math.sin(a)*R*1.25);add(IN,lf,C.cream,0);if(i%2===0){const sc=new T.TorusGeometry(R*.12,.012,4,10,Math.PI*1.4);sc.rotateX(Math.PI/2);sc.rotateY(-a);sc.translate(cx+Math.cos(a)*R*1.62,H-.03,cz+Math.sin(a)*R*1.62);add(IN,sc,C.cream,0)}}{const tr=new T.TorusGeometry(R*.98,.025,5,40);tr.rotateX(Math.PI/2);tr.translate(cx,H-.05,cz);add(IN,tr,C.cream,0)}
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2,lf=new T.SphereGeometry(1,5,3);lf.scale(R*.15,.022,R*.065);lf.rotateY(-a);lf.translate(cx+Math.cos(a)*R*.78,H-.035,cz+Math.sin(a)*R*.78);add(IN,lf,C.cream,0)}}};
  // boiserie: raised panel frames on the partition walls, tall panels above a dado of low ones, cut round the doors
  const pan=(xf,nx,za,zb,y0,yH,gaps)=>{const fr=(a,b,c,d)=>{const t=.035,o=xf+nx*.02;add(IN,box(Math.min(o,o+nx*t),Math.max(o,o+nx*t),c,c+t,a,b),C.cream,0);add(IN,box(Math.min(o,o+nx*t),Math.max(o,o+nx*t),d-t,d,a,b),C.cream,0);add(IN,box(Math.min(o,o+nx*t),Math.max(o,o+nx*t),c,d,a,a+t),C.cream,0);add(IN,box(Math.min(o,o+nx*t),Math.max(o,o+nx*t),c,d,b-t,b),C.cream,0)};
   const segs=[];let at=za;for(const[g0,g1]of gaps){segs.push([at,g0-.15]);at=g1+.15}segs.push([at,zb]);
   for(const[a,b]of segs){const L=b-a;if(L<.6)continue;const n=Math.max(1,Math.round(L/1.15)),w=(L-.22*(n+1))/n;for(let i=0;i<n;i++){const p=a+.22+i*(w+.22);fr(p,p+w,y0+1.05,yH-.55);fr(p,p+w,y0+.2,y0+.82);
     for(const[zz,yy]of[[p+.08,yH-.63],[p+w-.08,yH-.63],[p+.08,y0+1.13],[p+w-.08,y0+1.13]]){const r=new T.SphereGeometry(.035,5,4);r.scale(.4,1,1);r.translate(xf+nx*.04,yy,zz);add(IN,r,C.cream,0)}}
    add(IN,box(Math.min(xf,xf+nx*.03),Math.max(xf,xf+nx*.03),y0+.92,y0+.97,a,b),C.cream,0)}};
  pan(2.45,-1,ZA+.2,ZB-.2,Y0,G0,[[52.2,54.2]]);pan(2.75,1,ZA+.2,57,Y0,G0,[[52.2,54.2]]);pan(7.65,-1,ZA+.2,57,Y0,G0,[[52.2,54.2]]);pan(7.95,1,ZA+.2,58.2,Y0,G0,[[52.2,54.2]]);
  pan(2.45,-1,49.6,ZB-.2,Y1,top,[[52.2,54.2]]);pan(2.75,1,49.6,ZB-.2,Y1,top,[[52.2,54.2]]);pan(9.85,-1,49.6,ZB-.2,Y1,top,[[52.2,54.2]]);pan(10.15,1,49.6,ZB-.2,Y1,top,[[52.2,54.2]]);
  cove(XA+.2,2.45,ZA+.2,ZB-.2,G0);cove(2.75,7.65,ZA+.2,ZB-.2,G0,false);cove(7.95,XB-.2,ZA+.2,ZB-.2,G0);
  cove(XA+.2,2.45,49.6,ZB-.2,top);cove(2.75,9.85,49.6,ZB-.2,top,false);cove(10.15,XB-.2,49.6,ZB-.2,top)}
 // walls don't dissolve to let the camera see through: the camera stays in the room instead
 const mo=new T.Mesh(merge(OUT),mat(3,{VC:1,PAT:1,NOSEE:1}));S.add(mo);const mi=new T.Mesh(merge(IN),mat(3,{VC:1,NOSNOW:1,PAT:1,NOSEE:1}));S.add(mi);
 // windows: dark glass by day; at night, seen from outside, every pane glows its own colour and shadows of people pass behind
 const winMat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{uNight:U.uNight,uT:U.uT},
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vW;uniform float uNight,uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 c=cameraPosition;bool inside=c.x>-9.4&&c.x<19.6&&c.z>47.5&&c.z<72.2&&c.y<9.;vec3 day=vec3(.16,.2,.25);float a=.42;
   if(inside||uNight<.35){gl_FragColor=vec4(day,a);return;}
   vec2 cell=floor(vec2(vW.x+vW.z*1.7,vW.y)/vec2(1.5,3.8));float r=h(cell),lit=step(.18,r);
   float gy=fract(vW.y/3.8);vec3 A=r<.4?vec3(1.,.45,.12):r<.7?vec3(.95,.2,.45):vec3(.6,.25,.85),B=r<.5?vec3(1.,.72,.3):vec3(1.,.35,.25);vec3 col=mix(A,B,smoothstep(.1,.9,gy))*(.75+.25*sin(uT*.6+r*20.));
   // a figure: head and shoulders, drifting slowly side to side, now and then
   float u=vW.x+vW.z;float px=fract((u+sin(uT*.17+r*30.)*1.1)/1.5)-.5,py=gy-.38;float fig=step(length(vec2(px,py-.2)*vec2(1.,1.25)),.08)+step(abs(px),.15-.18*max(py,0.))*step(py,.1)*step(-.4,py);fig*=step(.55,h(cell+7.));
   col*=1.-.88*clamp(fig,0.,1.);gl_FragColor=vec4(mix(day,col*1.6,lit*uNight),mix(a,.95,lit*uNight));}`});
 const gm=new T.Mesh(mergeGeometries(GL.map(x=>{x=x.index?x.toNonIndexed():x;for(const k of Object.keys(x.attributes))if(k!=='position')x.deleteAttribute(k);return x})),winMat);gm.userData.glass=1;S.add(gm);
 return{mo,mi,gm}};
