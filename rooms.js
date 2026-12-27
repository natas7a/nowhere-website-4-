// Rooms built inside the first palace, where the scan is only a hollow shell.
// An entrance hall, a lounge, a bedroom and a bath, after the reference photographs.
export function rooms(c){
  const {T,V3,mergeGeometries,mat,light,solids,S,curtain,uOut}=c;
  const Y=.55,H=4.4,TH=.2;let FY=Y;
  const box=(x0,x1,y0,y1,z0,z1)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return g};
  const flat=g=>{g=g.index?g.toNonIndexed():g;return g};
  // collections, one mesh per material
  const L={},add=(k,g)=>{(L[k]=L[k]||[]).push(flat(g))};
  const P=[],col=(g,cl)=>{g=flat(g);if(!g.attributes.normal)g.computeVertexNormals();const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(cl,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');P.push(g);return g};
  const Q=[],colQ=(g,cl)=>{const r=col(g,cl);P.pop();Q.push(r);return r};// still things that must not sway with the leaves
  const solid=g=>solids.push({geometry:g});
  const cyl=(r0,r1,h,x,y,z,n=16)=>{const g=new T.CylinderGeometry(r1,r0,h,n);g.translate(x,y+h/2,z);return g};
  const ball=(r,x,y,z,n=16)=>{const g=new T.SphereGeometry(r,n,Math.ceil(n*.7));g.translate(x,y,z);return g};
  const lathe=(pr,x,y,z,n=24)=>{const g=new T.LatheGeometry(pr.map(p=>new T.Vector2(p[0],p[1])),n);g.translate(x,y,z);return g};
  let q=11;const rn=()=>{q=(q*9301+49297)%233280;return q/233280};
  const WOOD=[.03,.016,.01],BLACK=[.012,.011,.011],BRASS=[.42,.25,.07],LIT=[5,3.6,1.6],WAX=[.6,.52,.38];
  const candle=(x,y,z,h)=>{col(cyl(.024,.02,h,x,y,z,7),WAX);col(ball(.02,x,y+h+.03,z,6),LIT)};
  const candles=(x,y,z,n,w=.7)=>{for(let i=0;i<n;i++)candle(x+(rn()-.5)*.35,y,z+(rn()-.5)*.35,.08+rn()*.22);light(x,y+.5,z,w,{r:.5})};
  const globe=(x,y,z,r,w,stem=0)=>{if(stem){col(cyl(.12,.1,.03,x,Y,z,18),BRASS);col(cyl(.012,.012,y-Y-r,x,Y+.02,z,6),BRASS)}col(ball(r,x,y,z,20),[6,4.3,1.9]);light(x,y,z,w,{r:r*6})};

  // ---- plants, as in the glasshouse
  const G=[.06,.24,.035],DK=[.025,.12,.02],TEAL=[.02,.15,.09];
  const pot=(x,z,r,cl,y=FY)=>{col(lathe([[0,0],[.62,0],[.72,.1],[.95,.6],[1,.95],[1.1,1],[1.1,1.1],[.94,1.1],[.9,1],[0,1]].map(p=>[p[0]*r,p[1]*r]),x,y,z,20),cl);return V3(x,y+r,z)};
  const frond=(o,a,Ln,up,drop,wd,n,cl)=>{const d=V3(Math.cos(a),0,Math.sin(a)),s=V3(-d.z,0,d.x),pt=u=>o.clone().addScaledVector(d,Ln*u*(1-.12*u)).add(V3(0,Ln*(up*u-drop*u*u),0)),v=[];
    for(let i=2;i<n;i++){const u=i/n,p=pt(u),p2=pt(u+.42/n),l=wd*Math.sin(Math.PI*Math.min(1,u*.9+.1))**.8;for(const m of[1,-1]){const e=p.clone().addScaledVector(s,m*l).addScaledVector(d,l*.45);e.y-=l*.3;v.push(...p,...p2,...e)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();col(g,cl)};
  const blade=(o,a,Ln,up,drop,W,cl)=>{const g=new T.PlaneGeometry(1,1,4,14),p=g.attributes.position,d=V3(Math.cos(a),0,Math.sin(a)),s=V3(-d.z,0,d.x);
    for(let i=0;i<p.count;i++){const m=p.getX(i)*2,u=p.getY(i)+.5,w=W*Math.pow(Math.sin(Math.PI*Math.min(.999,u*.86+.13)),.6)*(u<.14?u/.14:1),r=o.clone().addScaledVector(d,Ln*u*(1-.2*u)).add(V3(0,Ln*(up*u-drop*u*u)+Math.abs(m)*w*.35,0)).addScaledVector(s,m*w);p.setXYZ(i,r.x,r.y,r.z)}g.computeVertexNormals();col(g,cl)};
  const fern=(x,z,r,cl=G,pc=[.2,.075,.035])=>{const o=pot(x,z,r,pc);for(let i=0;i<22;i++)frond(o,i*2.4+rn(),1.05+rn()*.6,.85-rn()*.6,.75+rn()*.5,.16,34,rn()>.4?cl:TEAL)};
  const palm=(x,z,h,pc=[.025,.05,.05])=>{const o=pot(x,z,.34,pc);col(cyl(.045,.075,h,x,o.y,z,8),[.05,.036,.022]);for(let i=0;i<17;i++)frond(V3(x,o.y+h,z),i*2.4,1.95+rn()*.5,1.05-i*.055,1,.42,52,i%2?G:DK);solid(box(x-.27,x+.27,FY,FY+2,z-.27,z+.27))};
  const banana=(x,z,h)=>{const o=pot(x,z,.3,[.18,.07,.035]);col(cyl(.06,.09,h,x,o.y,z),[.06,.07,.025]);for(let i=0;i<9;i++)blade(V3(x,o.y+h*(.75+.03*i),z),i*2.4+rn(),1.9+rn()*.7,1.25-i*.11,1.05,.27+rn()*.09,i%3?G:DK);solid(box(x-.27,x+.27,FY,FY+2,z-.27,z+.27))};
  const maple=(x,z)=>{const o=pot(x,z,.27,[.28,.07,.035]);for(let i=0;i<52;i++){const a=i*2.4,l=.8+rn()*.8,e=V3(o.x+Math.cos(a)*l*(.25+rn()*.5),o.y+l,o.z+Math.sin(a)*l*(.25+rn()*.5));col(new T.TubeGeometry(new T.QuadraticBezierCurve3(o,V3(o.x+Math.cos(a)*.1,o.y+l*.6,o.z+Math.sin(a)*.1),e),5,.006,3),[.09,.02,.015]);
    const v=[];for(let k=0;k<24;k++){const p=o.clone().lerp(e,.55+rn()*.5).add(V3((rn()-.5)*.3,(rn()-.5)*.24,(rn()-.5)*.3)),t=.03+rn()*.02;v.push(p.x-t,p.y,p.z,p.x+t*.3,p.y+t,p.z+t,p.x+t,p.y-t*.4,p.z-t)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();col(g,rn()>.3?[.55,.05,.02]:[.38,.02,.02])}solid(box(x-.27,x+.27,FY,FY+2,z-.27,z+.27))};

  // ---- a room: floor, ceiling, walls with openings and windows
  const room=o=>{const{x0,x1,z0,z1}=o;add(o.floor,box(x0,x1,Y-.4,Y,z0,z1));solid(box(x0,x1,Y-.6,Y,z0,z1));
    {const cx=(x0+x1)/2,cz=(z0+z1)/2,R=Math.min(.9,(Math.min(x1-x0,z1-z0))*.08);const rose=new T.LatheGeometry([[0,0],[R,0],[R*.96,-.03],[R*.8,-.05],[R*.72,-.035],[R*.5,-.06],[R*.32,-.1],[R*.18,-.12],[0,-.125]].map(p=>new T.Vector2(p[0],p[1])),40);rose.translate(cx,H-.001,cz);colQ(rose,o.wall.map(v=>Math.min(1,v*2.6+.05)));
     for(let i=0;i<16;i++){const a=i/16*Math.PI*2,lf=new T.SphereGeometry(1,8,6);lf.scale(R*.16,.025,R*.07);lf.rotateY(-a);lf.translate(cx+Math.cos(a)*R*.78,H-.04,cz+Math.sin(a)*R*.78);colQ(lf,o.wall.map(v=>Math.min(1,v*2.4+.06)))}}
    const sides={w:[z0,z1,(a,b,y0,y1)=>box(x0,x0+TH,y0,y1,a,b)],e:[z0,z1,(a,b,y0,y1)=>box(x1-TH,x1,y0,y1,a,b)],s:[x0,x1,(a,b,y0,y1)=>box(a,b,y0,y1,z0,z0+TH)],n:[x0,x1,(a,b,y0,y1)=>box(a,b,y0,y1,z1-TH,z1)]};
    for(const k in sides){const[a0,a1,mk]=sides[k],gaps=(o.gap?.[k]||[]).map(g=>[...g,'gap']),wins=(o.win?.[k]||[]).map(g=>[...g]),cuts=[...gaps,...wins].sort((p,q)=>p[0]-q[0]);let at=a0;
      const inner=(a,b,y0,y1,d)=>k==='w'?box(x0+TH,x0+TH+d,y0,y1,a,b):k==='e'?box(x1-TH-d,x1-TH,y0,y1,a,b):k==='s'?box(a,b,y0,y1,z0+TH,z0+TH+d):box(a,b,y0,y1,z1-TH-d,z1-TH);
      const lite=o.wall.map(v=>Math.min(1,v*2.6+.05));
      // mouldings: skirting, a dado rail, a stepped cornice
      const wall=(a,b,y0,y1)=>{if(b-a<.01||y1-y0<.01)return;const g=mk(a,b,y0,y1);add('WALL:'+o.wall.join(),g);solid(mk(a,b,y0,y1));
        if(y0<=Y+.01){col(inner(a,b,Y,Y+.17,.035),WOOD);col(inner(a,b,Y+.17,Y+.2,.02),BRASS.map(v=>v*.5));if(y1>=Y+1.1)col(inner(a,b,Y+1.0,Y+1.06,.03),WOOD)}
        if(y1>=H-.01&&y0<=H-.3){// a coved cornice: a quarter round sweeping the wall into the ceiling, a bead under it and a thin brass line
          const r=.3,L=b-a,cv=new T.CylinderGeometry(r,r,L,12,1,true,k==='n'?0:k==='s'?Math.PI/2:k==='e'?Math.PI/2:Math.PI,Math.PI/2);
          if(k==='s'||k==='n'){cv.rotateZ(Math.PI/2);cv.translate((a+b)/2,H-r,k==='n'?z1-TH-r:z0+TH+r)}else{cv.rotateX(Math.PI/2);cv.translate(k==='e'?x1-TH-r:x0+TH+r,H-r,(a+b)/2)}colQ(cv,lite);
          const bd=new T.CylinderGeometry(.035,.035,L,8,1);if(k==='s'||k==='n'){bd.rotateZ(Math.PI/2);bd.translate((a+b)/2,H-r-.04,k==='n'?z1-TH-.03:z0+TH+.03)}else{bd.rotateX(Math.PI/2);bd.translate(k==='e'?x1-TH-.03:x0+TH+.03,H-r-.04,(a+b)/2)}colQ(bd,lite.map(v=>v*.85));
          col(inner(a,b,H-r-.13,H-r-.1,.025),BRASS.map(v=>v*.6))}};
      for(const cu of cuts){wall(at,cu[0],Y,H);if(cu[2]==='gap'){wall(cu[0],cu[1],Y+3.1,H)}else{const[a,b,kind,sill=Y+.9,head=H-.35]=cu;wall(a,b,Y,sill);wall(a,b,head,H);solid(mk(a,b,Y,H));
        const pane=mk(a,b,sill,head),pp=pane.attributes.position;const ax=k==='w'||k==='e';for(let i=0;i<pp.count;i++){if(ax)pp.setX(i,(k==='w'?x0:x1)+(k==='w'?.12:-.12));else pp.setZ(i,(k==='s'?z0:z1)+(k==='s'?.12:-.12))}add(kind,pane);
        // black frames: mullions about every 1.2 m, a transom at two thirds, like the windows in the photograph
        const n=Math.max(1,Math.round((b-a)/1.2)),fr=(p,qq,y0,y1)=>col(ax?box((k==='w'?x0:x1-TH)+.0,(k==='w'?x0+TH:x1)+.0,y0,y1,p,qq):box(p,qq,y0,y1,(k==='s'?z0:z1-TH),(k==='s'?z0+TH:z1)),BLACK);
        for(let i=0;i<=n;i++){const m=a+(b-a)*i/n;fr(m-.04,m+.04,sill,head)}fr(a,b,sill-.06,sill+.02);fr(a,b,head-.02,head+.06);const tr=sill+(head-sill)*.7;fr(a,b,tr-.03,tr+.03);
        if(kind==='WIN')for(let i=0;i<n;i++){const m=a+(b-a)*(i+.5)/n;fr(m-.025,m+.025,tr,head)}}at=cu[1]}
      wall(at,a1,Y,H)}};
  const rug=(x0,x1,z0,z1,y=Y+.006)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);add('RUG',g)};

  // ---- paintings nobody can quite make out, each with its own small brass lamp
  const painting=(x,y,z,w,h,ax,s,tone)=>{const f=.09,d=.06;const B=(u0,u1,v0,v1,dd,cl)=>col(ax?box(x+s*0,x+s*dd,v0,v1,u0,u1):box(u0,u1,v0,v1,z,z+s*dd),cl);const c=ax?z:x;
    B(c-w/2-f,c+w/2+f,y-h/2-f,y+h/2+f,d,BRASS.map(v=>v*.8));B(c-w/2,c+w/2,y-h/2,y+h/2,d+.012,tone);
    for(let i=0;i<7;i++){const u=c+(rn()-.5)*w*.8,v=y+(rn()-.5)*h*.7,r2=.05+rn()*.16;B(u-r2,u+r2*.7,v-r2*.6,v+r2,d+.016,tone.map((t,j)=>t*(1.6+rn()*1.8)+(j===0?.01:0)))}
    B(c-.2,c+.2,y+h/2+f+.12,y+h/2+f+.17,.2,BRASS);light(ax?x+s*.35:x,y+h/2+.1,ax?z:z+s*.35,.5,{r:.35})};
  painting(-52.4,2.5,-19.8,1.7,1.15,false,1,[.03,.025,.018]);painting(-52.4,2.5,-7.2,1.5,1.0,false,-1,[.02,.03,.03]);
  painting(-61,2.4,-5.2,1.3,1.6,false,-1,[.035,.015,.01]);painting(-61,2.4,-21.8,1.3,1.6,false,1,[.02,.018,.03]);painting(-58.2,2.4,1.5,1.2,.9,true,-1,[.03,.03,.02]);
  // ---- entrance hall: dark green walls, marble, a cluster of glass globes
  room({x0:-58,x1:-46.8,z0:-20,z1:-7,floor:'HALL',wall:[.018,.06,.044],gap:{e:[[-16.4,-7.2]],w:[[-16,-11]]}});
  add('HALL',box(-46.8,-45.2,Y-.4,Y,-16.4,-7.2));solid(box(-46.8,-45.2,Y-.6,Y,-16.4,-7.2));
  for(const[x,y,z,r]of[[-52.4,3.5,-13.6,.26],[-51.6,3.85,-13.1,.2],[-52.1,3.2,-12.7,.18],[-51.5,3.35,-14.2,.22],[-52.9,3.9,-14.1,.17]]){col(cyl(.006,.006,H-y-r,x,y+r,z,4),BRASS);globe(x,y,z,r,0)}light(-52,3.3,-13.5,4.2,{dark:1});
  palm(-57.1,-19.1,1.6);palm(-57.2,-10.2,1.4);palm(-47.8,-19.1,1.7);palm(-47.6,-10.2,1.5);
  col(box(-53.2,-50.8,Y,Y+.45,-19.75,-19.25),[.03,.012,.01]);col(box(-53.2,-50.8,Y+.45,Y+.52,-19.8,-19.2),[.25,.03,.02]);solid(box(-53.2,-50.8,Y,Y+2.2,-19.8,-19.2));
  curtain(-58.1,Y,-13.5,5,3.05,Math.PI/2);

  // ---- lounge: terracotta, zellige, rugs, a round daybed, brass and palms, a lattice glowing from behind
  room({x0:-74,x1:-58,z0:-22,z1:-5,floor:'TILES',wall:[.3,.1,.045],gap:{e:[[-16,-11]],n:[[-70,-64]],s:[[-70,-64]],w:[[-15.5,-12.5]]},win:{w:[[-19.5,-15.9,'LATTICE',Y+.35,H-.45],[-12.1,-7.5,'LATTICE',Y+.35,H-.45]]}});
  rug(-71.2,-61.2,-18.2,-9);rug(-64,-59.4,-20.5,-15.5,Y+.012);
  {const X=-66.4,Z=-13.6,R1=1.45;col(cyl(R1,R1,.34,X,Y+.09,Z,60),[.24,.16,.07]);const d=new T.RingGeometry(.001,R1+.04,72,22);d.rotateX(-Math.PI/2);const p=d.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)/(R1+.04),u=(x+z)*2.6,w=(x-z)*2.6;p.setXYZ(i,x+X,Y+.6-.2*r**9+.035*Math.pow(Math.abs(Math.sin(u*Math.PI/2)*Math.sin(w*Math.PI/2)),.45)-.03,z+Z)}d.computeVertexNormals();col(d,[.5,.36,.17]);
    for(let i=0;i<160;i++){const a=i*Math.PI/80;col(cyl(.009,.005,.15,X+Math.cos(a)*(R1+.02),Y+.06,Z+Math.sin(a)*(R1+.02),4),i%2?[.4,.22,.06]:[.2,.03,.02])}
    [[-.8,-.5,.6,[.32,.025,.02]],[-.4,-.9,.25,[.36,.16,.04]],[.15,-1,-.1,[.02,.06,.055]],[-1.05,0,1.1,[.2,.11,.045]],[.65,-.78,-.5,[.2,.02,.05]],[-.95,.55,1.7,[.3,.2,.06]]].forEach(([x,z,a,cl])=>{const b=new T.SphereGeometry(.3,20,14),pp=b.attributes.position;for(let i=0;i<pp.count;i++){const s=v=>Math.sign(v)*Math.pow(Math.abs(v)/.3,.55)*.3;pp.setXYZ(i,s(pp.getX(i)),s(pp.getY(i)),pp.getZ(i)*.42)}b.computeVertexNormals();b.rotateX(-.45);b.rotateY(a);b.translate(X+x,Y+.86,Z+z);col(b,cl)});
    solid(box(X-1.2,X+1.2,Y,Y+2.2,Z-1.2,Z+1.2))}
  for(const[x,z,cl]of[[-62.6,-11.2,[.42,.25,.08]],[-62.9,-16,[.08,.2,.17]],[-69.8,-9.4,[.3,.04,.03]]]){const g=new T.CylinderGeometry(.36,.38,.42,28);g.translate(x,Y+.21,z);col(g,cl);col(new T.TorusGeometry(.36,.04,6,28).rotateX(Math.PI/2).translate(x,Y+.42,z),cl.map(v=>v*.7))}
  col(lathe([[0,0],[.12,0],[.06,.25],[.04,.45],[.5,.47],[.52,.5],[0,.5]],-63.3,Y,-13.6,32),BRASS);col(lathe([[0,0],[.06,0],[.12,.1],[.13,.2],[.06,.3],[.03,.42],[.05,.47],[0,.47]],-63.3,Y+.5,-13.75,20),[.05,.18,.16]);solid(box(-63.9,-62.7,Y,Y+2.2,-14.2,-13));
  palm(-73.56,-21.56,1.9);palm(-72.7,-6.3,1.6);banana(-59.3,-20.6,1.8);fern(-59.4,-6.4,.28);
  {const lan=(x,y,z,s)=>{col(lathe([[0,0],[.12,0],[.2,.15],[.22,.35],[.16,.5],[.05,.6],[.02,.75],[0,.75]].map(p=>[p[0]*s,p[1]*s]),x,y,z,8),BRASS);col(cyl(.008,.008,H-y-.75*s,x,y+.75*s,z,4),BRASS);col(ball(.1*s,x,y+.3*s,z,10),[5,2.6,.9]);light(x,y+.3*s,z,2.6,{r:.9})};lan(-66.4,2.5,-13.6,1.3);lan(-61,2.9,-19,1);}
  for(const z of[-18.5,-8.5]){col(lathe([[0,0],[.18,.02],[.22,.2],[.16,.32],[0,.33]],-58.25,2.6,z,14).rotateZ(0),BRASS);light(-58.5,2.8,z,1.8,{r:.8})}
  for(const z of[-19.2,-17,-10.2,-8])candles(-73.4,Y,z,4,.5);

  // ---- bedroom: tatami, a quilted yellow futon, globe lamps, tea, pines beyond black-framed glass
  room({x0:-74,x1:-58,z0:-5,z1:9,floor:'TATAMI',wall:[.34,.29,.2],gap:{s:[[-70,-64]],e:[[.4,2.8]]},win:{w:[[-3.6,7.6,'WIN',Y+.85,H-.25]],n:[[-72.6,-60.4,'WIN',Y+.85,H-.25]]}});
  {const X0=-73.5,X1=-71.2,Z0=-1.1,Z1=1.3;col(box(X0,X1,Y,Y+.18,Z0,Z1),[.025,.014,.01]);const m=new T.PlaneGeometry(X1-X0+.12,Z1-Z0+.12,46,46);m.rotateX(-Math.PI/2);const p=m.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=(x/(X1-X0+.12)+.5),v=(z/(Z1-Z0+.12)+.5),e=Math.min(u,1-u,v,1-v),puff=.07*Math.pow(Math.abs(Math.sin(u*Math.PI*4)*Math.sin(v*Math.PI*5)),.4)+.02*Math.sin(u*9+v*5);p.setXYZ(i,x+(X0+X1)/2,Y+.18+Math.min(1,e*9)*(.2+puff)+.01,z+(Z0+Z1)/2+(e<.02?0:0))}m.computeVertexNormals();col(m,[.52,.44,.16]);
    const sk=box(X0-.06,X1+.06,Y+.1,Y+.3,Z0-.06,Z1+.06);col(sk,[.45,.37,.13]);
    for(const z of[-.55,.65]){const b=new T.SphereGeometry(.5,22,14),pp=b.attributes.position;for(let i=0;i<pp.count;i++)pp.setXYZ(i,pp.getX(i)*.42,pp.getY(i)*.18,pp.getZ(i)*1.05);b.computeVertexNormals();b.translate(X0+.42,Y+.56,z);col(b,[.55,.5,.25])}solid(box(X0,X1,Y,Y+2.2,Z0,Z1))}
  col(box(-73.6,-72.9,Y,Y+.48,-2.3,-1.5),[.02,.011,.008]);solid(box(-73.6,-72.9,Y,Y+2.2,-2.3,-1.5));globe(-73.25,Y+.72,-1.9,.2,1.6);
  col(cyl(.11,.06,.05,-73.3,Y,4.2,14),BRASS);col(cyl(.025,.02,.95,-73.3,Y+.05,4.2,8),[.25,.12,.05]);{const g=new T.SphereGeometry(.24,20,12,0,Math.PI*2,0,Math.PI*.55);g.translate(-73.3,Y+1.15,4.2);col(g,[.2,.1,.04])}col(ball(.13,-73.3,Y+1.1,4.2),[6,4.4,2]);light(-73.3,Y+1.1,4.2,1.6,{r:.9});
  {const X=-67.6,Z=1.6;col(box(X-.7,X+.7,Y+.32,Y+.37,Z-.42,Z+.42),[.008,.007,.007]);for(const a of[-1,1])for(const b of[-1,1])col(box(X+a*.62-.03,X+a*.62+.03,Y,Y+.32,Z+b*.35-.03,Z+b*.35+.03),[.008,.007,.007]);
    const Lz=(pr,x,z,y,cl)=>col(lathe(pr,x,y,z,22),cl);const cup=[[0,0],[.025,0],[.045,.03],[.05,.055],[.046,.055],[.03,.01]],sau=[[0,.004],[.05,.002],[.085,.014],[.082,.018],[.04,.008]];
    for(const[x,z]of[[-.35,.15],[.12,.26],[.4,0]]){Lz(sau,X+x,Z+z,Y+.372,[.42,.4,.33]);Lz(cup,X+x,Z+z,Y+.38,[.42,.4,.33])}Lz([[0,0],[.07,0],[.11,.05],[.115,.1],[.08,.15],[.045,.165],[.02,.17],[.014,.19],[0,.195]],X-.05,Z-.14,Y+.372,[.06,.04,.03]);
    col(box(X+.18,X+.6,Y+.372,Y+.38,Z-.34,Z-.06),[.4,.36,.28]);solid(box(X-.7,X+.7,Y,Y+2.2,Z-.42,Z+.42));
    for(const[x,z]of[[-.2,-.9],[.4,.95]]){const g=new T.BoxGeometry(.6,.08,.6);g.translate(X+x,Y+.04,Z+z);col(g,[.3,.04,.03])}}
  rug(-70.4,-64.6,-1.6,4.8);
  maple(-60.8,8.1);fern(-73.2,7.4,.22);fern(-59,-4.1,.24);banana(-59.1,7.8,1.7);palm(-72.9,-4.1,1.3);
  {const g=new T.PlaneGeometry(.75,2,1,1);g.rotateY(-Math.PI/2);g.translate(-58.22,Y+1.85,2);add('SCROLL',g);col(box(-58.24,-58.2,Y+2.84,Y+2.88,1.55,2.45),[.05,.03,.02])}
  globe(-61.2,Y+.55,-4.3,.2,1.4);light(-66,3.6,2,1.8,{dark:1});

  // ---- bath: dark stone, a green pool, candles, glass on two sides and forest beyond
  room({x0:-74,x1:-58,z0:-36,z1:-22,floor:'STONE',wall:[.03,.032,.03],gap:{n:[[-70,-64]]},win:{w:[[-34.6,-23.6,'FOREST',Y+.65,H-.15]],s:[[-72.6,-59.4,'FOREST',Y+.65,H-.15]]}});
  {const X0=-72.4,X1=-64.6,Z0=-34.4,Z1=-28.2,rim=.45,h=.62;for(const b of[box(X0-rim,X1+rim,Y,Y+h,Z0-rim,Z0),box(X0-rim,X1+rim,Y,Y+h,Z1,Z1+rim),box(X0-rim,X0,Y,Y+h,Z0,Z1),box(X1,X1+rim,Y,Y+h,Z0,Z1)])add('STONE',b);
    const w=new T.PlaneGeometry(X1-X0,Z1-Z0);w.rotateX(-Math.PI/2);w.translate((X0+X1)/2,Y+h-.1,(Z0+Z1)/2);add('POOL',w);solid(box(X0-rim,X1+rim,Y,Y+1.9,Z0-rim,Z1+rim));
    candles(X0-.2,Y+h,Z1+.22,5,.9);candles(X1+.22,Y+h,Z0-.2,4,.8);candles(-72.9,Y+h,-31.5,3,.6);
    col(lathe([[0,0],[.16,0],[.19,.28],[.2,.3],[.17,.3]],X1-.3,Y+h,Z1+.25,20),[.15,.15,.16]);col(lathe([[0,0],[.04,0],[.04,.22],[.015,.3],[.014,.38],[0,.38]],X1-.32,Y+h+.05,Z1+.23,12),[.01,.04,.02]);
    col(lathe([[0,.002],[.13,0],[.18,.02],[.17,.03]],X0+1.2,Y+h,Z1+.24,24),[.4,.38,.34]);for(let i=0;i<7;i++)col(ball(.035,X0+1.12+(i%3)*.06,Y+h+.04,Z1+.2+Math.floor(i/3)*.06,8),i%2?[.5,.14,.12]:[.45,.3,.05])}
  fern(-59,-22.9,.26);fern(-73.2,-22.9,.24,TEAL);banana(-59.2,-35,2);
  light(-68.5,Y+.3,-31.3,1.1,{dark:1,col:[.35,.6,1]});light(-66,3.6,-25,.7,{dark:1,col:[1,.75,.45]});

  // ---- assemble
  const out=[];
  // ---- flowers in amber glass, and the same plants and pictures wherever the world asks for them
  const hib=(x,y,z,cl=[.75,.05,.03])=>{col(lathe([[0,0],[.07,0],[.09,.05],[.06,.22],[.045,.3],[.055,.34],[0,.34]],x,y,z,14),[.5,.28,.06]);
    for(let f=0;f<3;f++){const a=f*2.1+rn(),c=V3(x+Math.cos(a)*.09,y+.42+rn()*.12,z+Math.sin(a)*.09);col(cyl(.006,.006,c.y-y-.3,c.x,y+.3,c.z,4),[.03,.08,.02]);
      for(let k=0;k<5;k++){const g=new T.SphereGeometry(1,8,5);g.scale(.085,.014,.05);g.translate(.075,0,0);g.rotateZ(.45);g.rotateY(k*1.2566+a);g.translate(c.x,c.y,c.z);col(g,f===1?[.8,.52,.06]:cl)}col(ball(.016,c.x,c.y+.02,c.z,6),[2.5,1.6,.3])}
    for(let k=0;k<4;k++)blade(V3(x,y+.3,z),k*1.6+rn(),.32,.5,.9,.07,G)};
  for(const d of c.decor||[]){FY=d.y;if(d.k==='palm')palm(d.x,d.z,d.s);else if(d.k==='fern')fern(d.x,d.z,d.s);else if(d.k==='banana')banana(d.x,d.z,d.s);else if(d.k==='maple')maple(d.x,d.z);else if(d.k==='hib')hib(d.x,d.y,d.z,d.c);else if(d.k==='paint')painting(...d.a)}FY=Y;
  for(const k in L){let m;if(k.startsWith('WALL:')){const cl=k.slice(5).split(',').map(Number);const gs=L[k].map(g=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(cl,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g});m=new T.Mesh(mergeGeometries(gs),mat(5,{WALL:1,VC:1}))}
    else if(k==='LATTICE')m=new T.Mesh(mergeGeometries(L[k]),mat(12,{[k]:1}));else if(k==='WIN'||k==='FOREST')m=new T.Mesh(mergeGeometries(L[k]),mat(12,{[k]:1,...(uOut?{OUTCUBE:1}:{})},uOut?{uOut}:{}));
    else if(k==='POOL'){m=new T.Mesh(mergeGeometries(L[k]),mat(7,{POOL:1}));m.userData.lit=1}
    else if(k==='STONE'||k==='TILES'||k==='HALL'||k==='CEIL'||k==='TATAMI'||k==='RUG'||k==='SCROLL'||k==='WOOD')m=new T.Mesh(mergeGeometries(L[k]),mat(5,{[k]:1}));
    if(m){S.add(m);out.push(m)}}
  const all=new T.Mesh(mergeGeometries(P),mat(3,{VC:1,SWAY:'1.',BARK:1}));S.add(all);out.push(all);
  if(Q.length){const q=new T.Mesh(mergeGeometries(Q),mat(3,{VC:1,NOSNOW:1}));S.add(q);out.push(q)}
  return out}
// the hollow inside the first palace that these rooms replace
export const ROOMBOX=[-94,-14,-37.5,-46.8,7.5,10.5];
// the doorway itself, where the scan hangs down in spikes
export const DOORBOX=[-46.8,1.25,-16.6,-44.3,4.9,-7];
