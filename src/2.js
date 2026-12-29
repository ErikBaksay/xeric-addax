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
const MATS=`
const vec3 SAND=vec3(.50,.355,.215);uniform vec3 paint;vec3 alb,emi;float ro,me,cc,bmp,bs;
float ln(float d,float w){return 1.-smoothstep(w*.4,w,abs(d));}
void mat(int id,vec3 q,vec3 n,vec3 P){float f=fb(q*3.),g=fb(q*11.+5.),h=n3(q*38.);emi=vec3(0);me=0.;cc=0.;bmp=0.;bs=8.;ro=.6;float dust=0.;float up=sat(n.y);
 if(id==0){ // coach paint, glass and trim, all painted from position
  float ax=abs(q.x),z=q.z,y=q.y;alb=paint*(.9+.3*h13(floor(q*90.)));ro=.32;me=.25;cc=1.;
  float cab=step(1.335,y);float wc=.80-.42*(y-1.25);
  float ws=smoothstep(.0,.015,min(min(z-.36+ax*ax*.16,1.02-z-ax*ax*.14),min(wc-.075-ax,y-1.335)));
  float rw=smoothstep(.0,.015,min(min(-.98-z-ax*ax*.1,z+1.72),min(.60-ax-.10*sat(-z-1.),y-1.35)));
  float top=1.735-.42*pow(sat((z+.12)/.78),2.)-.36*pow(sat((-.12-z)/1.02),2.);
  float sd=min(min(top-y,y-1.365),min(z+1.12,.70-z))*step(.42,abs(n.x));float sg=smoothstep(.0,.012,sd)*cab*(1.-ln(z+.18,.022));
  float trim=cab*step(.42,abs(n.x))*(1.-smoothstep(.0,.03,abs(sd+.012)));
  float gls=max(max(ws,rw)*step(abs(n.x),.80),sg);
  float cut=0.;cut=max(cut,ln(ax-.60-.05*(z-1.5),.022)*step(.93,z)*step(z,2.16)*step(.5,n.y));cut=max(cut,ln(z-2.16,.02)*step(ax,.62)*step(.4,n.y));cut=max(cut,ln(z-.80,.022)*step(.55,ax)*step(y,1.32));cut=max(cut,ln(z+.62,.022)*step(.7,ax)*step(y,1.32));cut=max(cut,ln(z+1.86,.02)*step(ax,.62)*step(.3,n.y));cut=max(cut,ln(ax-.62,.018)*step(z,-1.86)*step(.3,n.y));
  cut=max(cut,ln(y-1.02+.03*z,.016)*step(.85,ax)*step(z,.8)*step(-.62,z)*.5);
  float vent=step(abs(ax-.33),.12)*step(abs(z-1.38),.17)*step(.6,n.y);cut=max(cut,vent*step(.45,fract(z*17.)));
  alb*=1.-cut*.9;cc*=1.-cut;
  float wear=smoothstep(.62,.72,g+.16*step(.9,abs(n.z)));alb=mix(alb,vec3(.10,.085,.07),wear*.45);
  if(gls>.5){alb=vec3(.008,.010,.011);ro=.06;me=0.;cc=1.4;dust-=.12;}
  if(trim>.5&&gls<.5){alb=vec3(.72);me=1.;ro=.16;cc=0.;}
  float gr=step(max(abs(ax)-.38,abs(y-.985)-.17),0.)*step(.55,n.z);if(gr>.5){vec2 m=abs(fract(vec2(q.x+y,q.x-y)*13.)-.5);alb=mix(vec3(.01),vec3(.5),step(.36,max(m.x,m.y)));me=.8;ro=.3;cc=0.;}
  dust+=smoothstep(1.15,.62,y)*.62*smoothstep(.10,.75,f)+up*.16*smoothstep(.30,.80,f*.75+h*.25)+up*.07+.55*smoothstep(.9,.62,abs(abs(z)-1.45))*smoothstep(1.02,.7,y);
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
 else{alb=vec3(.45,.02,.015);ro=.1;cc=1.5;emi=vec3(.3);}
 dust=sat(dust);alb=mix(alb,SAND*(.85+.3*h),dust);ro=mix(ro,.95,dust);me*=1.-dust;cc*=1.-dust;}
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
