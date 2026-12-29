// ───────── sprite baking: poses → atlas. A0 sun-lit light, A1 sky-lit light, A2 normal + depth, SH ground shadow ─────────
const AW=4096,SW=2048,SPR={},JOBS=[];let A0,A1,A2,SH,fA,fS;
const job=(name,parts,views,k=1,all)=>JOBS.push({name,parts,views,k,all});
// what the car is wearing right now, and its paint; car and gun sprites are re-rendered whenever this changes
const FIT={car:+(Q.get('car')||0),up:(Q.get('up')||'0,0,0,0,0,0').split(',').map(Number),paint:CARS[+(Q.get('car')||0)].paint,key:''},LV=[0,1,2].map(i=>Array(6).fill(i));
const yaws=n=>Array.from({length:n},(_,i)=>rotM(i/n*TAU));
{const H=v=>Q.has('few')?max(8,v>>2):v;
job('car',()=>carParts(FIT.up),yaws(H(64)),1,()=>CARS.flatMap((_,c)=>LV.map(u=>carParts(u,c,{eng:1,load:1,rim:1,dirt:1,tro:9})).concat([carParts([0,1,0,1,0,0],c,{load:1,rim:1,dirt:1,roof:3,bump:3})])));job('gun',()=>gunParts(FIT.up),yaws(H(32)),1,()=>LV.map(gunParts));job('nest',()=>nest(0),[rotM(.4),rotM(2.6)],.9);job('nestd',()=>nest(1),[rotM(.4),rotM(2.6)],.9);job('tower',tower,yaws(1));
// buildings: walls once per way of joining up, with extra variants for straight runs; then everything else level by level
for(let l=0;l<3;l++){for(let m=0;m<16;m++)job('w'+l,()=>wall(l,m,0),yaws(1));for(const m of[5,10])for(const v of[1,2])job('w'+l,()=>wall(l,m,v),yaws(1));job('g'+l,()=>gateFrame(l),[rotM(0),rotM(PI/2)]);job('tb'+l,()=>turretBase(l),yaws(1));job('th'+l,()=>turretHead(l),yaws(H(32)));job('a'+l,()=>arcTower(l),yaws(1));if(l)job('pt'+l,()=>pumpTank(l),yaws(1));if(l<2){job('fl'+l,()=>flood(l),yaws(1));job('by'+l,()=>bay(l),yaws(1))}}
job('leaf',gateLeaf,yaws(H(32)));for(let i=0;i<10;i++)job('pump',()=>pump(i/10),[rotM(2.2)]);
for(let i=0;i<3;i++)job('palm',()=>palm(i),yaws(1));for(let i=0;i<4;i++)job('rock',()=>rock(i,1.1+i*.5,.9+i*.35,1.0+i*.35),[rotM(i*1.3),rotM(i*1.3+2.5)]);for(let i=0;i<4;i++)job('tuft',()=>tuft(i),yaws(1));job('ribs',ribs,[rotM(.7),rotM(2.4)]);job('crate',crate,[rotM(.5),rotM(2.1)]);
for(let i=0;i<8;i++)job('m0',()=>skitter(i/8),yaws(16));job('m0d',()=>skitter(0,1),yaws(8));for(let i=0;i<6;i++)job('m1',()=>brute(i/6),yaws(16),.9);job('m1d',()=>brute(0,1),yaws(8),.9);for(let i=0;i<6;i++)job('m2',()=>spitter(i/6),yaws(16));job('m2d',()=>spitter(0,1),yaws(8));
const wv=[];for(const p of[-1.1,-.55,0,.55,1.1])for(let i=0;i<16;i++)wv.push(rotM(i/16*TAU,p));job('wh',wormHead,wv,.7);job('ws',wormSeg,wv,.7);
const bv=n=>BPI.flatMap(p=>Array.from({length:n},(_,i)=>rotM(i/n*TAU,p)));job('bh',bossHead,bv(12),.88);job('bg',bossSeg,bv(12),.7)}
const mul=(M,x,y,z)=>[M[0]*x+M[1]*y+M[2]*z,M[3]*x+M[4]*y+M[5]*z,M[6]*x+M[7]*y+M[8]*z],mulT=(M,x,y,z)=>[M[0]*x+M[3]*y+M[6]*z,M[1]*x+M[4]*y+M[7]*z,M[2]*x+M[5]*y+M[8]*z];
const pack=(L,W,w,h,x,y)=>{L.sort((a,b)=>b[h]-a[h]);let X=0,Y=0,R=0;for(const f of L){if(X+f[w]+3>W){X=0;Y+=R+3;R=0}f[x]=X;f[y]=Y;X+=f[w]+3;R=max(R,f[h])}return Y+R};
function rects(j,V){const fr=[];for(const M of j.views){let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9,a0=9e9,a1=-9e9,b0=9e9,b1=-9e9,z=0;const st=V.length>2e5?30:10;for(let k=0;k<V.length;k+=st){const a=V[k],b=V[k+1],c=V[k+2],X=M[0]*a+M[1]*b+M[2]*c,Y=M[3]*a+M[4]*b+M[5]*c,Z=M[6]*a+M[7]*b+M[8]*c,s=Y*CP-Z*SP,d=abs(Y*SP+Z*CP),h=max(Y,0),p=X-SX*h,q=Z-SZ*h;if(X<x0)x0=X;if(X>x1)x1=X;if(s<y0)y0=s;if(s>y1)y1=s;if(d>z)z=d;if(p<a0)a0=p;if(p>a1)a1=p;if(X<a0)a0=X;if(X>a1)a1=X;if(q<b0)b0=q;if(q>b1)b1=q;if(Z<b0)b0=Z;if(Z>b1)b1=Z}
 fr.push({M,name:j.name,x0:x0-.06,y0:y0-.06,ww:x1-x0+.12,hh:y1-y0+.12,zr:z+.3,sx:a0-.7,sz:b0-.7,sd:j.sd||16,sW:ceil((a1-a0+1.4)*(j.sd||16)),sH:ceil((b1-b0+1.4)*(j.sd||16))})}return fr}
const DIR=new Float32Array(K*4);for(let i=0;i<K;i++){const y=1-(i+.5)/K*2,r=sqrt(1-y*y),a=i*2.399963;DIR.set([cos(a)*r,y,sin(a)*r,0],i*4)}
const JIT=Array.from({length:SUNS},(_,i)=>{const r=.028*sqrt((i+.5)/SUNS),a=i*2.4;return nrm([SL[0]+cos(a)*r,SL[1]+sin(a)*r*.8,SL[2]+sin(a)*r])});
const darr=(n,s)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.DEPTH_COMPONENT16,s,s,n);for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,p,v);const f=gl.createFramebuffer();return{t,f,s}};
const globalA=i=>[A0,A1,SH][i];
const pPrev=prog(FST,`uniform sampler2D a,b,s;uniform float sd;uniform vec4 r,q,o;uniform vec2 R,sr;uniform float k,oy;out vec4 f;void main(){vec2 m=(gl_FragCoord.xy-R*vec2(R.x>R.y*1.2?.70:.5,R.x>R.y*1.2?.56:.74))*k;m.y+=oy;vec2 g=vec2(m.x,-m.y/SP);
 float gr=fb(vec3(g*1.3,1.))+.5*fb(vec3(g*9.,2.));vec3 sand=vec3(.50,.355,.215)*(.55+.5*gr);vec2 t=(g-q.xy)*sd;vec2 v=vec2(1);if(all(greaterThan(t,vec2(.5)))&&all(lessThan(t,q.zw-.5)))v=textureLod(s,(t+sr)/vec2(textureSize(s,0)),0.).rg;
 vec3 S=vec3(3.0,2.15,1.35),B=vec3(.55,.62,.85);vec3 c=sand*(S*SL.y*v.x+B*v.y);vec2 p=(m-o.xy)*o.z;if(all(greaterThan(p,vec2(0)))&&all(lessThan(p,r.zw))){vec2 u=(p+r.xy)/vec2(textureSize(a,0));vec4 A=textureLod(a,u,0.),C=textureLod(b,u,0.);if(A.a>.01){vec3 x=A.rgb/A.a,y=C.rgb/A.a;c=mix(c,x*x*4.*S+y*y*2.*B,A.a);}}
 c*=exp(-dot(m,m)*.012);c=film(c*2.);f=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`);
function preview(f,z,at=null,oy=0){const[A0,A1,SH]=at||[globalA(0),globalA(1),globalA(2)];resize();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const u=pPrev;gl.useProgram(u.p);gl.uniform1f(u.oy,oy);gl.uniform1f(u.sd,f.sd);[A0,A1,SH].forEach((t,i)=>bind(i,t));gl.uniform1i(u.a,0);gl.uniform1i(u.b,1);gl.uniform1i(u.s,2);gl.uniform4f(u.r,f.u,f.v,f.w,f.h);gl.uniform4f(u.q,f.sx,f.sz,f.sW,f.sH);gl.uniform4f(u.o,f.x0,f.y0,f.k,0);gl.uniform2f(u.sr,f.su,f.sv);gl.uniform2f(u.R,cv.width,cv.height);gl.uniform1f(u.k,(z||(f.name==='car'||f.name[0]==='m'?8.2:max(8,f.hh*2.1,f.ww*1.5)))/min(cv.height,cv.width*1.1));gl.bindVertexArray(VAO0);gl.drawArrays(gl.TRIANGLES,0,3)}
// wait for the GPU itself, not just for the commands to be queued
const idle=()=>new Promise(r=>requestAnimationFrame(r)),gpu=async()=>{const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();for(let i=0;i<4000;i++){await idle();const q=gl.clientWaitSync(s,0,0);if(q!==gl.TIMEOUT_EXPIRED)break}gl.deleteSync(s)};
// one mesh on the GPU, its depth maps, and one finished frame; shared by the first bake, later refits and the garage still
let DK,DS;const KD=Array.from({length:K},(_,i)=>DIR.subarray(i*4,i*4+3));
const kit=TS=>{const t=[rgbaf(TS,TS,gl.NEAREST),rgbaf(TS,TS,gl.NEAREST),rgba8(TS,TS,gl.NEAREST)],d=dep(TS,TS),f=fbo(t,d);return{TS,t,f,free(){for(const x of[...t,d])gl.deleteTexture(x);gl.deleteFramebuffer(f)}}};
const upload=(j,P)=>{j.vao=gl.createVertexArray();gl.bindVertexArray(j.vao);j.b=[gl.createBuffer(),gl.createBuffer()];gl.bindBuffer(gl.ARRAY_BUFFER,j.b[0]);gl.bufferData(gl.ARRAY_BUFFER,P.V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,j.b[1]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,P.I,gl.STATIC_DRAW);[[3,0],[3,12],[3,24],[1,36]].forEach(([c,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,c,gl.FLOAT,false,40,o)});gl.bindVertexArray(null);j.n=P.I.length;j.c=P.c;j.r=P.r},drop=j=>{j.b.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(j.vao)};
const depths=(j,arr,dirs)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,arr.f);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,arr.s,arr.s);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.useProgram(pDepth.p);gl.uniform3fv(pDepth.c,j.c);gl.uniform1f(pDepth.r,j.r);gl.bindVertexArray(j.vao);dirs.forEach((d,i)=>{gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,arr.t,0,i);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform3f(pDepth.d,d[0],d[1],d[2]);gl.drawElements(gl.TRIANGLES,j.n,gl.UNSIGNED_INT,0)})};
// B: working buffers, D: destination {A,S,SH}
function shade(j,f,B,D){const M=f.M,TS=B.TS,J=JIT.map(d=>mulT(M,...d));gl.disable(gl.BLEND);depths(j,DS,J);const JF=new Float32Array(J.flat());
 const com=u=>{gl.useProgram(u.p);bind(0,DK.t,gl.TEXTURE_2D_ARRAY);bind(1,DS.t,gl.TEXTURE_2D_ARRAY);gl.uniform1i(u.tK,0);gl.uniform1i(u.tS,1);gl.uniform4fv(u.D,DIR);gl.uniform3fv(u.J,JF);gl.uniform3fv(u.c,j.c);gl.uniform1f(u.r,j.r);gl.uniformMatrix3fv(u.M,true,M)};
 gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,D.S);gl.viewport(f.su,f.sv,f.sW,f.sH);com(pShadow);gl.uniform4f(pShadow.o,f.sx,f.sz,f.su,f.sv);gl.uniform1f(pShadow.sd,f.sd);gl.bindVertexArray(VAO0);gl.drawArrays(gl.TRIANGLES,0,3);
 const S=cl(floor(TS/max(f.w,f.h)),1,+(Q.get('ss')||3)),W=f.w*S,Hh=f.h*S;gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.viewport(0,0,W,Hh);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const u=pBake;com(u);bind(2,D.SH);gl.uniform1i(u.tG,2);gl.uniform4f(u.g,f.sx,f.sz,f.su,f.sv);gl.uniform2f(u.gs,f.sW,f.sH);gl.uniform1f(u.sd,f.sd);gl.uniform4f(u.w,f.x0,f.y0,f.w/f.k,f.h/f.k);gl.uniform1f(u.zr,f.zr);gl.uniform3fv(u.paint,FIT.paint);gl.uniform1f(u.dirt,[.12,1,2.4][CARS[FIT.car].look.dirt]);gl.uniform2fv(u.past,j.name==='gun'?[0,0]:HIST(FIT.car));dressU(u,FIT.car);gl.bindVertexArray(j.vao);
 // very large frames go in strips, so no single draw holds the GPU for long
 const n=ceil(Hh/900);if(n<2)gl.drawElements(gl.TRIANGLES,j.n,gl.UNSIGNED_INT,0);else{gl.enable(gl.SCISSOR_TEST);for(let i=0;i<n*3;i++){gl.scissor(0,floor(i*Hh/n/3),W,ceil(Hh/n/3));gl.drawElements(gl.TRIANGLES,j.n,gl.UNSIGNED_INT,0);gl.flush()}gl.disable(gl.SCISSOR_TEST)}
 gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,D.A);gl.viewport(f.u,f.v,f.w,f.h);gl.useProgram(pDown.p);B.t.forEach((x,i)=>bind(i,x));gl.uniform1i(pDown.a,0);gl.uniform1i(pDown.b,1);gl.uniform1i(pDown.c,2);gl.uniform2f(pDown.o,f.u,f.v);gl.uniform1i(pDown.S,S);gl.bindVertexArray(VAO0);gl.drawArrays(gl.TRIANGLES,0,3)}
// render every frame of some jobs, as many per batch as the GPU finishes comfortably
async function shoot(jobs,on,pose_){const key=fitKey();const B=kit(1024),D={A:fA,S:fS,SH},total=jobs.reduce((a,j)=>a+j.fr.length,0);let done=0,last=performance.now(),budget=1;
 for(const j of jobs){if(pose_)upload(j,pose([j.parts()]));depths(j,DK,KD);for(const f of j.fr){shade(j,f,B,D);done++;if(done%budget===0){on(done,total,f);await gpu();const now=performance.now(),e=now-last;budget=cl(round(budget*(e<40?1.6:e>90?.6:1)+.2),1,48);last=now}}drop(j)}B.free();FIT.key=key}
const fitKey=()=>FIT.car+'|'+FIT.up.join()+'|'+FIT.paint.join()+'|'+bakeKey(FIT.car)+'|'+HIST(FIT.car).join();
const refit=async on=>{if(FIT.key!==fitKey())await shoot(JOBS.filter(j=>j.name==='car'||j.name==='gun'),on,1)};
async function bake(){const go=$('go');let all=[],n=0;
 for(const j of JOBS){const P=pose([j.parts()]);upload(j,P);let V=P.V;if(j.all){const A=j.all().map(p=>pose([p]).V);V=new Float32Array(A.reduce((a,v)=>a+v.length,0));let o=0;for(const v of A){V.set(v,o);o+=v.length}}j.fr=rects(j,V);all.push(...j.fr);(SPR[j.name]=SPR[j.name]||[]).push(...j.fr);j.tri=j.n/3;go.textContent=`Modelling ${++n} of ${JOBS.length}`;await idle()}
 const mx=gl.getParameter(gl.MAX_TEXTURE_SIZE);let km=1,ah;for(;;km*=.92){for(const j of JOBS)for(const f of j.fr){f.k=PX*j.k*km;f.w=ceil(f.ww*f.k);f.h=ceil(f.hh*f.k)}ah=pack(all,AW,'w','h','u','v');if(ah<=min(mx,6144))break}
 const sh=pack(all,SW,'sW','sH','su','sv');A0=rgba8(AW,ah+4);A1=rgba8(AW,ah+4);A2=rgba8(AW,ah+4);SH=tex(SW,sh+4,gl.RG8,gl.RG,gl.UNSIGNED_BYTE);fA=fbo([A0,A1,A2]);fS=fbo([SH]);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);DK=darr(K,256);DS=darr(SUNS,512);
 await shoot(JOBS,(d,t,f)=>{if(!Q.has('test'))preview(f);go.textContent=`Rendering frame ${d} of ${t}`});
 // particle flipbook
 FX=rgba8(2048,2048);const f=fbo([FX]);gl.viewport(0,0,2048,2048);gl.useProgram(pVol.p);gl.bindVertexArray(VAO0);gl.enable(gl.SCISSOR_TEST);for(let i=0;i<64;i++){gl.scissor(i%8*256,(i>>3)*256,256,256);gl.drawArrays(gl.TRIANGLES,0,3);if(i%8===7)await gpu()}gl.disable(gl.SCISSOR_TEST);gl.deleteFramebuffer(f);
 return{tris:JOBS.map(j=>[j.name,j.tri|0,j.fr.length]),frames:all.length,atlas:[AW,ah],shadow:[SW,sh],scale:km}}
let FX;
// the garage still: car and gun together, one large frame per turn, kept in its own textures
let HE=null;const hero={open(yaw,n=coarse?900:1024){const A=[0,1,2].map(()=>rgba8(n,n)),sh=tex(1024,1024,gl.RG8,gl.RG,gl.UNSIGNED_BYTE);HE={n,A,sh,D:{A:fbo(A),S:fbo([sh]),SH:sh},B:kit(coarse?1024:2048),j:null};this.model();this.turn(yaw)},
 model(){if(HE.j)drop(HE.j);HE.j={name:'hero',sd:56};HE.P=pose([carParts(FIT.up),car().look.flag?flagMesh():[],at(cat(pose2(gunParts(FIT.up))),...[.02,...CARS[FIT.car].gun],HE.aim||0)]);upload(HE.j,HE.P);depths(HE.j,DK,KD)},
 turn(yaw){HE.yaw=yaw;HE.j.views=[rotM(yaw)];const f=rects(HE.j,HE.P.V)[0];f.k=min(HE.n/f.ww,HE.n/f.hh,170)*.99;f.w=ceil(f.ww*f.k);f.h=ceil(f.hh*f.k);f.u=f.v=f.su=f.sv=0;f.sW=min(f.sW,1024);f.sH=min(f.sH,1024);HE.f=f;shade(HE.j,f,HE.B,HE.D)},
 show(z=innerWidth<innerHeight?9.5:7.4){const o=rs,F=car().look.flag?1:0;rs=1;preview(HE.f,z*(1+.16*F),[HE.A[0],HE.A[1],HE.sh],F*(innerWidth<innerHeight?.1:.75));rs=o},
 close(){drop(HE.j);HE.B.free();for(const t of[...HE.A,HE.sh])gl.deleteTexture(t);gl.deleteFramebuffer(HE.D.A);gl.deleteFramebuffer(HE.D.S);HE=null}};

// ───────── world height: seamless 1024 m tile ─────────
const N=1024,H=new Float32Array(N*N),HF=4,WL=3.35,PLX=17,PLZ=-13,wrap=d=>d-1024*round(d/1024);
{const sd=new Float32Array(4096);let s=7;for(let i=0;i<4096;i++){s=s*16807%2147483647;sd[i]=s/2147483647}
const vn=(x,y,f,o)=>{x=x*f/N;y=y*f/N;let i=floor(x),j=floor(y),u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);const i1=(i+1)%f,j1=(j+1)%f,h=(p,q)=>sd[(o+p*67+q*131)&4095];return mix(mix(h(i,j),h(i1,j),u),mix(h(i,j1),h(i1,j1),u),v)};
const prof=p=>{p-=floor(p);if(p<.7){p/=.7;return p*p*(1.8-.8*p)}return(1-(p-.7)/.3)**1.4};
for(let z=0,k=0;z<N;z++)for(let x=0;x<N;x++,k++){const w=vn(x,z,5,11)*1.7+vn(x,z,13,97)*.35;let h=prof(x*13/N+z*3/N+w)*(1.5+6.5*vn(x,z,6,311))+prof(x*31/N-z*9/N+vn(x,z,9,501)*1.8)*1.5*vn(x,z,7,77)+vn(x,z,19,5)*.8+vn(x,z,2,900)*5;
 const dx=wrap(x),dz=wrap(z),d=hypot(dx,dz);h=mix(HF,h,ss(38,85,d));const r=hypot(dx-PLX,dz-PLZ)+1.6*sin(atan2(dz-PLZ,dx-PLX)*3+1);h-=2.0*ss(11.5,2,r);H[k]=h}
const T=new Float32Array(N*N);for(let q=0;q<2;q++){for(let k=0;k<N*N;k++){const x=k&1023,z=k>>10;T[k]=(H[k]*4+(H[z<<10|(x+1&1023)]+H[z<<10|(x-1&1023)]+H[(z+1&1023)<<10|x]+H[(z-1&1023)<<10|x])*2)/12}H.set(T)}}
const gh=(x,z)=>{let i=floor(x),j=floor(z);const u=x-i,v=z-j,i1=i+1&1023,j1=(j+1&1023)<<10;i&=1023;j=(j&1023)<<10;return mix(mix(H[j+i],H[j+i1],u),mix(H[j1+i],H[j1+i1],u),v)};
