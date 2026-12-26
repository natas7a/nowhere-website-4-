// The first palace, finished inside: ceilings over the ground-floor rooms, a grand stair from the entrance hall,
// and an upper storey under a ribbed amber glass vault, lined with panelled walls and arched windows,
// so the hollow scan is never seen from within. The scan keeps the facades and domes outside.
import {U} from './shade.js';
let POOL=null;
export const buildPalace=({T,S,solids,tint,box,cyl,ball,vc,mat,light,mergeGeometries,ramp})=>{
 const IN=[],GLW=[],solid=g=>solids.push({geometry:g}),add=(arr,g,c,pt=0)=>{const t=tint(g,...c);t.setAttribute('pat',new T.Float32BufferAttribute(new Float32Array(t.attributes.position.count).fill(pt),1));arr.push(t)};
 const X0=-74.5,X1=-49.7,Z0=-36.5,Z1=9.5,F=4.95,FT=5.15,SPR=12.2,RISE=6.2,XC=(X0+X1)/2,HW=(X1-X0)/2;
 const C={pan:[.2,.07,.07],pan2:[.13,.045,.045],cream:[.62,.56,.45],gold:[1.05,.72,.28],marble:[.55,.52,.47],marble2:[.1,.1,.11],iron:[.04,.035,.03],wood:[.22,.12,.06],teal:[.05,.18,.17],ceilR:[.32,.1,.08],ceil:[.5,.44,.34]};
 // ---- ground-floor ceilings: one slab over everything, coffered underneath with a gilded cornice, a hole for the stair
 const HOLE=[-56.62,-49.2,-8.92,-7.25];
 const slab=(x0,x1,z0,z1)=>{if(x1-x0<.01||z1-z0<.01)return;add(IN,box(x0,x1,F,FT,z0,z1),C.ceil,7);solid(box(x0,x1,F,FT,z0,z1))};
 slab(-74,-46.8,-36,HOLE[2]);slab(-74,HOLE[0],HOLE[2],9.2);slab(HOLE[1],-46.8,HOLE[2],9.2);slab(HOLE[0],HOLE[1],HOLE[3],9.2);
 const rooms=[[-58,-46.8,-20,-7,[.02,.06,.045]],[-74,-58,-22,-5,[.28,.09,.05]],[-74,-58,-5,9,[.3,.25,.14]],[-74,-58,-36,-22,[.04,.07,.07]],[-58,-46.8,-5.2,9.2,[.35,.3,.27]]];
 for(const[x0,x1,z0,z1,cc]of rooms){const bw=.16,bd=.22;for(let x=x0+1.6;x<x1-.8;x+=1.6)add(IN,box(x-bw/2,x+bw/2,F-bd,F,z0,z1),cc.map(v=>v*1.4+.04));for(let z=z0+1.6;z<z1-.8;z+=1.6)add(IN,box(x0,x1,F-bd,F,z-bw/2,z+bw/2),cc.map(v=>v*1.4+.04));
  for(const[a,b,c2,d2]of[[x0,x1,z0,z0+.3],[x0,x1,z1-.3,z1],[x0,x0+.3,z0,z1],[x1-.3,x1,z0,z1]])add(IN,box(a,b,F-.34,F-.22,c2,d2),C.gold);
  // a cove of coloured light at the edges, warm at the centre
  for(const[a,b,c2,d2]of[[x0+.3,x1-.3,z0+.3,z0+.36],[x0+.3,x1-.3,z1-.36,z1-.3]])add(IN,box(a,b,F-.42,F-.36,c2,d2),[1.6,.55,.7])}
 // ---- the grand stair: up from the entrance hall along its north wall, black marble treads, a brass rail
 {const xs=-49.4,xe=-56.6,z0=-8.9,z1=-7.25,n=23;for(let i=0;i<n;i++){const xa=xs+(xe-xs)*i/n,xb=xs+(xe-xs)*(i+1)/n,y=.55+(FT-.55)*(i+1)/n;add(IN,box(Math.min(xa,xb),Math.max(xa,xb),y-.2,y,z0,z1),i%2?C.marble2:[.14,.13,.14],3);add(IN,box(Math.min(xa,xb),Math.max(xa,xb),y-.025,y,z0-.02,z0+.04),C.gold)}
  {const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([xs,.55,z0-.03,xe,.55,z0-.03,xe,FT-.2,z0-.03],3));tri.computeVertexNormals();const t2=tri.clone();t2.scale(1,1,1);add(IN,tri,[.03,.075,.055]);const bk=new T.BufferGeometry();bk.setAttribute('position',new T.Float32BufferAttribute([xs,.55,z0-.03,xe,FT-.2,z0-.03,xe,.55,z0-.03],3));bk.computeVertexNormals();add(IN,bk,[.03,.075,.055]);const L=Math.hypot(xs-xe,FT-.75),st=new T.BoxGeometry(L,.32,.06);st.rotateZ(-Math.atan2(FT-.55,xs-xe));st.translate((xs+xe)/2,(FT+.55)/2-.1,z0-.06);add(IN,st,C.gold);solid(box(xe,xs,.55,FT-.25,z0-.08,z0-.02))}solid(ramp([xs,.55,z0,xs,z1],[xe,FT,z0,xe,z1]));
  for(let i=0;i<=n;i+=2){const x=xs+(xe-xs)*i/n,y=.55+(FT-.55)*i/n;add(IN,cyl(.022,.03,.95,x,y,z0-.02,6),C.gold)}
  const rail=new T.TubeGeometry(new T.LineCurve3(new T.Vector3(xs,1.5,z0-.02),new T.Vector3(xe,FT+.95,z0-.02)),1,.04,6);add(IN,rail,C.gold);solid(box(Math.min(xs,xe),Math.max(xs,xe),.55,FT+1.1,z0-.12,z0-.02))}
 // ---- upper storey: marble floor, panelled walls with arched windows of amber glass, pilasters, a gilded frieze
 for(let i=0;i<Math.ceil((X1-X0)/1.5);i++)for(let j=0;j<Math.ceil((Z1-Z0)/1.5);j++){const x=X0+i*1.5,z=Z0+j*1.5;if(x+1.5>X1+.01||z+1.5>Z1+.01)continue;if(x+1.5>HOLE[0]&&x<HOLE[1]&&z+1.5>HOLE[2]&&z<HOLE[3])continue;add(IN,box(x,x+1.5,FT,FT+.012,z,z+1.5),(i+j)%2?C.marble:C.marble2,3)}
 const wallZ=(z,dir)=>{for(let x=X0;x<X1-.01;x+=3){const a=x,b=Math.min(x+3,X1);add(IN,box(a,b,FT,SPR,z,z+dir*.3),C.pan,10);add(IN,box(a+.55,b-.55,FT+3.2,SPR-1.2,z+dir*.31,z+dir*.33),[.08,.06,.07]);GLW.push([a+.75,b-.75,FT+3.4,SPR-1.4,z+dir*.34,'z']);add(IN,box(a-.18,a+.18,FT,SPR,z+dir*.3,z+dir*.5),C.cream);add(IN,box(a+.3,b-.3,FT,FT+1.1,z+dir*.31,z+dir*.34),C.pan2)}solid(box(X0,X1,FT,SPR,Math.min(z,z+dir*.3),Math.max(z,z+dir*.3)))};
 const wallX=(x,dir)=>{for(let z=Z0;z<Z1-.01;z+=3){const a=z,b=Math.min(z+3,Z1);add(IN,box(x,x+dir*.3,FT,SPR,a,b),C.pan,10);add(IN,box(x+dir*.31,x+dir*.33,FT+3.2,SPR-1.2,a+.55,b-.55),[.08,.06,.07]);GLW.push([a+.75,b-.75,FT+3.4,SPR-1.4,x+dir*.34,'x']);add(IN,box(x+dir*.3,x+dir*.5,FT,SPR,a-.18,a+.18),C.cream);add(IN,box(x+dir*.31,x+dir*.34,FT,FT+1.1,a+.3,b-.3),C.pan2)}solid(box(Math.min(x,x+dir*.3),Math.max(x,x+dir*.3),FT,SPR,Z0,Z1))};
 wallZ(Z0,1);wallZ(Z1,-1);wallX(X0,1);wallX(X1,-1);
 for(const[a,b,c,d]of[[X0,X1,Z0,Z0+.7],[X0,X1,Z1-.7,Z1],[X0,X0+.7,Z0,Z1],[X1-.7,X1,Z0,Z1]]){add(IN,box(a,b,SPR-.5,SPR,c,d),C.gold);add(IN,box(a,b,SPR-.75,SPR-.5,c,d),C.cream)}
 // the windows: tall amber panes behind black glazing bars, lit from behind
 for(const[a,b,y0,y1,c,ax]of GLW){const w=b-a,h=y1-y0,pl=new T.PlaneGeometry(w,h);if(ax==='x')pl.rotateY(Math.PI/2);if(ax==='z'&&c>0)pl.rotateY(Math.PI);pl.translate(ax==='z'?(a+b)/2:c,(y0+y1)/2,ax==='z'?c:(a+b)/2);add(IN,pl,[.95,.38,.1]);
  const ar=new T.TorusGeometry(w/2,.06,5,14,Math.PI);if(ax==='x')ar.rotateY(Math.PI/2);ar.translate(ax==='z'?(a+b)/2:c,y1,ax==='z'?c:(a+b)/2);add(IN,ar,C.iron);
  for(const f of[.33,.66]){add(IN,ax==='z'?box(a,b,y0+h*f-.03,y0+h*f+.03,c-.03,c+.03):box(c-.03,c+.03,y0+h*f-.03,y0+h*f+.03,a,b),C.iron)}add(IN,ax==='z'?box((a+b)/2-.03,(a+b)/2+.03,y0,y1,c-.03,c+.03):box(c-.03,c+.03,y0,y1,(a+b)/2-.03,(a+b)/2+.03),C.iron)}
 // ---- the vault: iron ribs on a half-round, amber glass between them that glows at night
 {const N=24;for(let z=Z0;z<=Z1+.01;z+=2.3){for(let k=0;k<N;k++){const a0=Math.PI*k/N,a1=Math.PI*(k+1)/N,p=a=>new T.Vector3(XC-Math.cos(a)*HW,SPR+Math.sin(a)*RISE,z);add(IN,new T.TubeGeometry(new T.LineCurve3(p(a0),p(a1)),1,.07,5),C.iron)}}
  for(let k=0;k<=N;k+=3){const a=Math.PI*k/N,x=XC-Math.cos(a)*HW,y=SPR+Math.sin(a)*RISE;add(IN,box(x-.06,x+.06,y-.06,y+.06,Z0,Z1),C.iron)}
  for(let z=Z0;z<Z1-.01;z+=2.3)for(let k=0;k<N;k++){const a0=Math.PI*k/N,a1=Math.PI*(k+1)/N,p=(a,zz)=>[XC-Math.cos(a)*HW,SPR+Math.sin(a)*RISE,zz],z1=Math.min(z+2.3,Z1),v=[...p(a0,z),...p(a1,z),...p(a1,z1),...p(a0,z),...p(a1,z1),...p(a0,z1)];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const q=(k*7+Math.round((z-Z0)/2.3)*3)%9;const jt=.9+.2*Math.sin(k*12.9+z*3.1);add(IN,g,q===0?[.98*jt,.4*jt,.08]:q===4?[.62,.13,.08]:[.78*jt,.3*jt,.08])}
  // gable ends of the vault: fan windows
  for(const z of[Z0+.02,Z1-.02]){for(let k=0;k<N;k++){const a0=Math.PI*k/N,a1=Math.PI*(k+1)/N,v=[XC,SPR,z,XC-Math.cos(a0)*HW,SPR+Math.sin(a0)*RISE,z,XC-Math.cos(a1)*HW,SPR+Math.sin(a1)*RISE,z];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();add(IN,g,k%2?[1.05,.42,.11]:[.66,.15,.09]);add(IN,new T.TubeGeometry(new T.LineCurve3(new T.Vector3(XC,SPR,z),new T.Vector3(XC-Math.cos(a0)*HW,SPR+Math.sin(a0)*RISE,z)),1,.05,4),C.iron)}}}
 // ---- balustrade round the stair hole
 {const y=FT,bal=(a,b,z)=>{for(let x=a;x<=b+.01;x+=.32)add(IN,cyl(.045,.06,.85,x,y,z,6),C.cream);add(IN,box(a,b,y+.85,y+.97,z-.1,z+.1),C.cream);solid(box(a,b,y,y+.97,z-.1,z+.1))};bal(HOLE[0]+.4,HOLE[1]-1.9,HOLE[2]-.1);
}
 // ---- furnishing the upper hall: velvet benches, palms in brass tubs, a long rug, lamps on tall stands
 // a long reflecting pool down the hall, rimmed in zellige, with water lilies; nature inside the grand room
 {const x0=-62.7,x1=-59.5,z0=-31,z1=-9.6,rh=.38;for(const[a,b,c,d]of[[x0-.35,x1+.35,z0-.35,z0],[x0-.35,x1+.35,z1,z1+.35],[x0-.35,x0,z0,z1],[x1,x1+.35,z0,z1]]){add(IN,box(a,b,FT,FT+rh,c,d),[.12,.32,.3],4);add(IN,box(a-.02,b+.02,FT+rh,FT+rh+.05,c-.02,d+.02),C.marble,3);solid(box(a,b,FT,FT+rh+.05,c,d))}
  add(IN,box(x0,x1,FT,FT+.02,z0,z1),[.05,.16,.17],4);POOL=[x0,x1,z0,z1,FT+.24];
  for(let i=0;i<26;i++){const x=x0+.3+((i*37)%29)/29*(x1-x0-.6),z=z0+.4+((i*53)%97)/97*(z1-z0-.8),r=.12+((i*7)%5)*.03;const l=new T.CircleGeometry(r,10,.4,Math.PI*2-.5);l.rotateX(-Math.PI/2);l.translate(x,FT+.245,z);add(IN,l,[.08,.3,.1]);if(i%4===0)add(IN,ball(.05,x+.03,FT+.29,z),[1.6,.7,.9])}}
 // vines hang from the ribs, ivy climbs the pilasters
 {let q=5;const rn=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){const u=rn(),a=.25+u*(Math.PI-.5),x=XC-Math.cos(a)*HW*.98,y=SPR+Math.sin(a)*RISE*.98,z=Z0+1+rn()*(Z1-Z0-2),L=1.5+rn()*4.5;const pts=[];for(let k=0;k<=6;k++)pts.push(new T.Vector3(x+Math.sin(k*1.3+i)*.08,y-L*k/6,z+Math.cos(k*.9+i)*.08));add(IN,new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,.008,3),[.04,.1,.03]);
   for(let k=0;k<L*9;k++){const t=rn(),pp=new T.CatmullRomCurve3(pts).getPoint(t),lf=new T.PlaneGeometry(.09,.06);lf.rotateY(rn()*6.3);lf.rotateX(rn()-.5);lf.translate(pp.x+(rn()-.5)*.08,pp.y,pp.z+(rn()-.5)*.08);add(IN,lf,[.05+rn()*.04,.2+rn()*.12,.05])}}
  for(let z=Z0;z<Z1;z+=3)for(const[x,dir]of[[X0+.4,1],[X1-.4,-1]]){if(rn()<.45)continue;const H=1.2+rn()*3.5;for(let k=0;k<H*22;k++){const y=FT+rn()*H*(1-rn()*.3),lf=new T.PlaneGeometry(.11,.08);lf.rotateY(dir>0?Math.PI/2:-Math.PI/2);lf.rotateZ(rn()*6.3);lf.translate(x+dir*(.05+rn()*.06),y,z+(rn()-.5)*.42);add(IN,lf,[.04+rn()*.03,.16+rn()*.12,.04])}}}
 for(const z of[-27,-21,-15]){for(const s of[-1,1]){const x=-61+s*3.6;add(IN,box(x-.4,x+.4,FT,FT+.45,z-1.1,z+1.1),[.3,.04,.06]);add(IN,box(s>0?x+.3:x-.4,s>0?x+.4:x-.3,FT+.45,FT+1,z-1.1,z+1.1),[.3,.04,.06]);solid(box(x-.4,x+.4,FT,FT+.7,z-1.1,z+1.1))}}
 for(const[x,z]of[[-72.6,-34.6],[-51.6,-34.6],[-72.6,-12],[-51.6,-20],[-72.6,7.6],[-51.6,7.6]]){solid(box(x-.42,x+.42,FT,FT+1.2,z-.42,z+.42))}
 for(const[x,z,c]of[[-68.5,-33,[1,.45,.6]],[-53.5,-33,[.5,.65,1]],[-68.5,-10,[1,.5,.3]],[-53.5,-16,[.45,.85,.8]]]){add(IN,cyl(.025,.03,1.7,x,FT,z,6),C.gold);add(IN,cyl(.24,.14,.32,x,FT+1.7,z,12),c.map(v=>v*1.8));light(x,FT+1.9,z,1.8,{col:c,r:.6})}
 solid(box(-63.2,-61,FT,FT+3.6,-36.2,-35.1));
 // ---- layered light: moon through the glass, amber off the panes, warm pools and coloured accents
 for(const z of[-30,-18,-6,6])light(XC,SPR+RISE-1.2,z,2.6,{col:[.45,.55,1],r:1.5,dark:1});
 for(const z of[-33,-20,-7,5]){light(X0+1.2,SPR-1.8,z,2.2,{col:[1,.55,.22],r:1.1,dark:1});light(X1-1.2,SPR-1.8,z,2.2,{col:[1,.5,.25],r:1.1,dark:1})}
 for(const[x,z,c]of[[-52,-13.5,[1,.62,.35]],[-66,-13.5,[1,.45,.3]],[-66,2,[1,.75,.55]],[-66,-29,[.45,.8,.8]],[-52,2,[.9,.6,1]]])light(x,F-.6,z,1.8,{col:c,r:.8,dark:1});
 const merge=arr=>mergeGeometries(arr.map(x=>{x=x.index?x.toNonIndexed():x;for(const k of Object.keys(x.attributes))if(!['position','normal','color','pat'].includes(k))x.deleteAttribute(k);return x}));
 const m=new T.Mesh(merge(IN),mat(3,{VC:1,NOSNOW:1,PAT:1}));m.frustumCulled=false;S.add(m);
 // the water: deep teal, the amber vault and the chandeliers trembling on it
 if(POOL){const[x0,x1,z0,z1,y]=POOL,g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);const wm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT},vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vW;uniform float uT;void main(){vec2 p=vW.xz;float r=sin(p.x*7.+uT*.9)*sin(p.y*5.3-uT*.7)+.6*sin(p.x*13.-p.y*9.+uT*1.3);vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(V.y,0.),3.);vec3 c=mix(vec3(.01,.05,.06),vec3(.55,.24,.06),fr*.7+.12*smoothstep(.6,1.5,r));c+=vec3(1.,.6,.25)*smoothstep(1.35,1.6,r)*.35;gl_FragColor=vec4(c,.86);}`});const wmesh=new T.Mesh(g,wm);S.add(wmesh)}
 light(-61.1,FT+1.2,-20,1.8,{col:[.25,.8,.75],r:1,dark:1});return m};
