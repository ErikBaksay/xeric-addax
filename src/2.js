// ───────── maths, GL core ─────────
const {sin,cos,abs,min,max,sqrt,floor,ceil,round,PI,random,hypot,exp,atan2,sign}=Math,TAU=PI*2;
const rnd=(a=1,b=0)=>b+random()*(a-b),cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const $=i=>document.getElementById(i),cv=$('c'),Q=new URLSearchParams(location.search),coarse=matchMedia('(pointer:coarse)').matches;
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('test')});
if(!gl||!gl.getExtension('EXT_color_buffer_float')){$('sub').textContent='This needs WebGL2 with float render targets. Try a current desktop browser.';$('go').textContent='Not supported';throw Error('webgl2')}
gl.getExtension('OES_texture_float_linear');
// Fixed camera: 56° down. Screen up axis = (0,CP,-SP), toward-camera axis = (0,SP,CP).
const SP=.829,CP=.559,PX=+(Q.get('px')||(coarse?32:48)),K=+(Q.get('k')||96),SUNS=+(Q.get('suns')||8);
const SL=(v=>{const l=hypot(...v);return v.map(a=>a/l)})([-.74,.60,.16]),SX=SL[0]/SL[1],SZ=SL[2]/SL[1];
const HDR=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArrayShadow;
#define K ${K}
#define SUNS ${SUNS}
const float SP=${SP},CP=${CP},PX=${PX.toFixed(1)};const vec3 SL=vec3(${SL.map(a=>a.toFixed(5))}),V=vec3(0.,SP,CP);
float sat(float x){return clamp(x,0.,1.);}
// Random numbers: a lattice point becomes one integer (a different odd multiplier per axis), then two rounds of stirring.
// Neighbouring points differ only by a constant, so a full noise cell costs three multiplies plus eight stirs.
const uvec3 AX=uvec3(3028611525u,4228327465u,1611360869u);
float stir(uint n){n=(n^n>>15)*254395139u;n=(n^n>>13)*4203140379u;return float(n>>8)/16777216.;}
float h13(vec3 p){uvec3 q=uvec3(ivec3(p))*AX;return stir(q.x+q.y+q.z);}
float h12(vec2 p){uvec2 q=uvec2(ivec2(floor(p*64.+.5)))*AX.xy;return stir(q.x+q.y);}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f*=f*(3.-2.*f);uvec3 q=uvec3(ivec3(i))*AX;uint a=q.x+q.y+q.z,b=a+AX.y,c=a+AX.z,d=b+AX.z;
 vec4 l=vec4(stir(a),stir(b),stir(c),stir(d)),r=vec4(stir(a+AX.x),stir(b+AX.x),stir(c+AX.x),stir(d+AX.x));l=mix(l,r,f.x);l.xy=mix(l.xz,l.yw,f.y);return mix(l.x,l.y,f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.03+7.)*.27+n3(p*4.1+3.)*.15+n3(p*8.3)*.08;}
// Film response: bright colours bleed a little towards grey, a power-ratio curve gives toe and shoulder, then saturation is restored.
vec3 film(vec3 c){c=pow(max(mix(c,vec3(dot(c,vec3(1./3.))),.154),0.),vec3(1.619));c=.95*c/(c+.502);return mix(vec3(dot(c,vec3(1./3.))),c,1.057);}
`;
const prog=(vs,fs)=>{const p=gl.createProgram();[vs,fs].forEach((s,i)=>{const o=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(o,HDR+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+(s.slice(0,80)));gl.attachShader(p,o)});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={p};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return u};
const FST='void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}';
const tex=(w,h,ifmt,fmt,type,filt=gl.LINEAR,wr=gl.CLAMP_TO_EDGE,data=null)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,filt);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,wr);t.w=w;t.h=h;return t};
const rgba8=(w,h,f,wr)=>tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,f,wr),rgbaf=(w,h,f)=>tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,f),dep=(w,h)=>tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);
const fbo=(cols,d)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);cols.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers(cols.map((_,i)=>gl.COLOR_ATTACHMENT0+i));if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);return f};
const bind=(u,t,k=gl.TEXTURE_2D)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(k,t)};
const VAO0=gl.createVertexArray();
const instVAO=(floats,cap)=>{const v=gl.createVertexArray(),b=gl.createBuffer(),a=new Float32Array(floats*cap);gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<floats/4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,floats*4,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return{v,b,a,f:floats,cap,n:0,up(){gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferSubData(gl.ARRAY_BUFFER,0,a,0,this.n*floats)}}};

// ───────── offline renderer shaders ─────────
const BASIS=`void basis(vec3 d,out vec3 u,out vec3 v){u=normalize(cross(abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0),d));v=cross(d,u);}`;
const pDepth=prog(BASIS+`layout(location=0)in vec3 a;uniform vec3 d,c;uniform float r;void main(){vec3 u,v;basis(d,u,v);vec3 q=(a-c)/r;gl_Position=vec4(dot(q,u),dot(q,v),-dot(q,d),1.);}`,`void main(){}`);
// Shared visibility lookups: K directions over the full sphere and SUNS jittered sun directions, all in model space.
const VIS=BASIS+`uniform sampler2DArrayShadow tK,tS;uniform vec4 D[K];uniform vec3 J[SUNS];uniform vec3 c;uniform float r;uniform mat3 M;
float vis(sampler2DArrayShadow t,vec3 d,float l,vec3 p,float b){vec3 u,v;basis(d,u,v);vec3 q=(p-c)/r;vec2 s=vec2(dot(q,u),dot(q,v));float z=.5-.5*dot(q,d)-b;float o=texture(t,vec4(s*.5+.5,l,min(z,1.)));return max(o,step(1.,max(abs(s.x),abs(s.y))));}
float skyL(vec3 d){return mix(1.25,.82,sat(d.y))*(1.+.35*dot(d,SL));}`;
const pShadow=prog(FST,VIS+`uniform vec4 o;uniform float sd;out vec4 f;void main(){vec3 P=vec3(o.x+(gl_FragCoord.x-o.z)/sd,0.,o.y+(gl_FragCoord.y-o.w)/sd);vec3 p=P*M;float s=0.,a=0.,w=0.;for(int i=0;i<SUNS;i++)s+=vis(tS,J[i],float(i),p,.004);
 for(int i=0;i<K;i++){vec3 d=M*D[i].xyz;float k=max(d.y,0.)*skyL(d);a+=k*vis(tK,D[i].xyz,float(i),p,.006);w+=k;}f=vec4(s/float(SUNS),a/w,1.,1.);}`);
// emblems for the flag, drawn from distances: star, sun, horns, checks
const EMB=`float emb(vec2 u,int e){vec2 p=(u-.5)*vec2(3.2,2.);float r=length(p);
 if(e==1){float a=atan(p.x,p.y),s=1.2566;a=abs(mod(a+s*.5,s)-s*.5);vec2 q=r*vec2(cos(a),sin(a)),A=vec2(.74,0.),B=.30*vec2(cos(s*.5),sin(s*.5));vec2 d=B-A,w=q-A;return smoothstep(-.02,.02,d.x*w.y-d.y*w.x>0.?.03:-.03);}
 if(e==2)return max(smoothstep(.33,.30,r),smoothstep(.42,.45,r)*smoothstep(.74,.70,r)*smoothstep(.1,.3,cos(atan(p.y,p.x)*8.)));
 if(e==3){float t=(p.y+.74)/1.5,x=abs(p.x);float c=.09+.40*t+.075*sin(t*11.);return smoothstep(.02,.0,abs(x-c)-.085*(1.12-t))*step(0.,t)*step(t,1.);}
 if(e==4)return mod(floor(u.x*6.)+floor(u.y*4.),2.);return 0.;}
vec3 cloth(vec2 u,int e,vec3 c){float l=dot(c,vec3(.3,.6,.1));return mix(c,l>.16?vec3(.022,.018,.016):vec3(.62,.55,.42),emb(u,e))*(.9+.1*sin(u.x*90.)*sin(u.y*60.));}
`;
const MATS=EMB+`
const vec3 SAND=vec3(.50,.355,.215);uniform vec3 paint;uniform float dirt;uniform vec2 past;
// looks: pattern, finish, where the number goes (1 roof, 2 bonnet, 4 brass plate), emblem; second colour; flag colour; number boxes as middle z, half width, half length
uniform vec4 pt;uniform vec3 p2,fc,nr,nb;uniform vec2 fp;uniform sampler2D tN;vec3 alb,emi;float ro,me,cc,bmp,bs;
float ln(float d,float w){return 1.-smoothstep(w*.4,w,abs(d));}
// three claws dragged across the paint: middle, direction, length
float claw(vec2 p,vec2 c,float a,float l){p-=c;p=vec2(p.x*cos(a)+p.y*sin(a),p.y*cos(a)-p.x*sin(a));p.y+=.10*p.x*p.x/l+.012*sin(p.x*31.);float r=0.;for(int i=-1;i<2;i++){float o=float(i),k=clamp(1.-abs(p.x+o*.05)/(l*(1.-.15*abs(o))),0.,1.);r=max(r,step(.001,k)*(1.-smoothstep(.010,.024,abs(p.y-o*.085)/max(sqrt(k),.05))));}return r;}
float lum(vec3 c){return dot(c,vec3(.3,.6,.1));}
float txt(vec2 u){return max(abs(u.x),abs(u.y))<1.?texture(tN,u*.5+.5).r:0.;}
float box2(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void mat(int id,vec3 q,vec3 n,vec3 P){float f=fb(q*3.),g=fb(q*11.+5.),h=n3(q*38.);emi=vec3(0);me=0.;cc=0.;bmp=0.;bs=8.;ro=.6;float dust=0.;float up=sat(n.y);
 if(id==0||id>30&&id<40){ // coach paint, glass and trim, all painted from position
  float ax=abs(q.x),z=q.z,y=q.y;alb=paint*(.9+.3*h13(floor(q*90.)));ro=.32;me=.25;cc=1.;float cut=0.,gls=0.,trim=0.,gr=0.,nx=abs(n.x),pm=0.;
  int pk=int(pt.x+.5),fk=int(pt.y+.5),np=int(pt.z+.5);float grn=.9+.3*h13(floor(q*90.));
  if(pk==1)pm=step(nx,.62)*max(step(.075,ax)*step(ax,.27),step(.315,ax)*step(ax,.345));
  else if(pk==2){float b=1.12+.03*sin(z*1.2);pm=max(step(y,b),step(id==0?1.50:1.58,y));float l=abs(y-b-.020);alb*=1.-.85*step(l,.011)*step(.4,nx);}
  else if(pk==3){vec3 w=q+.10*vec3(f,g,f);float a=fb(w*vec3(1.5,1.5,.95)+3.),b=fb(w*vec3(1.6,1.6,1.05)+21.),c=fb(w*vec3(1.9,1.9,1.2)+47.);vec3 m=vec3(.37,.255,.145);m=mix(m,vec3(.54,.43,.29),smoothstep(.50,.505,c));m=mix(m,vec3(.135,.080,.042),smoothstep(.53,.535,a));float k=smoothstep(.55,.555,b);alb=mix(m*grn,alb,k);pm=1.-k;}
  else if(pk==4){float s=z+.55*(y-1.2)-.30*ax,b=(s+1.72)/.17,fd=1.-.55*smoothstep(.50,.66,g*.6+h*.4);alb=mix(alb,vec3(lum(alb))*.8+.10,.38);if(b>0.&&b<3.)alb=mix(alb,(b<1.?p2:b<2.?vec3(.52,.13,.025):vec3(.030,.10,.115))*grn,step(.07,fract(b))*fd);float b2=(z+.35*ax-2.02)/.13;if(b2>0.&&b2<2.&&n.y>.3)alb=mix(alb,(b2<1.?vec3(.52,.13,.025):p2)*grn,step(.08,fract(b2))*fd);}
  if(pk==1||pk==2)alb=mix(alb,p2*grn,pm);
  // names and numbers: painted straight on, or on a pale panel where a pattern would swallow them
  float ink=0.,brs=0.;if(np>0&&n.y>.35){for(int i=0;i<2;i++)if((np&(i+1))>0){vec3 B=i==0?nr:nb;vec2 v=vec2(-q.x,q.z-B.x);if((i==0)!=(y>(id==0?1.44:1.5)))continue;if(i==1)v=-v;float d=box2(v,B.yz+vec2(.035,pk==1?.10:.035),.06);if(pk>0&&d<0.){alb=pk==4?vec3(.60,.57,.50)*grn:paint*grn;pm=pk==4?1.:0.;}ink=max(ink,txt(vec2(v.x,-v.y)/B.yz));}
   if((np&4)>0&&y<1.5){vec2 v=vec2(q.x,nb.x-q.z);float d=box2(v,nb.yz+.03,.03);if(d<0.){brs=1.;ink=max(txt(vec2(v.x,-v.y)/nb.yz),step(-.017,d)*step(d,-.008));}}}
  if(pk==4&&nx>.6){vec2 v=vec2(-z*sign(q.x)+.36*sign(q.x),y-1.07);float d=length(v)-.165;if(d<0.){alb=vec3(.60,.57,.50)*grn;pm=1.;ink=txt(vec2(v.x,-v.y)/vec2(.115,.095));}}
  vec3 nc=pk==4||brs>.5?vec3(.025):max(lum(p2),lum(paint))+.05<2.4*(min(lum(p2),lum(paint))+.05)?(lum(paint)>.2?vec3(.02):vec3(.62,.58,.50)):p2;alb=mix(alb,nc*grn,ink);pm=max(pm,ink);vec3 a0=alb;
  if(id==0){
  float cab=step(1.335,y);float wc=.80-.42*(y-1.25);
  float ws=smoothstep(.0,.015,min(min(z-.36+ax*ax*.16,1.02-z-ax*ax*.14),min(wc-.075-ax,y-1.335)));
  float rw=smoothstep(.0,.015,min(min(-.98-z-ax*ax*.1,z+1.72),min(.60-ax-.10*sat(-z-1.),y-1.35)));
  float top=1.735-.42*pow(sat((z+.12)/.78),2.)-.36*pow(sat((-.12-z)/1.02),2.);
  float sd=min(min(top-y,y-1.365),min(z+1.12,.70-z))*step(.42,abs(n.x));float sg=smoothstep(.0,.012,sd)*cab*(1.-ln(z+.18,.022));
  trim=cab*step(.42,abs(n.x))*(1.-smoothstep(.0,.03,abs(sd+.012)));
  gls=max(max(ws,rw)*step(abs(n.x),.80),sg);
  cut=max(cut,ln(ax-.60-.05*(z-1.5),.022)*step(.93,z)*step(z,2.16)*step(.5,n.y));cut=max(cut,ln(z-2.16,.02)*step(ax,.62)*step(.4,n.y));cut=max(cut,ln(z-.80,.022)*step(.55,ax)*step(y,1.32));cut=max(cut,ln(z+.62,.022)*step(.7,ax)*step(y,1.32));cut=max(cut,ln(z+1.86,.02)*step(ax,.62)*step(.3,n.y));cut=max(cut,ln(ax-.62,.018)*step(z,-1.86)*step(.3,n.y));
  cut=max(cut,ln(y-1.02+.03*z,.016)*step(.85,ax)*step(z,.8)*step(-.62,z)*.5);
  float vent=step(abs(ax-.33),.12)*step(abs(z-1.38),.17)*step(.6,n.y);cut=max(cut,vent*step(.45,fract(z*17.)));
  gr=step(max(ax-.38,abs(y-.985)-.17),0.)*step(.55,n.z);
  }else if(id==34){ // folded metal: long angular side glass, plain door cuts, dark lower edge
  float u=y-1.40,zf=1.16-(y-1.36)*1.70;float sd=min(min(1.93-.13-y,u),min(zf-.16-z,1.93+.37*(z+.85)-.17-y))*step(.4,nx);
  float ws=smoothstep(.0,.012,min(min(y-1.42,1.93-.055-y),.985-.62*(y-1.27)-.07-ax))*step(.3,n.z)*step(nx,.4)*step(z,1.3);
  float bk=smoothstep(.0,.012,min(.47-ax,min(-.93-z,z+2.02)))*step(n.z,-.15)*step(.5,n.y);
  gls=max(max(ws,bk),smoothstep(.0,.012,sd)*(1.-ln(z+.02+.25*u,.030)));
  float sidef=step(.6,nx)*step(y,1.40)*step(.74,y);cut=max(ln(z-.84+.3*(y-1.27),.022),max(ln(z-.0,.022),ln(z+.86-.3*(y-1.27),.022)))*sidef;
  cut=max(cut,ln(ax-.70+.10*(z-1.2),.020)*step(.5,n.y)*step(1.2,z));cut=max(cut,ln(z-1.21,.024)*step(ax,.72)*step(.4,n.y)*step(y,1.4));cut=max(cut,step(n.z,-.6)*max(ln(y-1.06,.018),ln(ax-.78,.018)*step(1.06,y)));
  me=.95;ro=.24;cc=0.;alb*=1.12+.05*n3(vec3(q.x*(nx>.5?2.:70.),q.y*60.,q.z*1.5));if(y<.80){alb=vec3(.022);me=0.;ro=.7;}
  gr=step(max(ax-.52,abs(y-.90)-.055),0.)*step(1.8,z);
  }else{ // belt line, roof, foot and slope of the windscreen, then the rear end of the side glass
  vec4 k=id==31?vec4(1.46,1.99-(z>.05?.05*(z-.05)*(z-.05):.07*(.05-z)*(.05-z)/4.84),1.16,1.30):id==32?vec4(1.46,2.1,.98,.30):vec4(1.38,1.93,1.02,.98);float u=y-k.x,cab=step(.02,u);
  float wc=id==31?.868-.30*u-.05*smoothstep(.2,2.3,-z):id==32?.89-.10*u:.86-.24*u,zf=k.z-u*k.w,zr=id==31?-2.12+u*.50:id==32?-2.04:-.60;
  float sd=min(min(k.y-.12-y,u-.05),min(zf-.12-z,z-zr))*step(.5,nx)*step(ax,1.),pl=id==31?max(ln(z-.02,.045),ln(z+1.05,.075)):id==32?max(ln(z-.02,.07),ln(z+.98,.13)):ln(z-.06,.06);
  float sg=smoothstep(.0,.012,sd)*cab*(1.-pl);
  float ws=smoothstep(.0,.012,min(min(u-.05,k.y-.085-y),wc-.065-ax))*step(.2,n.z)*step(nx,.6)*step(.2,z);
  float rw=smoothstep(.0,.012,min(min(u-.07,k.y-.15-y),wc-.13-ax))*step(n.z,-.45);
  gls=max(max(ws,rw)*cab,sg);trim=cab*step(.5,nx)*step(ax,1.)*(1.-smoothstep(.0,.026,abs(sd+.012)))*(id==31?1.:0.);
  // shut lines: doors, bonnet, tailgate
  float sidef=step(.6,nx)*step(y,k.x)*step(.74,y),d0=id==33?.86:.82,d2=id==31?-1.02:id==32?-.92:-.66;
  cut=max(cut,max(ln(z-d0,.022),max(ln(z-.03,.022),ln(z-d2,.022)))*sidef);cut=max(cut,ln(y-1.17,.014)*step(z,.8)*step(d2,z)*step(.6,nx)*.45);
  float bn=step(.5,n.y)*step(k.z-.02,z);cut=max(cut,ln(ax-(id==32?.63:.70),.022)*bn);cut=max(cut,ln(z-k.z-.03,.03)*step(ax,.72)*step(.4,n.y));
  cut=max(cut,step(abs(ax-.28),.09)*step(abs(z-1.14),.05)*bn*step(.4,fract(z*30.)));
  float tl=step(n.z,-.6)*step(z,-2.);cut=max(cut,tl*ln(ax-.70,.02)*step(.80,y)*step(y,1.42));cut=max(cut,tl*ln(y-.86,.018)*step(ax,.70));
  // handles
  float hd=step(abs(y-1.24),.016)*sidef*step(min(abs(z-.16),abs(z-d2-.17)),.07);
  if(id==31){ // dark sill, bright strip along the doors, glass roof panel, dark lamp housings, black behind the grille blades
   if(y<.80&&nx>.3){alb=vec3(.02);ro=.3;}
   trim=max(trim,smoothstep(.022,.017,abs(y-.865))*step(.5,nx)*step(abs(z+.08),.80)*step(.75,y));
   gls=max(gls,step(.8,n.y)*step(1.75,y)*smoothstep(.0,.012,min(.50-ax,.62-abs(z+.55))));
   float lm=max(abs(y-1.125-.05*(ax-.5))-.075+.05*(ax-.5),max(.505-ax,1.6-z));if(lm<0.){alb=vec3(.012);ro=.12;}
   float gw=.46+.2*(y-1.005);gr=step(pow(ax/gw,4.)+pow(abs(y-1.005)/.2,4.),1.)*step(1.6,z);
  }else if(id==32){ // pale roof, black lower edge
   if(pk==0&&y>k.y-.13&&gls<.5&&ax<1.)alb=vec3(.58,.55,.47);if(y<.86){alb=vec3(.028);ro=.7;cc=0.;me=0.;}
   gr=step(max(ax-.60,abs(y-1.13)-.125),0.)*step(.6,n.z);
  }else{ // black lower edge, two pale side stripes, rubber bed liner
   if(y<.84){alb=vec3(.028);ro=.7;cc=0.;me=0.;}
   float st=step(float(pk),.5)*step(.6,nx)*max(smoothstep(.028,.022,abs(y-1.09)),smoothstep(.014,.009,abs(y-1.02)));alb=mix(alb,vec3(.56,.44,.26),st);
   if(z<-.80&&z>-2.56&&ax<.80&&y<1.425){alb=vec3(.030)*(.8+.5*f);ro=.85;cc=0.;me=0.;cut=step(.72,fract(q.x*9.+.14))*step(.6,n.y)*.5;dust+=.22*f;gls=0.;}
   gr=step(max(ax-.52,abs(y-1.06)-.15),0.)*step(.6,n.z);}
  if(hd>.5){alb=vec3(.5);me=.9;ro=.25;cut=0.;}
  }
  // finish, on everything that is still coach paint
  if(fk>0&&(id==34?y>.80:distance(alb,a0)<.0005)){
   if(fk==1){ro=.80;cc=0.;me=0.;alb*=1.06;}
   else if(fk==2){float br=n3(vec3(q.x*(nx>.5?3.:80.),q.y*70.,q.z*2.5));vec3 mt=vec3(.36,.355,.35)*(.80+.34*br)*(.92+.16*f);alb=mix(mix(mt,mt*(paint*1.4+.35),.35),alb,pm);me=mix(.97,.30,pm);ro=mix(.30,.45,pm);cc=0.;}
   else{float s=.25+.55*up;alb=mix(alb,vec3(lum(alb))*.75+vec3(.115,.105,.090),s*.75);alb*=.90+.22*g;float r=smoothstep(.555,.625,f*.55+g*.45+.075*smoothstep(1.2,.78,y)+.05*cut+.03*up);alb=mix(alb,mix(vec3(.20,.075,.028),vec3(.33,.135,.05),h),r);ro=.80;cc=.04*(1.-r);me=0.;}
  }
  if(brs>.5){alb=mix(vec3(.62,.40,.15)*(.85+.25*f),vec3(.03),ink);me=1.-ink;ro=.30;cc=0.;}
  alb*=1.-cut*.9;cc*=1.-cut;
  float wear=smoothstep(.62,.72,g+.16*step(.9,abs(n.z)));alb=mix(alb,vec3(.10,.085,.07),wear*(id==31?.04:id==34?.0:.45));
  if(past.y>.5){vec2 t=q.xz,s=vec2(z,y);float u=step(.55,n.y),L=step(.55,n.x),R=step(.55,-n.x);float c=claw(t,vec2(-.42,1.55),1.15,.34)*u;
   if(past.y>1.5)c=max(c,claw(s,vec2(-1.35,1.12),.35,.40)*L);if(past.y>2.5)c=max(c,max(claw(t,vec2(.40,-1.75),-1.0,.36)*u,claw(s,vec2(.30,1.02),-.30,.42)*R));if(past.y>3.5)c=max(c,max(claw(t,vec2(.45,1.30),-1.25,.32)*u,max(claw(s,vec2(.45,1.04),.42,.44)*L,claw(t,vec2(-.30,-.35),.8,.36)*u)));
   float chip=smoothstep(.70-.018*past.y,.74-.018*past.y,g)*step(.45,h);c=max(c,chip*.8);alb=mix(alb,mix(vec3(.42,.40,.38),vec3(.16,.07,.035),smoothstep(.45,.7,f)),c);me=mix(me,.7,c);ro=mix(ro,.5,c);cc*=1.-c;}
  if(gls>.5){alb=vec3(.008,.010,.011);ro=.06;me=0.;cc=1.4;dust-=id==31?.10:.12;}
  if(trim>.5&&gls<.5){alb=vec3(.72);me=1.;ro=.16;cc=0.;}
  if(gr>.5){vec3 bg=vec3(.01);float w;if(id==0){vec2 m=abs(fract(vec2(q.x+y,q.x-y)*13.)-.5);w=step(.36,max(m.x,m.y));}
   else if(id==31||id==34)w=0.;
   else if(id==32)w=step(.52,fract(y*17.));else w=max(step(abs(abs(y-1.06)-.055),.022),step(.80,fract(q.x*14.))*.25);
   alb=mix(bg,vec3(.5),w);me=.8;ro=.3;cc=0.;}
  dust+=smoothstep(1.15,.62,y)*.62*smoothstep(.10,.75,f)+up*.16*smoothstep(.30,.80,f*.75+h*.25)+up*.07+.55*smoothstep(.9,.62,abs(abs(z)-1.45))*smoothstep(1.02,.7,y);if(id==31||id==34){ // an even film, streaked along the car, thicker low down and behind the wheels; wiped arcs on the SUV's windscreen
   float st=n3(vec3(P.x*13.,P.y*13.,P.z*1.6)),lo=smoothstep(1.30,.62,P.y+.10*(f-.5)),fan=smoothstep(.95,.45,abs(abs(P.z+.30)-1.45))*smoothstep(1.35,.80,P.y);
   dust=.01+lo*lo*(.34+.26*st)+fan*(.14+.16*st)+up*(.008+.032*st)+.12*step(n.z,-.5)*st;
   if(gls>.5)dust=id==31&&n.z>.2&&z>.3?mix(.30,.03,smoothstep(.50,.46,length(vec2(ax-.34,y-1.30)))):dust*.6;}dust=min(dust*(dirt>1.&&(id==31||id==34)?dirt*1.9:dirt),.85);
 }else if(id==1){alb=vec3(.022);ro=.48;bmp=.12;bs=60.;dust=up*.22*smoothstep(.35,.7,f)+.05;alb=mix(alb,vec3(.16,.07,.035),smoothstep(.64,.74,g)*.7);}
 else if(id==2){alb=vec3(.026,.025,.024);ro=.85;bmp=.2;bs=30.;dust=.16+.42*smoothstep(.35,.7,f);}
 else if(id==3){alb=vec3(.62,.61,.60);me=1.;ro=.22;dust=.10+.25*smoothstep(.5,.75,f);}
 else if(id==4){alb=mix(vec3(.17,.145,.09),vec3(.24,.20,.13),f);float wv=sin(q.x*150.)*sin(q.z*150.);ro=.95;bmp=.7;bs=5.;alb*=.92+.08*wv;dust=.25*f;}
 else if(id==5){alb=vec3(.012,.016,.018);ro=.05;cc=1.5;dust=up*.18*f;}
 else if(id==6){alb=vec3(.80,.80,.76);ro=.08;cc=1.5;me=.55;emi=vec3(.25);}
 else if(id==7){float t=smoothstep(.40,.62,f*.6+g*.5);alb=mix(vec3(.27,.26,.245),mix(vec3(.21,.085,.035),vec3(.34,.15,.06),h),t);me=(1.-t)*.7;ro=mix(.45,.9,t);bmp=.35*t+.05;bs=26.;alb*=.75+.4*n3(vec3(q.x*16.,q.y*1.2,q.z*16.));dust=up*.35*f;}
 else if(id==8){alb=vec3(.33,.31,.28)*(.75+.5*f);ro=.92;bmp=.4;bs=22.;alb*=.9+.2*h;dust=up*.6*smoothstep(.3,.7,f);}
 else if(id==9){float w=n3(vec3(q.x*5.,q.y*40.,q.z*5.))*.6+n3(q*vec3(60.,60.,6.))*.4;alb=mix(vec3(.13,.075,.04),vec3(.30,.19,.105),w);ro=.85;bmp=.3;bs=20.;alb*=1.-.75*ln(fract(q.x*4.5)-.5,.05);dust=up*.3*f;}
 else if(id==10){alb=mix(vec3(.36,.28,.18),vec3(.46,.37,.25),f);float wv=sin(q.x*110.)*sin(q.y*110.+q.z*110.);alb*=.93+.07*wv;ro=.98;bmp=.55;bs=7.;
  if(n.y<.6){vec2 m=abs(fract(vec2(q.x+q.z,q.y)*vec2(6.5)+.5)-.5);float w=min(m.x,m.y);alb=mix(alb*mix(.72,1.,smoothstep(.02,.16,w)),vec3(.25,.23,.21),1.-smoothstep(.028,.055,w));}else dust=.8;}
 else if(id==11){float rr=fract(q.y*4.6+n3(q*3.)*.25);alb=mix(vec3(.10,.07,.045),vec3(.27,.20,.135),smoothstep(0.,.5,rr))*(.7+.6*n3(q*vec3(24.,5.,24.)));ro=.95;bmp=.8;bs=9.;}
 else if(id==12){alb=mix(vec3(.045,.085,.018),vec3(.13,.155,.035),g);alb=mix(alb,vec3(.33,.25,.11),smoothstep(.60,.72,f+(1.-up)*.05));ro=.5;}
 else if(id==13){float st=n3(vec3(q.x*1.2,q.y*9.,q.z*1.2)+f);alb=mix(vec3(.25,.15,.095),vec3(.47,.31,.20),st*.6+g*.4);ro=.95;bmp=1.0;bs=7.;alb*=.65+.5*h;dust=smoothstep(.6,.95,n.y)*.75*smoothstep(.3,.55,f)+smoothstep(.35,.0,P.y)*.5;}
 else if(id==14){float st=n3(vec3(q.x*7.,q.y*7.,q.z*26.));alb=mix(vec3(.030,.016,.011),vec3(.115,.055,.028),smoothstep(.35,.75,f*.6+st*.4));ro=mix(.24,.5,g);cc=.6;bmp=.45;bs=15.;dust=up*.30*smoothstep(.45,.7,f)+smoothstep(.35,.0,P.y)*.35;}
 else if(id==15){float vn=smoothstep(.09,.0,abs(n3(q*7.)-.5));alb=mix(vec3(.36,.19,.12),vec3(.52,.36,.23),f);alb=mix(alb,vec3(.22,.05,.05),vn*.7);ro=.28;cc=.8;bmp=.35;bs=16.;}
 else if(id==16){alb=mix(vec3(.62,.54,.41),vec3(.40,.31,.21),smoothstep(.4,.75,f*.6+g*.4));ro=.7;bmp=.3;bs=18.;dust=smoothstep(.4,.0,P.y)*.5;}
 else if(id==17){float rg=sin(q.z*21.+f*3.);alb=mix(vec3(.17,.095,.062),vec3(.42,.285,.18),smoothstep(.3,.75,f*.7+g*.3+.08*rg));ro=.55;cc=.35;bmp=.9;bs=6.;dust=up*.45*smoothstep(.4,.7,g);}
 else if(id==45){float rg=smoothstep(.35,.0,abs(fract(q.z*1.15+3.45)-.02));float cr=smoothstep(.06,.0,abs(n3(q*4.2)-.5));alb=mix(vec3(.055,.042,.040),vec3(.20,.145,.11),smoothstep(.35,.75,f*.65+g*.35));alb=mix(alb,vec3(.36,.29,.22),smoothstep(.62,.8,g)*.3);alb=mix(alb,vec3(.60,.075,.008),cr*rg);emi=vec3(.55)*cr*rg;ro=.42;cc=.5;bmp=.8;bs=7.;dust=up*.42*smoothstep(.45,.75,g);}
 else if(id==46){float vn=smoothstep(.12,.0,abs(n3(q*6.)-.5));alb=mix(vec3(.95,.36,.06),vec3(.45,.05,.02),vn);ro=.2;cc=1.;emi=vec3(2.6)*(1.-.6*vn)*(.6+.6*g);bmp=.4;bs=8.;}
 else if(id==18){alb=vec3(.62,.31,.17)*(.7+.5*f);me=1.;ro=.32;alb=mix(alb,vec3(.14,.24,.19),smoothstep(.6,.75,g)*.6);}
 else if(id==19){alb=mix(vec3(.075,.085,.045),vec3(.10,.105,.06),f);ro=.55;bmp=.1;bs=40.;alb=mix(alb,vec3(.30,.27,.23),smoothstep(.66,.74,g)*.8);dust=up*.35*smoothstep(.35,.7,f)+.05;}
 else if(id==20){alb=vec3(.20,.42,.09);ro=.15;cc=1.;emi=vec3(.55)*(.4+g);bmp=.3;bs=10.;}
 else if(id==21){alb=vec3(.13,.018,.018)*(.6+f);ro=.2;cc=1.;bmp=.5;bs=8.;}
 else if(id==22){alb=vec3(.34,.055,.03)*(.8+.3*f);ro=.5;alb=mix(alb,vec3(.12,.06,.04),smoothstep(.6,.72,g));dust=.12+up*.3*f;}
 else if(id==25){float vn=smoothstep(.10,.0,abs(n3(q*9.)-.5));alb=mix(vec3(.16,.21,.035),vec3(.30,.27,.07),g);alb=mix(alb,vec3(.13,.035,.015),vn*.75);ro=.16;cc=1.;emi=vec3(.75)*(1.-vn*.8)*(.4+.6*g);bmp=.25;bs=9.;dust=up*.25*smoothstep(.45,.7,f);}
 else if(id==24){float sc=n3(vec3(q.x*90.,q.y*7.,q.z*7.));alb=mix(vec3(.105,.11,.115),vec3(.20,.20,.20),f*.7+sc*.3);me=.75;ro=.42+.2*g;bmp=.08;bs=30.;float t=smoothstep(.66,.76,g+.08*h);alb=mix(alb,vec3(.20,.085,.04),t*.8);me*=1.-t;dust=up*.16*smoothstep(.4,.75,f);}
 else if(id==26){float st=n3(vec3(q.x*6.,q.y*.9,q.z*6.));alb=mix(vec3(.27,.255,.23),vec3(.41,.39,.355),f*.6+st*.4);alb*=.86+.2*h;alb*=1.-.42*smoothstep(.55,.78,st)*smoothstep(.2,1.5,P.y);alb=mix(alb,vec3(.20,.18,.155),smoothstep(.68,.76,g)*.6);ro=.9;bmp=.32;bs=20.;dust=up*.45*smoothstep(.4,.75,f)+smoothstep(.45,.0,P.y)*.45;}
 else if(id==27){float w=smoothstep(.46,.5,abs(fract((q.x+q.y+q.z)*2.1)-.5)*2.);alb=mix(vec3(.62,.36,.030),vec3(.03),w);alb=mix(alb,vec3(.20,.095,.05),smoothstep(.60,.70,g+.06*h));ro=.5;dust=up*.35*smoothstep(.35,.7,f)+.05;}
 else if(id==28||id==29||id==30){vec3 k=id==28?vec3(.10,.19,.20):id==29?vec3(.50,.30,.10):vec3(.40,.37,.31);float cr=.5+.5*sin((q.x+q.z)*48.);float t=smoothstep(.50,.66,f*.55+g*.5+.10*smoothstep(.6,.0,P.y));alb=mix(k*(.8+.4*f),mix(vec3(.19,.075,.03),vec3(.32,.14,.06),h),t)*mix(.50,1.12,cr);ro=mix(.5,.9,t);me=.12*(1.-t);bmp=.12;bs=26.;dust=up*.4*f+smoothstep(.5,.0,P.y)*.35;}
 else if(id==48){alb=vec3(.50,.43,.31)*(.88+.2*f);ro=.9;bmp=.35;bs=6.;alb*=.95+.05*sin(q.x*140.)*sin(q.z*140.);dust=up*.25*f;}
 else if(id==47){vec2 u=vec2((fp.y-q.z)/1.0,(q.y-fp.x)/.60);alb=cloth(u,int(pt.w+.5),fc);ro=.9;dust=.08*f;}
 else{alb=vec3(.45,.02,.015);ro=.1;cc=1.5;emi=vec3(.3);}
 // one stroke for every fifty kills, in fives, on doors and door armour alike
 if(past.x>.5&&(id==0||id==24||id>30&&id<40)&&abs(n.x)>.55&&abs(q.z)<.75){float u=(.62-q.z*sign(q.x)*1.)/.31,b=floor(u),k=past.x-b*5.;vec2 p=vec2(fract(u)*.31,q.y-.98);if(b>=0.&&b<4.&&k>0.){float m=0.;for(int i=0;i<4;i++)if(float(i)<k)m=max(m,(1.-smoothstep(.010,.017,abs(p.x-.045-.052*float(i)-.10*(p.y))))*step(abs(p.y),.095));if(k>4.5)m=max(m,(1.-smoothstep(.010,.017,abs(p.y-(p.x-.123)*.62)))*step(abs(p.x-.123),.115));m*=.95-.5*smoothstep(.52,.66,g);alb=mix(alb,vec3(.78,.75,.68),m);me*=1.-m;ro=mix(ro,.7,m);cc*=1.-m;dust*=1.-.6*m;}}
 dust=sat(dust);alb=mix(alb,(id==31?vec3(.50,.40,.29):SAND)*(.85+.3*h),dust);ro=mix(ro,.95,dust);me*=1.-dust;cc*=1.-dust;}
`;
const pBake=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec3 l;layout(location=3)in float m;uniform mat3 M;uniform vec4 w;uniform float zr;out vec3 Pm,Pw,Nw,Lc;flat out float id;
void main(){Pm=a;Pw=M*a;Nw=M*b;Lc=l;id=m;vec2 s=vec2(Pw.x,Pw.y*CP-Pw.z*SP);gl_Position=vec4((s-w.xy)/w.zw*2.-1.,-(Pw.y*SP+Pw.z*CP)/zr,1.);}`,
VIS+MATS+`in vec3 Pm,Pw,Nw,Lc;flat in float id;uniform sampler2D tG;uniform vec4 g;uniform vec2 gs;uniform float zr;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
uniform float sd;vec2 gnd(vec2 p){vec2 t=(p-g.xy)*sd+g.zw;vec2 i=clamp(t,g.zw+.5,g.zw+gs-.5);return textureLod(tG,i/vec2(textureSize(tG,0)),0.).rg;}
void main(){int I=int(id+.5);vec3 n=normalize(Nw);if(I==12){if(dot(n,V)<0.)n=-n;}vec3 gn=n;mat(I,Lc,normalize(n*M),Pw);
 if(bmp>0.){vec3 q=Lc*bs;float e=.35,b0=fb(q);vec3 gd=vec3(fb(q+vec3(e,0,0)),fb(q+vec3(0,e,0)),fb(q+vec3(0,0,e)))-b0;gd=M*gd*(bmp*3.2);n=normalize(n-(gd-dot(gd,n)*n));}
 vec3 p=Pm+(gn*M)*(r*.010+.006);vec3 R=reflect(-V,n);vec3 F0=mix(vec3(.04),alb,me);float nv=max(dot(n,V),.05);
 vec3 A=vec3(0),B=vec3(0),sA=vec3(0),sB=vec3(0);float rv=0.,rw=1e-4,gl=mix(90.,3.,sqrt(ro));float thin=I==12?.45:0.;
 for(int i=0;i<K;i++){vec3 d=D[i].xyz,w=M*d;float nl=dot(n,w),k=max(nl,0.)+max(-nl,0.)*thin;float o=vis(tK,d,float(i),p,.004);float s=exp2(gl*(dot(R,w)-1.))*step(0.,dot(gn,w)+.1);rv+=o*s;rw+=s;
  float t=max(Pw.y,.02)/max(-w.y,.02);vec2 gv=gnd(Pw.xz+w.xz*t);float dn=step(w.y,0.);
  A+=k*o*dn*SAND*(SL.y*gv.x);B+=k*o*mix(vec3(skyL(w)),SAND*gv.y,dn);}
 A*=4./float(K);B*=4./float(K);rv/=rw;
 float sv=0.;for(int i=0;i<SUNS;i++)sv+=vis(tS,J[i],float(i),p,.003);sv/=float(SUNS);
 float nl=dot(n,SL);A+=sv*max(nl,0.)*smoothstep(-.05,.1,dot(gn,SL)+thin)+sv*max(-nl,0.)*thin*vec3(.9,1.1,.35);
 vec3 dif=alb*(1.-me);vec3 H=normalize(SL+V);float nh=max(dot(n,H),0.),a2=ro*ro;a2=max(a2*a2,.0009);float dd=nh*nh*(a2-1.)+1.;float G=.25/mix(max(nl,.0)*nv+.05,1.,ro*.5);
 vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);sA=F*min(a2/(3.14159*dd*dd)*G,14.)*sv*max(nl,0.)*step(0.,dot(gn,SL));
 // smooth environment: bright horizon haze, darker zenith, soft cloud streaks, sand below
 float cl=fb(vec3(R.xz/max(R.y+.25,.1)*1.6,3.));float sk=mix(1.7,.55,smoothstep(0.,.8,R.y))*(.65+.8*smoothstep(.4,.65,cl));float hz=smoothstep(-.03,.05,R.y);
 vec3 Fv=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);sB=Fv*rv*mix(SAND,vec3(sk),hz);sA+=Fv*rv*(1.-hz)*SAND*SL.y;
 if(cc>0.){float fc=(.045+.955*pow(1.-nv,5.))*cc;float d2=nh*nh*(.0025-1.)+1.;sB+=fc*rv*mix(SAND,vec3(sk),hz);sA+=vec3(min(.0025/(3.14*d2*d2),40.)*.05*cc*sv*step(0.,dot(gn,SL)));}
 o0=vec4(min(dif*A+sA,vec3(4.)),1.);o1=vec4(min(dif*B+sB,vec3(2.)),max(emi.x,.0));o2=vec4(n*.5+.5,(Pw.y*SP+Pw.z*CP)/zr*.5+.5);}`);
const pDown=prog(FST,`uniform sampler2D a,b,c;uniform vec2 o;uniform int S;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
void main(){ivec2 q=ivec2(gl_FragCoord.xy-o)*S;vec4 A=vec4(0),B=vec4(0),C=vec4(0);for(int j=0;j<S;j++)for(int i=0;i<S;i++){ivec2 p=q+ivec2(i,j);vec4 t=texelFetch(a,p,0);if(t.a>.5){A+=vec4(min(t.rgb,vec3(3.)),1.);B+=texelFetch(b,p,0);C+=texelFetch(c,p,0);}}
 if(A.a<.5){o0=o1=o2=vec4(0);return;}float w=1./A.a,k=A.a/float(S*S);o0=vec4(sqrt(A.rgb*w*.25)*k,k);o1=vec4(sqrt(B.rgb*w*.5),B.a*w)*k;o2=C*w*k;}`);
// Volumetric flipbook: 0-15 dust, 16-47 fireball, 48-55 spray, 56-63 muzzle flash. R sun-lit, G heat, B sky-lit, A opacity (premultiplied).
const pVol=prog(FST,`out vec4 f;float ty,t,sd;float den(vec3 p){float l=length(p);
 if(ty<.5){float n=fb(p*2.6+sd*17.);return sat((.95-l)*1.6+(n-.56)*3.4)*smoothstep(1.,.6,l);}
 if(ty<1.5){float R=.30+.62*pow(t,.45);float n=fb(p*(3.4-1.2*t)+vec3(0,-t*2.2,0)+3.);return sat((R-l)*4.+(n-.52)*(4.+4.*t))*smoothstep(1.,.75,l)*(1.-t*t*.6);}
 if(ty<2.5){vec3 q=p/max(l,.01);float s=n3(q*7.+sd*9.);return sat((s-.52)*7.)*smoothstep(.95*s+.12,.1,l)*.9;}
 vec3 q=p;q.x=(q.x+.75)/1.6;float r=length(q.yz)/max(.04+.30*q.x*(1.-q.x)*(1.+.6*n3(p*9.+sd*5.)),.01);return smoothstep(1.,.2,r)*step(0.,q.x)*smoothstep(1.,.5,q.x+n3(p*6.+sd)*.3)*2.;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy)/256;float i=float(c.y*8+c.x);sd=i;ty=i<16.?0.:i<48.?1.:i<56.?2.:3.;t=(i-16.)/31.;vec2 u=fract(gl_FragCoord.xy/256.)*2.-1.;u*=1.04;
 vec3 up=vec3(0,CP,-SP);float T=1.,S=0.,H=0.,B=0.;for(int k=0;k<30;k++){float z=1.-(float(k)+h12(gl_FragCoord.xy))/15.;vec3 p=vec3(u.x,0,0)+up*u.y+V*z;if(ty>2.5)p=vec3(u,z);float d=den(p);if(d<.01)continue;float a=1.-exp(-d*.42);
  float sh=0.;for(int j=1;j<6;j++)sh+=den(p+SL*float(j)*.11);S+=T*a*(exp(-sh*.62)*.85+.12);B+=T*a*(.45+.55*sat(p.y*.7+.5));
  if(ty>.5&&ty<1.5)H+=T*a*sat(1.25-length(p)*(.9+t*1.3)-t*1.55+fb(p*4.)*.55);if(ty>2.5)H+=T*a;T*=1.-a;}
 f=vec4(S,H,B,1.-T);}`);
