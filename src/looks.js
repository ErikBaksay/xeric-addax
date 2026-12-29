
// ───────── looks: painted names and numbers, the flag on its whip, horns ─────────
// round-stroke letters on a 4 by 6 grid: strokes are separated by spaces, points are pairs of digits, y counts down
const GLY={A:'06 01 10 30 41 46,03 43',B:'00 06 36 45 44 33 03,33 42 41 30 00',C:'41 30 10 01 05 16 36 45',D:'00 06 26 44 42 20 00',E:'40 00 06 46,03 33',F:'40 00 06,03 33',G:'41 30 10 01 05 16 36 45 43 23',H:'00 06,40 46,03 43',I:'20 26',J:'40 45 36 16 05 04',K:'00 06,40 03 46',L:'00 06 46',M:'06 00 23 40 46',N:'06 00 46 40',O:'10 30 41 45 36 16 05 01 10',P:'06 00 30 41 42 33 03',Q:'10 30 41 45 36 16 05 01 10,24 46',R:'06 00 30 41 42 33 03,23 46',S:'41 30 10 01 02 13 33 44 45 36 16 05',T:'00 40,20 26',U:'00 05 16 36 45 40',V:'00 26 40',W:'00 16 23 36 40',X:'00 46,40 06',Y:'00 23 40,23 26',Z:'00 40 06 46',0:'10 30 41 45 36 16 05 01 10',1:'01 20 26',2:'01 10 30 41 42 06 46',3:'00 40 23 33 44 45 36 16 05',4:'36 30 04 44',5:'40 00 03 33 44 45 36 16 05',6:'40 20 02 05 16 36 45 44 33 03',7:'00 40 16',8:'13 02 01 10 30 41 42 33 13 04 05 16 36 45 44 33',9:'43 13 02 01 10 30 41 44 26 06','-':'13 33'};
const NUM=['7','12','24','31','88'],MAXN=8,cleanName=s=>String(s??'').toUpperCase().replace(/[^A-Z0-9 -]/g,'').replace(/ +/g,' ').trim().slice(0,MAXN).trim(),plateText=c=>CARS[c].look.name||NUM[c];
let TN=null,TNs='';
// one texture holds the lettering; long names are squeezed, short numbers keep their shape
function lettering(s){if(TN&&s===TNs)return TN;const c=document.createElement('canvas'),x=c.getContext('2d');c.width=512;c.height=256;x.fillStyle='#000';x.fillRect(0,0,512,256);const w=[...s].map(q=>q===' '?2.4:/[1I]/.test(q)?3.4:5.5),n=w.reduce((a,b)=>a+b,0)-1.5,k=min(33,466/n);x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';x.lineWidth=cl(k*1.05,13,33);let X=256-n*k/2;
 [...s].forEach((q,i)=>{for(const l of(GLY[q]||'').split(',')){if(!l)continue;x.beginPath();for(const p of l.split(' '))x.lineTo(X+(+p[0]-(/[1I]/.test(q)?1:0))*k,29+p[1]*33);x.stroke()}X+=w[i]*k});
 if(TN)gl.deleteTexture(TN);TN=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,TN);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);TNs=s;return TN}
// everything the paint shader needs to know about the car being drawn
function dressU(u,c){const l=CARS[c].look,K=CARS[c],up2=FIT.up[2]>1;bind(3,lettering(plateText(c)));gl.uniform1i(u.tN,3);const pl=[0,1,2,3,4][l.num]||(l.pat===4?3:0),br=pl===4;
 gl.uniform4f(u.pt,l.pat,l.fin,pl,l.emb);gl.uniform3fv(u.p2,lin(SEC[l.sec][1]));gl.uniform3fv(u.fc,lin(FLC[l.flag]||'#000000'));gl.uniform2f(u.fp,...FP);gl.uniform3fv(u.nr,K.nr);
 // the bonnet number makes room for the engine and for bonnet armour
 gl.uniform3fv(u.nb,l.eng?[1.95,.27,.125]:br?[1.62,.28,.13]:up2?[1.52,.27,.20]:[1.50,.50,.25])}
const bakeKey=c=>LOOKS.filter(q=>!q.r).map(q=>CARS[c].look[q.k]).join()+'|'+plateText(c);
// ── flag: a sprung whip at the back of the car and a cloth that follows the wind ──
const FP=[2.86,-2.05],FX_=.84,FLN=14,flagMesh=()=>{const v=[],I=[];for(let i=0;i<=16;i++)for(const y of[FP[0],FP[0]+.6])for(const s of[1,-1]){const u=i/16,w=.10*u*sin(u*7.5),d=.10*(7.5*u*cos(u*7.5)+sin(u*7.5)),n=nrm([s,0,s*d]);v.push(FX_+w+s*.004,y,FP[1]-u,...n,47)}for(let i=0;i<16;i++){const a=i*4;I.push(a,a+4,a+2,a+2,a+4,a+6,a+1,a+3,a+5,a+3,a+7,a+5)}return[{v,i:I},tube([[FX_,.95,FP[1]],[FX_,3.5,FP[1]]],[.020,.010],1,6),at(lathe([[.035,.0],[.035,.12],[.0,.13]],3,8),FX_,1.0,FP[1])]};
const W_={x:0,z:0,vx:0,vz:0,cx:0,cz:0,a:0,w:0,ph:0};
function flagStep(dt){const f=W_,ax=cl((C.vx-f.cx)/dt,-70,70),az=cl((C.vz-f.cz)/dt,-70,70);f.cx=C.vx;f.cz=C.vz;const gx=cl(-C.vx*.022,-.75,.75),gz=cl(-C.vz*.022,-.75,.75);f.vx+=((gx-f.x)*85-f.vx*2.6-ax*.16)*dt;f.vz+=((gz-f.z)*85-f.vz*2.6-az*.16)*dt;f.x=cl(f.x+f.vx*dt,-1.3,1.3);f.z=cl(f.z+f.vz*dt,-1.3,1.3);
 const wx=2.6-C.vx,wz=.9-C.vz,w=hypot(wx,wz);let e=atan2(wx,wz)-f.a;e-=TAU*round(e/TAU);f.a+=e*min(1,dt*(2+w*.5));f.w+=(w-f.w)*min(1,dt*3);f.ph+=dt*(5+min(26,f.w*1.1))}
const pFl=prog(COM+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 t;out vec3 N,U;out float D;void main(){N=n;U=t;vec3 q=p-cam;D=q.y*SP+q.z*CP;gl_Position=prj(p);gl_Position.z=0.;}`,COM+EMB+`in vec3 N,U;in float D;uniform vec3 fc;uniform int em;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
void main(){vec3 n=normalize(N);if(dot(n,vec3(0.,SP,CP))<0.)n=-n;vec3 a=U.z>.5?vec3(.03):cloth(U.xy,em,fc);if(U.z<.5)a*=.86+.14*step(.03,min(min(U.y,1.-U.y),1.-U.x));vec3 L=normalize(SL);float s=dot(n,L);s=mix(.40+.60*abs(s),max(s,0.),U.z);
 gl_FragDepth=clamp(.5-(D+.10)/120.,0.,1.);o0=vec4(a*(sun*s+sky*(.62+.38*n.y)),1.);o1=vec4(sqrt(a),1.);o2=vec4(n*.5+.5,1.);}`);
const vFl=gl.createVertexArray(),bFl=gl.createBuffer(),aFl=new Float32Array(9*6*(FLN+9));{gl.bindVertexArray(vFl);gl.bindBuffer(gl.ARRAY_BUFFER,bFl);gl.bufferData(gl.ARRAY_BUFFER,aFl.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}gl.bindVertexArray(null)}
function drawFlag(){const l=car().look;if(!l.flag||C.dead||!S.on&&!Q.has('test'))return;const f=W_,s=sin(C.yaw),c=cos(C.yaw),bx=C.x+FX_*c+FP[1]*s,bz=C.z-FX_*s+FP[1]*c,by=C.y+.95+(FP[1]*(C.air?cl(C.vy*.012,-.25,.2):0));let k=0;
 if(!view(bx,bz,4,by))return;const cx=U.cam[0],cz=U.cam[2],X=cx+wrap(bx-cx),Z=cz+wrap(bz-cz);
 // the whip is a quarter of a bow: straight at the foot, bent most at the tip
 const H=2.55,P=h=>{const t=h/H,q=t*t,d=(f.x*f.x+f.z*f.z)*.22;return[X+f.x*q,by+h-d*q,Z+f.z*q]},put=(p,n,u,v,w)=>{aFl.set([...p,...n,u,v,w],k);k+=9};
 for(let i=0;i<8;i++){const a=P(i/8*H),b=P((i+1)/8*H),w=mix(.034,.018,i/8),q=[[a,-w],[a,w],[b,-w],[a,w],[b,w],[b,-w]];for(const[p,o]of q)put([p[0]+o,p[1],p[2]],[o>0?.7:-.7,.4,.6],0,0,1)}
 const sl=1-ss(2,11,f.w),dx=sin(f.a),dz=cos(f.a),am=.09+.06*sl,LN=1.45*(1-.35*sl),R=[];for(let i=0;i<=FLN;i++){const u=i/FLN,row=[];for(const v of[1,0]){const p=P(H-.02-(1-v)*.87),wv=am*u**.7*sin(u*7-f.ph+(1-v)*.7),ln=(1-v)*.62*min(1,u*2.2)*abs(dz)+wv;row.push([p[0]+dx*u*LN+dz*ln,p[1]-sl*u*u*.6,p[2]+dz*u*LN-dx*ln])}R.push(row)}
 const nn=R.map((r,i)=>{const a=R[max(0,i-1)],b=R[min(FLN,i+1)];return nrm(crs(sub(b[0],a[0]),sub(r[0],r[1])))});for(let i=0;i<FLN;i++)for(const[j,v]of[[0,1],[0,0],[1,1],[0,0],[1,0],[1,1]])put(R[i+j][1-v],nn[i+j],(i+j)/FLN,v,0);
 setU(pFl);gl.uniform3fv(pFl.fc,lin(FLC[l.flag]));gl.uniform1i(pFl.em,l.emb);gl.bindVertexArray(vFl);gl.bindBuffer(gl.ARRAY_BUFFER,bFl);gl.bufferSubData(gl.ARRAY_BUFFER,0,aFl,0,k);gl.drawArrays(gl.TRIANGLES,0,k/9)}
// ── what the driver chose, for the parts drawn while driving ──
const litC=()=>LIT[car().look.lit][2],dstC=()=>DST[car().look.dst][2],nitC=()=>NIT[car().look.nit],trkT=()=>[0,4,5,6,7][car().look.trk];
let HK=-9;const honk=()=>{const n=performance.now()/1000;if(n-HK<.45)return;HK=n;sfx('h'+car().look.horn)};
