// One shader lights every surface, so three unrelated scans share the same night.
import * as T from 'three';
export const NL=10;
// Six lamps that cast real shadows. Each depth picture is drawn once, because the houses stand still.
export const SPOTS=[
 {n:'amber lamp behind the fence',p:[-17.5,7,16.5],t:[-20,0,-4],fov:118,c:[1,.47,.085],w:560,px:2048},
 {n:'blue flood',p:[-15,6.6,-40],t:[-27,1,-14],fov:112,c:[.04,.15,1],w:620,px:2048},
 {n:'gold on the first house',p:[-36.5,.45,-25.5],t:[-49,13,-11],fov:118,c:[1,.45,.07],w:620,px:1024},
 {n:'gold on the yellow house',p:[12.6,.3,40.2],t:[3.2,6.2,49],fov:112,c:[1,.46,.08],w:190,px:1024},
 {n:'behind the statue',p:[5.35,3.1,61.3],t:[5.2,1.2,50],fov:104,c:[1,.6,.2],w:60,px:1024},
 {n:'over the table',p:[11.6,-.7,3],t:[11.6,-4,3.01],fov:152,c:[1,.6,.2],w:15,px:1024},
 {n:'inside the glasshouse',p:[13.2,1.75,25.5],t:[11.5,0,41],fov:124,c:[1,.62,.2],w:46,px:1024}];
export const NS=SPOTS.length,NEAR=.4,FAR=130;
const V=(x=0,y=0,z=0)=>({value:new T.Vector3(x,y,z)});
const TXL=new T.TextureLoader(),TX=f=>{const t=TXL.load('tex/'+f+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.NoColorSpace;t.anisotropy=4;return t};
// surface textures from FreePBR.com, used as detail inside the procedural patterns: oak boards, green shower tile (zellige), cracked paint (old plaster), a matted rug
export const U={uGrade:{value:0},uDusk:{value:0},uMist:{value:0},uAlp:{value:0},uMoon:{value:new T.Vector3(.62,.42,-.3).normalize()},tSnow:{value:TX('snow')},tSnowN:{value:TX('snown')},tCrust:{value:TX('crust')},tIceG:{value:TX('iceg')},tIceF:{value:TX('icef')},tSand:{value:TX('sand')},tSandN:{value:TX('sandn')},tBark:{value:TX('bark')},tAtl:{value:TX('atlasA')},tAtl2:{value:TX('atlasB')},tGnd:{value:TX('ground')},uCine:{value:0},uEye:{value:new T.Vector3(0,-999,0)},uSee:{value:0},LC:{value:Array.from({length:NL},()=>new T.Vector3(1,.55,.16))},uLW:V(),uLE:V(),uMid:V(),uTop:V(),uCl:V(),uAmb:V(),uSun:V(0,1,0),uSC:V(),uSM:{value:new T.Matrix4()},SDS:{value:null},uExp:{value:1},uLamp:{value:1},uNight:{value:1},uVol:{value:1},SM:{value:SPOTS.map(()=>new T.Matrix4())},SP:{value:SPOTS.map(s=>new T.Vector4(...s.p,s.w))},SC:{value:SPOTS.map(s=>new T.Vector3(...s.c))},...Object.fromEntries(SPOTS.map((_,i)=>['SD'+i,{value:null}])),uT:{value:0},L:{value:Array.from({length:NL},()=>new T.Vector4())},uCam:{value:new T.Vector3()}};
// Places with a roof: no snow, less moonlight.
const COVER=`
float bx(vec3 p,vec3 a,vec3 b){vec3 s=step(a,p)*step(p,b);return s.x*s.y*s.z;}
const vec2 CSTB[28]=vec2[](vec2(29.0,-55.0),vec2(32.4,-61.0),vec2(32.2,-70.0),vec2(27.0,-80.0),vec2(16.0,-86.5),vec2(0.0,-89.0),vec2(-20.0,-89.5),vec2(-45.0,-89.0),vec2(-70.0,-88.5),vec2(-95.0,-88.0),vec2(-120.0,-87.5),vec2(-148.0,-87.0),vec2(-168.0,-81.0),vec2(-179.0,-64.0),vec2(-181.0,-35.0),vec2(-181.0,0.0),vec2(-181.0,35.0),vec2(-181.0,70.0),vec2(-178.0,97.0),vec2(-166.0,110.0),vec2(-145.0,113.0),vec2(-120.0,113.5),vec2(-98.0,113.0),vec2(-80.0,111.0),vec2(-69.0,104.0),vec2(-66.5,95.0),vec2(-68.6,88.0),vec2(-70.5,84.2));float islD0(vec2 p){vec2 q=abs(p-vec2(-75.5,7.))-vec2(114.5,125.)+40.;return length(max(q,0.))+min(max(q.x,q.y),0.)-40.+3.5*sin(p.x*.043+1.3)*sin(p.y*.037+.4)+2.2*sin(p.x*.09+p.y*.07)+1.4*sin(p.y*.13-p.x*.05);}float islD(vec2 p){float d=islD0(p);if(d<=-17.)return d;float b=1e9;for(int i=0;i<27;i++){vec2 a=CSTB[i],e=CSTB[i+1]-a;float t=clamp(dot(p-a,e)/dot(e,e),0.,1.);b=min(b,length(p-a-e*t));}float q1=length(p-vec2(clamp(p.x,-64.,-36.),124.))-8.5,q2=length(p-vec2(clamp(p.x,-36.,16.),128.))-12.6;return min(min(d,b-17.),min(q1,q2));}// the island's coastline: negative on land (the seafront band matches QYB in world.js)
bool inKnoll(vec3 p){vec2 q=vec2((p.x+104.5)/21.6,(p.z-18.)/11.8);float a=atan(q.y,q.x)+1.;a=atan(sin(a),cos(a));return length(q)<1.-.45*exp(-a*a/.18);}
float covered(vec3 p){return max(max(max(max(max(bx(p,vec3(-29.4,-.5,-28.5),vec3(-22.3,7.4,-18.4)),bx(p,vec3(8.,-4.6,18.4),vec3(19.,-.5,36.5))),bx(p,vec3(-93.5,-3.6,-36.6),vec3(-45.,18.5,9.6))),bx(p,vec3(16.5,-4.6,-13.5),vec3(33.8,-.2,12.4))),max(bx(p,vec3(-58.2,-1.,-5.2),vec3(-47.,4.6,9.2)),bx(p,vec3(23.9,-4.6,-32.),vec3(31.1,-2.6,-18.6)))),max(bx(p,vec3(-6.9,-5.,-18.5),vec3(6.8,-.56,18.5)),max(bx(p,vec3(-9.3,-1.,47.6),vec3(19.5,8.5,72.)),bx(p,vec3(8.4,-.5,20.9),vec3(19.6,3.4+2.9*sqrt(max(0.,1.-pow((p.x-14.)/5.62,2.))),34.1)))));}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z);}
`;
const CUT=`float cut(vec3 p){return max(max(bx(p,vec3(4.25,1.03,47.9),vec3(6.15,3.75,49.4)),bx(p,vec3(.2,.7,49.3),vec3(10.2,1.13,59.3))),bx(p,vec3(-2.75,5.1,52.4),vec3(-.5,6.3,54.6)));}`;
const SHADOW=`
uniform mat4 SM[${NS}];uniform vec4 SP[${NS}];uniform vec3 SC[${NS}];uniform float uVol,uExp,uLamp,uNight,uFlash;uniform vec3 uLW,uLE,uMid,uTop,uCl,uAmb,uSun,uSC;uniform mat4 uSM;uniform highp sampler2D SDS;
${SPOTS.map((_,i)=>`uniform highp sampler2D SD${i};`).join('')}
float lin(float d){return ${(NEAR*FAR).toFixed(3)}/(${FAR.toFixed(1)}-d*${(FAR-NEAR).toFixed(3)});}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
${SPOTS.map((q,i)=>`float cone${i}(vec3 w,out vec3 q){vec4 c=SM[${i}]*vec4(w,1.);q=c.xyz/c.w;if(c.w<.3||q.z>.999)return 0.;float e=length(q.xy-.5);return smoothstep(.5,.36,e);}
float hard${i}(vec3 w){vec3 q;float k=cone${i}(w,q);if(k<=0.)return 0.;return lin(texture2D(SD${i},q.xy).r)<lin(q.z)-.12?0.:k;}
float soft${i}(vec3 w,float a){vec3 q;float k=cone${i}(w,q);if(k<=0.)return 0.;float z=lin(q.z),s=0.,b=.07+z*.0075;vec2 r=vec2(cos(a),sin(a))*(1.+z*.02)/${q.px.toFixed(1)};vec2 t=vec2(-r.y,r.x);
s+=step(z-b,lin(texture2D(SD${i},q.xy+r*.6).r));s+=step(z-b,lin(texture2D(SD${i},q.xy-r*.9).r));s+=step(z-b,lin(texture2D(SD${i},q.xy+t*1.2).r));s+=step(z-b,lin(texture2D(SD${i},q.xy-t*1.5).r));return smoothstep(.12,.95,s*.25)*k;}`).join('\n')}
float sunHard(vec3 w){vec3 q=(uSM*vec4(w,1.)).xyz;if(min(q.x,q.y)<.002||max(q.x,q.y)>.998)return 1.;return step(q.z-.0012,texture2D(SDS,q.xy).r);}
float sunSoft(vec3 w,float a){vec3 q=(uSM*vec4(w,1.)).xyz;if(min(q.x,q.y)<.004||max(q.x,q.y)>.996)return 1.;vec2 r=vec2(cos(a),sin(a))/2600.,t=vec2(-r.y,r.x);float z=q.z-.0011;
return .25*(step(z,texture2D(SDS,q.xy+r*.7).r)+step(z,texture2D(SDS,q.xy-r*1.1).r)+step(z,texture2D(SDS,q.xy+t*1.5).r)+step(z,texture2D(SDS,q.xy-t*1.9).r));}
vec3 shafts(vec3 cam,vec3 V,float far,float j){vec3 s=vec3(0.);if(uVol<.5)return s;float L=min(far,46.),st=L/12.;
for(int i=0;i<12;i++){vec3 p=cam+V*st*(float(i)+j);if(p.y<-.3)continue;float hz=exp(-p.y*.16);if(uSC.x>.02){vec3 sq=(uSM*vec4(p,1.)).xyz;float se=smoothstep(0.,.18,min(min(sq.x,sq.y),min(1.-sq.x,1.-sq.y)));s+=uSC*mix(.55,sunHard(p),se)*exp(-p.y*.05)*(.1+4.2*pow(max(dot(uSun,V),0.),6.));}if(uNight<.02)continue;vec3 a=p-SP[0].xyz,b=p-SP[1].xyz;float da=dot(a,a),db=dot(b,b);
s+=SC[0]*SP[0].w*hard0(p)*hz/(14.+da)*(.35+.65*pow(max(dot(-normalize(a),V),0.),3.));
s+=SC[1]*SP[1].w*hard1(p)*hz/(14.+db)*(.35+.65*pow(max(dot(-normalize(b),V),0.),3.));}return s*st*.00125;}
// Dusk: ink overhead, violet cloud, teal, and a band of yellow where the sun went
vec3 haze(vec2 d){float west=pow(.5+.5*dot(normalize(d+1e-5),normalize(vec2(-1.,.25))),2.2);return mix(mix(uLE,uLW,west),mix(uMid,mix(uMid,uLW,.35),west*.8),.156);}
vec3 dusk(vec3 D,float t){float h=max(D.y,0.),west=pow(.5+.5*dot(normalize(D.xz+1e-5),normalize(vec2(-1.,.25))),2.2);
vec3 low=mix(uLE,uLW,west),mid=mix(uMid,mix(uMid,uLW,.35),west*.8);
vec3 c=mix(low,mid,smoothstep(0.,.2,h));c=mix(c,uTop,smoothstep(.12,.7,h));
vec3 q=vec3(D.x,D.y*2.6,D.z);float n=n3(q*2.4+vec3(t*.008,0.,0.))*.55+n3(q*5.5+vec3(0.,t*.01,0.))*.28+n3(q*13.)*.12+n3(q*29.)*.05;
float cl=smoothstep(.46,.74,n)*smoothstep(.02,.2,h);vec3 cc=mix(uCl,uCl*1.4+uLW*.55,west*(1.-h));c=mix(c,cc,cl*.62);
float sd=max(dot(D,uSun),0.);c+=uSC*(.06*pow(sd,7.)+.28*pow(sd,60.)+6.*smoothstep(.9994,.9997,sd));return c;}
vec4 city(vec3 D){float a=atan(D.z,D.x),y=D.y;vec4 o=vec4(0.);if(D.x<0.||y<0.||y>.2)return o;
for(int i=0;i<3;i++){float f=float(i),w=.05-.009*f,x=a/w+f*3.7,k=floor(x),u=fract(x);float rr=h3(vec3(k,f,1.));float hg=(.012+(.17-.03*f)*rr*rr)*exp(-a*a*1.15);float st=step(.55,h3(vec3(k,f,6.)));hg*=mix(1.,.72+.28*step(abs(u-.5),.24),st);float in_=step(.04+.1*h3(vec3(k,f,8.)),u)*step(u,.97)*step(y,hg);
if(in_>0.){vec2 g=vec2(u*(9.+5.*rr),y*(330.+60.*f));vec2 q=fract(g);float on=step(.6+.15*rr,h3(vec3(floor(g),k+f*31.)))*step(.22,q.x)*step(.3,q.y);float hue=h3(vec3(k,f,4.));vec3 lc=hue<.68?vec3(1.,.62,.22):hue<.86?vec3(.25,.8,.75):vec3(1.,.16,.42);
vec3 body=mix(uMid*.75+uLW*.03,vec3(.003,.005,.009),uNight)*(1.-.18*f);body+=vec3(.05,.05,.045)*(1.-uNight)*step(.3,q.y);body+=lc*on*uLamp*(.9+.5*rr);body+=lc*uLamp*1.4*smoothstep(.006,0.,hg-y)*step(.7,h3(vec3(k,f,3.)));o=vec4(body,1.);}}
o.rgb+=vec3(1.,.42,.2)*uLamp*.06*exp(-y*22.)*exp(-a*a);return o;}
uniform float uGrade,uDusk,uMist;
// the print: an S-curve and a touch more colour by day, so noon has shadows with weight instead of a pale haze
vec3 film(vec3 c){c*=uExp;{float L=dot(c,vec3(.3,.6,.1));c*=1./(1.+max(0.,L-.85)*.55);}c*=mix(vec3(1.),vec3(1.24,.88,.56),uDusk*.45);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);{vec3 sc=c*c*(3.-2.*c);c=mix(c,sc,uGrade*.42*(1.-smoothstep(.55,.92,c)));float l=dot(c,vec3(.3,.6,.1));c=clamp(mix(vec3(l),c,1.+uGrade*.14),0.,1.);}float g=dot(c,vec3(.3,.6,.1));c=mix(c,c*vec3(.93,1.04,.98),1.-smoothstep(0.,.22,g));c=mix(c,c*vec3(1.05,.92,.86)+vec3(.035,.006,.02)*(1.-g),uDusk*.6);c=pow(c,vec3(1./2.2));return c;}
`.replace('t_grain','uT');
const VERT=`
varying vec3 vW;varying vec2 vU;varying vec3 vC;varying vec3 vN;
#ifdef PAT
varying float vP;
#endif
#if KIND==6
uniform float uOpen,uT;uniform vec2 uSize;
#endif
#if defined(SWAY)||defined(BREATH)||defined(HORSE)||defined(BIRD)||defined(EMPRESS)
uniform float uT;
#endif
#ifdef HORSE
uniform float uHPh,uMove,uGraze,uId,uCant;
#endif
#ifdef EMPRESS
uniform float uEPh,uEMove,uArm,uSpin,uBallet,uSitE,uLegOut,uArmL,uArmR,uArmFL,uArmFR;varying float vLy,vSl;
#endif
#ifdef DANCE
uniform float uDPh,uDAmp,uArmU,uRide,uSpread,uFwd;
#endif
#if defined(HORSE)||defined(EMPRESS)||defined(DANCE)
vec2 hr(vec2 v,vec2 o,float a){v-=o;return o+vec2(v.x*cos(a)-v.y*sin(a),v.x*sin(a)+v.y*cos(a));}
#endif
#ifdef BREATH
uniform vec3 uPiv;
#endif
#if KIND==9
uniform float uPh,uSit,uReach;
vec2 rot(vec2 v,vec2 o,float a){v-=o;return o+vec2(v.x*cos(a)-v.y*sin(a),v.x*sin(a)+v.y*cos(a));}
#endif
#ifdef VC
attribute vec3 color;
#endif
#ifdef PAT
attribute float pat;
#endif
void main(){vec3 p=position;vU=uv;
#ifdef PAT
vP=pat;
#endif
#ifdef VC
vC=color;
#else
vC=vec3(1.);
#endif
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
#if KIND==6
float s=abs(p.x),d=sign(p.x),keep=mix(1.,.17,uOpen);
p.x=d*(1.-(1.-s)*keep)*uSize.x*.5;p.y*=uSize.y;
p.z=sin(s*58.+.6*sin(uv.y*3.))*mix(.07,.13,uOpen)+sin(s*13.+uT*.7+p.y)*.03*(1.-uv.y);
#endif
vec3 nn=normal;
#ifdef USE_INSTANCING
nn=mat3(instanceMatrix)*nn;
#endif
vN=mat3(modelMatrix)*nn;
#if KIND==9
if(uSit<.5){// a walk for a figure that was never meant to move: legs split front to back, swung from the hip, the knee folding on the way through
float cut=mix(.01,.04,smoothstep(.45,.6,p.y)),mL=smoothstep(-.02,.02,dot(p.xz,vec2(.41,.91))-cut),mF=smoothstep(-.008,.008,dot(p.xz,vec2(.31,.95))-mix(-.077,-.032,smoothstep(.06,.15,p.y))),m=mix(vC.r,mL,smoothstep(.38,.5,p.y)),w=smoothstep(.86,.6,p.y);
float lp=uPh+m*3.14159,kn=-max(0.,-cos(lp))*.7*smoothstep(.53,.43,p.y)*w;vec2 yz=rot(p.zy,vec2(mix(-.09,.12,m),.48),kn);
yz=rot(yz,vec2(0.,.86),-sin(lp)*.36*w);p.z=yz.x;p.y=yz.y;
float up=smoothstep(.7,.95,p.y);p.xz=rot(p.xz,vec2(0.),sin(uPh)*.06*up);p.xy=rot(p.xy,vec2(0.,.85),sin(uPh)*.025*up);p.y+=(abs(cos(uPh))-.6)*.022;p.zy=rot(p.zy,vec2(0.),.035*smoothstep(.0,1.6,p.y));}
{float mS=mix(vC.r,smoothstep(-.02,.02,dot(p.xz,vec2(.41,.91))-mix(.01,.04,smoothstep(.45,.6,p.y))),smoothstep(.38,.5,p.y));
if(uSit>0.){// sitting: thighs swing forward from the hip, shins fold back down from the knee
float ks=1.-smoothstep(.45,.51,p.y),hs=1.-smoothstep(.83,.9,p.y);vec2 yz=rot(p.zy,vec2(mix(-.09,.12,mS),.48),-1.5708*uSit*ks);yz=rot(yz,vec2(0.,.86),1.5708*uSit*hs);p.z=yz.x;p.y=yz.y;}
float ar=smoothstep(.15,.2,p.x)*smoothstep(.86,.98,p.y)*(1.-smoothstep(1.47,1.55,p.y));if(uReach>0.&&ar>0.){p.xy=rot(p.xy,vec2(.18,1.45),-.45*uReach*ar);vec2 zy=rot(p.zy,vec2(-.05,1.45),1.15*uReach*ar);p.z=zy.x;p.y=zy.y;}}
#endif
#ifdef DANCE
if(uRide>0.){// sitting or astride: thighs swing forward from the hip (and apart when riding), shins hang back down from the knee
float leg=1.-smoothstep(.84,.97,p.y),kn=1.-smoothstep(.43,.53,p.y),F=uFwd;p.x+=sign(p.x)*uSpread*uRide*leg*(.95-min(p.y,.95))*.5;
vec2 yz=hr(vec2(p.z*F,p.y),vec2(.02,.9),-1.42*uRide*leg);float kz=.02+.43*uRide;vec2 y2=hr(yz,vec2(kz,.9-.02*uRide),1.42*uRide*kn);yz=mix(yz,y2,kn);p.z=yz.x*F;p.y=yz.y;}
{float t=uDPh,a=uDAmp,hip=smoothstep(.5,1.05,p.y),up=smoothstep(.9,1.5,p.y);p.x+=sin(t)*.08*a*hip;p.xz=hr(p.xz,vec2(0.),sin(t*.5)*.4*a*up);p.zy=hr(p.zy,vec2(0.,.95),cos(t)*.07*a*up);
float arm=smoothstep(.13,.21,abs(p.x))*smoothstep(.92,1.2,p.y)*(1.-smoothstep(1.5,1.6,p.y));p.xy=hr(p.xy,vec2(sign(p.x)*.16,1.42),sign(p.x)*arm*uArmU);p.y+=abs(sin(t))*.06*a;}
#endif
#ifdef EMPRESS
{float oy=p.y;vLy=oy;vSl=uBallet*step(.205,abs(p.x))*step(oy,1.43);float arm=smoothstep(.19,.28,abs(p.x))*smoothstep(.7,.88,p.y);
// in the studio the long gown gathers into a tutu at the hips
float tw=uBallet*(1.-arm)*(1.-smoothstep(.9,.97,p.y));if(tw>0.){vec2 c=vec2(0.,.12),d=p.xz-c;float r=length(d),k=clamp(p.y/.95,0.,1.);vec2 dir=r>1e-4?d/r:vec2(1.,0.);float an=atan(dir.y,dir.x);
vec2 nx=c+dir*mix(.15,.13,k);float ny=mix(.92,.99,k);p.xz=mix(p.xz,nx,tw);p.y=mix(p.y,ny,tw);}
if(uSitE>0.){// sitting: the gown folds forward over the knees, the shins hang down
float ks=1.-smoothstep(.46,.54,p.y),hs=1.-smoothstep(.9,.99,p.y);vec2 yz=hr(p.zy,vec2(.12,.5),-1.5708*uSitE*ks*(1.-uLegOut));yz=hr(yz,vec2(.12,.95),1.5708*uSitE*hs);p.z=yz.x;p.y=yz.y;}
float wg=smoothstep(.2,.42,abs(p.x))*smoothstep(.75,1.15,oy);vec2 sh=vec2(sign(p.x)*.18,1.45);float sr=p.x>0.?uArmR:uArmL,sf=p.x>0.?uArmFR:uArmFL;float fl=sin(uT*1.1)*.015+sin(uEPh*2.)*.06*uEMove+(uArm+sr)*1.9;
float fa=smoothstep(1.04,.9,oy)*wg;p.z+=fa*.1*clamp(sr+sf+uArm,0.,1.2);
p.xy=hr(p.xy,sh,sign(p.x)*fl*wg);p.z+=wg*.12*(uArm+sr*.6);if(sf!=0.){vec2 zy=hr(vec2(p.z,p.y),vec2(.02,1.42),sf*1.6*wg);p.z=zy.x;p.y=zy.y;}
{float mv=uEMove*(1.-uSitE)*(1.-uBallet),ph=uEPh*2.;vec2 zy=hr(vec2(p.z,p.y),vec2(.02,1.42),sin(ph+(p.x>0.?0.:3.14159))*.3*mv*wg*(1.-clamp(uArm,0.,1.)));p.z=zy.x;p.y=zy.y;
float tor=smoothstep(.95,1.4,oy);p.xz=hr(p.xz,vec2(0.,.05),sin(ph)*.06*mv*tor*(1.-smoothstep(1.5,1.65,oy)));p.x+=sin(uEPh)*.022*mv*(1.-smoothstep(.95,1.5,oy))*smoothstep(.3,.9,oy);}
float hem=smoothstep(.55,0.,p.y);p.x+=sin(uEPh*2.+p.y*3.)*.05*hem*uEMove+sin(uT*.8+p.z*4.)*.012*hem+uSpin*hem*.06*sin(p.z*6.);p.z+=cos(uEPh*2.)*.035*hem*uEMove;
p.y+=abs(sin(uEPh*2.))*.018*uEMove;}
#endif
#ifdef BIRD
{float ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z;float wg=smoothstep(.03,.3,abs(p.x));p.y+=sin(uT*9.+ph)*abs(p.x)*.75*wg-wg*abs(p.x)*.1;}
#endif
#ifdef HORSE
{// nose to +x. Legs swing from the hips in diagonal pairs, the head grazes and nods, the tail swishes, the belly breathes
float front=step(0.,p.x),left=step(-.06,p.z),ph=uHPh+mix(3.14159*abs(front-left),-1.3*front+.55*left,uCant);
float lw=smoothstep(1.08,.78,p.y);vec2 hip=front>.5?vec2(.5,1.05):vec2(-.66,1.1);
float sw=sin(ph)*(.38+.2*uCant)*uMove*lw;p.xy=hr(p.xy,hip,sw);float kn=max(0.,cos(ph))*.55*uMove*smoothstep(.55,.35,p.y)*lw;p.xy=hr(p.xy,vec2(hip.x+sin(sw)*.4,.48),front>.5?-kn:kn);
float hd=smoothstep(.45,.75,p.x)*smoothstep(1.35,1.65,p.y);vec2 nk=vec2(.5,1.5);p.xy=hr(p.xy,nk,(-.95*uGraze+sin(uT*.37+uId*5.)*.07*(1.-uMove)+sin(uHPh*2.)*.06*uMove)*hd);
float tl=smoothstep(-.95,-1.2,p.x);p.z+=sin(uT*1.3+uId*3.+p.y*2.)*.11*tl*(1.-p.y*.25);p.x+=sin(uT*.7+uId)*.03*tl;
p.z*=1.+.018*sin(uT*1.25+uId*2.)*smoothstep(.75,1.,p.y)*smoothstep(1.6,1.3,p.y)*(1.-hd);
p.xy=hr(p.xy,vec2(0.,1.1),sin(uHPh)*.075*uCant);p.y+=abs(sin(uHPh))*(.06+.08*uCant)*uMove;}
#endif
vec4 w=vec4(p,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;
#ifdef SWAY
{float gr=smoothstep(.005,.05,vC.g-vC.r)*float(SWAY);w.xz+=vec2(sin(uT*.8+w.x*.6+w.z*.4+w.y*1.3),cos(uT*.63+w.z*.7+w.y))*.02*gr;w.y+=sin(uT*1.1+w.x+w.z)*.006*gr;}
#endif
#ifdef BREATH
{float k=smoothstep(uPiv.y-.4,uPiv.y+.3,w.y);w.xz+=vec2(sin(uT*.43),sin(uT*.31+1.))*.03*k*k;w.y+=(sin(uT*1.25)*.5+.5)*.012*k;}
#endif
vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const ROAD=`
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float road(vec3 w){if(w.y<-3.5||w.y>1.6)return 0.;vec2 p=w.xz;if(p.x>34.||p.x<-52.||p.y<-18.||p.y>48.)return 0.;float d=min(sg(p,vec2(-47.,-13.4),vec2(-6.,-13.4)),min(sg(p,vec2(-24.,-13.4),vec2(-20.,-3.)),min(sg(p,vec2(-20.,-3.),vec2(-9.2,4.)),min(sg(p,vec2(-9.2,4.),vec2(-13.6,17.)),min(sg(p,vec2(-13.6,17.),vec2(-9.,30.)),min(sg(p,vec2(-9.,30.),vec2(5.2,38.5)),min(sg(p,vec2(5.2,18.),vec2(5.2,38.5)),min(sg(p,vec2(5.2,38.5),vec2(14.,36.5)),min(sg(p,vec2(14.,36.5),vec2(14.,34.)),min(sg(p,vec2(14.,36.5),vec2(31.,34.)),sg(p,vec2(5.2,38.5),vec2(9.3,43.5))))))))))));
if(d>4.6)return 0.;d+=(n3(vec3(p*.33,1.))-.5)*3.4+(n3(vec3(p*1.3,3.))-.5)*1.5+(n3(vec3(p*5.,2.))-.5)*.5;return smoothstep(2.35,1.7,d);}
`;
const WIN=`
#ifdef OUTCUBE
uniform samplerCube uOut;
#endif
vec3 outside(vec3 D){vec3 c=dusk(D,uT)*(1.+uFlash*5.);float az=atan(D.z,D.x),el=D.y;
#ifdef FOREST
vec3 hz=mix(vec3(.09,.2,.085),vec3(.004,.012,.01),uNight)*(1.+uFlash*4.);c=mix(c,hz,smoothstep(.75,-.2,el));
for(int i=0;i<4;i++){float f=float(i),k=5.+f*4.,x=az*k+f*13.,id=floor(x);float tw=.03+.035*h3(vec3(id,f,1.));float trunk=smoothstep(tw,tw*.6,abs(fract(x)-.5))*step(h3(vec3(id,f,4.)),.7);
float lv=smoothstep(.42,.6,n3(vec3(az*k*1.7,el*k*1.3,f*7.))*.8+n3(vec3(az*k*5.,el*k*4.,f))*.3)*smoothstep(-.4,.15,el)*smoothstep(.9,.4,el+f*.1);float dk=f/3.;
vec3 lc=mix(vec3(.05,.13,.04),vec3(.003,.007,.005),uNight)*(1.-dk*.6)+uFlash*.05;c=mix(c,mix(lc,hz,dk*.55),max(trunk,lv)*(1.-dk*.35));}
#else
vec3 mist=dusk(vec3(D.x,.03,D.z),uT)*(1.+uFlash*5.);float hill=.02+.035*n3(vec3(az*3.,0.,1.));c=mix(c,mist*.7,smoothstep(.005,-.005,el-hill));
c+=vec3(1.,.6,.25)*uLamp*step(.982,h3(vec3(floor(az*240.),floor(el*320.),2.)))*smoothstep(hill,hill-.02,el)*smoothstep(-.08,0.,el);
for(int i=2;i>=0;i--){float f=float(i),k=1.8+f*2.4,x=az*k+f*1.7,id=floor(x),u=fract(x)-.5;float rr=h3(vec3(id,f,3.));float top=.18+.55*rr-f*.1,base=-.6,y=(el-base)/(top-base);
float tier=fract(y*(5.+rr*3.)+rr);float w=(1.-y)*(.2+.32*(1.-tier))*(.75+.4*rr)*(1.+.25*(n3(vec3(u*40.,y*60.,id))-.5));float sil=max(step(abs(u),w*.5)*step(0.,y)*step(y,1.),step(abs(u),.01+.004*f)*step(y,1.));sil*=step(.2,rr);
vec3 tc=mix(vec3(.014,.022,.018),vec3(.0015,.002,.002),uNight);c=mix(c,mix(tc,mist*.55,f*.22),sil);}
#endif

#ifdef FOREST
c*=mix(1.,.3,uNight);
#endif
return c;}
`;
const FRAG=`
varying vec3 vW;varying vec2 vU;varying vec3 vC;varying vec3 vN;
#ifdef PAT
varying float vP;
#endif
#ifdef EMPRESS
uniform float uBallet,uCut;varying float vLy,vSl;
#endif
#ifdef CUTW
uniform vec4 uCutP;
#endif

#ifdef NEON
uniform float uOn;
#endif
uniform vec4 L[NL];uniform vec3 LC[NL];uniform float uT;uniform vec3 uCam;uniform vec3 uEye;uniform float uSee;
#ifndef BUMP
#define BUMP .03
#endif
#if KIND==0||KIND==8||KIND==9||KIND==10
uniform sampler2D map;
#endif
#if KIND==10
uniform vec3 uGlow;
#endif
`+COVER+CUT+SHADOW+ROAD+WIN+`
#if KIND<3||defined(SNOWY)
uniform sampler2D tSnow,tSnowN,tCrust,tIceG;
#endif
#if KIND==1||defined(SAND)
uniform sampler2D tSand,tSandN;
#endif
#if KIND==1
uniform sampler2D tGnd;
vec3 gnd(vec2 uv,float i){vec2 o=vec2(mod(i,2.),1.-floor(i/2.))*.5;vec2 f=fract(uv)*.492+.004+o;return textureGrad(tGnd,f,dFdx(uv)*.492,dFdy(uv)*.492).rgb;}
#endif
#ifdef ICEF
uniform sampler2D tIceF;
#endif
#ifdef BARK
uniform sampler2D tBark;
#endif
#if defined(PAT)||KIND==5||KIND==2||KIND==1||defined(RUST)||defined(SAND)
// two atlases of sixteen photo textures each (FreePBR). A: stringy marble, mahogany, gilded knotwork, carved wood, veined quartz, granite, art deco paper, subway brick,
// padded leather, barred weave, crisscross foam, brass, rusted panels, worn painted metal, herringbone, laminate. B: oak, zellige, cracked plaster, shaggy rug, braided rug,
// damp tile, beige stonework, dirty limewash wall, cedar shingles, clay shingles, concrete, teal rust, layered cliff, bark
vec3 atl(sampler2D t,vec2 uv,float i){vec2 o=vec2(mod(i,4.),3.-floor(i/4.))*.25;vec2 f=fract(uv)*.242+.004+o;return textureGrad(t,f,dFdx(uv)*.242,dFdy(uv)*.242).rgb;}
#endif
#if defined(PAT)||KIND==5
uniform sampler2D tAtl;
#endif
#if defined(PAT)||KIND==5||KIND==2||KIND==1||defined(RUST)||defined(SAND)
uniform sampler2D tAtl2;
#endif
#ifdef PAT
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
// detail from a photo texture: mostly its light and shade, a little of its colour, so the surface keeps the palette it was given
vec3 dtl(float i,vec2 uv,vec3 mean,float k){vec3 c=atl(tAtl2,uv,i);vec3 d=mix(vec3(lu(c)/lu(mean)),c/mean,.35);return mix(vec3(1.),clamp(d,0.,2.2),k);}
// a photo texture laid over the surface's own colour: the colour sets the average, the photo the grain
vec3 tex(sampler2D t,float i,vec2 uv,vec3 b,vec3 mean,float k){return b*mix(vec3(1.),atl(t,uv,i)/mean,k);}
vec3 patt(vec3 b,float id,vec3 N){vec3 an=abs(N);vec2 uv=an.y>max(an.x,an.z)?vW.xz:(an.x>an.z?vW.zy:vW.xy);bool flr=an.y>max(an.x,an.z);
 if(id>8.5&&id<11.5){float fy=id<9.5?mod(vW.y-.95,4.07):mod(vW.y-.55,4.6);id=fy<1.05?6.:(fy<1.13?11.:(id>9.5?21.:2.));}
 if(id<1.5){vec2 q=uv*vec2(4.17,13.3);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);float m=max(step(.48,f.x),step(.435,f.y));return mix(b*(.7+.55*h3(vec3(floor(q),3.)))*(.85+.3*n3(vW*9.)),vec3(.42,.38,.33)*length(b)*.9,m);}
 if(id<2.5){vec2 s=uv*vec2(5.2,3.6);vec2 c=floor(s),p=fract(s)-.5;p.x+=mod(c.y,2.)*.5;p=fract(p+.5)-.5;float r=length(p*vec2(1.,.8)),a=atan(p.y,p.x);
  float leaf=smoothstep(.012,-.012,r-(.17+.09*pow(abs(cos(a*2.)),3.)+.035*cos(a*6.)));float stem=smoothstep(.012,0.,abs(p.x))*step(abs(p.y),.42)*step(.16,abs(p.y));float tr=smoothstep(.018,0.,abs(abs(p.x)+abs(p.y)*.72-.46));float dot2=smoothstep(.03,0.,length(abs(p)-vec2(.5,.5)));
  float st=.5+.5*sin(uv.x*90.);vec3 dk=b*(.8+.04*st),lt=b*1.28+.015;vec3 c3=mix(dk,lt,max(max(leaf,stem*.8),dot2));c3=mix(c3,vec3(.6,.45,.18)*length(b)*1.5+.025,tr*.5);c3*=(.94+.1*n3(vW*6.));if(flr)c3*=dtl(3.,uv/1.3,vec3(.443,.398,.336),.85);return c3;}
 if(id<3.5){vec3 m=atl(tAtl,uv/2.2,0.);float l=dot(m,vec3(.3,.59,.11))/.617;return b*mix(1.,pow(l,2.2)*1.08,.85)*(.95+.1*n3(vW*3.));}
 if(id<4.5){vec3 tc=atl(tAtl2,uv/.62,1.);vec3 c=mix(tc/vec3(.271,.427,.256)*b,tc*lu(b)/.37,.45);return c*(.92+.12*n3(vW*3.));}
 if(id<5.5&&flr)return tex(tAtl,14.,uv/1.3,b,vec3(.707,.634,.441),.85);
 if(id<5.5){vec2 q=uv/vec2(.19,1.4);float pid=floor(q.x);q.y+=h3(vec3(pid,2.,2.))*3.;float gr=n3(vec3(uv.x*55.,uv.y*2.5,pid*7.));float gap=step(.47,abs(fract(q.x)-.5))+step(.493,abs(fract(q.y)-.5));vec2 ou=an.y>max(an.x,an.z)?vec2(uv.x,uv.y):uv.yx;return b*(.86+.2*gr)*(.88+.24*h3(vec3(pid,floor(q.y),1.)))*(1.-.55*min(gap,1.))*dtl(0.,ou/1.7,vec3(.238,.175,.157),.75);}
 if(id>18.5){// the FreePBR photo surfaces
  if(id<19.5)return tex(tAtl,4.,uv/1.4,b,vec3(0.195,0.199,0.198),0.9);// veined quartz
  if(id<20.5)return tex(tAtl,5.,uv/1.2,b,vec3(0.623,0.485,0.416),0.85);// granite
  if(id<21.5)return tex(tAtl,6.,uv/1.7,b,vec3(0.167,0.121,0.049),0.9);// art deco paper
  if(id<22.5)return tex(tAtl,7.,uv/1.6,b,vec3(0.145,0.09,0.072),0.9);// old subway brick
  if(id<23.5)return tex(tAtl,8.,uv/1.1,b,vec3(0.214,0.14,0.088),0.9);// padded leather
  if(id<24.5)return tex(tAtl,9.,uv/0.8,b,vec3(0.515,0.5,0.393),0.85);// barred weave
  if(id<25.5)return tex(tAtl,10.,uv/0.9,b,vec3(0.494,0.54,0.494),0.8);// crisscross foam
  if(id<26.5)return tex(tAtl,11.,uv/0.7,b,vec3(0.607,0.55,0.357),0.85);// brass
  if(id<27.5)return tex(tAtl,12.,uv/2.2,b,vec3(0.48,0.416,0.355),0.9);// rusted panels
  if(id<28.5)return tex(tAtl,13.,uv/1.6,b,vec3(0.27,0.312,0.186),0.85);// worn painted metal
  if(id<29.5)return tex(tAtl,14.,uv/1.3,b,vec3(0.707,0.634,0.441),0.85);// herringbone
  if(id<30.5)return tex(tAtl,15.,uv/1.8,b,vec3(0.282,0.14,0.074),0.85);// laminate
  if(id<31.5)return tex(tAtl2,5.,uv/1.2,b,vec3(0.451,0.302,0.077),0.8);// damp tile
  if(id<32.5)return tex(tAtl2,6.,uv/2.4,b,vec3(0.476,0.424,0.34),0.9);// beige stonework
  if(id<33.5)return tex(tAtl2,7.,uv/2.4,b,vec3(0.517,0.396,0.281),0.85);// dirty limewash wall
  if(id<34.5)return tex(tAtl2,8.,uv/1.6,b,vec3(0.238,0.18,0.139),0.9);// cedar shingles
  if(id<35.5)return tex(tAtl2,9.,uv/1.6,b,vec3(0.445,0.188,0.149),0.9);// clay shingles
  if(id<36.5)return tex(tAtl2,12.,uv/6.,b,vec3(0.453,0.414,0.344),0.9);// layered cliff
  if(id<37.5)return tex(tAtl2,14.,uv/1.6,b,vec3(.251,.258,.082),.9);// meadow grass
  if(id<38.5)return tex(tAtl2,15.,uv/2.2,b,vec3(.272,.276,.2),.9);// forest floor
  if(id>42.5&&id<43.5){vec2 q=uv/.024;vec2 c=floor(q),f=fract(q);float gr=max(step(.88,f.x),step(.88,f.y));vec3 t=vec3(.16,.46,.62)*(.78+.4*h3(vec3(c,6.2)));t=mix(t,vec3(.08,.3,.5),step(.85,h3(vec3(c,2.9))));return mix(t*b/.5,vec3(.55,.6,.62)*b/.5,gr*.7);}
  if(id<39.5){// fieldstone laid in rough courses: flat stones, wider than tall, deep mortar, each stone its own colour
   vec2 s=uv/vec2(.46,.27);vec2 c=floor(s),f=fract(s);float d1=8.,d2=8.;vec2 ci=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));vec2 pt=o+.15+.7*vec2(h3(vec3(c+o,1.7)),h3(vec3(c+o,2.3)));vec2 r=pt-f;r.y*=1.25;float d=dot(r,r);if(d<d1){d2=d1;d1=d;ci=c+o;}else if(d<d2)d2=d;}
   float ed=sqrt(d2)-sqrt(d1),m=smoothstep(.03,.11,ed),hv=h3(vec3(ci,5.1));vec3 sc=mix(vec3(.66,.58,.46),vec3(.52,.5,.46),step(.45,hv));sc=mix(sc,vec3(.64,.44,.3),step(.8,hv));sc=mix(sc,vec3(.42,.4,.36),step(.93,hv));
   sc*=(.78+.32*h3(vec3(ci,7.3)))*(.88+.18*n3(vW*7.))*(.72+.28*smoothstep(0.,.3,ed));return mix(b*vec3(.36,.34,.3),b*sc/.55,m);}
  if(id<40.5){// cobalt glass mosaic, tesserae a finger wide, a few of them gold
   vec2 q=uv/.024;vec2 c=floor(q),f=fract(q);float gr=max(step(.88,f.x),step(.88,f.y));float hv=h3(vec3(c,3.3));vec3 t=vec3(.035,.085,.3)*(.7+.55*h3(vec3(c,9.1)));t=mix(t,vec3(.07,.2,.48),step(.86,hv));t=mix(t,vec3(.8,.56,.16),step(.975,hv));return mix(t*b/.5,vec3(.12,.12,.13)*b/.5,gr*.8);}
  if(id<41.5){// a Greek key in gold tesserae on cobalt, the band repeating along the wall
   vec2 q=uv/.024;vec2 c=floor(q),f=fract(q);float gr=max(step(.88,f.x),step(.88,f.y));vec2 k=mod(c,10.);float i=k.x,j=k.y;
   float key=float((j==1.&&i>=1.&&i<=8.)||(i==8.&&j>=1.&&j<=8.)||(j==8.&&i>=3.&&i<=8.)||(i==3.&&j>=3.&&j<=8.)||(j==3.&&i>=3.&&i<=6.)||(i==6.&&j>=3.&&j<=6.)||(i==1.&&j>=1.&&j<=9.)||(j==9.||j==0.)&&false);
   float edge=float(j==0.||j==9.);vec3 bl=vec3(.035,.085,.3)*(.75+.45*h3(vec3(c,9.1))),gd=vec3(.82,.58,.17)*(.8+.4*h3(vec3(c,4.7)));vec3 t=mix(bl,gd,max(key,edge*.0));return mix(t*b/.5,vec3(.12,.12,.13)*b/.5,gr*.8);}
  if(id<42.5){// gold mosaic
   vec2 q=uv/.024;vec2 c=floor(q),f=fract(q);float gr=max(step(.88,f.x),step(.88,f.y));vec3 t=vec3(.8,.57,.18)*(.72+.5*h3(vec3(c,4.7)));return mix(t*b/.5,vec3(.14,.12,.1)*b/.5,gr*.75);}
  return b;}
 if(id>15.5){if(id<16.5){// an old hallway: ochre limewash peeling to grey plaster, damp tide-marks, darker toward the ceiling
   vec3 c=mix(b,vec3(.5,.39,.16),.6)*(.84+.22*n3(vW*3.)+.08*n3(vW*17.)+.05*n3(vW*61.));
   float pn=n3(vW*2.4)+.35*n3(vW*9.)+.12*n3(vW*31.);float pe=smoothstep(.66,.69,pn)*smoothstep(1.3,3.,vW.y)+smoothstep(.6,.63,pn)*(1.-smoothstep(1.3,3.,vW.y))*.0;c=mix(c,vec3(.4,.39,.35)*(.85+.25*n3(vW*13.)),pe*.8);c=mix(c,c*vec3(.6,.55,.45),(smoothstep(.62,.66,pn)-smoothstep(.66,.7,pn))*.7);
   float tide=smoothstep(.0,.06,abs(fract(vW.y*.9+n3(vW*1.1)*.6)-.5)-.44);c*=1.-.18*tide*smoothstep(2.2,.6,vW.y-floor(vW.y/100.)*100.);c*=1.-.3*smoothstep(4.5,7.5,vW.y);return c;}
  if(id<17.5){// blue-and-white porcelain: white glaze, cobalt bands, scrolling flowers and leaves
   float y=vW.y*7.;float band=step(.93,fract(y*.55))+step(fract(y*.55),.03)+step(.975,fract(y*1.9))*.8;float fl=smoothstep(.64,.67,n3(vW*vec3(26.,18.,26.)))+smoothstep(.66,.69,n3(vW*vec3(48.,30.,48.)+3.))*.8;fl*=.85;
   float cob=clamp(band+fl*(1.-band),0.,1.);return mix(vec3(.82,.83,.85),vec3(.03,.08,.36),cob*.92)*(.95+.08*n3(vW*30.));}
  // teal lacquer with a gold fret band near the top and bottom of each piece and a fine crackle
  float fret=step(.8,abs(sin(uv.x*28.))*abs(sin(uv.y*28.)));float lc=dot(atl(tAtl2,uv/1.2,2.),vec3(.3,.59,.11))/.69;return b*(.85+.25*lc);}
 if(id>13.5){if(id<14.5){// point de Hongrie parquet: lanes of oak blocks cut on the diagonal, alternating, like a Paris apartment
   float LW=.42,PW=.085;float lane=floor(uv.x/LW),lx=fract(uv.x/LW),dir=mod(lane,2.)<.5?1.:-1.;float d=(uv.y+dir*uv.x)*.7071/PW,pi=floor(d),pf=fract(d);
   float edge=step(.92,pf)+step(lx,.012)+step(.988,lx);vec3 m=atl(tAtl2,vec2(pf*.1+pi*.371,(uv.x-dir*uv.y)*.95+lane*.53),0.);
   return b*mix(vec3(1.),m/vec3(.238,.175,.157),.75)*(.86+.28*h3(vec3(pi,lane,2.)))*(1.-.5*min(edge,1.));}
  // weathered colonial plaster: rain streaks under every ledge, a darker damp foot, patches where the paint has peeled to the pale coat beneath
  vec3 c=b*(.88+.18*n3(vW*5.))*dtl(2.,uv/2.4,vec3(.827,.674,.379),.5);float st=n3(vec3(vW.x*3.,vW.y*.25,vW.z*3.))*smoothstep(.2,.8,n3(vec3(vW.x*.7,vW.y*.15,vW.z*.7)));c*=1.-.35*smoothstep(.45,.75,st);
  float pe=smoothstep(.62,.66,n3(vW*.9)+.25*n3(vW*4.));c=mix(c,vec3(.52,.47,.38)*(.85+.2*n3(vW*9.)),pe*.85);c*=1.-.4*smoothstep(1.6,.2,vW.y)*smoothstep(-1.,.4,vW.y);return c;}
 if(id>11.5){if(id<12.5){vec2 ou=flr?uv:uv.yx;vec3 m=atl(tAtl,ou/3.4,1.);return b*mix(vec3(dot(m,vec3(.3,.59,.11))/.168),m/vec3(.19,.157,.157),.3)*.95;}vec3 g=atl(tAtl,uv/.9,2.);return b*mix(vec3(1.),g/vec3(.519,.408,.122),.75)*1.1;}
 if(id<6.5){vec3 cw=b.r>b.g*1.5&&dot(b,vec3(.3,.59,.11))<.2?mix(vec3(1.),atl(tAtl,uv/.7,3.)/vec3(.234,.089,.058),.55):vec3(1.);b*=cw;vec2 q=uv/vec2(1.05,.92);vec2 f=fract(q);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float bord=1.-smoothstep(.05,.07,e);float ln=1.-smoothstep(0.,.012,abs(e-.13));return b*(1.-.3*bord)*(.95+.1*n3(vW*5.))+ln*.2*b+ln*vec3(.08,.06,.02);}
 if(id<7.5){vec2 p=fract(uv/.6)-.5;float r=length(p),a=atan(p.y,p.x);float rg=smoothstep(.02,0.,abs(r-.33))+smoothstep(.02,0.,abs(r-.19));float pe=smoothstep(.02,0.,.045*sin(a*8.)+.11-r);float cr=smoothstep(.04,0.,min(abs(p.x),abs(p.y)))*step(.36,r);return b*(.78+.35*rg+.28*pe+.15*cr);}
 if(id<8.5)return b*(.88+.18*n3(vW*5.)+.08*n3(vW*23.))*dtl(2.,uv/2.4,vec3(.827,.674,.379),.45);
 return b*(1.1+.2*n3(vW*40.));}
#endif

void main(){
#ifndef NOSEE
if(uSee>.01){vec3 ab=uEye-cameraPosition;float L2=dot(ab,ab);if(L2>.3){float t=clamp(dot(vW-cameraPosition,ab)/L2,0.,1.);float R=uSee*(.6+.5*t)*.85;float d=length(vW-cameraPosition-ab*t);if(t<.88&&d<R&&vW.y<uEye.y+.45){float n=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);if(n<smoothstep(R,R*.55,d)*smoothstep(.88,.75,t))discard;}}}{
#ifdef SWAY
const float NF0=1.35,NF1=.7;
#else
const float NF0=.36,NF1=.16;
#endif
float dc=length(vW-cameraPosition);if(dc<NF0){vec2 pq=floor(gl_FragCoord.xy);float n2=fract(52.9829189*fract(dot(pq,vec2(.06711056,.00583715))));if(n2<smoothstep(NF0,NF1,dc)*uSee)discard;}}
#endif
#ifdef EMPRESS
if(uCut>0.&&vLy<uCut)discard;
if(vSl>.5)discard;// in the studio the long sleeves give way to modelled arms
#endif
#ifdef CUTW
if(dot(vec4(vW,1.),uCutP)<0.)discard;
#endif
vec3 V=uCam-vW;float dist=length(V);V/=max(dist,.001);
vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,V)<0.)N=-N;
vec3 Ng=N;
#if KIND==0||KIND==3||KIND==9
vec3 sm=normalize(vN+1e-5);if(dot(sm,N)<0.)sm=-sm;N=normalize(mix(N,sm,.88));
#endif
#if KIND==1
float nr=exp(-dist*.05);N=normalize(N+nr*vec3(n3(vW*.9)-.5+.35*(n3(vW*5.)-.5),0.,n3(vW*.9+31.)-.5+.35*(n3(vW*5.+17.)-.5))*.75);
#endif

#if KIND==1
if(inKnoll(vW))discard;// no ground inside the mine's knoll
if(islD(vW.xz)>0.&&vW.x<45.)discard;// nor beyond the island's coast: the sea runs underneath
#endif
float cov=covered(vW);
#ifdef NOSNOW
cov=1.;
#endif
vec3 a=vec3(.5),e=vec3(0.);float spec=0.;vec3 spc=vec3(0.);
#if KIND==0
#ifdef ANDINH
if(cut(vW)>0.)discard;
#endif
vec3 raw=texture2D(map,vU).rgb;
#ifdef ALPHA
if(texture2D(map,vU).a<.5)discard;
#endif
vec2 gx=dFdx(vU),gy=dFdy(vU);vec3 sx=dFdx(vW),sy=dFdy(vW);if(dist<34.){const vec3 lw=vec3(.3,.6,.1);float h0=dot(raw,lw),hx=dot(textureGrad(map,vU+gx,gx,gy).rgb,lw)-h0,hy=dot(textureGrad(map,vU+gy,gx,gy).rgb,lw)-h0;vec3 r1=cross(sy,N),r2=cross(N,sx);float dt=dot(sx,r1);
float k=BUMP*exp(-dist*.02)*smoothstep(34.,24.,dist);vec3 gr=sign(dt)*(hx*r1+hy*r2)*k;N=normalize(abs(dt)*N-gr*smoothstep(0.,1e-9,abs(dt)));}a=pow(raw,vec3(2.2));
#ifdef GAIN
a*=GAIN;
#endif
#ifdef EMPRESS
{float l=dot(a,vec3(.3,.6,.1));float dm=uBallet*step(vLy,1.5)*smoothstep(.07,.025,l);a=mix(a,vec3(.03,.028,.032)*(.6+l*8.),dm);}
#endif
#ifdef GOAT
{float pb=smoothstep(.42,.6,n3(vec3(vU*vec2(5.,8.),2.))),sh=.7+.6*n3(vec3(vU*90.,1.));a=mix(vec3(.03,.022,.018),vec3(.6,.52,.4),pb)*sh*(.55+.6*min(2.,dot(a,vec3(.3,.6,.1))/.05));}
#endif
#ifdef PALE
a=vec3(.88,.86,.82)*(.3+.7*smoothstep(0.,.18,dot(a,vec3(.3,.6,.1))));
#endif
#ifdef EMIT
e+=a*EMIT;
#endif
#ifdef NEONL
{float nl=dot(a,vec3(.3,.6,.1));
#ifdef NEONR
float tube=smoothstep(.02,.09,a.r-max(a.g,a.b));e+=(a+vec3(.25,.04,.03)*tube)*NEONL*(.1+.9*uNight)*tube;
#else
e+=a*NEONL*(.15+.85*uNight)*smoothstep(.06,.28,nl);
#endif
}
#endif
#ifndef PALACE
if(dist<9.)a*=1.+(n3(vW*38.)-.5)*.3*exp(-dist*.4);
#else
if(dist<32.)a*=1.+((n3(vW*7.)-.5)*.4+(n3(vW*26.)-.5)*.45)*exp(-dist*.09)*smoothstep(32.,22.,dist);
#endif
#ifdef PALACE
float lum=dot(raw,vec3(.3,.6,.1));
float dome=smoothstep(.24,.42,raw.r-raw.b)*smoothstep(24.,28.,vW.y);
e=a*vec3(3.4,2.1,.7)*dome*(1.1+.1*sin(uT*.8));
#endif
#endif
#if KIND==1
{vec3 t=texture2D(tSand,vW.xz/3.4).rgb;a=vec3(.16,.13,.1)*mix(vec3(1.),t/vec3(.763,.586,.377),.75)*(.85+.3*n3(vW*.4));vec3 nm=texture2D(tSandN,vW.xz/3.4).xyz*2.-1.;N=normalize(N+vec3(nm.x,0.,-nm.y)*.5*exp(-dist*.05));}
#endif
#if KIND==2
vec2 q=abs(N.y)>.6?vW.xz:vec2(vW.x+vW.z,vW.y);q*=vec2(.9,1.7);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);
a=vec3(.2,.165,.12)*(.75+.35*n3(vW*3.))*mix(1.,dot(atl(tAtl2,vW.xz/2.,10.),vec3(.3,.59,.11))/.625,.6)*(.8+.4*h3(vec3(floor(q),1.)))*(1.-.6*smoothstep(.46,.49,max(f.x,f.y)));
{vec3 P=vW*17.;float n0=n3(P)+.5*n3(P*3.);N=normalize(N-.55*vec3(n3(P+vec3(.3,0,0))+.5*n3(P*3.+vec3(.9,0,0))-n0,n3(P+vec3(0,.3,0))+.5*n3(P*3.+vec3(0,.9,0))-n0,n3(P+vec3(0,0,.3))+.5*n3(P*3.+vec3(0,0,.9))-n0)*exp(-dist*.06));}
#endif
#if KIND==3
a=vC*(.72+.56*n3(vW*vec3(70.,9.,70.)));if(vC.r>1.)e=vC;
#ifdef PAT
if(vP>.5&&vC.r<=1.)a=patt(vC,vP,N);
#ifndef NOAUTO
// no plain surface: where nothing else was asked for, a grain chosen by what the colour suggests (plaster, wood, iron, paint), fading out with distance
else if(vC.r<=1.&&vC.g<=1.&&vC.b<=1.&&dist<46.){vec3 an=abs(N);vec2 uv=an.y>max(an.x,an.z)?vW.xz:(an.x>an.z?vW.zy:vW.xy);float k=smoothstep(46.,12.,dist);float l=lu(vC),sat=max(vC.r,max(vC.g,vC.b))-min(vC.r,min(vC.g,vC.b));vec3 d;
 if(l>.3&&sat<.2)d=dtl(7.,uv/2.2,vec3(.517,.396,.281),.42*k)*dtl(10.,uv/3.3+.37,vec3(.63,.626,.615),.3*k);
 else if(vC.r>vC.g&&vC.g>=vC.b&&sat>.05&&l<.3&&l>.035)d=dtl(0.,(an.y>.5?uv:vec2(uv.x*.35,uv.y*1.6))/1.5,vec3(.238,.175,.156),.6*k);
 else if(l<.06)d=dtl(10.,uv/1.1,vec3(.63,.626,.615),.4*k);
 else d=dtl(2.,uv/2.6,vec3(.826,.674,.379),.32*k)*dtl(10.,uv/4.1,vec3(.63,.626,.615),.2*k);
 a*=d*(.92+.16*n3(vW*.35));}
#endif
#endif
#ifdef SAND
{float sw=smoothstep(.45,.8,N.y);vec3 an=abs(N);vec2 uv=an.x>an.z?vW.zy:vW.xy;vec3 cl=vC*mix(vec3(1.),atl(tAtl2,uv/vec2(6.,4.),12.)/vec3(.453,.414,.344),.9);// the rock below: layered cliff
 vec3 t=texture2D(tSand,vW.xz/3.).rgb,sd=vC*mix(vec3(1.),t/vec3(.763,.586,.377),.7)*1.1;a=mix(cl,sd,sw);// blended, so faces near the threshold don't flicker between sand and rock
 if(sw>.01){vec3 nm=texture2D(tSandN,vW.xz/3.).xyz*2.-1.;N=normalize(N+vec3(nm.x,0.,-nm.y)*.45*sw*exp(-dist*.05));}}
#endif
#ifdef BARK
{float l=dot(vC,vec3(.3,.59,.11));if(vC.r>vC.g&&vC.g>vC.b&&l<.15&&vC.r<1.){vec3 an=abs(N);vec2 uv=an.y>max(an.x,an.z)?vW.xz:(an.x>an.z?vW.zy:vW.xy);a=vC*mix(vec3(1.),texture2D(tBark,uv*vec2(1.6,.9)).rgb/vec3(.131,.107,.083),.85);}}
#endif
#ifdef ICEF
{vec3 t=texture2D(tIceF,vW.xz/4.).rgb;a=vC*mix(vec3(1.),t/vec3(.664,.74,.742),.8);spec=max(spec,1.1);}
#endif
#ifdef RUST
{vec3 an=abs(N);vec2 uv=an.y>max(an.x,an.z)?vW.xz:(an.x>an.z?vW.zy:vW.xy);vec3 tc=atl(tAtl2,uv/1.1,11.);float rs=smoothstep(.12,.3,tc.r-tc.b);a=mix(tc*vec3(.55,.62,.6)*RUST,tc*vec3(.42,.3,.24)*RUST,rs)*(.85+.3*n3(vW*7.));}
#endif
#ifdef NEON
e=vC*uOn+vec3(.03,.012,.012);
#endif
#endif
#if KIND==4
float ed=abs(vU.x-.5)*2.;a=vec3(.25,.011,.018)*(.75+.5*n3(vW*30.));
a=mix(a,vec3(.5,.29,.08),smoothstep(.79,.8,ed)*smoothstep(.87,.86,ed));
#endif
#if KIND==5
vec2 k=floor(vec2(vW.x+vW.z,vW.x-vW.z)*.85);a=mix(vec3(.018,.012,.014),vec3(.42,.37,.31),mod(k.x+k.y,2.));spec=.5;
#ifdef HALL
{vec2 h=vW.xz*.95;vec2 hi=floor(h),hf=fract(h);float vein=pow(1.-abs(n3(vec3(vW.xz*1.7,2.)+n3(vec3(vW.xz*5.,4.))*.9)*2.-1.),9.);float o=mod(hi.x+hi.y,2.);vec3 mt=atl(tAtl,vW.xz/1.9+o*.37,0.);float ml=pow(dot(mt,vec3(.3,.59,.11))/.617,2.4);a=mix(vec3(.013,.017,.016)*(1.4-ml*.5)+vec3(.03,.035,.03)*(1.-ml),vec3(.2,.16,.105)*ml,o);a*=.55+.45*step(.012,min(min(hf.x,1.-hf.x),min(hf.y,1.-hf.y)));spec=.9;N=normalize(N+vec3(n3(vW*6.)-.5,0.,n3(vW*6.+20.)-.5)*.035);}
#endif
#ifdef WOOD
{float pl=vW.x*3.2,id=floor(pl);a=vec3(.075,.04,.022)*mix(vec3(1.),atl(tAtl,vW.zx/1.6,1.)/vec3(.19,.157,.157),.8)*(.8+.3*n3(vec3(id,vW.z*.6,1.)));a*=.55+.45*smoothstep(0.,.04,min(fract(pl),1.-fract(pl)));spec=.7;}
#endif
#ifdef TATAMI
{vec2 m=vec2((vW.x+80.)/.9,(vW.z+80.)/1.8),f=fract(m);float bord=step(min(f.x,1.-f.x),.04)+step(min(f.y,1.-f.y),.02);a=mix(vec3(.3,.27,.14)*(.82+.12*sin(vW.z*150.)+.18*n3(vW*20.)),vec3(.025,.03,.025),min(bord,1.));spec=.12;}
#endif
#ifdef STONE
{vec2 g=vW.xz*1.1;vec2 f=fract(g);float j=step(min(min(f.x,1.-f.x),min(f.y,1.-f.y)),.018);a=vec3(.032,.033,.031)*(.7+.6*n3(vec3(floor(g),3.)))*(.8+.4*n3(vW*7.))*(1.-.6*j);spec=1.3;}
#endif
#ifdef WALL
{float y=vW.y-.55;a=vC*(.8+.3*n3(vW*1.3)+.12*n3(vW*9.));float dado=step(y,.95);a=mix(a,vec3(.045,.024,.013)*(.8+.4*n3(vW*vec3(2.,40.,2.))),dado);a*=1.-.5*smoothstep(.03,0.,abs(y-.95));spec=.1+dado*.45;}
#endif
#ifdef CEIL
{vec2 f=fract(vW.xz/1.1);float beam=step(min(min(f.x,1.-f.x),min(f.y,1.-f.y)),.07);a=mix(vec3(.1,.075,.05),vec3(.018,.01,.006),beam);spec=.1;}
#endif
#ifdef RUG
{vec2 u=vU,cc=abs(u-.5);float bd=max(cc.x,cc.y);float band=step(.42,bd)*step(bd,.47)+step(.36,bd)*step(bd,.38);float rr=length((u-.5)*vec2(1.,1.6));float med=step(rr,.16+.04*sin(atan(u.y-.5,u.x-.5)*8.));vec2 g=fract(u*vec2(9.,13.))-.5;float mot=step(abs(g.x)+abs(g.y),.28);
a=mix(vec3(.24,.025,.02),vec3(.02,.03,.08),mot*.8);a=mix(a,vec3(.42,.33,.2),band);a=mix(a,vec3(.02,.035,.09),step(.47,bd));a=mix(a,vec3(.45,.3,.12),med);a=mix(a,vec3(.25,.04,.02),med*step(rr,.07));a*=.7+.2*n3(vec3(u*7.,3.));a*=mix(1.,dot(atl(tAtl2,vW.xz/1.1,4.),vec3(.3,.59,.11))/.64,.75);spec=0.;}
#endif
#ifdef SCROLL
{vec2 u=vU;a=vec3(.42,.38,.29)*(.85+.2*n3(vW*12.));float x=abs(u.x-.5),tr=step(x,.012)*step(.12,u.y)*step(u.y,.86);for(int i=0;i<5;i++){float y=.28+float(i)*.12;tr=max(tr,step(abs(u.y-y),.022+.02*n3(vec3(u*30.,float(i))))*step(x,.06+.2*(1.-float(i)/5.)*(.6+.6*n3(vec3(u.x*9.,y*5.,2.)))));}
a=mix(a,vec3(.015),tr);a=mix(a,vec3(.05,.03,.02),step(.94,u.y)+step(u.y,.05));spec=0.;}
#endif
#ifdef TILES
vec2 g=vW.xz*2.4,gi=floor(g),gf=fract(g)-.5;float rd=length(gf),an_=atan(gf.y,gf.x);float star=step(rd,.27+.1*cos(an_*8.)),ring_=step(abs(rd-.42),.035),cr=step(.61,length(abs(gf)-.0)+.02);
a=mix(vec3(.30,.25,.17),vec3(.02,.085,.075),star);a=mix(a,vec3(.26,.045,.025),step(rd,.1+.03*cos(an_*4.)));a=mix(a,vec3(.03,.06,.06),ring_);a=mix(a,vec3(.33,.17,.05),cr);a*=.65+.6*n3(vW*9.)*n3(vW*31.+5.)+.15;a*=step(max(abs(gf.x),abs(gf.y)),.485)*.7+.3;spec=.35;
#endif
#endif
#if KIND==6
a=vec3(.3,.007,.011)*(.55+.45*pow(1.-abs(dot(N,V)),1.5)+.4*N.z*N.z);
#endif
#if KIND==7
{vec2 p=vW.xz;float fl=exp(-dist*.018),e=.12;
#ifdef POOL
#define SEAH(q) (n3(vec3((q)*2.2,uT*.3))*.05+n3(vec3((q)*6.+uT*.1,uT*.4))*.02)
#else
#define SEAH(q) (n3(vec3((q)*.35+vec2(uT*.12,0.),uT*.18))*.5+n3(vec3((q)*1.3+vec2(uT*.3,0.),uT*.3))*.16*fl+n3(vec3((q)*4.4,uT*.7))*.045*fl)
#endif
float h=SEAH(p);vec2 g=vec2(SEAH(p+vec2(e,0.))-h,SEAH(p+vec2(0.,e))-h)/e;N=normalize(vec3(-g.x,1.,-g.y));a=vec3(.002,.011,.012)+uAmb*.0;spec=1.6;}
#endif
#if KIND==9
a=pow(texture2D(map,vU).rgb,vec3(2.2));spec=.18;
#endif
#if KIND==12
{
#ifdef STAINED
{vec2 q=vec2(vW.x+vW.z,vW.y)*2.7;vec2 c=floor(q),f=fract(q);float r=h3(vec3(c,3.)),sp=h3(vec3(c,7.));vec2 o=f-.5;
vec2 rc=vec2(vW.z-.6,vW.y-3.4);float rr=length(rc),ang=atan(rc.y,rc.x);float inRose=step(rr,1.9);
float petal=abs(fract(ang*12./6.2832)-.5);float rlead=max(smoothstep(.05,.0,abs(rr-1.9)),max(smoothstep(.04,0.,abs(rr-.55)),smoothstep(.03,0.,petal-.0)*step(.55,rr)));
float rk=h3(vec3(floor(ang*12./6.2832),floor(rr*2.2),11.));r=mix(r,rk,inRose);
vec3 pal=r<.22?vec3(.55,.06,.07):r<.42?vec3(.07,.14,.5):r<.6?vec3(.62,.38,.06):r<.74?vec3(.06,.33,.2):r<.88?vec3(.32,.07,.4):vec3(.6,.52,.36);
float lead=mix(smoothstep(.43,.48,max(abs(o.x),abs(o.y)))+smoothstep(.035,.0,abs(o.x+o.y*(sp-.5)*1.6))*.85,rlead,inRose);lead=clamp(lead,0.,1.);
float grad=.8+.35*(1.-length(o));a=vec3(.012,.009,.007);e=pal*(1.-lead)*grad*(.85+.4*n3(vec3(q*3.,1.)))*mix(.6,.42,uNight)*(1.+uFlash*3.);e=mix(vec3(dot(e,vec3(.33))),e,.82);spec=.35;}
#elif defined(LATTICE)
vec2 q=vec2(vW.x+vW.z,vW.y)*2.2,g=fract(q)-.5;float d1=max(abs(g.x),abs(g.y)),d2=max(abs(g.x+g.y),abs(g.x-g.y))*.7071,st=min(d1,d2);float op=smoothstep(.33,.3,st)*smoothstep(.04,.07,abs(st-.17));
a=vec3(.045,.022,.01);e=op*mix(vec3(1.,.48,.13)*1.3,vec3(.95,.82,.6)*1.5,(1.-uNight)*.6)*(.8+.25*n3(vec3(q*.25,uT*.4)));spec=.2;
#else
a=vec3(0.);
#ifdef OUTCUBE
e=textureCube(uOut,-V).rgb*.9;
#else
e=outside(-V)*.95;
#endif
spec=.45;
#endif
}
#endif
#if KIND==10
{vec4 t=texture2D(map,vU);if(t.a<.5)discard;a=pow(t.rgb,vec3(2.2));float l=dot(t.rgb,vec3(.3,.6,.1));float fl=.8+.2*step(.2,sin(uT*11.+vW.y*.7)*sin(uT*5.3));fl*=1.-.85*step(.94,fract(uT*.07+vW.y*.02))*step(.5,sin(uT*31.));e=uGlow*smoothstep(.22,.62,l)*uLamp*fl;spec=.25;}
#endif
#if KIND==8
{vec3 raw=texture2D(map,vU).rgb;a=pow(raw,vec3(2.2))*1.1;float vert=1.-smoothstep(.15,.4,abs(N.y));vec2 hd=normalize(vec2(-N.z,N.x)+1e-5);vec2 fc=vec2(dot(vW.xz,hd)*.42,vW.y*.4);vec2 cid=floor(fc),fq=fract(fc);
float on=step(.58,h3(vec3(cid,floor(dot(vW.xz,vec2(.013,.017)))+7.)))*step(.18,fq.x)*step(fq.x,.82)*step(.28,fq.y)*step(fq.y,.78);float hue=h3(vec3(cid,3.));vec3 lc=hue<.72?vec3(1.,.66,.28):hue<.9?vec3(.75,.85,1.):vec3(1.,.3,.45);
e=lc*on*vert*uLamp*smoothstep(2.,12.,vW.y)*(.8+.6*h3(vec3(cid,9.)))*1.7;e+=vec3(1.,.08,.04)*step(.985,h3(vec3(floor(vW.xz*.25),1.)))*step(.9,N.y)*uLamp*smoothstep(60.,120.,vW.y)*3.;a*=mix(1.,.35,uLamp);}
#endif
float w=0.;
#if KIND<3||defined(SNOWY)
if(N.y>.28&&cov<.99)w=smoothstep(.5,.78,N.y+(n3(vW*1.7)-.5)*.42)*(1.-cov);
#if KIND==1
w=smoothstep(-.34,-.12,vW.y+(n3(vW*.6)-.5)*.3);if(vW.x<31.5)w=1.;
#endif
#ifdef PALACE
w*=1.-.75*dome;
#endif
if(w>.003){vec2 sq=vW.xz;vec3 t1=texture2D(tSnow,sq/2.4).rgb,t2=texture2D(tCrust,sq/6.5+.37).rgb;float d1=dot(t1,vec3(.3,.59,.11))/.671,d2=dot(t2,vec3(.3,.59,.11))/.726;
// packed snow and wind crust from photographs, under the scene's own cold palette; its relief tilts the light
vec3 sn=vec3(.6,.59,.63)*(.84+.16*n3(vW*.35)+.08*n3(vW*4.))*mix(1.,d1,.6)*mix(1.,d2,.4)*mix(vec3(1.),t1/vec3(.608,.683,.778),.15);
{vec3 nm=texture2D(tSnowN,sq/2.4).xyz*2.-1.;N=normalize(N+vec3(nm.x,0.,-nm.y)*w*.6*exp(-dist*.06));}
a=mix(a,sn,w*.94);
#if KIND==1
{// under the firs the snow thins to needles and moss; out in the open it is trodden in places, stones showing through
 float cl=0.;vec3 CL[5]=vec3[5](vec3(-128.,-38.,10.),vec3(-140.,22.,9.),vec3(-112.,-62.,9.),vec3(-146.,-70.,10.),vec3(-118.,30.,8.));
 for(int i=0;i<5;i++)cl=max(cl,smoothstep(CL[i].z,CL[i].z*.4,length(vW.xz-CL[i].xy)));
 float band=clamp(smoothstep(-150.,-168.,vW.x)+smoothstep(84.,98.,abs(vW.z)),0.,1.);
 float pn=n3(vec3(vW.xz*.16,11.))+.35*n3(vec3(vW.xz*.8,12.));float bare=clamp(max(cl,band)*smoothstep(.5,.72,pn+.3*cl),0.,1.)*w;
 vec3 ff=gnd(vW.xz/2.3,0.),ft=gnd(vW.xz/2.6,1.);vec3 fl=mix(ff,ft*vec3(.7,.66,.62),smoothstep(.45,.6,n3(vec3(vW.xz*.05,13.))))*vec3(.62,.62,.66);
 float tr=smoothstep(.56,.72,n3(vec3(vW.xz*.06,21.)))*w*(1.-bare);vec3 tp=gnd(vW.xz/2.8,2.);a=mix(a,a*mix(vec3(1.),tp/vec3(.809,.816,.813),.9),tr*.85);
 a=mix(a,fl,bare*.92);spec*=1.-bare;}
#endif
float ice=smoothstep(.56,.7,n3(vec3(vW.xz*.11,9.)))*w*(1.-cov);spec=max(spec,w*.14+ice*1.35);N=normalize(mix(N,vec3(0.,1.,0.),ice*.85));a=mix(a,texture2D(tIceG,sq/3.2).rgb*vec3(.4,.45,.5),ice*.8);}
#if KIND<3
float wet=0.;if(N.y>.55&&cov<.5){wet=road(vW);if(wet>0.){float pud=smoothstep(.42,.6,n3(vec3(vW.xz*.55,7.)));a=mix(a,vec3(.022,.021,.021)*(.6+.8*n3(vW*24.)),wet);w*=1.-wet;
N=normalize(mix(N,vec3((n3(vW*vec3(13.,1.,13.))-.5)*.16*(1.-pud*.85),1.,(n3(vW*vec3(13.,1.,13.)+40.)-.5)*.16*(1.-pud*.85)),wet));spec=wet*(.35+1.1*pud);}}
#endif
#endif
float sky=smoothstep(-.3,1.,N.y);
#if KIND==0
vec3 bounce=uAmb*(1.-uNight)*vec3(1.25,1.05,.85);
#else
vec3 bounce=vec3(0.);
#endif
vec3 I=(uAmb*(.3+.7*sky)+bounce+uFlash*vec3(.22,.21,.32)*(.25+.75*sky))*(1.-cov*.6)+vec3(.02,.015,.03)+cov*vec3(.022,.013,.008)+cov*vec3(.016,.011,.007)*(.4+.6*uNight)+cov*(1.-uNight)*vec3(.05,.055,.06)*step(vW.x,-46.);
#if KIND==0||KIND==3||KIND==9
I+=vec3(.05,.04,.033)*(1.-smoothstep(.12,.55,dot(I,vec3(.33))));
#endif
if(vW.y<-.6&&vW.y>-5.&&vW.x<7.&&vW.x>2.&&abs(vW.z)<19.){float open=smoothstep(3.,7.,vW.x);I+=vec3(.012,.03,.036)*(open*.6+.4)*max(N.x*.7+.35,0.);
vec3 cq=vec3(vW.x*1.3+vW.y,vW.z*1.1,uT*.28);float cs=1.-abs(n3(cq)*2.-1.);cs*=1.-abs(n3(cq*1.7+9.)*2.-1.);I+=vec3(.75,.62,.3)*pow(cs,4.)*.22*smoothstep(-3.9,-1.2,vW.y)*max(N.x,-N.y);}
float an0=ign(gl_FragCoord.xy+fract(uT)*61.)*6.283;float sunL=0.;if(uSC.x>.01){float nl=max(dot(N,uSun),0.)*step(0.,dot(Ng,uSun));
#ifdef NOSUN
nl=0.;
#endif
if(nl>0.){float sh=sunSoft(vW+Ng*.07,an0);sunL=sh*smoothstep(0.,.25,nl);I+=uSC*nl*sh*mix(vec3(1.),vec3(1.06,1.,.92),w);spc+=uSC*sh*pow(max(dot(N,normalize(uSun+V)),0.),60.)*.8;}}
// snow in shade takes the blue of the sky, snow in sun the gold of the low sun, as in the winter photographs
I+=w*(1.-uNight)*(1.-sunL)*vec3(.03,.06,.12)*(.5+.5*step(.01,uSC.x));
float an=ign(gl_FragCoord.xy+fract(uT)*61.)*6.283;vec3 off=vW+N*(.05+dist*.0012);
{vec3 l=SP[0].xyz-vW;float d2=dot(l,l);vec3 ln=l*inversesqrt(d2);float nl=dot(N,ln);nl=max(nl,0.);float b=SP[0].w/(1.+d2);if(b>.0015&&nl>0.){float sh=soft0(off,an);I+=SC[0]*b*nl*sh;spc+=SC[0]*b*sh*pow(max(dot(N,normalize(ln+V)),0.),36.)*(1.+2.*step(.3,spec));}}
{vec3 l=SP[1].xyz-vW;float d2=dot(l,l);vec3 ln=l*inversesqrt(d2);float nl=dot(N,ln);nl=max(nl,0.);float b=SP[1].w/(1.+d2);if(b>.0015&&nl>0.){float sh=soft1(off,an);I+=SC[1]*b*nl*sh;spc+=SC[1]*b*sh*pow(max(dot(N,normalize(ln+V)),0.),36.)*(1.+2.*step(.3,spec));}}
{vec3 l=SP[2].xyz-vW;float d2=dot(l,l);vec3 ln=l*inversesqrt(d2);float nl=dot(N,ln);nl=max(nl,0.);float b=SP[2].w/(1.+d2);if(b>.0015&&nl>0.){float sh=soft2(off,an);I+=SC[2]*b*nl*sh;spc+=SC[2]*b*sh*pow(max(dot(N,normalize(ln+V)),0.),36.)*(1.+2.*step(.3,spec));}}
{vec3 l=SP[3].xyz-vW;float d2=dot(l,l);vec3 ln=l*inversesqrt(d2);float nl=dot(N,ln);nl=max(nl,0.);float b=SP[3].w/(1.+d2);if(b>.0015&&nl>0.&&vW.z<48.3){float sh=soft3(off,an);I+=SC[3]*b*nl*sh;spc+=SC[3]*b*sh*pow(max(dot(N,normalize(ln+V)),0.),36.)*(1.+2.*step(.3,spec));}}
{vec3 l=SP[4].xyz-vW;float d2=dot(l,l);vec3 ln=l*inversesqrt(d2);float nl=dot(N,ln);nl=max(nl,0.);float b=SP[4].w/(1.+d2);if(b>.0015&&nl>0.){float sh=soft4(off,an);I+=SC[4]*b*nl*sh;spc+=SC[4]*b*sh*pow(max(dot(N,normalize(ln+V)),0.),36.)*(1.+2.*step(.3,spec));}}
{vec3 l=SP[5].xyz-vW;float d2=dot(l,l);vec3 ln=l*inversesqrt(d2);float nl=dot(N,ln);nl=max(nl,0.);float b=SP[5].w/(1.+d2);if(b>.0015&&nl>0.){float sh=soft5(off,an);I+=SC[5]*b*nl*sh;spc+=SC[5]*b*sh*pow(max(dot(N,normalize(ln+V)),0.),36.)*(1.+2.*step(.3,spec));}}
for(int i=0;i<NL;i++){vec3 l=L[i].xyz-vW;float d2=dot(l,l);l*=inversesqrt(d2+.001);
float b=L[i].w/(1.+d2);I+=LC[i]*b*(.1+.9*max(dot(N,l),0.));vec3 H=normalize(l+V);spc+=LC[i]*b*(pow(max(dot(N,H),0.),36.)+3.*step(.3,spec)*pow(max(dot(N,normalize(H*vec3(1.,.55,1.))),0.),90.));}
#if KIND==3
if(vC.r>1.)I=vec3(0.);
#endif
#if KIND==3
spec=.12;
#endif
#if KIND==6
spec=.06;
#endif
float glow=1.;
#ifdef PALACE
glow=.06+.94*uLamp;
#endif
#if KIND==7
{vec3 rf=reflect(-V,N);rf.y=abs(rf.y);float fr=.04+.96*pow(1.-max(dot(N,V),0.),4.);
#ifdef POOL
e+=vec3(.0,.075,.2)*(.55+1.1*n3(vW*3.+uT*.2))+vec3(.02,.05,.08)*fr;a=vec3(.001,.012,.04);
#else
vec3 sk=dusk(rf,uT);e+=sk*fr+uAmb*vec3(.12,.34,.32);
float sh=smoothstep(39.5,34.,vW.x+1.6*sin(vW.z*.11+uT*.25)+n3(vec3(vW.xz*.5,uT*.25))*3.);float fm=smoothstep(.55,.72,n3(vec3(vW.x*1.4-uT*.35,vW.z*.7,uT*.12))*.6+n3(vec3(vW.xz*5.,uT*.3))*.45)*sh;a=mix(a,vec3(.7),fm);spec*=1.-fm;
#endif
}
#endif
vec3 c=a*I+e*glow+spc*spec*(1.-w);
#if KIND<3
if(wet>0.){vec3 rf=reflect(-V,N);rf.y=abs(rf.y);float fr=.06+.94*pow(1.-max(dot(N,V),0.),4.);c+=dusk(rf,uT)*fr*wet*.75;}
#endif
float sp=w<.01?0.:step(.9975,h3(floor(vW*28.)+floor(V*9.)))*w*exp(-dist*.13);c+=sp*.35;
float gm=exp(-max(vW.y+.6,0.)*mix(.45,.3,uMist))*(1.-cov);float T=exp(-dist*(mix(.0072,.0115,uNight)+gm*mix(.016,.024,uNight)*(1.+uMist*2.6)));vec3 fog=mix(haze(-V.xz)*mix(.27,.24,uNight),vec3(.004,.005,.007),cov);
/* morning and evening mist: low, and lit from inside by the sun when you look toward it */
{float sg=max(dot(-V,normalize(uSun)),0.);fog+=uSC*(pow(sg,6.)*.07+pow(sg,40.)*.12)*uMist*(1.-cov)*smoothstep(-.05,.05,uSun.y);fog=mix(fog,fog*vec3(.92,.96,1.08)+vec3(.012,.014,.02),uMist*uNight*.6);}

#if KIND==8
T=mix(.62,.9,uNight);
#endif
c=mix(fog,c,T);
c=film(c);
gl_FragColor=vec4(c,1.);}`;
export function mat(kind,def={},uni={}){if(kind===3&&def.VC&&!def.PAT)def={...def,PAT:1};return new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,defines:{KIND:kind,NL,...(def.PALACE?{BUMP:'.11'}:{}),...def},uniforms:{...U,...uni},side:T.DoubleSide})}
export const skyMat=()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
fragmentShader:`varying vec3 d;uniform float uT;uniform vec3 uCam,uMoon;`+COVER+SHADOW+`
float pine(float a,float n,float hh,float sd){float x=a*n,k=floor(x),f=fract(x)-.5;float r=h3(vec3(k,sd,2.)),ht=hh*(.45+.75*r);f+=(h3(vec3(k,sd,5.))-.5)*.3;float y=1.-abs(f)*2.1/(.65+.5*r);y-=.11*fract(y*6.5+r)*smoothstep(.0,.2,y);y+=.03*sin(abs(f)*90.+k)*(1.-y);return ht*max(y,0.);}// spruce tiers and ragged needles instead of a clean triangle
void main(){vec3 D=normalize(d);vec3 c=dusk(D,uT)*(1.+uFlash*6.)+uFlash*vec3(.05,.045,.08);
float st=h3(floor(D*210.));c+=uNight*vec3(.7,.75,.8)*step(.9988,st)*smoothstep(.2,.6,D.y);{vec3 N=normalize(vec3(.42,.26,.87));float b=dot(D,N);vec3 Q=D*6.;float nn=n3(Q)*.6+n3(Q*2.3+1.7)*.3+n3(Q*5.1+4.)*.15;float band=exp(-b*b/.02)*smoothstep(.02,.3,D.y);float dust=smoothstep(.5,.78,n3(Q*1.9+3.))*exp(-b*b/.004);vec3 mw=mix(vec3(.5,.3,.68),vec3(1.,.5,.32),smoothstep(.35,.75,nn))*nn*nn*1.6;c+=uNight*band*(mw*.32-dust*.06*vec3(1.,.9,.8));c+=uNight*band*vec3(.95,.9,1.)*step(.9935,h3(floor(D*430.)))*.9;}
vec3 m=normalize(uMoon);float k=dot(D,m);float lo=1.-smoothstep(.06,.5,m.y);float mv=clamp(uNight+uDusk*.8,0.,1.)*smoothstep(-.03,.02,m.y);float rr=mix(.99945,.99915,lo);vec3 mc=mix(vec3(.8,.72,.5),vec3(1.05,.34,.07),lo);float disc=smoothstep(rr,rr+.0001,k);c=mix(c,c*.3,disc*mv);c+=mv*mc*disc*(.65+.45*n3(D*45.));c+=mv*mix(vec3(.05,.06,.07),vec3(.2,.07,.02),lo)*pow(max(k,0.),mix(90.,36.,lo));
c+=vec3(1.,.42,.2)*uLamp*.05*exp(-max(D.y,0.)*22.)*exp(-pow(atan(D.z,D.x)+.03,2.)*2.)*step(0.,D.x);
float a=atan(D.z,D.x);float eastw=smoothstep(.15,-.15,D.x);float jag=(h3(floor(vec3(a*900.,D.y*420.,1.)))-.5)*.012;
float t1=max(pine(a,26.,.1,1.),pine(a+.7,41.,.075,2.))*eastw+.012*eastw+.02*eastw*n3(vec3(a*4.,0.,3.))-.02*(1.-eastw);float t2=max(pine(a+.3,15.,.15,3.)*step(.4,h3(vec3(floor((a+.3)*15.),7.,7.)))*eastw,.012*eastw-.02*(1.-eastw));
c=mix(c,dusk(vec3(D.x,.05,D.z),uT)*mix(.3,.1,uNight),smoothstep(.004,-.004,D.y-t1-jag));c=mix(c,vec3(.0012,.002,.002)+uAmb*.12,smoothstep(.004,-.004,D.y-t2-jag*1.5));
gl_FragColor=vec4(film(c),1.);}`});
export const flakeMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uPx:{value:1}},
vertexShader:`uniform float uT,uPx;uniform vec3 uCam;varying float vA;`+COVER+`void main(){vec3 s=vec3(34.,22.,34.);
vec3 p=position*s+vec3(sin(uT*.3+position.y*40.)*.6+uT*.25,-uT*(.55+.5*fract(position.x*91.)),cos(uT*.23+position.x*50.)*.6);
p=uCam+mod(p-uCam,s)-s*.5;vA=1.-covered(p);if(p.y<-.15)vA=0.;if(p.y<-.1&&bx(p,vec3(6.8,-4.1,-18.4),vec3(17.,0.,18.4))<.5)vA=0.;
vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=vA*uPx*(14.+14.*fract(position.z*57.))/max(-v.z,.6);}`,
fragmentShader:`varying float vA;uniform vec3 uAmb;uniform float uNight;void main(){if(vA<.5)discard;float r=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.),vec3(.8,.78,.68),uNight),smoothstep(.5,.1,r)*.6);}`});

export const waterShader={name:'BlackWater',uniforms:{uNight:{value:0},color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uT:{value:0},uMe:{value:new T.Vector4()},uC:{value:new T.Vector3()}},
vertexShader:`uniform mat4 textureMatrix;varying vec4 q;varying vec3 vW;void main(){q=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform sampler2D tDiffuse;uniform float uT;uniform float uNight;uniform vec4 uMe;uniform vec3 uC;varying vec4 q;varying vec3 vW;`+COVER+`
float hh(vec2 p){float d=distance(p,uMe.xy);return n3(vec3(p*1.5,uT*.22))*.55+n3(vec3(p*4.3+uT*.12,uT*.35))*.2+uMe.z*.28*sin(d*9.-uT*7.)*exp(-d*.7);}
void main(){vec2 p=vW.xz;float e=.06,h=hh(p);vec2 g=vec2(hh(p+vec2(e,0.))-h,hh(p+vec2(0.,e))-h)/e;vec3 V=normalize(uC-vW);
vec2 uv=q.xy/q.w+g*vec2(.03,.055);vec3 r=texture2D(tDiffuse,uv).rgb*.6+texture2D(tDiffuse,uv+g.yx*.025).rgb*.4;
float f=.12+.88*pow(1.-max(dot(normalize(vec3(-g.x*.4,1.,-g.y*.4)),V),0.),3.);
vec2 fp=p+g*.35-V.xz/max(V.y,.2)*.9;// the floor seen through the water, shifted by depth and the ripples
vec2 tq=fp/.16;vec2 tf=fract(tq);float tile=max(step(.93,tf.x),step(.93,tf.y));float ca=1.-abs(n3(vec3(fp*1.6+g*.6,uT*.32))*2.-1.);ca=pow(ca,6.)+.6*pow(1.-abs(n3(vec3(fp*3.1-g*.4,uT*.41+3.))*2.-1.),8.);
float st=0.;if(fp.x>15.&&fp.x<16.5&&fp.y>13.3&&fp.y<14.8){float k=floor((14.8-fp.y)/.29);st=(1.-smoothstep(.0,.05,fract((14.8-fp.y)/.29)))*.9*exp(-k*.35)+exp(-k*.5)*.35;}// the stair going down under the water
vec3 day=vec3(.05,.36,.34)*(1.-tile*.25)+vec3(.55,.75,.62)*ca*.5+vec3(.5,.62,.55)*st;vec3 nite=vec3(.0,.13,.07)*(1.-tile*.3)*(.8+.4*ca)+vec3(.05,.35,.18)*ca*.25+vec3(.06,.3,.16)*st;
vec3 body=mix(day,nite,uNight);gl_FragColor=vec4(mix(body,r,f*(.55+.45*uNight))+r*.08,1.);}`};

// the print: glow around every lamp, warm at its edge like film
export const depthMat=()=>new T.ShaderMaterial({side:T.DoubleSide,colorWrite:false,vertexShader:`varying vec3 vW;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`varying vec3 vW;`+COVER+CUT+`void main(){if(cut(vW)>0.)discard;if(inKnoll(vW))discard;if(vW.x<45.&&vW.y>-2.&&islD(vW.xz)>0.)discard;gl_FragColor=vec4(1.);}`});// the knoll's ground is cut away in colour, so it must not leave depth behind either
export const shaftMat=()=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{...U,z:{value:null},t:{value:null},d:{value:new T.Vector2()},iv:{value:new T.Matrix4()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 u;uniform highp sampler2D z;uniform mat4 iv;uniform float uT;uniform vec3 uCam;`+COVER+SHADOW+`void main(){vec4 w=iv*vec4(u*2.-1.,texture2D(z,u).r*2.-1.,1.);vec3 D=w.xyz/w.w-uCam;float l=length(D);gl_FragColor=vec4(shafts(uCam,D/l,l,ign(gl_FragCoord.xy+fract(uT)*37.)),1.);}`});
export const post=()=>{const q=new T.PlaneGeometry(2,2),v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',m=(f,x)=>new T.ShaderMaterial({vertexShader:v,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 d;'+f,uniforms:{t:{value:null},d:{value:new T.Vector2()},...x},depthTest:false,depthWrite:false});
 const ao=m(`uniform sampler2D z;uniform mat4 ip,pm;uniform float uR;vec3 vp(vec2 q){float d=texture2D(z,q).r;vec4 c=ip*vec4(q*2.-1.,d*2.-1.,1.);return c.xyz/c.w;}
  void main(){float d0=texture2D(z,u).r;if(d0>.9999){gl_FragColor=vec4(1.);return;}vec3 P=vp(u),Px=vp(u+vec2(d.x,0.)),Py=vp(u+vec2(0.,d.y));vec3 N=normalize(cross(Px-P,Py-P));if(dot(N,-P)<0.)N=-N;
   float ang=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832,occ=0.;float R=uR*clamp(-P.z*.12,.35,1.6);
   for(int i=0;i<12;i++){float fi=float(i);float a=ang+fi*2.39996,r=(fi+.5)/12.;vec3 t=normalize(cross(N,abs(N.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(N,t);vec3 dir=normalize(t*cos(a)*r+b*sin(a)*r+N*(.25+.75*(1.-r)));vec3 S=P+dir*R*(.3+.7*r*r);vec4 q=pm*vec4(S,1.);vec2 uv=q.xy/q.w*.5+.5;if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)continue;float sz=vp(uv).z;float rc=smoothstep(0.,1.,R/max(abs(P.z-sz),1e-3));occ+=step(S.z+.03,sz)*rc;}
   float a=clamp(1.-occ/12.*1.25,0.,1.);a=mix(a,1.,smoothstep(45.,90.,-P.z));gl_FragColor=vec4(vec3(a),1.);}`,{z:{value:null},ip:{value:new T.Matrix4()},pm:{value:new T.Matrix4()},uR:{value:.55}});
 return{q,ao,bright:m('void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,u+vec2(i,j)*d).rgb;c/=9.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*c*smoothstep(.6,.97,l),1.);}'),
 blur:m('void main(){vec3 c=texture2D(t,u).rgb*.2;float k[4];k[0]=.18;k[1]=.12;k[2]=.07;k[3]=.03;for(int i=0;i<4;i++){vec2 o=d*(float(i)*1.7+1.4);c+=k[i]*(texture2D(t,u+o).rgb+texture2D(t,u-o).rgb);}gl_FragColor=vec4(c,1.);}'),
 mix:m('uniform sampler2D b,b2,s,ao;uniform float uT,uCine;float wn(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec2 k=u-.5;float r2=dot(k,k);vec3 c;c.r=texture2D(t,u+k*r2*.006).r;c.g=texture2D(t,u).g;c.b=texture2D(t,u-k*r2*.006).b;float oc=texture2D(ao,u).r;c=pow(pow(max(c,0.),vec3(2.2))*mix(1.,oc,.82)+texture2D(s,u).rgb*1.25,vec3(1./2.2));c=c-max(c-.74,0.)*.5;vec3 g=texture2D(b,u).rgb*(.28+.1*uCine)+texture2D(b2,u).rgb*vec3(.62,.37,.24)*(1.+.2*uCine);c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(g,0.,1.));c*=1.-r2*(.62+.9*uCine);c=mix(c,c*vec3(1.06,.96,.9)+vec3(.012,0.,.02)*(1.-c),uCine*.6);float q=dot(c,vec3(.3,.6,.1));vec2 fp=floor(gl_FragCoord.xy);float n=wn(fp+fract(uT)*vec2(911.,577.))+wn(fp+fract(uT*1.7)*vec2(313.,811.))-1.;c+=n*(.011+.021*(1.-q))*vec3(1.,.95,.9);gl_FragColor=vec4(c,1.);}',{b:{value:null},b2:{value:null},s:{value:null},ao:{value:null},uT:U.uT,uCine:U.uCine})}};

export const glassMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:'varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:`varying vec3 vW,vN;uniform vec3 uCam;uniform float uT;`+COVER+SHADOW+`void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float f=pow(1.-max(dot(N,V),0.),3.);vec3 r=dusk(reflect(-V,N)*vec3(1.,sign(reflect(-V,N).y+.001),1.),uT);
float mist=.5+.5*n3(vW*vec3(1.2,.6,1.2));mist*=n3(vW*vec3(9.,2.5,9.))*smoothstep(3.6,.4,vW.y)+.12;float runs=smoothstep(.62,.8,n3(vec3(vW.x*14.,vW.y*.7,vW.z*14.)));float snow=smoothstep(.25,.95,vN.y)*smoothstep(.47,.8,n3(vW*vec3(.7,.7,.7))*.42+n3(vW*3.1)*.3+n3(vW*11.)*.24+.22*max(abs(fract((vW.z-21.)/1.625)-.5)*2.-.55,0.));
#ifdef NOSNOW
snow=0.;
#endif

vec3 c=r*f*.8+(vec3(.28,.17,.06)*.32*(.3+.7*uLamp)+uAmb*.6)*mist*(1.-runs*.7)+snow*(uAmb*1.5+vec3(.05,.03,.01));float al=clamp(f*.5+mist*.3*(1.-runs*.6)+snow*.8,0.,.95);gl_FragColor=vec4(film(c/max(al,.2)),al);}`});

export const seaShader={name:'Sea',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},
vertexShader:`uniform mat4 textureMatrix;varying vec4 q;varying vec3 vW;void main(){q=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
fragmentShader:`uniform sampler2D tDiffuse;uniform float uT;uniform vec3 uCam;varying vec4 q;varying vec3 vW;`+COVER+SHADOW+`
float sh_(vec2 p,float fl){return n3(vec3(p*.35+vec2(uT*.12,0.),uT*.18))*.5+n3(vec3(p*1.3+vec2(uT*.3,0.),uT*.3))*.16*fl+n3(vec3(p*4.4,uT*.7))*.045*fl;}
void main(){if(vW.x<32.&&islD(vW.xz)<0.)discard;vec3 V=uCam-vW;float dist=length(V);V/=dist;vec2 p=vW.xz;float fl=exp(-dist*.018),e=.12,h=sh_(p,fl);vec2 g=vec2(sh_(p+vec2(e,0.),fl)-h,sh_(p+vec2(0.,e),fl)-h)/e;vec3 N=normalize(vec3(-g.x,1.,-g.y));
float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec2 uv=q.xy/q.w+vec2(g.x*.012,g.y*.05)*(.3+.7*fl);vec3 rf=pow(texture2D(tDiffuse,uv).rgb,vec3(2.2))/max(uExp,.5);
vec3 c=vec3(.002,.011,.012)+uAmb*vec3(.12,.34,.32)+rf*(.25+.75*fr)+uSC*pow(max(dot(reflect(-V,N),uSun),0.),220.)*fr*6.;
float sh=smoothstep(7.,1.,islD(vW.xz)+1.6*sin(dot(vW.xz,vec2(.09,.11))+uT*.25)+n3(vec3(vW.xz*.5,uT*.25))*3.);float fm=smoothstep(.55,.72,n3(vec3(vW.x*1.4-uT*.35,vW.z*.7,uT*.12))*.6+n3(vec3(vW.xz*5.,uT*.3))*.45)*sh;c=mix(c,vec3(.7)*(uAmb*3.+uSC*.4+.01),fm);
float T=exp(-dist*mix(.0042,.0075,uNight));c=mix(haze(-V.xz)*mix(.3,.2,uNight),c,mix(.55,1.,T));gl_FragColor=vec4(film(c),1.);}`};

// dust that hangs in the light indoors
export const dustMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,defines:{NL},uniforms:{...U,uPx:{value:1}},
vertexShader:`uniform float uT,uPx;uniform vec3 uCam;uniform vec4 L[NL];varying float vA;uniform float uNight;`+COVER+`void main(){vec3 s=vec3(11.,5.,11.);
vec3 p=position*s+vec3(sin(uT*.07+position.y*30.)*.5,sin(uT*.05+position.z*40.)*.35-uT*.012,cos(uT*.06+position.x*35.)*.5);
p=uCam+mod(p-uCam,s)-s*.5;float lit=0.;for(int i=0;i<NL;i++){vec3 l=L[i].xyz-p;lit+=L[i].w/(1.+dot(l,l)*1.5);}
vA=max(max(covered(p),step(p.y,-.6)),uNight*.7)*min(lit,1.2)*(.55+.45*sin(uT*.9+position.x*70.));
vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=uPx*(3.+4.*fract(position.z*57.))/max(-v.z,.4);}`,
fragmentShader:`varying float vA;void main(){if(vA<.02)discard;float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.78,.5)*vA*.35*smoothstep(.5,0.,r),1.);}`});
