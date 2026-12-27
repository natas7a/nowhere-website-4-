// Built replacements for the old scanned interiors: every wall, arch and lamp is modelled, so what you see is what stops you.
// Shared kit: coloured, patterned geometry merged into two meshes per area, solids pushed for collision.
import {U} from './shade.js';
export const kit=(ctx)=>{const {T,S,solids,tint,box,cyl,ball,mat,mergeGeometries}=ctx;const A=[],G=[],E=[];
 const add=(g,c,pt=0)=>{const t=tint(g,...c),n=t.attributes.position.count;t.setAttribute('pat',new T.Float32BufferAttribute(new Float32Array(n).fill(pt),1));A.push(t);return t};
 const solid=g=>{solids.push({geometry:g});return g};
 const sb=(x0,x1,y0,y1,z0,z1,c,pt=0,s=true)=>{const g=box(x0,x1,y0,y1,z0,z1);add(g,c,pt);if(s)solid(box(x0,x1,y0,y1,z0,z1));return g};
 const glow=(g,c)=>{E.push(tint(g,...c))};const glowRaw=g=>{E.push(g)};
 // a wall along x (at z=c) or z (at x=c) with openings [a,b,y0,y1]; arch>0 adds an arched head of that rise
 const wall=(ax,c,a0,a1,y0,y1,ops,col,pt,t=.35,solidIt=true)=>{ops=[...ops].sort((p,q)=>p[0]-q[0]);const pc=(a,b,ya,yb)=>{if(b-a<.005||yb-ya<.005)return;const g=ax==='x'?box(a,b,ya,yb,c-t/2,c+t/2):box(c-t/2,c+t/2,ya,yb,a,b);add(g,col,pt);if(solidIt)solid(ax==='x'?box(a,b,ya,yb,c-t/2,c+t/2):box(c-t/2,c+t/2,ya,yb,a,b))};
  let x=a0;for(const[a,b,oy0,oy1]of ops){pc(x,a,y0,y1);pc(a,b,y0,oy0);pc(a,b,oy1,y1);x=b}pc(x,a1,y0,y1)};
 // an arch ring (half torus) framing an opening, on both faces
 const archRing=(ax,c,a,b,yS,col,t=.35,r=.07)=>{const R=(b-a)/2;for(const s of[-1,1]){const ar=new T.TorusGeometry(R,r,6,20,Math.PI);if(ax==='z')ar.rotateY(Math.PI/2);ar.translate(ax==='x'?(a+b)/2:c+s*t/2,yS,ax==='x'?c+s*t/2:(a+b)/2);add(ar,col)}};
 // fill above the springing line with a round-headed cut-out: approximated with stepped slabs
 const archFill=(ax,c,a,b,yS,yTop,col,pt,t=.35)=>{const R=(b-a)/2,m=(a+b)/2,N=10;for(let i=0;i<N;i++){const y0=yS+R*Math.sin(i/N*Math.PI/2),y1=yS+R*Math.sin((i+1)/N*Math.PI/2),hw=R*Math.cos((i+1)/N*Math.PI/2);for(const[p,q]of[[a,m-hw],[m+hw,b]]){if(q-p<.005)continue;const g=ax==='x'?box(p,q,y0,y1+.002,c-t/2,c+t/2):box(c-t/2,c+t/2,y0,y1+.002,p,q);add(g,col,pt)}}if(yTop>yS+R){const g=ax==='x'?box(a,b,yS+R,yTop,c-t/2,c+t/2):box(c-t/2,c+t/2,yS+R,yTop,a,b);add(g,col,pt)}};
 const column=(x,y0,z,h,r,col,cap=[.62,.5,.3])=>{add(cyl(r*1.35,r*1.35,.16,x,y0,z,16),col,3);add(cyl(r*1.15,r*1.25,.12,x,y0+.16,z,16),col,3);const sh=new T.CylinderGeometry(r*.9,r,h-.62,20,1);sh.translate(x,y0+.28+(h-.62)/2,z);add(sh,col,3);
  for(let k=0;k<10;k++){const a=k/10*Math.PI*2,f=box(-.018,.018,0,h-.66,-.018,.018);f.translate(Math.cos(a)*r*.93,y0+.3,Math.sin(a)*r*.93);f.translate(x,0,z);add(f,col.map(v=>v*.8),0)}
  add(cyl(r,r*1.25,.16,x,y0+h-.34,z,16),cap);add(box(x-r*1.45,x+r*1.45,y0+h-.18,y0+h,z-r*1.45,z+r*1.45),col,3);solid(cyl(r*1.2,r*1.2,h,x,y0,z,10))};
 const lantern=(x,y,z,c=[3.4,1.9,.7],s=1)=>{const b=new T.CylinderGeometry(.16*s,.11*s,.42*s,8,1,true);b.translate(x,y,z);add(b,[.36,.22,.06]);const ck=new T.SphereGeometry(.12*s,10,8);ck.translate(x,y,z);glow(ck,c);add(new T.ConeGeometry(.2*s,.2*s,8).translate(x,y+.3*s,z),[.36,.22,.06]);add(cyl(.008,.008,.5,x,y+.4*s,z,4),[.1,.08,.05])};
 const palm=(x,y,z,h=1.6,s=1)=>{add(new T.LatheGeometry([[0,0],[.3,0],[.36,.08],[.44,.5],[.46,.56],[.38,.56],[0,.56]].map(p=>new T.Vector2(p[0]*s,p[1]*s)),16).translate(x,y,z),[.42,.2,.1]);
  const ty=y+.56*s;add(cyl(.04,.07,h,x,ty,z,7),[.16,.1,.05]);for(let i=0;i<14;i++){const a=i*2.4,L=(1+((i*7)%5)*.08)*s,v=[],d=new T.Vector3(Math.cos(a),0,Math.sin(a)),sd=new T.Vector3(-d.z,0,d.x),pt=u=>new T.Vector3(x,ty+h,z).addScaledVector(d,L*u).add(new T.Vector3(0,L*(.55*u-.95*u*u),0));
   for(let k=1;k<12;k++){const u=k/12,q=pt(u),q2=pt(u+.08),w=.2*Math.sin(Math.PI*Math.min(1,u*1.1))*s;for(const m of[1,-1]){const e=q.clone().addScaledVector(sd,m*w).addScaledVector(d,w*.3);e.y-=w*.25;v.push(q.x,q.y,q.z,q2.x,q2.y,q2.z,e.x,e.y,e.z)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();add(g,i%2?[.05,.2,.04]:[.03,.13,.03])}solid(cyl(.4*s,.4*s,.6*s,x,y,z,8))};
 const rug=(x0,x1,z0,z1,y,c1,c2)=>{add(box(x0,x1,y,y+.015,z0,z1),c1,2);add(box(x0+.18,x1-.18,y+.015,y+.02,z0+.18,z1-.18),c2,2)};
 const finish=(o={})=>{const out=[];const merge=arr=>mergeGeometries(arr.map(x=>{x=x.index?x.toNonIndexed():x;for(const k of Object.keys(x.attributes))if(!['position','normal','color','pat'].includes(k))x.deleteAttribute(k);if(!x.attributes.pat){const n=x.attributes.position.count;x.setAttribute('pat',new T.Float32BufferAttribute(new Float32Array(n),1))}if(!x.attributes.normal)x.computeVertexNormals();return x}));
  if(A.length){const m=new T.Mesh(merge(A),mat(3,{VC:1,NOSNOW:1,PAT:1,...(o.defs||{})}));m.frustumCulled=false;S.add(m);out.push(m)}
  if(E.length){const m=new T.Mesh(merge(E),mat(3,{VC:1,NOSNOW:1}));S.add(m);out.push(m)}return out};
 return{add,solid,sb,glow,glowRaw,wall,archRing,archFill,column,lantern,palm,rug,finish}};

// ---------------------------------------------------------------------------------------------
// The bath hall under the shore: a hammam of green zellige and warm plaster, a carved arcade across the middle,
// a fountain among palms in the north half, the round copper-banded tub on a marble dais in the south half,
// a fireplace, bookcases, lanterns. Floor -4, ceiling -0.62. The way in is the corridor from the swans (west, z .8..3.2).
export const buildBath=(ctx)=>{const {T,box,cyl,ball,light,TUB}=ctx,K=kit(ctx),{add,sb,solid,glow,wall,archRing,archFill,column,lantern,palm,rug}=K;
 const X0=20.2,X1=33.4,Z0=-13.4,Z1=12.2,F=-4,TOP=-.62,H=TOP-F;
 const ZEL=[.03,.12,.11],PLA=[.16,.08,.05],CRE=[.3,.25,.19],MAR=[.28,.26,.23],WD=[.2,.11,.05],BR=[.4,.25,.08],COP=[.6,.27,.12],IRON=[.05,.045,.04];
 // floor: marble with a mosaic runner down the middle
 add(box(X0,X1,F-.3,F,Z0,Z1),MAR,3);solid(box(X0-.3,X1,F-.5,F,Z0,Z1));add(box(25.2,28.4,F,F+.006,Z0+.6,Z1-.6),[.1,.3,.3],4);
 // ceiling: coffered timber over plaster
 add(box(X0,X1,TOP,TOP+.25,Z0,Z1),[.1,.06,.04],7);
 for(let x=X0+1.6;x<X1-.5;x+=2.2)add(box(x-.11,x+.11,TOP-.22,TOP,Z0,Z1),WD,5);for(let z=Z0+1.6;z<Z1-.5;z+=2.2)add(box(X0,X1,TOP-.16,TOP,z-.08,z+.08),WD,5);
 // outer walls: zellige dado, plaster above, a carved band and cornice
 const T2=.4,dado=F+1.25;
 const outer=(ax,c,a0,a1,ops,inSide)=>{wall(ax,c,a0,a1,F,dado,ops,ZEL,4,T2);wall(ax,c,a0,a1,dado,TOP,ops.map(o=>[o[0],o[1],Math.max(o[2],dado),o[3]]),PLA,33,T2,true);
  const o=inSide*(T2/2+.02);const band=(y0,y1,col,pt)=>{const segs=[];let x=a0;for(const[a,b,oy0,oy1]of[...ops].sort((p,q)=>p[0]-q[0])){if(y1>oy0&&y0<oy1){segs.push([x,a]);x=b}}segs.push([x,a1]);for(const[a,b]of segs)if(b-a>.01)add(ax==='x'?box(a,b,y0,y1,c+o-.025,c+o+.025):box(c+o-.025,c+o+.025,y0,y1,a,b),col,pt)};
  band(dado,dado+.09,BR,0);band(TOP-.32,TOP-.2,CRE,0);band(TOP-.2,TOP-.12,BR,0);band(F,F+.14,[.12,.08,.05],0)};
 outer('z',X0,Z0,Z1,[[.8,3.2,F,-1.3]],1);outer('z',X1,Z0,Z1,[],-1);outer('x',Z0,X0,X1,[],1);outer('x',Z1,X0,X1,[],-1);
 // the doorway from the corridor: a pointed frame of mosaic and brass
 add(box(X0-.02,X0+.3,-1.3,-1.05,.55,3.45),BR);for(const z of[.62,3.38])add(box(X0-.02,X0+.3,F,-1.3,z-.1,z+.1),CRE,3);
 // the arcade across the middle: two solid ends, a wide opening between the old columns, carved lintel with a lattice frieze
 const ZA=-.75,ZT=.4;wall('x',ZA,X0,22.45,F,TOP,[],PLA,33,ZT);wall('x',ZA,31.45,X1,F,TOP,[],PLA,33,ZT);
 wall('x',ZA,22.45,31.45,-1.55,TOP,[],[.12,.06,.03],5,ZT,true);add(box(22.45,31.45,-1.62,-1.55,ZA-.22,ZA+.22),BR);
 for(let x=22.8;x<31.2;x+=.36)for(const s of[-1,1]){add(box(x-.02,x+.02,-1.5,-.72,ZA+s*.22-.01,ZA+s*.22+.01),[.42,.27,.08]);const d=box(-.02,.02,-.18,.18,-.01,.01);d.rotateZ(.785);d.translate(x+.18,-1.11,ZA+s*.22);add(d,[.42,.27,.08])}
 for(const[x0,x1]of[[X0,22.45],[31.45,X1]])for(const s of[-1,1])add(box(x0+.02,x1-.02,F,dado,ZA+s*(ZT/2+.02)-.02,ZA+s*(ZT/2+.02)+.02),ZEL,4);
 // north half: a star fountain with water, four palms, divans round a low brass table, a lattice screen
 {const fx=26.8,fz=-7;// an eight-pointed star basin, as in the riad: zellige sides, a marble rim, tiled water, iron lanterns at four of the points
  const star=(R,r)=>{const sh=new T.Shape();for(let i=0;i<16;i++){const a=i/16*Math.PI*2+Math.PI/16,rr=i%2?r:R;i?sh.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):sh.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}return sh};
  const ex=(sh,d,y)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(fx,y,fz);return g};
  add(ex(star(1.85,1.42),.46,F),ZEL,4);{const rim=star(1.95,1.5);rim.holes.push(star(1.55,1.16));add(ex(rim,.07,F+.46),MAR,3)}add(ex(star(1.55,1.16),.02,F+.44),[.05,.2,.21],4);solid(cyl(1.8,1.8,.5,fx,F,fz,16));
  for(let k=0;k<4;k++){const a=k/4*Math.PI*2+Math.PI/16,lx=fx+Math.cos(a)*1.7,lz=fz+Math.sin(a)*1.7;add(box(lx-.11,lx+.11,F+.53,F+.56,lz-.11,lz+.11),[.05,.04,.03]);add(new T.CylinderGeometry(.08,.1,.32,6,1,true).translate(lx,F+.72,lz),[.05,.04,.03]);add(new T.ConeGeometry(.12,.14,6).translate(lx,F+.95,lz),[.05,.04,.03]);glow(ball(.05,lx,F+.72,lz),[3.2,1.7,.6]);light(lx,F+.8,lz,1.3,{col:[1,.6,.3],r:.4})}
  add(cyl(.18,.24,.9,fx,F+.45,fz,10),MAR,3);add(new T.SphereGeometry(.42,14,8,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI).translate(fx,F+1.45,fz),MAR,3);add(cyl(.06,.06,.4,fx,F+1.45,fz,8),BR);
  ctx.water&&ctx.water(fx,F+.465,fz,1.32);
  // divans on the east side
  for(const z of[-10.2,-5.6]){sb(31.6,X1-.25,F,F+.42,z-1.6,z+1.6,[.32,.07,.06]);add(box(31.7,X1-.3,F+.42,F+.55,z-1.5,z+1.5),[.5,.12,.1]);add(box(X1-.6,X1-.25,F+.42,F+1.05,z-1.6,z+1.6),[.32,.07,.06]);
   for(let k=0;k<3;k++){const p=new T.SphereGeometry(.26,10,8);p.scale(1,.55,1.2);p.translate(X1-.75,F+.75,z-1+k);add(p,[[.62,.42,.12],[.12,.3,.32],[.55,.15,.25]][k])}}
  add(cyl(.55,.55,.05,30,F+.42,-7.9,16),BR);add(cyl(.05,.08,.42,30,F,-7.9,8),BR);solid(cyl(.55,.55,.47,30,F,-7.9,8));for(let k=0;k<3;k++){const c=cyl(.05,.04,.1,30+Math.cos(k*2)*.25,F+.47,-7.9+Math.sin(k*2)*.25,8);add(c,[.12,.3,.34])}
  rug(29.4,32.9,-12.6,-3,F,[.36,.08,.06],[.5,.22,.08]);rug(23,30.6,-11.8,-2.4,F,[.07,.17,.2],[.2,.12,.08]);
  // a carved lattice screen on the west wall between two lit niches
  for(const z of[-10,-4.5]){add(box(X0+.2,X0+.24,F+1.4,F+2.9,z-.9,z+.9),[.1,.06,.03]);for(let k=0;k<9;k++)for(let j=0;j<8;j++){if((k+j)%2)continue;add(box(X0+.24,X0+.27,F+1.48+j*.18,F+1.6+j*.18,z-.8+k*.18,z-.68+k*.18),[.48,.3,.1])}glow(box(X0+.2,X0+.21,F+1.45,F+2.85,z-.85,z+.85),[1.3,.55,.2])}}
 // south half: the tub on a dais, candles round it, the fireplace on the south wall, bookcases on the east, an alchemist's table, palms
 {const tx=TUB.x,tz=TUB.z;add(cyl(1.55,1.62,.12,tx,F,tz,28),MAR,3);add(cyl(1.62,1.62,.02,tx,F+.12,tz,28),BR);
  const R=1.08,HT=.82;const st=new T.CylinderGeometry(R,R*.96,HT,32,1,true);st.translate(tx,F+.12+HT/2,tz);add(st,[.32,.17,.08],5);const inn=new T.CylinderGeometry(R-.06,R-.08,HT,32,1,true);inn.scale(-1,1,1);inn.translate(tx,F+.12+HT/2,tz);add(inn,[.26,.14,.07],5);
  add(new T.TorusGeometry(R-.03,.04,6,32).rotateX(Math.PI/2).translate(tx,F+.12+HT,tz),[.4,.22,.1]);for(const y of[.18,.5,.74])add(new T.TorusGeometry(R+.005,.022,4,32).rotateX(Math.PI/2).translate(tx,F+.12+HT*y,tz),COP);
  add(new T.CircleGeometry(R-.07,32).rotateX(-Math.PI/2).translate(tx,F+.12+HT-.16,tz),[.18,.3,.3],4);
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+.2;add(new T.SphereGeometry(.05,6,5).translate(tx+Math.cos(a)*(R+.25),F+.18,tz+Math.sin(a)*(R+.25)),[.65,.12,.1])}
  solid(cyl(R+.04,R+.04,HT+.12,tx,F,tz,16));
  // fireplace
  const fx=28.6;sb(fx-1.6,fx+1.6,F,TOP,Z1-.95,Z1-.2,[.2,.085,.05],1,false);solid(box(fx-1.6,fx+1.6,F,TOP,Z1-.85,Z1-.2));add(box(fx-1.05,fx+1.05,F,F+1.2,Z1-.97,Z1-.6),[.02,.015,.01]);add(box(fx-1.85,fx+1.85,F+1.3,F+1.45,Z1-1.15,Z1-.2),MAR,3);
  for(const s of[-1,1])add(box(fx+s*1.25-.2,fx+s*1.25+.2,F,F+1.3,Z1-1.1,Z1-.95),MAR,3);
  for(let k=0;k<5;k++){const c=new T.ConeGeometry(.16-.02*k,.5-.05*k,6);c.translate(fx-.4+k*.2,F+.3,Z1-.75);glow(c,[2.6,.9-.08*k,.18])}light(fx,F+.7,Z1-1.6,4.6,{col:[1,.45,.15],r:.9});
  add(box(fx-1,fx+1,F+1.9,F+2.9,Z1-1.0,Z1-.96),[.5,.38,.14]);add(box(fx-.92,fx+.92,F+1.98,F+2.82,Z1-1.02,Z1-.99),[.16,.22,.24]);
  // bookcases along the east wall, south half
  for(const[z0,z1]of[[5.6,8.2],[8.6,11.2]]){sb(X1-.62,X1-.2,F,F+2.7,z0,z1,WD,5);for(let j=0;j<5;j++){const y=F+.3+j*.5;add(box(X1-.64,X1-.62,y-.03,y,z0+.05,z1-.05),[.3,.17,.08]);let z=z0+.1;let k=j*7;while(z<z1-.15){const w=.05+((k*13)%7)*.012,h=.32+((k*7)%5)*.03;add(box(X1-.6,X1-.3,y,y+h,z,z+w),[[.35,.08,.06],[.1,.2,.24],[.42,.3,.1],[.14,.1,.06],[.25,.12,.22]][k%5]);z+=w+.012;k++}}}
  // an alchemist's table: copper alembics, glass
  sb(21.4,23.4,F,F+.85,6.4,7.6,WD,5);for(const[x,z,s]of[[21.8,6.8,1],[22.4,7.2,.7],[23,6.7,.85]]){add(new T.SphereGeometry(.16*s,12,10).translate(x,F+.85+.16*s,z),COP);add(cyl(.03,.05,.3*s,x,F+.85+.3*s,z,8),COP)}
  rug(23.6,27.4,4,10.6,F,[.42,.12,.08],[.6,.3,.1])}
 // east wall: three arched niches lit from behind with coloured glass
 for(const z of[-9,-4.2,2.2]){const z0=z-.7,z1=z+.7;add(box(X1-.24,X1-.2,F+1.5,F+2.6,z0,z1),[.02,.02,.02]);ctx.glass&&ctx.glass(X1-.21,F+1.5,z,1.4,1.1);add(box(X1-.3,X1-.2,F+1.42,F+1.5,z0-.08,z1+.08),BR);for(const s of[z0-.05,z1+.05])add(box(X1-.3,X1-.2,F+1.5,F+2.6,s-.05,s+.05),BR);const ar=new T.TorusGeometry(.75,.05,5,16,Math.PI);ar.rotateY(Math.PI/2);ar.translate(X1-.26,F+2.6,z);add(ar,BR)}
 // hanging lanterns, each with a coloured lamp
 for(const[x,z,c,lc]of[[23.4,-9.8,[3.4,1.5,.5],[1,.5,.2]],[29.2,-3.8,[1.2,2.6,2.4],[.3,.8,.75]],[24.2,-3.4,[3.4,1.2,1.6],[1,.35,.5]],[23.2,4.2,[3.4,1.9,.6],[1,.55,.2]],[26.4,9.2,[2.6,1,2.2],[.8,.3,.7]],[31.6,9.8,[3.4,1.7,.5],[1,.5,.2]]]){lantern(x,TOP-.75,z,c);light(x,TOP-.9,z,3.4,{col:lc,dark:1})}
 light(26.8,F+1.2,-7,3.2,{col:[.35,.75,.8],dark:1});light(X1-.6,F+2,-4.2,3,{col:[.7,.35,.8],dark:1});
 return K.finish()};

// ---------------------------------------------------------------------------------------------
// The ruins by the sea: a Roman stage dug out of the snow. Limestone walls of big blocks with arched passages,
// a colonnade with broken shafts, drums lying where they fell, the old steps of the cavea on the south side.
// The shell (floor -4, walls, the ramp in from the north) is built in world.js; this dresses it.
export const buildRuins=(ctx)=>{const {T,box,cyl,light}=ctx,K=kit(ctx),{add,sb,solid,glow,wall,archRing,archFill,column}=K;
 const X0=18.5,X1=31,Z0=-32,Z1=-14,F=-4,LIME=[.62,.54,.42],LIME2=[.55,.47,.36],DARK=[.3,.25,.2];
 // inner facing of big ashlar blocks on the west, east and south walls, with arched openings filled dark (blind arches)
 const blocks=(ax,c,a0,a1,y0,y1,s)=>{let row=0;for(let y=y0;y<y1-.05;y+=.55,row++){let a=a0+(row%2?.45:0);if(row%2)add(ax==='x'?box(a0,a,y,Math.min(y1,y+.53),c-.12*s,c+.02*s):box(c-.12*s,c+.02*s,y,Math.min(y1,y+.53),a0,a),row%3?LIME:LIME2,32);for(;a<a1-.02;a+=.9){const b=Math.min(a1,a+.88),dy=((row*7+Math.floor(a*3))%5)*.008;add(ax==='x'?box(a,b,y,Math.min(y1,y+.53),c-(.12+dy)*s,c+.02*s):box(c-(.12+dy)*s,c+.02*s,y,Math.min(y1,y+.53),a,b),(row+Math.floor(a))%3?LIME:LIME2,32)}}};
 blocks('z',X0+.02,Z0,Z1-3.3,F,-.3,-1);blocks('z',X1-.02,Z0,Z1,F,-.3,1);blocks('x',Z0+.02,X0,X1,F,-.3,-1);
 // blind arches on the east wall
 for(const z of[-29,-25.2,-21.4,-17.6]){const z0=z-1.1,z1=z+1.1;add(box(X1-.2,X1-.12,F,F+2.2,z0,z1),DARK);const ar=new T.TorusGeometry(1.15,.14,6,18,Math.PI);ar.rotateY(Math.PI/2);ar.translate(X1-.2,F+2.2,z);add(ar,LIME2);for(const s of[z0-.18,z1+.18])add(box(X1-.32,X1-.12,F,F+2.25,s-.18,s+.18),LIME,32)}
 // the cavea: steps rising along the south wall
 for(let i=0;i<4;i++)sb(X0+.3,23.8,F,F+.4*(i+1),Z0+.1,Z0+.1+.6*(4-i),i%2?LIME:LIME2,32);
 // a colonnade parallel to the west wall: whole, broken and fallen
 const C=[[21,-28.5,3.4],[21,-25,2.1],[21,-21.5,3.4],[21,-18,1.2]];for(const[x,z,h]of C){if(h>3)column(x,F,z,h,.3,LIME);else{add(cyl(.42,.42,.16,x,F,z,16),LIME,3);const sh=new T.CylinderGeometry(.28,.3,h,18,1);const p=sh.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>h/2-.01)p.setY(i,p.getY(i)-((i*37)%11)*.03);sh.translate(x,F+.16+h/2,z);add(sh,LIME,3);solid(cyl(.42,.42,h,x,F,z,10))}}
 add(box(20.4,21.6,F+3.4,F+3.75,-29.1,-20.9),LIME2,32);
 for(const[x,z,a]of[[24.6,-19.4,.4],[22.6,-23.2,1.3],[19.8,-20.5,2.3]]){const d=new T.CylinderGeometry(.3,.3,.9,18);d.rotateZ(Math.PI/2);d.rotateY(a);d.translate(x,F+.3,z);add(d,LIME2,3);solid(box(x-.6,x+.6,F,F+.6,z-.6,z+.6))}
 // a capital lying on its side by the east wall, a scatter of small blocks
 add(box(29.4,30.2,F,F+.55,-23.4,-22.5),LIME,32);for(let k=0;k<7;k++){const x=19.5+((k*41)%100)/10,z=-31+((k*67)%120)/10;if(z>-20)continue;add(box(x,x+.35,F,F+.22,z,z+.4),LIME2,32)}
 light(X1-.8,F+1.6,-25.2,3.6,{col:[1,.6,.3],dark:1});light(X0+3,F+3.2,-24,4,{col:[.75,.85,1],dark:1});
 return K.finish()};

// a crystal chandelier: gilt rings, candle bulbs, strings of drops
const chand=(K,ctx,x,yTop,z,R,tiers=3,lc=[1,.66,.36],w=3)=>{const {T,cyl,ball,light}=ctx,G=[.62,.44,.16];K.add(cyl(.014,.014,.6,x,yTop-.6,z,5),[.05,.04,.03]);let y=yTop-.65;
 for(let t=0;t<tiers;t++){const r=R*(1-t*.3),n=Math.max(4,Math.round(10-t*3));K.add(new T.TorusGeometry(r,.022,5,32).rotateX(Math.PI/2).translate(x,y,z),G);
  for(let k=0;k<n;k++){const a=k/n*Math.PI*2+t*.4,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;K.add(cyl(.024,.032,.08,px,y,pz,8),G);K.add(cyl(.013,.013,.11,px,y+.08,pz,6),[.9,.86,.78]);K.glow(ball(.03,px,y+.22,pz),[2.6,1.8,.95]);
   for(let d=0;d<3;d++)K.glow(new T.OctahedronGeometry(.022).translate(x+Math.cos(a+.3)*(r-.04),y-.08-d*.09,z+Math.sin(a+.3)*(r-.04)),[1.25,1.25,1.4])}
  y-=.38}K.add(new T.SphereGeometry(.09,10,8).translate(x,y+.2,z),G);light(x,yTop-1.2,z,w,{col:lc,r:1.1})};
// an onyx panel lit from behind: veins in warm amber
const onyx=(K,ctx,ax,c,a,b,y0,y1,inSide)=>{const {T}=ctx,w=b-a,h=y1-y0,g=new T.PlaneGeometry(w,h,10,16),p=g.attributes.position,col=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),n=Math.sin(u*3.1+v*1.7+Math.sin(v*2.3)*1.4)*.5+.5,m=Math.sin(u*7.3-v*4.1)*.5+.5,f=.7+.22*n*n-.12*m*m;col[i*3]=.82*f;col[i*3+1]=.5*f;col[i*3+2]=.24*f}
 g.setAttribute('color',new T.BufferAttribute(col,3));if(ax==='z')g.rotateY(inSide>0?Math.PI/2:-Math.PI/2);else if(inSide<0)g.rotateY(Math.PI);g.translate(ax==='x'?(a+b)/2:c,(y0+y1)/2,ax==='x'?c:(a+b)/2);K.glowRaw(g)};

// ---------------------------------------------------------------------------------------------
// The ballroom, three metres down behind the lounge: a long gilded hall, pilasters and arched panels of backlit onyx,
// a stage in an arched alcove, gilt chairs along the walls, a coffered ceiling with three chandeliers, parquet.
// Floor -2.45, ceiling 5.8. Doors: east to the stairs from the lounge (z -15.4..-12.6), north to the vestibule (x -90.2..-88.2).
export const buildBallroom=(ctx)=>{const {T,box,cyl,ball,light}=ctx,K=kit(ctx),{add,sb,solid,glow,wall,archRing,archFill}=K;
 const X0=-93,X1=-80,Z0=-26.1,Z1=-3,F=-2.45,TOP=5.8;const WA=[.19,.07,.045],CR=[.34,.27,.17],GD=[.48,.32,.1],WD=[.22,.1,.05];
 add(box(X0,X1,F-.03,F,Z0,Z1),[.15,.07,.03],12);
 add(box(X0,X1,TOP,TOP+.3,Z0,Z1),[.2,.12,.06],7);
 for(let x=X0+1.3;x<X1-.6;x+=2.6)add(box(x-.12,x+.12,TOP-.35,TOP,Z0,Z1),GD,13);for(let z=Z0+1.45;z<Z1-.5;z+=2.9)add(box(X0,X1,TOP-.35,TOP,z-.12,z+.12),GD,13);
 // walls
 const T2=.3;wall('z',X0-T2/2,Z0,Z1,F,TOP,[[-16,-12,F,2.6]],WA,10,T2);wall('z',X1-.1,Z0,Z1,F,TOP,[[-15.4,-12.6,F,1.0]],WA,10,.2);
 wall('x',Z0-T2/2,X0,X1,F,TOP,[],WA,10,T2);wall('x',Z1+T2/2,X0,X1,F,TOP,[[-90.2,-88.2,F,.6]],WA,10,T2);
 // stage alcove in the west wall
 sb(X0-.95,X0,F,TOP,-16.15,-16,WA,10);sb(X0-.95,X0,F,TOP,-12,-11.85,WA,10);sb(X0-1.1,X0-.95,F,TOP,-16.15,-11.85,[.2,.08,.05],6);
 add(box(X0-.96,X0+.02,2.6,TOP,-16,-12),WA,10);archFill('z',X0+.02,-16,-12,.6,2.6,WA,10,.06);
 sb(X0-.95,X0+1.9,F,F+.5,-16,-12,[.24,.1,.05],5);for(let i=0;i<2;i++)sb(X0+1.9,X0+2.2+i*.3,F,F+.33-i*.17,-14.8,-13.2,[.24,.1,.05],5);
 for(const s of[-1,1]){const c=new T.CylinderGeometry(.5,.62,3,10,1,true);c.scale(.6,1,1);c.translate(X0+.1,F+.5+1.5,-14+s*1.7);add(c,[.38,.03,.04])}add(box(X0-.2,X0+.25,2.2,2.7,-16,-12),[.38,.03,.04]);
 glow(box(X0-.9,X0-.85,F+.6,2.1,-15.5,-12.5),[.9,.42,.18]);
 // pilasters and arched onyx panels on the long walls
 for(const[x,s]of[[X0,1],[X1-.2,-1]])for(let z=Z0+1.45;z<Z1-.3;z+=2.9){if(s>0&&z>-16.3&&z<-11.7)continue;if(s<0&&z>-15.8&&z<-12.2)continue;const fx=x+s*.02;add(box(fx-(s<0?.22:0),fx+(s>0?.22:0),F,TOP-.4,z-.28,z+.28),CR,3);add(box(fx-(s<0?.3:0),fx+(s>0?.3:0),TOP-.62,TOP-.4,z-.36,z+.36),GD);add(box(fx-(s<0?.3:0),fx+(s>0?.3:0),F,F+.4,z-.36,z+.36),CR,3);
  const z0=z+.5,z1=z+2.4;if(z1>Z1-.2)continue;if(s>0&&z1>-16.2&&z0<-11.8)continue;if(s<0&&z1>-15.6&&z0<-12.4)continue;
  const px=x+s*.03;onyx(K,ctx,'z',px,z0,z1,F+.9,2.9,s);add(box(px-(s<0?.08:0),px+(s>0?.08:0),F+.82,F+.9,z0-.08,z1+.08),GD);for(const zz of[z0-.06,z1+.06])add(box(px-(s<0?.08:0),px+(s>0?.08:0),F+.82,2.9,zz-.04,zz+.04),GD);
  const ar=new T.TorusGeometry((z1-z0)/2,.06,6,18,Math.PI);ar.rotateY(Math.PI/2);ar.translate(px+s*.05,2.9,(z0+z1)/2);add(ar,GD);const half=new T.CircleGeometry((z1-z0)/2,18,0,Math.PI);half.rotateY(s>0?Math.PI/2:-Math.PI/2);half.translate(px+s*.01,2.9,(z0+z1)/2);add(half,[.2,.08,.04],0)}
 // tall arched windows at the north end, glowing amber; a gilt mirror at the south end
 for(const x of[-85.8,-82.4]){const a=x-1,b=x+1;glow(box(a,b,F+1,3.4,Z1-.02,Z1),[.5,.27,.11]);for(const xx of[a,x,b])add(box(xx-.04,xx+.04,F+1,3.4,Z1-.06,Z1),[.05,.04,.03]);for(let y=F+1.8;y<3.4;y+=.9)add(box(a,b,y-.03,y+.03,Z1-.06,Z1),[.05,.04,.03]);const ar=new T.TorusGeometry(1,.07,5,16,Math.PI);ar.translate(x,3.4,Z1-.05);add(ar,GD)}
 add(box(-88.4,-84.6,F+.6,3.6,Z0+.02,Z0+.06),GD);add(box(-88.2,-84.8,F+.8,3.4,Z0+.06,Z0+.08),[.07,.09,.11],3);
 // cornice
 for(const[x0,x1,z0,z1]of[[X0,X1,Z0,Z0+.25],[X0,X1,Z1-.25,Z1],[X0,X0+.25,Z0,Z1],[X1-.45,X1-.2,Z0,Z1]])add(box(x0,x1,TOP-.85,TOP-.62,z0,z1),CR,3);
 // gilt chairs along both long walls, between the pilasters
 const chair=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),P=(dx,dz)=>[x+dx*c+dz*s,z-dx*s+dz*c];const seat=box(-.22,.22,.44,.5,-.22,.22),back=box(-.2,.2,.5,1.05,.17,.21);for(const g of[seat,back]){g.rotateY(ry);g.translate(x,F,z);add(g,g===seat?[.4,.04,.05]:GD)}
  for(const[dx,dz]of[[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]]){const[px,pz]=P(dx,dz);add(cyl(.018,.014,.44,px,F,pz,5),GD)}};
 for(let z=Z0+2;z<Z1-1;z+=.6){if(z>-17&&z<-11)continue;chair(X0+.75,z,-Math.PI/2);if(z<-16.2||z>-11.8)chair(X1-.95,z,Math.PI/2)}
 solid(box(X0+.4,X0+1.1,F,F+1.4,Z0+1.6,-17.2));solid(box(X0+.4,X0+1.1,F,F+1.4,-10.8,Z1-1));solid(box(X1-1.3,X1-.6,F,F+1.4,Z0+1.6,-16.4));solid(box(X1-1.3,X1-.6,F,F+1.4,-11.6,Z1-1));
 for(const z of[-21.5,-6.5])chand(K,ctx,-86.5,TOP-.1,z,.9,3,[1,.62,.32],5);
 light(-86.5,1,-14,6,{col:[1,.5,.28],dark:1});
 return K.finish()};

// ---------------------------------------------------------------------------------------------
// The vestibule behind the ballroom: a cross-vaulted room of white stucco and gilt, a marble floor with an inlaid star,
// three arches on two columns in front of the stained glass, paintings, a carved double door, a pierced brass lantern.
// Floor -2.45. Walls x -93..-86.45, z -3..4.4.
export const buildVestibule=(ctx)=>{const {T,box,cyl,ball,light}=ctx,K=kit(ctx),{add,sb,solid,glow,wall,archFill,column}=K;
 const X0=-93,X1=-86.45,Z0=-3,Z1=4.4,F=-2.45,TOP=6.1,ST=[.34,.31,.26],GD=[.48,.32,.1],MAR=[.32,.3,.26];
 add(box(X0,X1,F-.03,F,Z0,Z1),MAR,3);solid(box(X0,X1,F-.4,F,Z0,Z1));
 // inlaid star in the floor
 {const cx=-89.7,cz=.7;for(let k=0;k<8;k++){const a=k/8*Math.PI*2;const g=new T.BufferGeometry(),v=[cx,F+.005,cz,cx+Math.cos(a-.2)*.9,F+.005,cz+Math.sin(a-.2)*.9,cx+Math.cos(a)*2,F+.005,cz+Math.sin(a)*2,cx,F+.005,cz,cx+Math.cos(a)*2,F+.005,cz+Math.sin(a)*2,cx+Math.cos(a+.2)*.9,F+.005,cz+Math.sin(a+.2)*.9];g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();add(g,k%2?[.18,.1,.05]:[.12,.04,.03],3)}
  add(new T.RingGeometry(2.15,2.3,48).rotateX(-Math.PI/2).translate(cx,F+.004,cz),[.15,.1,.05],3)}
 wall('z',X0-.15,Z0,Z1,F,TOP,[],ST,8,.3);wall('x',Z1+.15,X0,X1,F,TOP,[[-90.8,-88.6,F,.75]],ST,8,.3);
 // the door on the north wall: carved leaves, marble frame, pediment
 add(box(-90.8,-88.6,F,.75,Z1-.02,Z1),[.16,.07,.03],6);for(const x of[-91,-88.4])add(box(x-.2,x+.2,F,1.1,Z1-.2,Z1),MAR,3);add(box(-91.3,-88.1,1.1,1.35,Z1-.3,Z1),MAR,3);solid(box(-90.8,-88.6,F,.75,Z1-.3,Z1));
 // dado and cornice
 for(const[x0,x1,z0,z1]of[[X0,X0+.05,Z0,Z1],[X0,X1,Z1-.05,Z1]]){add(box(x0,x1,F,F+1.1,z0,z1),[.36,.27,.17],9);add(box(x0,x1,F+1.1,F+1.18,z0,z1),GD);add(box(x0,x1,3.8,4.05,z0,z1),ST,3)}
 // the arcade in front of the glass
 const AX=-87.2;for(const z of[-.7,2.1])column(AX,F,z,4.5,.22,MAR,GD);
 const bays=[[Z0,-.95],[-.45,1.85],[2.35,Z1]];for(const[a,b]of bays){archFill('z',AX,a,b,2.05,TOP,ST,8,.35);const ar=new T.TorusGeometry((b-a)/2,.08,6,20,Math.PI);ar.rotateY(Math.PI/2);ar.translate(AX-.19,2.05,(a+b)/2);add(ar,GD)}
 add(box(AX-.18,AX+.18,-.95-.05,2.05,-.95,-.45),ST,3);add(box(AX-.18,AX+.18,-.95-.05,2.05,1.85,2.35),ST,3);
 // vault: four stucco webs meeting at a gilt boss, with ribs on the diagonals
 add(box(X0,AX,TOP,TOP+.25,Z0,Z1),[.36,.32,.26],7);for(const[a,b]of[[[X0,Z0],[AX,Z1]],[[X0,Z1],[AX,Z0]]]){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),r=box(-L/2,L/2,-.12,0,-.08,.08);r.rotateY(-Math.atan2(dz,dx));r.translate((a[0]+b[0])/2,TOP,(a[1]+b[1])/2);add(r,GD)}
 add(new T.SphereGeometry(.28,12,8).translate((X0+AX)/2,TOP-.1,(Z0+Z1)/2),GD);
 // a pierced brass lantern on a chain
 {const x=(X0+AX)/2,z=(Z0+Z1)/2;add(cyl(.01,.01,2.2,x,TOP-2.2,z,4),[.05,.04,.03]);const b=new T.CylinderGeometry(.3,.22,.8,8,1,true);b.translate(x,TOP-2.6,z);add(b,[.42,.28,.08]);glow(new T.SphereGeometry(.2,10,8).translate(x,TOP-2.6,z),[3,1.7,.6]);light(x,TOP-2.8,z,4,{col:[1,.6,.28],r:1})}
 // paintings on the west wall in gilt frames
 for(const[z,h,c]of[[-1.6,1.6,[.25,.12,.07]],[1.1,2.1,[.12,.14,.1]],[3.4,1.3,[.3,.18,.08]]]){add(box(X0+.02,X0+.1,.3,.3+h,z-.6,z+.6),GD);add(box(X0+.1,X0+.12,.38,.22+h,z-.52,z+.52),c,6)}
 // a long tufted bench
 sb(-92.6,-92.05,F,F+.45,-1.2,2.6,[.32,.06,.07]);add(box(-92.75,-92.6,F,F+.95,-1.2,2.6),[.32,.06,.07]);
 return K.finish()};

// ---------------------------------------------------------------------------------------------
// The passage: the brick tunnel from the snow down to the swans, and the vaulted gallery along the west side of the swan court.
// Tunnel floor -3.1 (x -6.7..3.5, z -16.15..-11.05); gallery floor -4 (x 3.62..6.9, z -18.4..18.4), a ramp between them.
export const buildPassage=(ctx)=>{const {T,box,cyl,ball,light,ramp}=ctx,K=kit(ctx),{add,sb,solid,glow}=K;
 const BRK=[.3,.2,.14],STN=[.26,.23,.2],BRS=[.42,.27,.08];
 // the tunnel vault, built from the same profile as its portal
 const prof=[[0,-.6,-11.05],[10,-.14,-10.95],[20,.26,-11.05],[30,.59,-11.34],[40,.86,-11.66],[50,1.07,-12],[60,1.23,-12.34],[70,1.34,-12.69],[90,1.43,-13.4],[110,1.34,-14.1],[120,1.24,-14.46],[130,1.1,-14.82],[140,.89,-15.17],[150,.63,-15.52],[160,.29,-15.84],[170,-.12,-16.1],[180,-.6,-16.15]];
 const P=[[-3.1,-11.05],...prof.map(p=>[p[1]-2.3,p[2]]),[-3.1,-16.15]];const XA=-6.75,XB=3.55,v=[];
 for(let i=0;i<P.length-1;i++){const[y0,z0]=P[i],[y1,z1]=P[i+1];v.push(XA,y0,z0,XB,y0,z0,XB,y1,z1,XA,y0,z0,XB,y1,z1,XA,y1,z1)}
 const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute(v,3));vg.computeVertexNormals();add(vg,BRK,22);
 solid(vg.clone());const vg2=vg.clone();const pa=vg2.attributes.position;for(let i=0;i<pa.count;i+=3){const t=[pa.getX(i+1),pa.getY(i+1),pa.getZ(i+1)];pa.setXYZ(i+1,pa.getX(i+2),pa.getY(i+2),pa.getZ(i+2));pa.setXYZ(i+2,...t)}vg2.computeVertexNormals();add(vg2,BRK,22);
 add(box(XA,XB,-3.4,-3.1,-16.15,-11.05),STN,31);
 for(let i=0;i<P.length-1;i++){const[y0,z0]=P[i],[y1,z1]=P[i+1];const yl=Math.min(y0,y1);add(box(XB-.12,XB,yl,-.5,Math.min(z0,z1),Math.max(z0,z1)+.01),BRK,22)}solid(box(XA,XB+.1,-3.6,-3.1,-16.2,-11));
 // transverse ribs every three metres, and lamps on brackets
 for(let x=-5.5;x<3;x+=3){const r=[];for(let i=0;i<P.length-1;i++){const[y0,z0]=P[i],[y1,z1]=P[i+1];const g=box(-.14,.14,0,1,-.12,.12),L=Math.hypot(y1-y0,z1-z0);g.scale(1,L,1);g.rotateX(-Math.atan2(z1-z0,y1-y0));g.translate(x,y0,z0);add(g,[.24,.15,.1],22)}}
 for(const x of[-4,-.8,2.2])for(const z of[-11.3,-15.9]){add(box(x-.05,x+.05,-1.75,-1.55,z-.08,z+.08),BRS);add(cyl(.01,.01,.3,x,-1.55,z+(z>-13?-.15:.15),4),BRS);const lz=z+(z>-13?-.28:.28);glow(ball(.09,x,-1.75,lz),[3.2,1.6,.55]);add(new T.CylinderGeometry(.11,.07,.26,8,1,true).translate(x,-1.7,lz),BRS)}
 light(-4,-1.9,-14.6,1.5,{col:[1,.55,.25],r:.7});light(1.6,-1.9,-14.6,1.5,{col:[1,.5,.3],r:.7});
 // the gallery: arches open to the water, a brick vault, lanterns
 const GX0=3.62,GX1=6.9,F=-4,TOP=-.6;add(box(GX0,GX1,TOP,TOP+.2,-18.4,18.4),[.2,.14,.1],22);
 for(let z=-18.4;z<=18.41;z+=3.68){sb(GX1-.1,GX1+.32,F,TOP,z-.22,z+.22,STN,3);add(box(GX0,GX1,TOP-.22,TOP,z-.12,z+.12),[.24,.15,.1],22);if(z<18.3){const ar=new T.TorusGeometry(1.62,.14,6,18,Math.PI);ar.rotateY(Math.PI/2);ar.translate(GX1+.1,-2.4,z+1.84);add(ar,STN,3);
   const half=(s)=>{const g=new T.BufferGeometry(),vv=[],N=10,R=1.62,cz=z+1.84;for(let i=0;i<N;i++){const a0=i/N*Math.PI/2,a1=(i+1)/N*Math.PI/2;const zz0=cz+s*R*Math.cos(a0),yy0=-2.4+R*Math.sin(a0),zz1=cz+s*R*Math.cos(a1),yy1=-2.4+R*Math.sin(a1),ze=cz+s*1.84;vv.push(GX1+.1,yy0,zz0,GX1+.1,yy1,zz1,GX1+.1,TOP,ze,GX1+.1,yy0,zz0,GX1+.1,TOP,ze,GX1+.1,yy0,ze)}g.setAttribute('position',new T.Float32BufferAttribute(vv,3));g.computeVertexNormals();return g};
   for(const s of[-1,1]){const h=half(s);add(h,STN,3);const h2=h.clone();h2.translate(.01,0,0);add(h2,STN,3)}}}
 add(box(GX0-.02,GX0+.02,F,TOP,-10.95,18.4),BRK,22);
 for(let z=-14.7+2;z<18;z+=7.36){add(cyl(.01,.01,.5,5.2,TOP-.5,z,4),BRS);add(new T.CylinderGeometry(.16,.1,.4,8,1,true).translate(5.2,TOP-.75,z),BRS);glow(new T.SphereGeometry(.11,10,8).translate(5.2,TOP-.75,z),[3,1.6,.6])}
 // from the tunnel's level down to the gallery's
 const rg=ramp([GX0,-3.18,-14.7,GX1-.12,-14.7],[GX0,F,-12.3,GX1-.12,-12.3]);add(rg,STN,31);solid(ramp([GX0,-3.18,-14.7,GX1-.12,-14.7],[GX0,F,-12.3,GX1-.12,-12.3]));
 return K.finish({defs:{NOSEE:1}})};

// ---------------------------------------------------------------------------------------------
// The first palace, outside: a white marble Beaux-Arts palace after the Palacio de Bellas Artes — a rusticated ground storey,
// a piano nobile of arched windows between paired pilasters, a frieze of garlands, a balustrade, corner pavilions under small
// golden domes, a great golden dome on a drum above the glass vault, and at the east end the entrance: a deep arch between
// paired columns, an iron-and-glass canopy, steps down to the snow. The west wing over the ballroom is lower, with a stage tower.
export const buildPalaceOut=(ctx)=>{const {T,box,cyl,ball,light,U}=ctx,K=kit(ctx),{add,sb,solid,glow}=K;
 const X0=-94.7,X1=-46.0,Z0=-38.4,Z1=10.4,XW=-74.6,G1=5.15,CN=12.2,PAR=14.4,WTOP=7.6;
 const MB=[.6,.57,.52],MB2=[.52,.49,.44],GOLD=[.7,.48,.14],DOME=[.62,.36,.08],IRON=[.035,.03,.028],DK=[.05,.05,.06];
 const GL=[];const pane=(ax,c,a,b,y0,y1,s)=>{const g=new T.PlaneGeometry(b-a,y1-y0);if(ax==='z')g.rotateY(s>0?Math.PI/2:-Math.PI/2);else if(s<0)g.rotateY(Math.PI);g.translate(ax==='x'?(a+b)/2:c,(y0+y1)/2,ax==='x'?c:(a+b)/2);GL.push(g)};
 // a facade along one side: wall, rustication, windows, pilasters, frieze, cornice, balustrade
 const facade=(ax,c,a0,a1,top,s,doors=[])=>{const t=.5,face=c+s*t/2;const W=(p,q,y0,y1,col=MB,pt=8)=>add(ax==='x'?box(p,q,y0,y1,c-t/2,c+t/2):box(c-t/2,c+t/2,y0,y1,p,q),col,pt);
  const S2=(p,q,y0,y1)=>solid(ax==='x'?box(p,q,y0,y1,c-t/2,c+t/2):box(c-t/2,c+t/2,y0,y1,p,q));
  const F=(p,q,y0,y1,d,col=MB,pt=8)=>{const o=face+s*d/2;add(ax==='x'?box(p,q,y0,y1,o-d/2,o+d/2):box(o-d/2,o+d/2,y0,y1,p,q),col,pt)};
  const bay=4.2,n=Math.max(1,Math.round((a1-a0)/bay)),bw=(a1-a0)/n;
  // base, plinth and rusticated ground storey
  {let x=a0;for(const[p,q,dy]of[...doors].sort((u,v)=>u[0]-v[0])){W(x,p,-.6,top,MB,32);S2(x,p,-.6,top);W(p,q,dy||8.2,top,MB,32);S2(p,q,dy||8.2,top);W(p,q,-.6,.55,MB2,3);x=q}W(x,a1,-.6,top,MB,32);S2(x,a1,-.6,top)}F(a0-.3,a1+.3,-.6,.6,.5,MB2,3);
  // rustication joints, broken at the doors so nothing crosses an opening
  {const segs=[];let x=a0;for(const[p,q]of[...doors].sort((u,v)=>u[0]-v[0])){segs.push([x,p]);x=q}segs.push([x,a1]);for(let y=1.1;y<G1-.2;y+=.55)for(const[p,q]of segs)if(q-p>.1)F(p,q,y,y+.05,.06,[.36,.34,.3],0)}
  F(a0,a1,G1-.25,G1+.15,.35,MB2,3);
  for(let i=0;i<n;i++){const m=a0+bw*(i+.5);const isDoor=doors.some(([p,q])=>m>p&&m<q);
   // ground windows with keystones
   if(!isDoor){F(m-.8,m+.8,1.5,3.7,.02,DK,0);pane(ax,face+s*.03,m-.7,m+.7,1.55,3.65,s);F(m-.95,m+.95,1.35,1.5,.25,MB2,3);F(m-.2,m+.2,3.7,4.2,.2,MB2,3);for(const e of[-.88,.88])F(m+e-.07,m+e+.07,1.5,3.7,.12,MB2,3)}
   // piano nobile: an arched window between paired pilasters
   if(top>G1+3){const wy0=G1+1.3,wy1=Math.min(top-2.4,G1+5.1);F(m-.95,m+.95,wy0,wy1,.02,DK,0);pane(ax,face+s*.03,m-.85,m+.85,wy0+.05,wy1,s);
    const ar=new T.TorusGeometry(.95,.09,6,16,Math.PI);if(ax==='z')ar.rotateY(Math.PI/2);ar.translate(ax==='x'?m:face+s*.06,wy1,ax==='x'?face+s*.06:m);add(ar,MB2,3);
    const hf=new T.CircleGeometry(.86,16,0,Math.PI);if(ax==='z')hf.rotateY(s>0?Math.PI/2:-Math.PI/2);else if(s<0)hf.rotateY(Math.PI);hf.translate(ax==='x'?m:face+s*.03,wy1,ax==='x'?face+s*.03:m);GL.push(hf);
    F(m-1.15,m+1.15,wy0-.2,wy0,.3,MB2,3);for(let k=0;k<5;k++)F(m-.9+k*.45-.04,m-.9+k*.45+.04,wy0-.62,wy0-.2,.08,MB,3);
    for(const e of[-1,1]){const px=a0+bw*(i+(e<0?0:1));if(i===0&&e<0||true){for(const d of[-.32,.32]){const xx=px+d;if(xx<a0+.2||xx>a1-.2)continue;F(xx-.18,xx+.18,G1+.15,top-1.3,.22,MB,3);F(xx-.24,xx+.24,top-1.6,top-1.3,.3,GOLD,0)}}}}}
  if(top>G1+3){F(a0,a1,top-1.3,top-.4,.12,MB,32);for(let x=a0+.5;x<a1-.3;x+=1.4){const g=new T.TorusGeometry(.36,.06,5,10,Math.PI);g.rotateZ(Math.PI);if(ax==='z')g.rotateY(Math.PI/2);g.translate(ax==='x'?x:face+s*.15,top-.75,ax==='x'?face+s*.15:x);add(g,GOLD)}}
  F(a0-.25,a1+.25,top-.4,top,.7,MB2,3);F(a0-.35,a1+.35,top,top+.15,.85,MB,3);
  // balustrade
  const pt=top+.15;F(a0,a1,pt,pt+.12,.34,MB,3);F(a0,a1,pt+.9,pt+1.05,.42,MB,3);for(let x=a0+.2;x<a1-.1;x+=.36){const g=new T.CylinderGeometry(.06,.08,.78,6);g.translate(ax==='x'?x:face+s*.17,pt+.51,ax==='x'?face+s*.17:x);add(g,MB,3)}
  for(let x=a0;x<=a1+.01;x+=bw)F(x-.22,x+.22,pt,pt+1.2,.48,MB2,3)};
 // the central block: four sides; the west side above the wing
 facade('x',Z0,XW,X1,CN,-1);facade('x',Z1,XW,X1,CN,1);facade('z',X1,Z0,Z1,CN,1,[[-16.2,-7.4,8.2]]);
 facade('x',Z0,X0,XW,WTOP,-1);facade('x',Z1,X0,XW,WTOP,1);facade('z',X0,Z0,Z1,WTOP,-1);
 // the wing's west wall carries up the face of the central block above its roof
 add(box(XW-.25,XW+.25,WTOP,CN,Z0,Z1),MB,32);solid(box(XW-.25,XW+.25,WTOP,CN,Z0,Z1));
 // roofs: the wing, and the ring round the glass vault
 add(box(X0,XW,WTOP-.2,WTOP,Z0,Z1),[.24,.22,.2],0);for(const b of[[-49.7,X1,Z0,Z1],[XW,-49.7,Z0,-36.5],[XW,-49.7,9.5,Z1]])add(box(b[0],b[1],CN-.25,CN,b[2],b[3]),[.24,.22,.2],0);
 // the stage tower over the ballroom
 {const a=-93.6,b=-80.4,c0=-27,c1=-2.4,h=16.5;for(const[ax,c,p,q,s]of[['z',a,c0,c1,-1],['z',b,c0,c1,1],['x',c0,a,b,-1],['x',c1,a,b,1]]){add(ax==='x'?box(p,q,WTOP,h,c-.3,c+.3):box(c-.3,c+.3,WTOP,h,p,q),MB,32);
   for(let k=p+1.6;k<q-1;k+=3.2){add(ax==='x'?box(k-.25,k+.25,WTOP,h-1,c+s*.3,c+s*.45):box(c+s*.3,c+s*.45,WTOP,h-1,k-.25,k+.25),MB2,3)}add(ax==='x'?box(p-.3,q+.3,h-1,h-.5,c-.45,c+.45):box(c-.45,c+.45,h-1,h-.5,p-.3,q+.3),MB2,3)}
  add(box(a,b,h-.5,h-.3,c0,c1),[.24,.22,.2],0);
  // dress the tower: a frieze and cornice with a balustrade, tall arched windows between the pilasters, oculi and garlands, a lyre on the west face
  for(const[ax,c,p,q,sd]of[['z',a,c0,c1,-1],['z',b,c0,c1,1],['x',c0,a,b,-1],['x',c1,a,b,1]]){const fc=c+sd*.3;const F2=(p2,q2,y0,y1,d,col=MB,pt=3)=>{const o=fc+sd*d/2;add(ax==='x'?box(p2,q2,y0,y1,o-d/2,o+d/2):box(o-d/2,o+d/2,y0,y1,p2,q2),col,pt)};
   F2(p-.3,q+.3,h-2,h-1,.25,MB2);F2(p-.45,q+.45,h-.5,h-.25,.6,MB);for(let x=p+.25;x<q-.2;x+=.38){const g=new T.CylinderGeometry(.05,.07,.6,6);g.translate(ax==='x'?x:fc+sd*.22,h+.05,ax==='x'?fc+sd*.22:x);add(g,MB,3)}F2(p-.3,q+.3,h+.35,h+.45,.4,MB);
   for(let k=p+1.6;k<q-1;k+=3.2){const m=k+1.6;if(m>q-.8)continue;const wy0=WTOP+1.2,wy1=h-3.4;F2(m-.7,m+.7,wy0,wy1,.02,DK,0);pane(ax,fc+sd*.03,m-.62,m+.62,wy0+.05,wy1,sd);const ar=new T.TorusGeometry(.7,.07,6,14,Math.PI);if(ax==='z')ar.rotateY(Math.PI/2);ar.translate(ax==='x'?m:fc+sd*.05,wy1,ax==='x'?fc+sd*.05:m);add(ar,MB2,3);
    const hf=new T.CircleGeometry(.62,14,0,Math.PI);if(ax==='z')hf.rotateY(sd>0?Math.PI/2:-Math.PI/2);else if(sd<0)hf.rotateY(Math.PI);hf.translate(ax==='x'?m:fc+sd*.03,wy1,ax==='x'?fc+sd*.03:m);GL.push(hf);F2(m-.9,m+.9,wy0-.18,wy0,.3,MB2);
    const oc=new T.TorusGeometry(.4,.08,6,16);if(ax==='z')oc.rotateY(Math.PI/2);oc.translate(ax==='x'?m:fc+sd*.06,h-2.6,ax==='x'?fc+sd*.06:m);add(oc,MB2,3);const og=new T.CircleGeometry(.34,14);if(ax==='z')og.rotateY(sd>0?Math.PI/2:-Math.PI/2);else if(sd<0)og.rotateY(Math.PI);og.translate(ax==='x'?m:fc+sd*.04,h-2.6,ax==='x'?fc+sd*.04:m);GL.push(og)}
   for(let x=p+.6;x<q-.4;x+=1.5){const g=new T.TorusGeometry(.42,.06,5,10,Math.PI);g.rotateZ(Math.PI);if(ax==='z')g.rotateY(Math.PI/2);g.translate(ax==='x'?x:fc+sd*.15,h-1.55,ax==='x'?fc+sd*.15:x);add(g,GOLD)}}
  {const lx=a-.45,lz=(c0+c1)/2,ly=h-6;for(const sd of[-1,1]){const arm=new T.TorusGeometry(1.1,.09,6,16,Math.PI*.8);arm.rotateY(Math.PI/2);arm.rotateX(sd*.25);arm.translate(lx,ly,lz+sd*.3);add(arm,GOLD)}for(let k=-2;k<=2;k++)add(box(lx-.03,lx+.03,ly-.8,ly+.9,lz+k*.18-.015,lz+k*.18+.015),GOLD);add(box(lx-.06,lx+.06,ly-1,ly-.85,lz-.7,lz+.7),GOLD)}
  // the wing below the tower: an attic band of oculi between the ground windows and the roof
  for(const[ax,c,p,q,sd]of[['x',Z0,X0,XW,-1],['x',Z1,X0,XW,1],['z',X0,Z0,Z1,-1]]){const fc=c+sd*.25;for(let x=p+2.1;x<q-1;x+=4.2){const oc=new T.TorusGeometry(.45,.09,6,16);if(ax==='z')oc.rotateY(Math.PI/2);oc.translate(ax==='x'?x:fc+sd*.08,G1+1.1,ax==='x'?fc+sd*.08:x);add(oc,MB2,3);const og=new T.CircleGeometry(.38,14);if(ax==='z')og.rotateY(sd>0?Math.PI/2:-Math.PI/2);else if(sd<0)og.rotateY(Math.PI);og.translate(ax==='x'?x:fc+sd*.06,G1+1.1,ax==='x'?fc+sd*.06:x);GL.push(og);
    const sw=new T.TorusGeometry(.75,.05,5,10,Math.PI);sw.rotateZ(Math.PI);if(ax==='z')sw.rotateY(Math.PI/2);sw.translate(ax==='x'?x+2.1:fc+sd*.12,G1+1.5,ax==='x'?fc+sd*.12:x+2.1);if((ax==='x'?x+2.1:x+2.1)<q-.5)add(sw,GOLD)}}
  // a crest of figures on the gable: abstract, robed shapes in bronze
  for(const z of[-17,-14,-11]){add(new T.ConeGeometry(.45,2.2,8).translate(b+.6,h+.6,z),[.2,.14,.08]);add(new T.SphereGeometry(.2,8,6).translate(b+.6,h+1.85,z),[.2,.14,.08])}}
 // corner pavilions on the east under small golden domes
 for(const zc of[Z0+3,Z1-3]){const a=X1-3.6,b=X1+.6,c0=zc-3.4,c1=zc+3.4,h=15.6;add(box(a,b,CN,h,c0,c1),MB,32);for(const z of[c0,c1])for(const x of[a+.8,b-.8])add(box(x-.3,x+.3,CN,h-.6,z+(z<zc?-.08:-.22),z+(z<zc?.22:.08)),MB2,3);add(box(a-.3,b+.3,h-.6,h,c0-.3,c1+.3),MB2,3);
  const cx=(a+b)/2;add(cyl(2.4,2.4,1.2,cx,h,zc,24),MB,32);for(let k=0;k<12;k++){const an=k/12*Math.PI*2;add(box(-.12,.12,0,1.2,-.12,.12).translate(cx+Math.cos(an)*2.42,h,zc+Math.sin(an)*2.42),MB2,3)}
  const d=new T.SphereGeometry(2.6,24,12,0,Math.PI*2,0,Math.PI/2);d.scale(1,1.25,1);d.translate(cx,h+1.2,zc);add(d,DOME,4);for(let k=0;k<12;k++){const an=k/12*Math.PI*2,r=new T.TorusGeometry(2.62,.05,4,16,Math.PI/2);r.scale(1,1.25,1);r.rotateY(-an);r.rotateX(0);r.translate(0,0,0);const rr=new T.TorusGeometry(2.63,.05,4,14,Math.PI/2);rr.rotateY(Math.PI/2);rr.scale(1,1.25,1);rr.rotateY(an);rr.translate(cx,h+1.2,zc);add(rr,GOLD)}
  add(cyl(.35,.35,.9,cx,h+4.4,zc,10),GOLD);add(new T.ConeGeometry(.4,1,10).translate(cx,h+5.8,zc),GOLD);add(new T.SphereGeometry(.18,8,6).translate(cx,h+6.5,zc),GOLD)}
 // the great dome on a drum astride the vault
 {const cx=-62.1,cz=-13.5,y0=18.2,R=7.4;add(cyl(R+.6,R+.6,1,cx,y0,cz,40),MB2,3);{const sk=new T.CylinderGeometry(R+.6,R+.6,1.7,40,1,true);sk.translate(cx,y0-.85,cz);add(sk,MB2,3)}add(cyl(R,R,4,cx,y0+1,cz,40),MB,32);
  for(let k=0;k<16;k++){const an=k/16*Math.PI*2,px=cx+Math.cos(an)*(R+.05),pz=cz+Math.sin(an)*(R+.05);const p=box(-.3,.3,0,4,-.2,.2);p.rotateY(-an);p.translate(px,y0+1,pz);add(p,MB2,3);
   const wa=an+Math.PI/16,wx=cx+Math.cos(wa)*(R+.02),wz=cz+Math.sin(wa)*(R+.02),wg=new T.PlaneGeometry(1.1,2.2);wg.rotateY(Math.PI/2-wa);wg.translate(wx,y0+3,wz);GL.push(wg)}
  add(cyl(R+.4,R+.4,.5,cx,y0+5,cz,40),MB2,3);const d=new T.SphereGeometry(R,40,16,0,Math.PI*2,0,Math.PI/2);d.scale(1,1.15,1);d.translate(cx,y0+5.5,cz);add(d,DOME,4);
  for(let k=0;k<24;k++){const an=k/24*Math.PI*2,rr=new T.TorusGeometry(R+.04,.09,4,18,Math.PI/2);rr.rotateY(Math.PI/2);rr.scale(1,1.15,1);rr.rotateY(an);rr.translate(cx,y0+5.5,cz);add(rr,GOLD)}
  for(const f of[.35,.7]){const r=R*Math.cos(Math.asin(f));add(new T.TorusGeometry(r+.05,.07,4,40).rotateX(Math.PI/2).translate(cx,y0+5.5+R*1.15*f,cz),GOLD)}
  const ly=y0+5.5+R*1.15;add(cyl(1.2,1.2,2,cx,ly,cz,16),MB,32);glow(cyl(1.05,1.05,1.6,cx,ly+.2,cz,16),[.9,.55,.2]);add(new T.SphereGeometry(1.3,16,8,0,Math.PI*2,0,Math.PI/2).translate(cx,ly+2,cz),DOME,4);
  add(cyl(.12,.12,2.4,cx,ly+3.2,cz,6),GOLD);add(new T.SphereGeometry(.4,10,8).translate(cx,ly+5.8,cz),GOLD);light(cx,ly+1,cz,6,{col:[1,.6,.25],r:1.4,out:1,at:17.5})}
 // the entrance: a projecting frontispiece with a deep arch between paired columns
 {const xa=X1,xb=X1+4.2,za=-19.6,zb=-4,zc=(za+zb)/2,h=15.2;
  add(box(xa,xb,-.6,.55,za-1.2,zb+1.2),MB2,3);solid(box(xa,xb,-.6,.55,za-1.2,zb+1.2));
  for(let i=0;i<4;i++){const x=xb+.45*(i+1);add(box(x-.45,x,-.6,.55-.14*(i+1),za-1.2+i*.3,zb+1.2-i*.3),MB2,3);solid(box(x-.45,x,-.6,.55-.14*(i+1),za-1.2+i*.3,zb+1.2-i*.3))}
  for(const[z0,z1]of[[za,za+3.4],[zb-3.4,zb]]){add(box(xa,xb,.55,h,z0,z1),MB,32);solid(box(xa,xb,.55,h,z0,z1));for(const z of[z0+.9,z1-.9])for(const dx of[0])K.column(xb+.4,.55,z,10.6,.42,MB,GOLD)}
  const R=(zb-za-6.8)/2,yS=8.2;add(box(xa,xb,yS+R,h,za+3.4,zb-3.4),MB,32);for(let i=0;i<12;i++){const a0=i/12*Math.PI,a1=(i+1)/12*Math.PI;const y0=yS+R*Math.sin(a0),y1=yS+R*Math.sin(a1);const hw0=R*Math.cos(a0),hw1=R*Math.cos(a1);
   for(const s of[-1,1]){const zz=zc+s*Math.max(Math.abs(hw0),Math.abs(hw1));const zi=zc+s*Math.min(Math.abs(hw0),Math.abs(hw1));if(Math.abs(zz-zi)<.01)continue;add(box(xb-.4,xb,Math.min(y0,y1),yS+R,Math.min(zz,zc+s*R),Math.max(zz,zc+s*R)),MB,32)}}
  for(let y=yS;y<yS+R;y+=.4){const w=Math.sqrt(Math.max(0,R*R-(y-yS)*(y-yS)));add(box(xb-.4,xb,y,y+.4,za+3.4,zc-w),MB,32);add(box(xb-.4,xb,y,y+.4,zc+w,zb-3.4),MB,32)}
  const ar=new T.TorusGeometry(R+.15,.22,6,28,Math.PI);ar.rotateY(Math.PI/2);ar.translate(xb+.1,yS,zc);add(ar,MB2,3);add(box(xb,xb+.5,yS+R+.1,yS+R+.9,zc-.5,zc+.5),GOLD);
  // the recessed doorway: glass in a gilded iron frame, a fanlight of iron scrolls
  pane('z',X1+.38,za+3.4,zb-3.4,5.4,yS,1);add(box(X1+.36,X1+.46,5.3,5.42,za+3.4,zb-3.4),GOLD);for(let z=za+3.6;z<=zb-3.5;z+=.9)add(box(X1+.38,X1+.44,5.4,yS,z-.04,z+.04),GOLD);for(const s2 of[-1,1]){const z0=s2<0?za+3.4:zb-3.4;for(let k=0;k<2;k++){const zz=z0-s2*(.05+k*.02);add(box(X1+.5,X1+2.1,.55,5.2,zz-.03,zz+.03),[.06,.05,.04]);for(let y=1;y<5;y+=.9)add(box(X1+.5,X1+2.1,y,y+.04,zz-.04,zz+.04),GOLD)}}
  for(let k=0;k<9;k++){const an=k/8*Math.PI,g=new T.TorusGeometry(.7,.035,4,12,Math.PI);g.rotateY(Math.PI/2);g.rotateX(an);g.translate(X1+.42,yS,zc);add(g,GOLD)}
  // a marquise over the steps, after the Paris courtyards: no columns, the glass held out from the wall on great iron scrolls, a glass fringe of scallops hanging all round its edge
  {const W0=za+3.0,W1=zb-3.0,D=3.4,y0=4.35,y1=4.95,NS=14;const ry=x=>y0+(y1-y0)*((x-xb)/D)-.12*Math.sin(Math.PI*(x-xb)/D);
   {const g=new T.PlaneGeometry(D,W1-W0,10,1);g.rotateX(-Math.PI/2);const P=g.attributes.position;for(let k=0;k<P.count;k++){const x=xb+D/2+P.getX(k);P.setY(k,ry(x))}g.translate(xb+D/2,0,(W0+W1)/2);GL.push(g)}
   // the fringe: tall glass leaves with round bottoms, along the front and down both sides
   const leaf=(cx,cz,ax,w)=>{const sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,-.55);sh.absarc(0,-.55,w/2,0,Math.PI,true);sh.closePath();const g=new T.ShapeGeometry(sh,4);if(ax==='z')g.rotateY(Math.PI/2);g.translate(cx,ry(Math.min(xb+D,cx))+.02,cz);GL.push(g)};
   const nF=Math.round((W1-W0)/.42);for(let k=0;k<nF;k++){const z=W0+(k+.5)*(W1-W0)/nF;leaf(xb+D,z,'z',(W1-W0)/nF-.03)}for(const z of[W0,W1]){const n=Math.round(D/.42);for(let k=0;k<n;k++){const x=xb+(k+.5)*D/n;leaf(x,z,'x',D/n-.03)}}
   for(let x=xb;x<=xb+D+.01;x+=D/10)for(const z of[W0,W1])add(box(x-.02,x+.02,ry(x)-.02,ry(x)+.04,z-.02,z+.02),IRON);
   {const pts=[];for(let x=xb;x<=xb+D+.01;x+=D/10)pts.push(new T.Vector3(x,ry(x)+.03,0));for(const z of[W0,W1,(W0+W1)/2])add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>p.clone().setZ(z))),16,.035,5,false),IRON)}
   add(box(xb+D-.03,xb+D+.03,y1-.06,y1+.06,W0,W1),IRON);for(let z=W0;z<=W1+.01;z+=(W1-W0)/16)add(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(xb+.05,ry(xb)+.04,z),new T.Vector3(xb+D/2,ry(xb+D/2)+.05,z),new T.Vector3(xb+D,y1+.04,z)]),8,.018,4,false),IRON);
   // the scrolls: a big C from the wall up to the front edge, curling at both ends, and smaller S-scrolls in the spandrel
   for(const z of[W0+.15,W0+(W1-W0)/3,W0+2*(W1-W0)/3,W1-.15]){const c=new T.CatmullRomCurve3([new T.Vector3(xb+.05,2.65,z),new T.Vector3(xb+.25,3.45,z),new T.Vector3(xb+1.1,4.05,z),new T.Vector3(xb+2.3,4.45,z),new T.Vector3(xb+D-.05,ry(xb+D-.05)-.05,z)]);add(new T.TubeGeometry(c,24,.045,6,false),IRON);
    for(const[cx,cy,r,a0,a1]of[[xb+.32,2.62,.22,Math.PI*.5,Math.PI*2],[xb+D-.3,ry(xb+D)-.35,.18,-Math.PI*.4,Math.PI*1.3],[xb+1.05,3.55,.26,Math.PI*.2,Math.PI*1.9],[xb+1.85,3.75,.2,Math.PI*1.1,Math.PI*2.8]]){const t=new T.TorusGeometry(r,.03,5,18,a1-a0);t.rotateZ(a0);t.translate(cx,cy,z);add(t,IRON);const t2=new T.TorusGeometry(r*.5,.025,5,14,Math.PI*1.4);t2.rotateZ(a0+1);t2.translate(cx+r*.3,cy,z);add(t2,IRON)}
    add(box(xb,xb+.1,2.45,2.85,z-.1,z+.1),IRON)}
   // lanterns either side of the door, on curled brackets
   for(const z of[W0-.5,W1+.5]){const c=new T.CatmullRomCurve3([new T.Vector3(xb,3.1,z),new T.Vector3(xb+.35,3.25,z),new T.Vector3(xb+.55,3.1,z)]);add(new T.TubeGeometry(c,8,.025,5,false),IRON);add(new T.CylinderGeometry(.18,.13,.42,6,1,true).translate(xb+.55,2.8,z),IRON);glow(new T.SphereGeometry(.12,8,6).translate(xb+.55,2.8,z),[2.6,1.8,.9]);add(new T.ConeGeometry(.22,.2,6).translate(xb+.55,3.1,z),IRON)}
   light(xb+1.6,3.6,zc,3.6,{col:[1,.66,.34],r:1.1,out:1,at:17.2})}
  // pediment crest: a cartouche and two seated figures
  add(box(xb-.3,xb+.6,h,h+.5,za-.2,zb+.2),MB2,3);add(new T.ConeGeometry(1,1.4,4).rotateY(Math.PI/4).scale(.5,1,1).translate(xb+.3,h+1.2,zc),MB,3);for(const s of[-1,1]){add(new T.ConeGeometry(.6,1.8,8).translate(xb+.3,h+1.4,zc+s*3.6),MB,3);add(new T.SphereGeometry(.24,8,6).translate(xb+.3,h+2.45,zc+s*3.6),MB,3)}}
 // lamps on the facade at night: bronze lanterns between the ground windows
 for(const[x,z]of[[X1+.4,-27],[X1+.4,-33],[X1+.4,3],[X1+.4,7.5]]){add(box(x-.05,x+.3,3.6,3.7,z-.05,z+.05),IRON);const b=new T.CylinderGeometry(.2,.14,.5,6,1,true);b.translate(x+.3,3.2,z);add(b,IRON);glow(new T.SphereGeometry(.14,8,6).translate(x+.3,3.2,z),[3,1.7,.6]);light(x+.6,3.2,z,3.2,{col:[1,.6,.25],r:.8,out:1,at:17.6})}
 const out=K.finish();
 // windows: dark by day, warm at night with someone passing now and then
 const wm=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{uNight:U.uNight,uT:U.uT},
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vW;uniform float uNight,uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 day=vec3(.07,.09,.11);vec2 cell=floor(vec2(vW.x+vW.z*1.3,vW.y)/vec2(4.2,4.));float r=h(cell),lit=step(.2,r);float gy=fract(vW.y/4.);
   vec3 A=r<.45?vec3(1.,.5,.16):r<.75?vec3(.95,.32,.2):vec3(.75,.35,.6);vec3 col=A*(.55+.45*smoothstep(.0,.9,gy))*(.8+.2*sin(uT*.5+r*30.));
   float u=vW.x+vW.z;float px=fract((u+sin(uT*.13+r*20.)*1.2)/4.2)-.5,py=gy-.35;float fig=step(length(vec2(px,py-.22)*vec2(1.,1.25)),.06)+step(abs(px),.12-.15*max(py,0.))*step(py,.12)*step(-.4,py);fig*=step(.6,h(cell+3.));
   col*=1.-.85*clamp(fig,0.,1.);gl_FragColor=vec4(mix(day,col*1.25,lit*uNight),mix(.75,.95,lit*uNight));}`});
 const gm=new T.Mesh(ctx.mergeGeometries(GL.map(x=>{x=x.index?x.toNonIndexed():x;for(const k of Object.keys(x.attributes))if(k!=='position')x.deleteAttribute(k);return x})),wm);gm.userData.glass=1;ctx.S.add(gm);out.push(gm);return out};

// ---------------------------------------------------------------------------------------------
// A city across the water, built not scanned: towers in ranks with setbacks and spires, windows that come on after dark.
export const buildSkyline=(ctx)=>{const {T,S,U,mergeGeometries}=ctx;const G=[];let q=7;const rn=()=>{q=(q*9301+49297)%233280;return q/233280};
 const tower=(x,z,w,d,h)=>{let y=-1,ww=w,dd=d,hh=h;const tiers=1+Math.floor(rn()*3);for(let t=0;t<tiers;t++){const th=hh*(t===0?.62+rn()*.2:.5);const g=new T.BoxGeometry(ww,th,dd);g.translate(x,y+th/2,z);G.push(g);y+=th;ww*=.7+rn()*.15;dd*=.7+rn()*.15;hh-=th;if(hh<6)break}
  if(rn()<.35){const g=new T.ConeGeometry(Math.min(ww,dd)*.35,h*.18,4);g.rotateY(Math.PI/4);g.translate(x,y+h*.09,z);G.push(g);const m=new T.CylinderGeometry(.6,.6,h*.12,4);m.translate(x,y+h*.18+h*.06,z);G.push(m)}};
 for(let i=0;i<190;i++){const z=-360+rn()*620,x=600+rn()*380+Math.abs(z+40)*.12,core=Math.exp(-Math.pow((z+40)/170,2)),h=30+rn()*90+core*(120+rn()*120),w=14+rn()*26;tower(x,z,w,w*(.7+rn()*.6),h)}
 const m=new T.ShaderMaterial({uniforms:{uNight:U.uNight,uT:U.uT},vertexShader:`varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vW,vN;uniform float uNight,uT;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  void main(){float side=abs(vN.y)<.5?1.:0.;vec2 uv=abs(vN.x)>.5?vW.zy:vW.xy;vec2 c=floor(uv/vec2(3.,3.6)),f=fract(uv/vec2(3.,3.6));float win=step(.18,f.x)*step(f.x,.82)*step(.22,f.y)*step(f.y,.78)*side;
   float r=h(vec3(c,floor(vW.x/40.)+floor(vW.z/40.)*7.)),on=step(.66,r)*win;vec3 day=mix(vec3(.38,.36,.38),vec3(.3,.29,.31),win*.6);float fog=clamp((length(vW-cameraPosition)-300.)/700.,0.,1.);
   vec3 nig=vec3(.012,.012,.02)+on*mix(vec3(1.,.62,.25),vec3(.85,.75,.6),step(.75,r))*(.9+.25*sin(uT*.3+r*40.));vec3 col=mix(day,nig,uNight);col=mix(col,mix(vec3(.62,.58,.6),vec3(.02,.02,.04),uNight),fog*.75);
   float top=step(.5,vN.y);col+=top*vec3(1.,.15,.1)*uNight*step(.97,h(vec3(c,3.)))*step(.5,fract(uT*.5));gl_FragColor=vec4(col,1.);}`});
 const mesh=new T.Mesh(mergeGeometries(G.map(g=>g.index?g.toNonIndexed():g)),m);mesh.frustumCulled=false;mesh.layers.enable(1);S.add(mesh);return mesh};

// a waterfall: a curtain of falling water with streaks that run, a white churn at the foot
export const buildFall=(ctx,x,y0,y1,z,ry,w)=>{const {T,S,U}=ctx;const g=new T.PlaneGeometry(w,y1-y0,8,24);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=(p.getY(i)+(y1-y0)/2)/(y1-y0);p.setZ(i,Math.pow(1-v,2)*1.4+Math.sin(p.getX(i)*1.7)*.12)}g.computeVertexNormals();g.translate(0,(y0+y1)/2,0);g.rotateY(ry);g.translate(x,0,z);
 const m=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{uT:U.uT,uNight:U.uNight},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vU;uniform float uT,uNight;float h(float x){return fract(sin(x*91.7)*4375.5);}void main(){float col=floor(vU.x*60.);float s=fract(vU.y*3.+uT*(1.2+h(col)*.8)+h(col)*9.);float streak=smoothstep(.0,.35,s)*smoothstep(1.,.6,s);
   float edge=smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);float foam=smoothstep(.12,0.,vU.y);vec3 c=mix(vec3(.55,.7,.78),vec3(.95,.98,1.),streak*.6+foam);c*=mix(1.,.35,uNight);gl_FragColor=vec4(c,(.45+.4*streak+.4*foam)*edge);}`});
 const mm=new T.Mesh(g,m);S.add(mm);const pool=new T.Mesh(new T.CircleGeometry(w*.75,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xcfe6ee,transparent:true,opacity:.55,depthWrite:false}));pool.position.set(x,y0+.02,z);S.add(pool);return mm};

// the aquarium's garden: rocks heaped against the glass and branching corals in many colours
export const buildReef=(ctx,spots,f)=>{const {T,S}=ctx,K=kit(ctx),{add}=K;let q=3;const rn=()=>{q=(q*9301+49297)%233280;return q/233280};
 const rock=(x,y,z,r)=>{const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i),k=1+.25*Math.sin(v.x*3.1+v.y*2.3)+.18*Math.sin(v.z*5.7);p.setXYZ(i,v.x*k,Math.max(-r*.2,v.y*k*.75),v.z*k)}g.computeVertexNormals();g.translate(x,y,z);add(g,[.2+rn()*.08,.17+rn()*.05,.14],3)};
 const coral=(x,y,z,s,c)=>{const br=(o,d,L,r,n)=>{if(n<0||L<.05)return;const e=o.clone().addScaledVector(d,L);const g=new T.CylinderGeometry(r*.7,r,L,6);g.translate(0,L/2,0);g.lookAt(d);g.rotateX(Math.PI/2);g.translate(o.x,o.y,o.z);
   const tube=new T.TubeGeometry(new T.LineCurve3(o,e),1,r,6);add(tube,c);if(n===0){add(new T.SphereGeometry(r*1.3,6,5).translate(e.x,e.y,e.z),c.map(v=>v*1.3))}for(let k=0;k<2+(rn()<.4?1:0);k++){const nd=d.clone().add(new T.Vector3(rn()-.5,rn()*.4,rn()-.5).multiplyScalar(1.3)).normalize();br(e,nd,L*.72,r*.72,n-1)}};br(new T.Vector3(x,y,z),new T.Vector3(0,1,0),.35*s,.05*s,3)};
 const fan=(x,y,z,s,c,ry)=>{const g=new T.CircleGeometry(.55*s,16,0,Math.PI);g.rotateY(ry);g.translate(x,y,z);add(g,c);const g2=g.clone();g2.rotateY(0);add(g2,c)};
 const COL=[[.9,.25,.3],[.95,.5,.15],[.6,.2,.7],[.95,.8,.3],[.2,.7,.6],[.9,.35,.55]];
 for(const[x,z]of spots){for(let k=0;k<3;k++)rock(x+(rn()-.5)*1.4,f,z+(rn()-.5)*1.4,.4+rn()*.5);for(let k=0;k<4;k++)coral(x+(rn()-.5)*1.6,f+.15,z+(rn()-.5)*1.6,.8+rn()*.9,COL[Math.floor(rn()*COL.length)]);fan(x+(rn()-.5),f+.2,z+(rn()-.5),1+rn(),COL[Math.floor(rn()*COL.length)],rn()*3)}
 return K.finish()};

// ---------------------------------------------------------------------------------------------
// small things, modelled: a crate of records, a board covered in stickers, a holder of incense sticks
export const makeVinyl=(ctx)=>{const {T,tint,box,vc,mergeGeometries}=ctx,g=[],W=[.32,.2,.1];
 for(const[x0,x1,z0,z1]of[[-.24,.24,-.17,-.15],[-.24,.24,.15,.17],[-.24,-.22,-.17,.17],[.22,.24,-.17,.17]])for(let y=0;y<.3;y+=.1)g.push(tint(box(x0,x1,y+.005,y+.085,z0,z1),...W));g.push(tint(box(-.24,.24,0,.01,-.17,.17),...W));
 const C=[[.55,.1,.08],[.08,.25,.4],[.6,.45,.1],[.1,.1,.1],[.45,.2,.5],[.85,.82,.75],[.15,.4,.2],[.7,.3,.1]];for(let k=0;k<22;k++){const x=-.2+k*.019,lean=(k%5-2)*.04,s=box(-.003,.003,0,.31,-.155,.155);s.rotateZ(lean);s.translate(x,.012,0);g.push(tint(s,...C[(k*5)%C.length]))}
 const m=new T.Mesh(mergeGeometries(g.map(x=>{x=x.index?x.toNonIndexed():x;for(const k of Object.keys(x.attributes))if(!['position','normal','color'].includes(k))x.deleteAttribute(k);return x})),vc);const G=new T.Group();G.add(m);return G};
export const makeStickers=(ctx,w=1.8,h=1.15)=>{const {T}=ctx,cv=document.createElement('canvas');cv.width=512;cv.height=328;const c=cv.getContext('2d');c.fillStyle='#2a2420';c.fillRect(0,0,512,328);let q=5;const rn=()=>{q=(q*9301+49297)%233280;return q/233280};
 const words=['BIG NAT\'S','STAY','LUCKY','24H','NO VACANCY','DRIVE','KISS','SLOW','MOTEL','LOVE','HOT','OPEN','777','STAR'];const cols=['#e0402a','#f2c04a','#3aa3c8','#f4efe2','#e25aa0','#59b36a','#f08a2a','#1d1d1d'];
 for(let i=0;i<70;i++){c.save();c.translate(rn()*512,rn()*328);c.rotate((rn()-.5)*.9);const t=rn(),col=cols[Math.floor(rn()*cols.length)],w2=30+rn()*70,h2=18+rn()*40;c.fillStyle=col;if(t<.4){c.fillRect(-w2/2,-h2/2,w2,h2)}else if(t<.7){c.beginPath();c.arc(0,0,h2*.7,0,7);c.fill()}else{c.beginPath();for(let k=0;k<10;k++){const a=k/10*Math.PI*2,r=k%2?h2*.35:h2*.8;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill()}
  c.fillStyle=col==='#f4efe2'||col==='#f2c04a'?'#1d1d1d':'#f4efe2';c.font='bold '+Math.round(10+rn()*10)+'px Courier New';c.textAlign='center';c.textBaseline='middle';c.fillText(words[Math.floor(rn()*words.length)],0,0);c.restore()}
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,roughness:.8}))};
export const makeIncense=(ctx)=>{const {T,tint,box,cyl,ball,vc,mergeGeometries}=ctx,g=[],B=-.27;
 const b=new T.CylinderGeometry(.03,.05,.32,8);b.rotateZ(Math.PI/2);b.scale(1,.35,1);b.translate(0,B+.02,0);g.push(tint(b,.3,.17,.07));
 for(const[dx,dz,a]of[[-.06,0,.12],[0,.012,-.05],[.06,-.01,.2]]){const s=new T.CylinderGeometry(.0035,.0035,.28,4);s.translate(0,.14,0);s.rotateZ(a);s.translate(dx,B+.03,dz);g.push(tint(s,.32,.12,.06));const tip=new T.Vector3(dx-Math.sin(a)*.28,B+.03+Math.cos(a)*.28,dz);g.push(tint(new T.SphereGeometry(.006,5,4).translate(tip.x,tip.y,tip.z),4,1.6,.4))}
 const m=new T.Mesh(mergeGeometries(g.map(x=>{x=x.index?x.toNonIndexed():x;for(const k of Object.keys(x.attributes))if(!['position','normal','color'].includes(k))x.deleteAttribute(k);return x})),vc);const G=new T.Group();G.add(m);return G};

// ---------------------------------------------------------------------------------------------
// incense smoke: a thin thread that rises straight, then starts to curl and widen, breaks into wisps and fades.
// One quad strip, turned to face the camera about its own vertical axis; all the motion is in the shader.
export const makeSmoke=(ctx,o,h=1.2,seed=0)=>{const {T,U}=ctx;const g=new T.PlaneGeometry(1,h,1,48);g.translate(0,h/2,0);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:U.uT,uNight:U.uNight,uH:{value:h},uS:{value:seed},uA:{value:1}},
  vertexShader:`uniform float uT,uH,uS;varying vec2 vU;varying float vK;
  void main(){float k=clamp(position.y/uH,0.,1.);vK=k;vU=uv;float t=uT*.9+uS*7.;
   float sway=(sin(position.y*5.5-t*1.3)*.6+sin(position.y*11.-t*2.1+1.7)*.35)*.035*pow(k,1.25)*6.;
   float sway2=cos(position.y*4.3-t*.9+uS)*.03*pow(k,1.4)*5.;
   float w=.008+.16*pow(k,1.6);
   vec4 c=modelMatrix*vec4(0.,position.y,0.,1.);vec3 toC=normalize(vec3(cameraPosition.x-c.x,0.,cameraPosition.z-c.z));vec3 side=vec3(toC.z,0.,-toC.x);
   c.xyz+=side*(position.x*w+sway)+toC*sway2;gl_Position=projectionMatrix*viewMatrix*c;}`,
  fragmentShader:`uniform float uT,uS,uNight,uA;varying vec2 vU;varying float vK;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float x=vU.x-.5;float core=exp(-x*x*(260.-200.*vK));float wisp=n(vec2(vU.x*6.+uS,vK*9.-uT*.55))*n(vec2(vU.x*13.,vK*17.-uT*.8+uS));
   float brk=mix(1.,smoothstep(.15,.55,wisp),smoothstep(.15,.6,vK));float a=core*brk*smoothstep(0.,.04,vK)*(1.-smoothstep(.55,1.,vK))*(.55-.25*vK)*uA;
   vec3 col=mix(vec3(.86,.84,.8),vec3(.55,.56,.62),uNight);gl_FragColor=vec4(col,a);}`});
 const mesh=new T.Mesh(g,m);mesh.position.copy(o);mesh.frustumCulled=false;mesh.renderOrder=5;ctx.S.add(mesh);return mesh};
// a small flame on a lit stick: a teardrop of light that flickers
export const makeFlame=(ctx,o,s=1)=>{const {T,U}=ctx;const g=new T.SphereGeometry(.012*s,10,8);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>0)p.setY(i,y*3.2);}g.translate(0,.01*s,0);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT},vertexShader:`uniform float uT;varying float vY;void main(){vY=position.y;vec3 q=position;q.x+=sin(uT*23.+q.y*90.)*.002*smoothstep(0.,.03,q.y);vec4 w=modelMatrix*vec4(q,1.);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying float vY;void main(){float k=clamp(vY/.04,0.,1.);vec3 c=mix(vec3(1.,.85,.45),vec3(1.,.35,.06),k);gl_FragColor=vec4(c*1.6,1.-k*.6);}`});
 const mesh=new T.Mesh(g,m);mesh.position.copy(o);ctx.S.add(mesh);return mesh};

// ---------------------------------------------------------------------------------------------
// The edges of the world: a range of snow-capped mountains closing the west, north and south, a band of pines at the foot
// of it where the walkable ground ends, and in the open field west of the palace a frozen pond among firs and boulders.
export const buildWild=(ctx)=>{const {T,S,mat,mergeGeometries}=ctx;let q=11;const rn=()=>{q=(q*9301+49297)%233280;return q/233280};
 const N=(x,z)=>Math.sin(x*.021)*Math.cos(z*.017)*.5+Math.sin(x*.053+z*.041)*.3+Math.sin(x*.13-z*.11)*.12+Math.sin(z*.07+1.3)*.2;
 const ridge=(pts,depth,hmax,seg=180)=>{const g=new T.PlaneGeometry(1,1,seg,22),p=g.attributes.position,col=new Float32Array(p.count*3);const L=[];let tot=0;for(let i=0;i<pts.length-1;i++){const d=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);L.push(d);tot+=d}
  const at=s=>{let a=s*tot;for(let i=0;i<L.length;i++){if(a<=L[i]||i===L.length-1){const f=Math.min(1,a/L[i]),A=pts[i],B=pts[i+1];const dx=(B[0]-A[0])/L[i],dz=(B[1]-A[1])/L[i];return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,dz,-dx]}a-=L[i]}};
  for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i)+.5;const[cx,cz,nx,nz]=at(u);const x=cx+nx*v*depth,z=cz+nz*v*depth;const prof=Math.sin(Math.PI*Math.min(1,v*1.25))*(v<.8?1:1-(v-.8)*2.5);
   const peak=.5+.4*(N(x*.6,z*.6)*.5+.5)+.18*Math.pow(Math.max(0,Math.sin(u*23.+N(x,z)*4)),2)+.12*N(x*1.3+5,z*1.3);let h=hmax*prof*peak+N(x*2,z*2)*3*prof;h=Math.max(-1,h);p.setXYZ(i,x,h-.6,z);
   const snow=smoothstep(hmax*.5,hmax*.66,h+N(x*3,z*3)*6),rk=.5+.5*N(x*1.7,z*1.7),fo=1-smoothstep(hmax*.18,hmax*.34,h+N(x*4.1,z*4.1)*5),tr=.5+.5*Math.sin(x*1.9+N(x*5,z*5)*3)*Math.sin(z*2.3);/* forest on the lower slopes, bare rock above, snow on the tops */const F=[.035+.02*tr,.06+.025*tr,.05+.02*tr],r=[.16+.06*rk,.15+.05*rk,.16+.05*rk],w=[.84,.86,.92];const b=[r[0]+(F[0]-r[0])*fo,r[1]+(F[1]-r[1])*fo,r[2]+(F[2]-r[2])*fo];col.set([b[0]+(w[0]-b[0])*snow,b[1]+(w[1]-b[1])*snow,b[2]+(w[2]-b[2])*snow],i*3)}
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();let ny=0;const nn=g.attributes.normal;for(let i=0;i<nn.count;i+=17)ny+=nn.getY(i);if(ny<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}g.index.needsUpdate=true;g.computeVertexNormals()}return g};
 const smoothstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 const far=pts=>{const q=pts.map(([x,z])=>[-73+(x+73)*2.7,28+(z-28)*2.7]);/* run each range on past its corner so neighbouring ranges overlap and no gap opens where they meet */const ext=(a,b)=>{const dx=a[0]-b[0],dz=a[1]-b[1],l=Math.hypot(dx,dz);return[a[0]+dx/l*90,a[1]+dz/l*90]};return[ext(q[0],q[1]),...q,ext(q[q.length-1],q[q.length-2])]};// the mountains are the mainland now, across the water from the island
 const R=[ridge(far([[-190,210],[-196,120],[-188,40],[-200,-40],[-192,-120],[-185,-190]]),150,120,220),ridge(far([[-185,-190],[-120,-180],[-40,-176],[30,-184],[90,-200]]),130,95,160),ridge(far([[90,215],[30,200],[-60,196],[-130,205],[-190,210]]),130,95,160)];
 const rm=new T.Mesh(mergeGeometries(R.map(g=>g.index?g.toNonIndexed():g)),new T.ShaderMaterial({uniforms:{uNight:ctx.U.uNight,uAlp:ctx.U.uAlp},
  vertexShader:`attribute vec3 color;varying vec3 vC,vN,vW;void main(){vC=color;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float uNight,uAlp;varying vec3 vC,vN,vW;void main(){vec3 n=normalize(vN);float hemi=n.y*.5+.5;vec3 L=normalize(vec3(.35,.6,.7));float sun=max(dot(n,L),0.);
   vec3 skyD=vec3(.62,.62,.72),skyN=vec3(.07,.08,.14);vec3 amb=mix(mix(vec3(.25,.22,.26),skyD,hemi),mix(vec3(.02,.02,.04),skyN*1.6,hemi),uNight);vec3 lit=vC*(amb+mix(vec3(1.,.82,.7)*.65,vec3(.25,.3,.45)*.35,uNight)*sun);
   float d=length(vW-cameraPosition);float haze=clamp((d-120.)/420.,0.,.42)*(1.-smoothstep(10.,60.,vW.y)*.35);float sn=smoothstep(.55,.85,vC.b)*smoothstep(20.,55.,vW.y);lit=mix(lit,vC*vec3(1.08,.5,.6)*(.5+.65*sun),uAlp*sn*.9);lit=mix(lit,lit*vec3(.85,.6,.75),uAlp*(1.-sn)*.4);vec3 hz=mix(vec3(.72,.66,.74),vec3(.06,.06,.12),uNight);hz=mix(hz,vec3(.78,.5,.56),uAlp*.55);gl_FragColor=vec4(mix(lit,hz,haze),1.);}`}));rm.frustumCulled=false;rm.layers.enable(1);S.add(rm);
 // pines: a trunk and three tiers of needles dusted with snow, merged
 const TG=[];const pine=(x,z,h)=>{const tr=new T.CylinderGeometry(.08*h/6,.14*h/6,h*.25,5);tr.translate(x,h*.12-.3,z);tint(tr,.12,.08,.05);TG.push(tr);const sd=x*1.7+z*.3;for(let k=0;k<6;k++){const r=h*(.34-.05*k),hh=h*.25,cy=h*(.23+.128*k)-.3,c=new T.ConeGeometry(r,hh,14,1,true);const pp=c.attributes.position;for(let i=0;i<pp.count;i++){if(pp.getY(i)<-hh/2+.01){const a=Math.atan2(pp.getZ(i),pp.getX(i)),j=1+.2*Math.sin(a*7+k*2.1+sd)+.1*Math.sin(a*13+sd);pp.setX(i,pp.getX(i)*j);pp.setZ(i,pp.getZ(i)*j);pp.setY(i,pp.getY(i)-.16*h/6*(1+Math.sin(a*5+k+sd)))}}c.computeVertexNormals();c.translate(x,cy,z);const cc=new Float32Array(pp.count*3);for(let i=0;i<pp.count;i++){const y=pp.getY(i)-cy,s=y>hh*.1?.5:0;cc.set([.03+s*.75,.085+s*.72,.05+s*.8],i*3)}c.setAttribute('color',new T.BufferAttribute(cc,3));TG.push(c);/* drooping branch tufts round the lower tiers, so the silhouette is ragged, not a cone */if(k<3){for(let j=0;j<4;j++){const ta=j/5*6.283+k*.7+sd,tr=r*(.9+.15*Math.sin(ta*3+sd)),tf=new T.ConeGeometry(h*.045,h*.13,4,1,true);tf.rotateZ(Math.PI/2+.5);tf.rotateY(-ta);tf.translate(x+Math.cos(ta)*tr*.82,cy-hh*.42,z+Math.sin(ta)*tr*.82);const tp=tf.attributes.position,tc=new Float32Array(tp.count*3);for(let i=0;i<tp.count;i++){const up=tp.getY(i)>cy-hh*.42?1:0;tc.set(up?[.62,.66,.72]:[.03,.08,.05],i*3)}tf.setAttribute('color',new T.BufferAttribute(tc,3));TG.push(tf)}}}};
 const tint=(g,r,gg,b)=>{const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++)c.set([r,gg,b],i*3);g.setAttribute('color',new T.BufferAttribute(c,3));return g};
 // the row nearest the open ground is modelled firs (placed from world.js); the rows behind stay simple
 const FIRS=[],ROCKS=[],tree=(x,z,h,near)=>ctx.avoid&&ctx.avoid(x,z)?0:near?FIRS.push([x,z,h*.92]):pine(x,z,h);
 for(let i=0;i<260;i++){const z=-95+rn()*190,x=-176+rn()*18-Math.abs(z)*.02;tree(x,z,5+rn()*7,x>-165)}
 for(let i=0;i<200;i++){const x=-170+rn()*205,z=-110+rn()*16;tree(x,z,5+rn()*7,z>-99)}
 for(let i=0;i<200;i++){const x=-170+rn()*205,z=94+rn()*16;tree(x,z,5+rn()*7,z<99)}
 // the field west of the palace: clumps of firs, a frozen pond with reeds, boulders
 const clump=(cx,cz,n,r)=>{for(let i=0;i<n;i++){const a=rn()*6.28,d=Math.sqrt(rn())*r,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(ctx.avoid&&ctx.avoid(x,z))continue;FIRS.push([x,z,3.4+rn()*4.2]);ctx.solids.push({geometry:ctx.box(x-.3,x+.3,-.5,3,z-.3,z+.3)})}};
 clump(-128,-38,9,6);clump(-140,22,7,5);clump(-112,-62,6,5);clump(-146,-70,8,6);clump(-118,30,5,4);
 const tm=new T.Mesh(mergeGeometries(TG.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();return g})),mat(3,{VC:1,BARK:1}));tm.frustumCulled=false;S.add(tm);
 const BG=[];for(const[x,z,r]of[[-113,-14,1.6],[-110.5,-10.5,.9],[-135,-5,1.2],[-104,-40,1.1],[-150,0,2],[-131,-52,1.4],[-116,-30.5,.8],[-134.5,-15.5,1.1],[-120,-34.5,.7]]){if(ctx.avoid&&ctx.avoid(x,z))continue;ROCKS.push([x,z,r]);const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i),k=1+.22*Math.sin(v.x*2.1+v.z*1.7);p.setXYZ(i,v.x*k,Math.max(-.1,v.y*k*.7),v.z*k)}g.translate(x,0,z);ctx.solids.push({geometry:ctx.box(x-r*.8,x+r*.8,-.5,r*.7,z-r*.8,z+r*.8)});const n=p.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const y=p.getY(i);c.set(y>r*.45?[.8,.82,.88]:[.24,.22,.21],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));BG.push(g.toNonIndexed())}
 // the boulders themselves are the mossy rock model, placed from world.js
 // the pond: ice with a scatter of cracks, reeds at the rim
 const pond=new T.Mesh(new T.CircleGeometry(9,40).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{uNight:ctx.U.uNight,tIceF:ctx.U.tIceF},vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vW;uniform float uNight;uniform sampler2D tIceF;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 p=vW.xz*.32;vec2 c=floor(p),f=fract(p);float d=8.,d2=8.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 o=vec2(i,j),r=o+vec2(h(c+o),h(c+o+7.))-f;float l=length(r);if(l<d){d2=d;d=l;}else d2=min(d2,l);}
   float crack=smoothstep(.035,.0,d2-d)*(.5+.5*h(c));vec3 tx=texture2D(tIceF,vW.xz/5.).rgb;vec3 ice=mix(vec3(.36,.45,.5),vec3(.08,.12,.18),uNight)*mix(vec3(1.),tx/vec3(.664,.74,.742),.75);float fresnel=pow(1.-abs(normalize(cameraPosition-vW).y),3.);gl_FragColor=vec4(ice+fresnel*mix(vec3(.22,.2,.26),vec3(.1,.12,.2),uNight)+crack*.09,1.);}`}));pond.position.set(-126,.03,-24);S.add(pond);
 const RG=[];for(let i=0;i<60;i++){const a=rn()*6.28,d=8.6+rn()*1.4,x=-126+Math.cos(a)*d,z=-24+Math.sin(a)*d;/* no reeds where the skating lanes leave the pond */const gap=[4.01,5.41,.18,1.75,3.26].some(e=>Math.abs(((a-e)%6.283+9.425)%6.283-3.1416)<.42);for(let k=0;k<3;k++){const r=new T.CylinderGeometry(.008,.014,.9+rn()*.8,4);r.translate(0,.45,0);r.rotateZ((rn()-.5)*.4);r.rotateX((rn()-.5)*.4);r.translate(x+(rn()-.5)*.3,0,z+(rn()-.5)*.3);tint(r,.32,.26,.14);if(!gap)RG.push(r.toNonIndexed())}}
 S.add(new T.Mesh(mergeGeometries(RG.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g})),mat(3,{VC:1})));
 return{pond:V=>{},FIRS,ROCKS}};
