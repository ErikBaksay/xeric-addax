// ───────── the Swallower: every third night something enormous comes for the buildings, not for the car ─────────
// modelled at half size and drawn BS times larger; z points forward, out of the mouth
const BS=2.1,BEV=3,bossSkin=(x,y,z)=>.15*(fb3(x*2.2,y*2.2,z*2.2)-.5);
// overlapping plates along the back, soft folds underneath
const bossSeg=()=>{const p=[sdf((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x),pl=((z+3)*1.15)%1;let d=smax(r-1.34-.16*pl,abs(z)-1.05,.5);d-=.07*ss(.2,1,cos(a*8))*(1-pl);return d+bossSkin(x,y,z)},[-1.8,-1.8,-1.25,1.8,1.8,1.25],.085,45)];
 for(let i=0;i<8;i++){const a=i/8*TAU+.2,c=cos(a),s=sin(a);p.push(tube([[c*1.35,s*1.35,.35],[c*1.78,s*1.78,-.05],[c*2.0,s*2.0,-.62]],[.22,.13,.01],16,7))}return p};
// five jaws that fold open like a flower around a burning throat
const bossHead=()=>{const F=TAU/5,p=[sdf((x,y,z)=>{const r=hypot(x,y),a=atan2(y,x),b=a-F*round(a/F),X=r*cos(b),Y=r*sin(b);let d=smax(r-1.30-.10*sin(z*5.5),abs(z+.2)-1.25,.5);
  // one jaw, leaning out by about forty degrees
  const u=X-1.62,w=z-1.62,o=u*.80-w*.60,l=u*.60+w*.80;d=smin(d,ell(o,Y,l,.24,.74*(1-.32*cl(l,-1,1.2)),1.15),.22);d=smax(d,-(r-(.42+.62*ss(-.9,1.2,z))),.14);return d+bossSkin(x,y,z)*.8},[-2.75,-2.75,-1.55,2.75,2.75,2.75],.095,45),sph(0,0,-.05,.92,.92,.75,46,14)];
 for(let j=0;j<5;j++){const a=j*F,at_=(X,Y,z)=>[X*cos(a)-Y*sin(a),X*sin(a)+Y*cos(a),z];
  // teeth down both edges of every jaw and one long fang at its tip
  for(const s of[1,-1])for(let i=0;i<5;i++){const l=-.35+i*.32,Y=s*(.66-.10*i*i*.22),X=1.62+l*.60-.10,z=1.62+l*.80;p.push(tube([at_(X,Y,z),at_(X-.22,Y*.86,z+.16),at_(X-.46,Y*.66,z+.20)],[.085,.055,.004],16,6))}
  p.push(tube([at_(2.22,0,2.50),at_(2.20,0,2.86),at_(1.92,0,3.10)],[.14,.09,.005],16,7));
  // horns sweeping back between the jaws
  const b=a+F/2,c=cos(b),s=sin(b);p.push(tube([[c*1.25,s*1.25,.55],[c*1.85,s*1.85,.35],[c*2.25,s*2.25,-.35],[c*2.2,s*2.2,-1.15]],[.26,.20,.11,.01],16,8))}
 for(let k=0;k<2;k++)for(let i=0;i<13;i++){const a=(i+k*.5)/13*TAU,z=.95-k*.42,r=1.0-k*.16;p.push(tube([[cos(a)*r,sin(a)*r,z],[cos(a)*r*.74,sin(a)*r*.74,z+.20],[cos(a)*r*.52,sin(a)*r*.52,z+.24]],[.09,.055,.004],16,6))}return p};
const BPI=[-1.45,-.9,-.35,.2,.75,1.3];

// how it stands: [height of the neck, how far it leans out, height of the head]
const BP={under:[-6,0,-5],roar:[9,.6,12],stand:[10,4.6,8.6],wind:[11,1.2,12],hit:[7,9.5,1.6]};
const bossDay=()=>S.day%BEV===0,bossUp=b=>b.st>1,rumble=()=>{noise(95,38,1.5,1.1);tone(40,25,1.4,.8)};
const callBoss=()=>{const a=S.a0||rnd(TAU),n=S.day/BEV|0,hp=9000+5000*max(0,n-1);S.boss={r:2,boss:1,hp,mh:hp,x:cos(a)*78,z:sin(a)*78,yaw:a+PI,st:0,t:0,n:0,fl:0,path:[],seg:[],p:[...BP.under],q:0,gl:0};bossAim();say('The Swallower','It eats walls. Shoot it when it rises, the open mouth most of all.',5);sfx('roarb')};
// what to eat next: something close by, and every third time the water tower itself
function bossAim(){const b=S.boss,c=G.filter(solid).map(s=>[s,dist(s.x,s.z,b.x,b.z)]).sort((p,q)=>p[1]-q[1]);b.n++;
 if(!c.length||b.n%3===0){const a=atan2(b.x,b.z);b.gx=sin(a)*9.5;b.gz=cos(a)*9.5;b.tw=1}else{const s=c[floor(rnd(min(c.length,b.n>1?7:1)))][0];b.gx=s.x;b.gz=s.z;b.tw=0}}
// everything within r of a bite: buildings, creatures, the tower and the car
function bite(x,z,r,d,car,core){const g=gh(x,z);for(const s of G)if(solid(s)&&nearP(s,x,z)<r){s.hp-=d;s.fl=1}for(const m of M)if(m.st!==2&&dist(m.x,m.z,x,z)<r){m.vx+=rnd(9,-9);m.vz+=rnd(9,-9);hit(m,220,1)}if(hypot(x,z)<r+2)S.core-=core;
 const e=dist(C.x,C.z,x,z);if(!C.dead&&e<r+1.4&&C.y<g+3){hurt(car);const k=10/(e||1);C.vx+=wrap(C.x-x)*k;C.vz+=wrap(C.z-z)*k;C.vy=7;C.air=.01;C.y+=.15;lift(1)}
 for(let i=0;i<40;i++){const a=rnd(TAU),v=rnd(15,4);dust(x+cos(a)*r*.6,g+.4,z+sin(a)*r*.6,cos(a)*v,sin(a)*v,rnd(2.4,1),.85)}for(let i=0;i<3;i++)mark(x+rnd(2,-2),z+rnd(2,-2),rnd(TAU),r*2.1,r*2.1,3,1);S.shake=max(S.shake,cl(1.25-e*.015,.3,1))}
const ease=t=>t*t*(3-2*t),turnTo=(b,x,z,v)=>{let e=atan2(wrap(x-b.x),wrap(z-b.z))-b.yaw;e-=TAU*round(e/TAU);b.yaw+=cl(e,-v,v)};
function boss(dt){const b=S.boss;if(!b)return;const g=gh(b.x,b.z),rage=b.hp<b.mh*.5,go=n=>{b.st=n;b.t=0;b.f=[...b.p]},to=(P,k)=>{const e=ease(cl(k,0,1));b.p=b.f.map((v,i)=>mix(v,P[i],e))};b.t+=dt;b.fl=max(0,b.fl-dt*6);b.gl=max(0,b.gl-dt*1.6);
 if(b.hp<=0&&b.st!==9&&bossUp(b)){go(9);b.k=0;b.won=book.boss(b);sfx('roarb',b.x,b.z);S.left=0}
 if(b.st===0){// ploughing along just under the surface, plates breaking the sand
  const dx=wrap(b.gx-b.x),dz=wrap(b.gz-b.z),d=hypot(dx,dz)||1,sp=(rage?12:9.5)*min(1,.35+d*.12);b.x+=dx/d*sp*dt;b.z+=dz/d*sp*dt;b.yaw=atan2(dx,dz);const y=g-(b.t<1?mix(6,2.05,b.t):2.05),p=b.path,l=p[0];
  if(!l||hypot(b.x-l[0],b.z-l[2])>.3){p.unshift([b.x,y,b.z]);p.length=min(p.length,90);b.fu=(b.fu||0)+.3;if(b.fu>2){b.fu=0;mark(b.x,b.z,b.yaw,5.5,5,3,.8)}}
  if(rnd()<dt*60){const s=rnd()<.5?1:-1;dust(b.x+cos(b.yaw)*2.6*s,g,b.z-sin(b.yaw)*2.6*s,cos(b.yaw)*4*s,-sin(b.yaw)*4*s,rnd(1.5,.8),.75)}
  if((b.q-=dt)<0){b.q=1.3;const e=dist(b.x,b.z,C.x,C.z);if(e<60){rumble();S.shake=max(S.shake,.45-e*.006)}}
  b.seg=[];let a=0,i=0,q=[b.x,y,b.z];for(let k=0;k<7;k++){while(i<p.length-1&&a<k*3.3){const r=p[i++];a+=hypot(q[0]-r[0],q[2]-r[2]);q=r}if(a<k*3.3-1)break;const e=p[min(i+3,p.length-1)],f=p[max(i-3,0)]||q;b.seg.push({x:q[0],y:q[1]-(k?0:.5)-max(0,k-4)*.45,z:q[2],dx:f[0]-e[0]+sin(b.yaw)*.01,dy:f[1]-e[1],dz:f[2]-e[2]+cos(b.yaw)*.01,s:1})}
  if(d<.8||b.t>25){go(1);rumble();b.p=[...BP.under]}return}
 if(b.st===1){// the warning: the ground above its mouth shakes and sinks
  for(const s of b.seg)s.y-=dt*4;if(rnd()<dt*90){const a=rnd(TAU);dust(b.x+cos(a)*5,g,b.z+sin(a)*5,-cos(a)*5,-sin(a)*5,rnd(1.1,.5),.8)}S.shake=max(S.shake,cl(.55-dist(b.x,b.z,C.x,C.z)*.008,0,.5));if(b.t>1.5){go(2);b.up=b.up||T;b.f=[...BP.under];b.path=[];bite(b.x,b.z,4.6,1100,34,0);sfx('roarb',b.x,b.z);sfx('boom',b.x,b.z);mark(b.x,b.z,0,11,11,3,1);if(rage)for(let i=0;i<5;i++)spawn(i?0:2,b.x+cos(i*1.3)*5,b.z+sin(i*1.3)*5)}else return}
 // what it is looking at: the tower, the car if it is close, or the next building
 let tx=0,tz=0,car=0;const cd=dist(b.x,b.z,C.x,C.z);if(!b.tw){let o=null,od=30;for(const s of G)if(solid(s)){const e=dist(s.x,s.z,b.x,b.z);if(e<od&&e>4.5){od=e;o=s}}if(o){tx=o.x;tz=o.z}}if(!C.dead&&cd<(b.tw?22:36)&&b.st<5){car=1;tx=C.x;tz=C.z}
 if(b.st<5&&b.st>1)turnTo(b,tx,tz,dt*1.7);
 if(b.st===2){to(BP.roar,b.t/.75);if(b.t>1.25)go(3)}
 else if(b.st===3){to(BP.stand,b.t/.9);if(b.t>.9){go(4);b.q=.5}}
 else if(b.st===4){b.p[2]=BP.stand[2]+.5*sin(b.t*2.1);if((b.q-=dt)<.35)b.gl=1;if(b.q<=0){b.q=rage?1.25:1.7;const h=b.seg[0],n=rage?7:5,x0=h.x+h.dx*4,z0=h.z+h.dz*4,y0=h.y+h.dy*4,D=dist(tx,tz,x0,z0);if(D<40)for(let i=0;i<n;i++){const v=rnd(24,19),tt=max(D,5)/v,X=tx+(car?C.vx*tt*.7:0)+rnd(2.6,-2.6),Z=tz+(car?C.vz*tt*.7:0)+rnd(2.6,-2.6),ex=wrap(X-x0),ez=wrap(Z-z0),e=hypot(ex,ez)||1;fire(x0,y0,z0,ex/e,ez/e,e/tt,3,11,5.5*tt-(y0-gh(X,Z)-.6)/tt)}sfx('spit',b.x,b.z)}
  if(b.t>5.4){go(5);const e=b.tw?hypot(b.x,b.z):!C.dead&&cd<13?cd:dist(b.x,b.z,tx,tz);if(!b.tw&&!C.dead&&cd<13){tx=C.x;tz=C.z}b.ax=tx;b.az=tz;b.re=cl(e,6.5,11)}}
 else if(b.st===5){turnTo(b,b.ax,b.az,dt*3);to(BP.wind,b.t/.7);if(b.t>.8)go(6)}
 else if(b.st===6){const k=min(1,b.t/.26);b.p=b.f.map((v,i)=>mix(v,[BP.hit[0],b.re,BP.hit[2]][i],k*k));if(k===1){go(7);bite(b.x+sin(b.yaw)*b.re,b.z+cos(b.yaw)*b.re,4,700,30,110);sfx('boom',b.x,b.z);sfx('ram')}}
 else if(b.st===7){if(b.t>1.7)go(8)}
 else if(b.st===8){to(BP.under,b.t/1.1);if(rnd()<dt*50)dust(b.x+rnd(3,-3),g,b.z+rnd(3,-3),0,0,1.2,.7);if(b.t>1.1){b.path=[];go(0);bossAim()}}
 else if(b.st===9){to(BP.hit,b.t<1.7?.25+.2*sin(b.t*9):.45+(b.t-1.7)*1.4);if(b.t>b.k){b.k+=.22;const s=b.seg[floor(rnd(b.seg.length))];if(s){boom(s.x+rnd(2,-2),max(s.y,gh(s.x,s.z)),s.z+rnd(2,-2),4,40,0);gore(s.x,s.y,s.z,0,0,8,2.4)}}
  if(b.t>2.4){for(const s of b.seg){const y=max(s.y,gh(s.x,s.z));boom(s.x,y,s.z,6,60,0);gore(s.x,y,s.z,0,0,18,3.6);mark(s.x,s.z,rnd(6),11,11,1,1)}const w=500+250*(S.day/BEV|0);S.boss=null;S.scrap+=w;S.kills++;book.kill(1);S.bk++;S.shake=1;S.t=max(S.t,NIGHT-10);say('The Swallower is dead',w+' scrap and '+b.won+' Dawn is coming.',6);return}}
 // the spine: a curve from the hole in the ground up to the head, cut into plates of equal length
 const[h,l,H_]=b.p,sx=sin(b.yaw),sz=cos(b.yaw),cv_=t=>{const u=1-t,a=3*u*u*t,c=3*u*t*t,d=t*t*t,y=-7*u*u*u+h*.55*a+h*1.1*c+H_*d,r=l*.30*c+l*d,w=sin(T*1.5+y*.28)*.55*cl(y/8,0,1)*(b.st===4||b.st===3?1:.3);return[b.x+sx*r+sz*w,g+y,b.z+sz*r-sx*w]};
 b.seg=[];let q=cv_(1),pr=cv_(.96),acc=0,need=0;const add=(p,o)=>{const x=p[0]-o[0],y=p[1]-o[1],z=p[2]-o[2],m=hypot(x,y,z)||1;b.seg.push({x:p[0],y:p[1],z:p[2],dx:x/m,dy:y/m,dz:z/m,s:1})};add(q,pr);need=3.7;for(let i=1;i<=50&&b.seg.length<9;i++){const p=cv_(1-i/50);acc+=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(acc>=need){need+=3.3;add(p,cv_(max(0,1-(i+2)/50)));if(p[1]<g-4)break}q=p}
 if(b.st===2&&rnd()<dt*60||rnd()<dt*8)dust(b.x+rnd(3,-3),g,b.z+rnd(3,-3),rnd(3,-3),rnd(3,-3),rnd(1.4,.7),.6)}
// the segment the cursor is over on screen (it stands tall, so the ground behind it is not what the player means)
const bossPick=()=>{const b=S.boss;if(!b||!bossUp(b)||b.st>7)return null;let o=null,d=4;for(const s of b.seg){const g=gh(s.x,s.z);if(s.y<g)continue;const e=dist(s.x,s.z-(s.y-g)*CP/SP,aim.x,aim.z);if(e<d){d=e;o=s}}return o};
// phones aim by themselves: the head, unless something small is about to bite
const bossTouch=()=>{const b=S.boss;if(!b||!bossUp(b)||b.st>7||!b.seg[0]||dist(b.x,b.z,C.x,C.z)>36||near(C.x,C.z,8,0))return false;const s=b.seg[0],g=gh(s.x,s.z);aim.x=s.x;aim.y=g;aim.z=s.z-(s.y-g)*CP/SP;return true};
function drawBoss(rx,rz,li,pa){const b=S.boss,nt=U.nt;if(!b)return;b.seg.forEach((s,k)=>{const x=rx(s.x),z=rz(s.z),g=gh(x,z);if(s.y<g-(bossUp(b)?6:3.4))return;const hd=!k&&bossUp(b),yw=atan2(s.dx,s.dz),pi=-atan2(s.dy,hypot(s.dx,s.dz)),pp=cl(round((pi+1.45)/.55),0,5),n=12,A=SPR[hd?'bh':'bg'],q=yw/TAU*n,i=round(q),pu=.5+.5*sin(T*3);spr(A[pp*n+mod(i,n)],x,s.y,z,max(0,s.y-g),(q-i)*TAU/n,{s:BS*s.s,fl:b.fl*.16,em:hd?1.2+1.6*pu*nt+b.gl*5+nt*2:.6*nt});
  if(hd){const m=[x+s.dx*3,s.y+s.dy*3,z+s.dz*3],v=(.35+.65*nt)*(.6+.3*pu+b.gl*1.4);li(m[0],m[1]+.5,m[2],17,[3.2*v,1.15*v,.25*v]);pa(m[0]-s.dx*1.2,m[1]-s.dy*1.2,m[2]-s.dz*1.2,1.5+b.gl*.7,3,0,0,2.2*v,.8*v,.16*v,1,0)}})}
