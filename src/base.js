// ───────── base building ─────────
const CELL=3,WALL=0,GATE=1,GUN=2,ARC=3,PUMP=4,LAMP=5,BAY=6,UPG=7,SELL=8;
// what can be built: cost and strength at each level, and what the next level brings
const BT=[{n:'Wall',c:[10,15,30],hp:[420,1000,2200],d:['','Concrete, more than twice as strong','Spiked steel, five times as strong']},
 {n:'Gate',c:[30,30,60],hp:[500,1200,2600],d:['','Concrete posts, more than twice as strong','Steel posts, five times as strong']},
 {n:'Gun turret',c:[40,60,120],hp:[200,380,760],d:['','Four barrels, nearly twice the damage','Long cannons, three times the damage, reaches farther']},
 {n:'Arc tower',c:[70,80,150],hp:[240,420,760],d:['','Hits seven at once, and harder','Hits ten at once, almost three times as hard']},
 {n:'Scrap pump',c:[60,70,120],hp:[180,320,560],d:['','6 scrap every 4 seconds','10 scrap every 4 seconds']},
 {n:'Floodlight',c:[30,40],hp:[140,280],d:['','Twice the light, helps turrets farther away']},
 {n:'Repair bay',c:[50,60],hp:[300,600],d:['','Works faster and patches up buildings nearby']}];
const RAD=[0,0,1.12,.98,1.2,.6,0],TIER=[['Scrap wall','Concrete wall','Steel wall'],['Gate','Concrete gate','Steel gate']],full=s=>BT[s.t].hp[s.l],title=s=>TIER[s.t]?TIER[s.t][s.l]:BT[s.t].n+(s.l?', level '+(s.l+1):''),reach=(t,l)=>t===GUN?[27,27,34][l]:t===ARC?[14,16,19][l]:t===LAMP?[14,22][l]:0;
const blk=new Map(),key=(i,j)=>i*4096+j,on=(i,j)=>blk.get(key(i,j)),solid=s=>s&&s.t!==BAY;
const put=s=>{G.push(s);for(const c of s.cs)blk.set(key(...c),s)},take=s=>{const k=G.indexOf(s);if(k>=0)G.splice(k,1);for(const c of s.cs)if(on(...c)===s)blk.delete(key(...c))};
// v is what was paid in earlier visits, nw what was paid since build mode opened
const addS=(t,cs,ax=0)=>{const n=cs.length,s={t,l:0,cs,ax,i:cs[0][0],j:cs[0][1],x:cs.reduce((a,c)=>a+c[0],0)/n*CELL,z:cs.reduce((a,c)=>a+c[1],0)/n*CELL,hp:BT[t].hp[0],cd:rnd(),yaw:rnd(TAU),fl:0,v:0,nw:0,m:0,op:0,od:1};s.vr=floor(h3(s.i,s.j,9)*3);put(s);return s};
// ── how walls join ──
const joins=(q,k)=>q&&(q.t===WALL||q.t===GATE&&q.ax===(k&1)),mask=(i,j)=>{let m=0,n=0;for(let k=0;k<4;k++)if(joins(on(i+D4[k][0],j+D4[k][1]),k)){m|=1<<k;n++}if(n<2)for(let k=0;k<4;k++){const q=on(i+D4[k][0],j+D4[k][1]);if(q&&q.t>GATE&&q.t<BAY&&!(m>>k&1)){m|=1<<k;break}}return m};
// ── the ground around the oasis as a grid, for finding a way in ──
const FN=22,FW=FN*2+1,OC=new Array(FW*FW).fill(null),GC=new Float32Array(FW*FW).fill(1),FC=new Float32Array(FW*FW),FK=new Float32Array(FW*FW),ix=(i,j)=>abs(i)>FN||abs(j)>FN?-1:(i+FN)*FW+j+FN,ci=x=>round(wrap(x)/CELL);let FKt=-9,GCd=0;
const N8=[[1,0,1],[0,1,1],[-1,0,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
const toll=k=>GC[k]+(OC[k]?40+OC[k].hp/20:0);
// cheapest way from every cell to one goal; going through a building costs as much as breaking it down
function field(F,i0,j0){F.fill(9e9);const k0=ix(i0,j0);if(k0<0)return;const H=[k0],K=[0];F[k0]=0;
 const add=(c,k)=>{let i=H.length;while(i){const p=(i-1)>>1;if(K[p]<=c)break;H[i]=H[p];K[i]=K[p];i=p}H[i]=k;K[i]=c};
 while(H.length){const k=H[0],c=K[0],lk=H.pop(),lc=K.pop(),n=H.length;if(n){let i=0;for(;;){let a=i*2+1;if(a>=n)break;if(a+1<n&&K[a+1]<K[a])a++;if(K[a]>=lc)break;H[i]=H[a];K[i]=K[a];i=a}H[i]=lk;K[i]=lc}
  if(c>F[k]+.001)continue;const x=floor(k/FW),z=k%FW,w=toll(k);for(const[a,b,l]of N8){const X=x+a,Z=z+b;if(X<0||Z<0||X>=FW||Z>=FW)continue;const q=X*FW+Z,d=c+l*w;if(d<F[q]-1e-4){F[q]=d;add(d,q)}}}}
// call after anything is built, sold, raised or destroyed
function topo(){if(!GCd){GCd=1;for(const p of PR)if(p.r>=.5&&hypot(p.x,p.z)<70){const k=ix(ci(p.x),ci(p.z));if(k>=0)GC[k]=4}for(let i=-FN;i<=FN;i++)for(let j=-FN;j<=FN;j++)if(hypot(i*CELL-PLX,j*CELL-PLZ)<9)GC[ix(i,j)]=4}
 OC.fill(null);for(const s of G){if(s.t===WALL)s.m=mask(s.i,s.j);if(solid(s))for(const c of s.cs){const k=ix(...c);if(k>=0)OC[k]=s}}field(FC,0,0);FKt=-9;bc.ok.clear()}
const open=(ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,n=ceil(hypot(dx,dz)/.7);for(let i=0;i<=n;i++){const k=ix(ci(ax+dx*i/n),ci(az+dz*i/n));if(k>=0&&OC[k])return false}return true};
// where should this creature head for next? Straight at the goal when nothing is in the way, else along the field
function route(m,tx,tz,car){m.br=null;m.wx=tx;m.wz=tz;const x=wrap(m.x),z=wrap(m.z),gx=x+wrap(tx-m.x),gz=z+wrap(tz-m.z);let k=ix(ci(x),ci(z)),o=OC[ix(ci(gx),ci(gz))];if(k<0||open(x,z,gx,gz)||car&&ix(ci(gx),ci(gz))<0)return;if(car&&T-FKt>.4){FKt=T;field(FK,ci(gx),ci(gz))}const F=car?FK:FC;let bx=x,bz=z,sx=x,sz=z,go=0;
 // pressed against a wall it stands in the wall's own cell: start from the free cell on its side instead
 if(OC[k]){const i=ci(x),j=ci(z);let bd=9e9,b=-1;for(const[a,c]of N8){const q=ix(i+a,j+c),d=hypot((i+a)*CELL-x,(j+c)*CELL-z);if(q>=0&&!OC[q]&&d<bd){bd=d;b=q;sx=(i+a)*CELL;sz=(j+c)*CELL}}if(b>=0){k=b;bx=sx;bz=sz}}
 for(let n=0;n<9;n++){const i=floor(k/FW),j=k%FW;let b=-1,bd=9e9;for(const[a,c,l]of N8){const X=i+a,Z=j+c;if(X<0||Z<0||X>=FW||Z>=FW)continue;const q=X*FW+Z,v=F[q]+l*toll(q);if(F[q]<F[k]&&v<bd){bd=v;b=q}}if(b<0)break;const X=(floor(b/FW)-FN)*CELL,Z=(b%FW-FN)*CELL;if(OC[b]){if(!go||open(sx,sz,bx,bz))m.br=go<2?OC[b]:null;if(!go){bx=OC[b].t===GATE?X:OC[b].x;bz=OC[b].t===GATE?Z:OC[b].z;go=1}break}if(go&&!open(sx,sz,X,Z))break;bx=X;bz=Z;go++;k=b}
 if(go){m.wx=m.x+bx-x;m.wz=m.z+bz-z}}
// nearest point of a building to x,z; walls and gates are lines, the rest are round
const NP={x:0,z:0,r:0};function nearP(s,x,z){const dx=wrap(x-s.x),dz=wrap(z-s.z);let a=0,b=0;if(s.t===WALL){let bd=9e9;for(const q of ARM[s.m]){const t=cl(dx*q[0]+dz*q[1],0,q[2]),X=q[0]*t,Z=q[1]*t,d=(dx-X)**2+(dz-Z)**2;if(d<bd){bd=d;a=X;b=Z}}NP.r=.40}
 else if(s.t===GATE){const u=s.ax?dz:dx,t=s.op<.35?cl(u,-3,3):u>0?cl(u,2.62,3):cl(u,-3,-2.62);if(s.ax)b=t;else a=t;NP.r=.32}else NP.r=RAD[s.t];NP.x=x-dx+a;NP.z=z-dz+b;return hypot(dx-a,dz-b)}
const around=(x,z,f)=>{const i=ci(x),j=ci(z);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const s=on(i+a,j+b);if(solid(s))f(s)}};
// the car against walls and shut gates: three circles along its length, so it slides along instead of stopping dead
function carWalls(){for(const o of[1.45,0,-1.45]){const s=sin(C.yaw),c=cos(C.yaw);around(C.x+s*o,C.z+c*o,q=>{if(q.t>GATE)return;const x=C.x+s*o,z=C.z+c*o,d=nearP(q,x,z),k=NP.r+1.06-d;if(k<=0||d<.001)return;const nx=wrap(x-NP.x)/d,nz=wrap(z-NP.z)/d,v=C.vx*nx+C.vz*nz;C.x+=nx*k;C.z+=nz*k;if(v>=0)return;C.vx-=nx*v*1.15;C.vz-=nz*v*1.15;C.w+=cl(o*(nx*c-nz*s)*-v*.10,-1.6,1.6);if(v<-9){hurt((-v-7)*.28);q.fl=.7;S.shake=max(S.shake,.35);spark(NP.x,C.y+.8,NP.z,10);sfx('hit')}})}}
// ── every building's own work ──
const arcs=[];
function structures(dt){arcs.length=0;let gone=0;for(const s of[...G]){s.fl=max(0,s.fl-dt*6);s.cd-=dt;if(s.hp<=0){take(s);gone=1;S.gone=1;boom(s.x,gh(s.x,s.z)+.5,s.z,3.4,20);if(s.t<GUN&&S.msg<=0)say(s.t?'The gate is down':'A wall is down','',1.4);continue}const g=gh(s.x,s.z),L=s.l;
  if(s.t===GATE){// the doors swing away from the car, early enough to drive straight through
   let w=0;if(!C.dead&&S.on){const dx=wrap(C.x-s.x),dz=wrap(C.z-s.z),u=s.ax?dz:dx,v=s.ax?dx:dz,U_=s.ax?C.vz:C.vx,V=s.ax?C.vx:C.vz,near_=abs(u)<3.6&&abs(v)<4.6,t=v*V<0?-v/V:9;w=near_||t<.65&&abs(u+U_*t)<3.2;if(w&&s.op<.02)s.od=v>0?-1:1}const o=s.op;s.op=cl(o+(w?4.6:-1.7)*dt,0,1);if(o<=0&&s.op>0){noise(420,110,.16,.22);noise(1500,300,.05,.12)}else if(o>0&&s.op<=0)noise(180,60,.14,.3)}
  else if(s.t===GUN){let lit=0;for(const q of G)if(q.t===LAMP&&hypot(q.x-s.x,q.z-s.z)<reach(LAMP,q.l))lit=10;const m=near(s.x,s.z,reach(GUN,L)+lit),w=S.worm||S.boss&&bossUp(S.boss)&&{seg:S.boss.seg.slice(1)};let tx,tz,ty;if(m){tx=m.x;tz=m.z;ty=m.y+.5}else if(w&&w.seg[0]&&w.seg[0].y>gh(w.seg[0].x,w.seg[0].z)&&dist(w.seg[0].x,w.seg[0].z,s.x,s.z)<30){tx=w.seg[0].x;tz=w.seg[0].z;ty=w.seg[0].y}if(tx!==undefined){const dx=wrap(tx-s.x),dz=wrap(tz-s.z),d=hypot(dx,dz);let e=atan2(dx,dz)-s.yaw;e-=TAU*round(e/TAU);s.yaw+=cl(e,-5*dt,5*dt);if(abs(e)<.15&&s.cd<=0){s.cd=.13;s.fp=(s.fp|0)^1;const fx=sin(s.yaw),fz=cos(s.yaw),o=[.11,.13,.22][L]*(s.fp?1:-1),r=[1.45,1.6,2.0][L],X=s.x+fx*r+fz*o,Z=s.z+fz*r-fx*o,Y=g+TH[L]+.3;fire(X,Y,Z,fx,fz,85,1,[8,14,24][L],(ty-Y)/d*85);pt(1,X,Y,Z,[.32,.38,.5][L],56+floor(rnd(8)),.05,{h:1.4,r:atan2(-fz*SP,fx),c:[1,.6,.3]});lamp(X,Y+.2,Z,7+L*2,[13+L*4,7+L*2,2.4],.05);sfx('tur',s.x,s.z)}}else s.yaw+=dt*.3}
  else if(s.t===ARC){if(s.cd<=0){const m=near(s.x,s.z,reach(ARC,L));if(m){s.cd=1-L*.05;let p=[s.x,g+3.1,s.z],c=m;const seen=new Set();for(let k=0;k<[5,7,10][L]&&c;k++){seen.add(c);const e=[c.x,c.y+.5,c.z];s.arc=s.arc||[];s.arc.push([p,e]);hit(c,[34,55,90][L]);lamp(e[0],e[1]+.4,e[2],7,[5,8,18],.14);spark(e[0],e[1],e[2],4,[2,3.5,8]);p=e;let b=null,bd=8;for(const q of M)if(q.st===1&&!seen.has(q)){const d=dist(q.x,q.z,c.x,c.z);if(d<bd){bd=d;b=q}}c=b}lamp(s.x,g+3.3,s.z,10,[6,9,20],.16);s.al=.16;sfx('zap',s.x,s.z)}}if(s.al>0){s.al-=dt;for(const a of s.arc||[])arcs.push(a);if(s.al<=0)s.arc=[]}}
  else if(s.t===PUMP){if(s.cd<=0){s.cd=4;S.scrap+=[3,6,10][L]}}
  else if(s.t===BAY){const h=!C.dead&&S.on&&abs(wrap(C.x-s.x))<2.7&&abs(wrap(C.z-s.z))<2.7&&(C.hp<100||C.ni<1);s.wk=h;if(h){if(C.hp<100&&!s.in)say('Repairing your car','',1.2);C.hp=min(100,C.hp+[12,22][L]*dt);C.ni=min(1,C.ni+.35*dt);if(rnd()<dt*16){const q=rnd()<.5?1:-1;spark(s.x+q*1.2,g+1.4,s.z-1.2,3,[3,5,9]);lamp(s.x+q*1.2,g+1.8,s.z-1.2,6,[3,5,10],.08)}}s.in=h&&C.hp<100;if(L&&s.cd<=0){s.cd=1;for(const q of G)if(q.hp>0&&q.hp<full(q)&&hypot(q.x-s.x,q.z-s.z)<13){q.hp=min(full(q),q.hp+9);spark(q.x,g+1.2,q.z,2,[3,5,9])}}}
 }if(gone)topo()}
// ── build mode: time stops, the camera rises over the oasis, and the ground shows where things fit ──
const BD=['Drag to lay a line. Walls join up by themselves and stay put.','Opens for your car only. Put it over a wall or in a gap.','Shoots anything in range.','Lightning that jumps between creatures.','Makes scrap for as long as it stands.','Lights the night. Turrets near it see farther.','Park on it to fix the car and refill nitro.',(coarse?'Tap':'Click')+' a building to raise it a level.'+(coarse?'':' Drag to raise several.'),(coarse?'Tap':'Click')+' a building to sell it.'];
const bc={x:0,z:0,sid:0,vh:coarse?30:42,last:null,log:[],ok:new Map(),hit:new Set()};
const drag=()=>S.build===WALL||S.build===UPG||S.build===SELL;
function pick(i){if(S.bm!==1)return;S.build=S.build===i&&i>=UPG?-1:i;bc.last=null;bar()}
function openB(){if(!S.on||S.over||GAR||S.bm)return;for(const k in K_)K_[k]=0;mouse.l=0;S.bm=1;S.msg=0;bc.log=[];bc.ok.clear();const x=wrap(C.x),z=wrap(C.z),d=hypot(x,z),k=d<60?min(1,38/max(d,1)):0;bc.x=x*k;bc.z=z*k+(k?0:5);S.build=-1;document.body.classList.add('bm');bar();sfx('put')}
// can the car still drive out of here? Gates count as open
const boxed=()=>{const i0=ci(C.x),j0=ci(C.z);if(ix(i0,j0)<0)return false;const seen=new Uint8Array(FW*FW),q=[[i0,j0]];while(q.length){const[i,j]=q.pop(),k=ix(i,j);if(k<0)return false;if(seen[k])continue;seen[k]=1;for(const[a,b]of N8){const s=on(i+a,j+b);if(!solid(s)||s.t===GATE&&(a===0||b===0))q.push([i+a,j+b])}}return true};
function closeB(){if(S.bm!==1)return;S.bm=2;S.build=-1;mouse.l=0;bc.log=[];for(const s of G){s.v+=s.nw;s.nw=0}book.build();saveRun();document.body.classList.remove('bm');bar();if(boxed())say('You are walled in',coarse?'Add a gate so the car can get out.':'Press B and add a gate so the car can get out.',4)}
const bar=()=>{for(let i=0;i<9;i++){tog('b'+i,'on',S.build===i);if(i<UPG)tog('b'+i,'no',S.scrap<BT[i].c[0])}};
{const tl=(id,i,k,n,x='')=>`<button class="tl" id="${id}">${ico(i)}<b>${n}</b>${x}${k?`<kbd>${k}</kbd>`:''}</button>`;$('bld').innerHTML='<p id="bh"></p>'+BT.map((b,i)=>`<button id="b${i}"><img alt="" width="264" height="198"><kbd>${i+1}</kbd><b>${b.n}</b><span>${b.c[0]}</span></button>`).join('')+tl('b7','up','U','Upgrade')+tl('b8','sell','X','Sell')+tl('ub','undo','Z','Undo')+tl('rb2','bay','','Repair','<span id="rbt2"></span>')+tl('bx','ok','B','Done');for(let i=0;i<10;i++){const b=$(i>SELL?'bx':'b'+i);b.addEventListener('click',e=>{e.stopPropagation();i>SELL?closeB():pick(i);b.blur()})}}
const cell=()=>[ci(aim.x),ci(aim.z)];
// why nothing can stand on a cell, in words; empty when it is free
const spot=(i,j,t=WALL)=>{const x=i*CELL,z=j*CELL;if(hypot(x,z)>54)return'Too far from the oasis';if(hypot(x,z)<4.4)return'Water tower in the way';if(hypot(x-PLX,z-PLZ)<11.5)return'Pool in the way';if(on(i,j))return'Already built here';for(const p of PR)if(p.r&&hypot(p.x-x,p.z-z)<p.r+(t===BAY?1.9:1.4))return'Something is in the way';if(t===BAY)return'';if(hypot(x-2,z-13)<3.5)return'Your car starts here';
 const dx=wrap(x-C.x),dz=wrap(z-C.z),s=sin(C.yaw),c=cos(C.yaw);if(abs(dx*c-dz*s)<2.5&&abs(dx*s+dz*c)<4)return'Your car is parked here';if(t!==GATE)for(let k=0;k<4;k++){const q=on(i+D4[k][0],j+D4[k][1]);if(q&&q.t===GATE&&q.ax!==(k&1))return'Keep the gateway clear'}return''};
// what would go where: cells, direction, price, and what gets replaced
function plan(t,i,j){if(t===BAY){if(i===undefined){i=floor(wrap(aim.x)/CELL);j=floor(wrap(aim.z)/CELL)}const cs=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]];let w='';for(const c of cs)w=w||spot(...c,t);return{cs,ax:0,old:[],c:BT[t].c[0],why:w||poor(BT[t].c[0])}}if(i===undefined)[i,j]=cell();
 if(t!==GATE)return{cs:[[i,j]],ax:0,old:[],c:BT[t].c[0],why:spot(i,j)||poor(BT[t].c[0])};
 const isW=(a,b)=>{const q=on(a,b);return q&&q.t===WALL?q:null},fit=(a,b)=>isW(a,b)?'':spot(a,b,GATE);let best=null,bs=-9e9,w=fit(i,j);
 if(!w)for(let k=0;k<4;k++){const[a,b]=D4[k],I=i+a,J=j+b,ax=k&1;if(fit(I,J))continue;let s=(isW(i,j)?2:0)+(isW(I,J)?2:0)+(ax===(abs(i)>abs(j)?1:0)?1:0)+(k<2?.1:0);if(joins(on(I+a,J+b),k))s+=3;if(joins(on(i-a,j-b),k))s+=3;for(const[X,Z]of[[i,j],[I,J]])for(const n of[1,-1])if(solid(on(X+b*n,Z+a*n)))s-=9;if(s>bs){bs=s;best={cs:k<2?[[i,j],[I,J]]:[[I,J],[i,j]],ax}}}
 if(!best)return{cs:[[i,j]],ax:0,old:[],c:BT[t].c[0],why:w||'A gate needs two squares'};if(bs<-4)w='Something blocks this gateway';best.old=best.cs.map(c=>isW(...c)).filter(x=>x);best.c=BT[t].c[0]-best.old.reduce((a,o)=>a+worth(o),0);best.why=w||poor(best.c);return best}
const poor=c=>c>S.scrap?`Need ${ceil(c-S.scrap)} more scrap`:'',why=(i,j,t)=>plan(t,i,j).why;
const puff=(s,n=8)=>{for(const c of s.cs)for(let k=0;k<n;k++){const a=k/n*TAU,x=c[0]*CELL,z=c[1]*CELL;dust(x+cos(a)*1.4,gh(x,z),z+sin(a)*1.4,cos(a)*2,sin(a)*2,.5,.5)}};
// anything paid for since build mode opened comes back in full, the rest at half
const worth=s=>round(s.nw+s.v*.5*s.hp/full(s));
// what one press or drag did is undone in one go
const note=u=>{u.g=mouse.l?bc.sid:++bc.sid;bc.log.push(u)};
function place(i,j){const t=S.build;if(t<0||t>=UPG)return false;const p=plan(t,i,j);if(p.why)return false;for(const o of p.old)take(o);const s=addS(t,p.cs,p.ax);s.nw=BT[t].c[0];S.scrap-=p.c;note({k:0,s,old:p.old,c:p.c});topo();puff(s);sfx('put');return true}
const noUp=s=>s.l+1>=BT[s.t].c.length?'Fully upgraded':poor(BT[s.t].c[s.l+1]);
function raise(i,j){if(i===undefined)[i,j]=cell();const s=on(i,j);if(!s||noUp(s))return false;const c=BT[s.t].c[s.l+1],h=BT[s.t].hp[s.l+1]-full(s);S.scrap-=c;s.l++;s.hp+=h;s.nw+=c;note({k:1,s,c,h});topo();puff(s,5);spark(s.x,gh(s.x,s.z)+1.6,s.z,10,[5,3,1]);sfx('ram');return true}
function sell(i,j){if(i===undefined)[i,j]=cell();const s=on(i,j);if(!s)return false;const c=worth(s);S.scrap+=c;take(s);note({k:2,s,c});topo();puff(s);sfx('get');return true}
function undo(){const L=bc.log,g=L.length?L[L.length-1].g:-1;let b=0;for(const u of L)if(u.g===g)b+=u.k===2?u.c:-u.c;if(g<0||S.scrap<b)return sfx('no');
 while(L.length&&L[L.length-1].g===g){const u=L.pop(),s=u.s;if(u.k===0){take(s);for(const o of u.old)put(o);S.scrap+=u.c}else if(u.k===1){s.l--;s.hp=max(1,s.hp-u.h);s.nw-=u.c;S.scrap+=u.c}else{put(s);S.scrap-=u.c}puff(s,5)}topo();sfx('get')}
// one stroke of the mouse or finger: walls, upgrades and selling follow the drag cell by cell, everything else goes down once
function stroke(){const b=S.build;if(!bc.last)bc.sid++;if(b<0){if(!bc.last&&!raise())sfx('no');bc.last=[0,0];return}const[i,j]=cell(),l=bc.last;if(!l)bc.hit.clear();if(l&&l[0]===i&&l[1]===j)return;const f=(a,c)=>{if(b===SELL)return sell(a,c);if(b!==UPG)return b===BAY?place():place(a,c);const s=on(a,c);if(!s||bc.hit.has(s))return false;bc.hit.add(s);return raise(a,c)};if(!l){bc.last=[i,j];if(!f(i,j))sfx('no');return}if(!drag())return;let[a,c]=l;while(a!==i||c!==j){if(abs(i-a)>=abs(j-c))a+=sign(i-a);else c+=sign(j-c);f(a,c)}bc.last=[i,j]}
// the view is centred on what the build bar leaves free, not on the whole screen
const dock=()=>($('bld').offsetHeight+18)/2/innerHeight*U.vh/SP*.8;
function buildStep(dt){fx(dt);S.shake=0;const back=S.bm===2;if(!back){const v=bc.vh*.95*dt,h=(K_.KeyD||K_.ArrowRight?1:0)-(K_.KeyA||K_.ArrowLeft?1:0)+(tch.on?tch.sx:0),q=(K_.KeyS||K_.ArrowDown?1:0)-(K_.KeyW||K_.ArrowUp?1:0)+(tch.on?tch.sy:0);bc.x+=h*v;bc.z+=q*v;const r=hypot(bc.x,bc.z);if(r>50){bc.x*=50/r;bc.z*=50/r}}
 // glide, never jump: the ground cache then only shades a strip per frame
 const dx=wrap((back?C.x:bc.x)-cam.x),dz=wrap((back?C.z:bc.z+dock())-cam.z),d=hypot(dx,dz),m=min(d*(1-exp(-dt*9)),300*max(dt,1/60));if(d>.01){cam.x+=dx/d*m;cam.z+=dz/d*m}if(back&&d<7){S.bm=0;cam.x=C.x+wrap(cam.x-C.x);cam.z=C.z+wrap(cam.z-C.z)}
 const asp=innerWidth/innerHeight;cam.y+=(gh(cam.x,cam.z)-cam.y)*(1-exp(-dt*7));cam.vh+=((back?23+min(C.sp,34)*.33:bc.vh)-cam.vh)*(1-exp(-dt*7));let vh=cam.vh;if(vh*asp<19)vh=19/asp;vh=min(vh,72/asp,50);U.vh=vh;U.vw=vh*asp;U.cam=[cam.x,cam.y,cam.z];point();if(!back&&mouse.l)stroke();else bc.last=null}
// what the cursor is on: an existing building, or the plan for a new one
const hover=()=>{const s=on(...cell()),b=S.build;return s&&(b!==GATE||s.t!==WALL)?{s,cs:s.cs}:b>=0&&b<UPG?plan(b):{cs:[cell()],why:b<0?'':'x'}};
// lines on the sand: open squares, the squares under the cursor, and how far the thing would reach
function grid(pa){const L=(a,b,c,d,w,r,g,q,o)=>{const e=gh(a,b)+.3,f=gh(c,d)+.3;pa(a,e,b,w*px,2,0,0,r*o,g*o,q*o,o,0,c,f,d);pa(c,f,d,w*px,2,0,0,r*o,g*o,q*o,o,0,a,e,b)},k=CELL/2,i0=ci(cam.x),j0=ci(cam.z),ni=ceil(U.vw/2/CELL)+1,nj=ceil(U.vh/2/SP/CELL)+2,ox=cam.x-wrap(cam.x),oz=cam.z-wrap(cam.z),free=(i,j)=>{const q=key(i,j);let v=bc.ok.get(q);if(v===undefined)bc.ok.set(q,v=!spot(i,j));return v},e=.8/U.exp,px=U.vh/innerHeight;
 for(let i=i0-ni;i<=i0+ni;i++)for(let j=j0-nj;j<=j0+nj;j++){const x=i*CELL+ox,z=j*CELL+oz,f=free(i,j);if(f||free(i-1,j))L(x-k,z-k,x-k,z+k,1.3,e*1.5,e*1.4,e*1.2,.34);if(f||free(i,j-1))L(x-k,z-k,x+k,z-k,1.3,e*1.5,e*1.4,e*1.2,.34)}
 // damaged buildings show how much is left
 for(const s of G)if(s.hp<full(s)*.995){const y=gh(s.x,s.z)+3,f=s.hp/full(s)*2.2,x=s.x+ox,z=s.z+oz;pa(x-1.1,y,z,.10,2,0,0,.03*e,.02*e,.02*e,1,0,x+1.1,y,z);pa(x+1.1,y,z,.10,2,0,0,.03*e,.02*e,.02*e,1,0,x-1.1,y,z);pa(x-1.1,y,z+.01,.10,2,0,0,2.2*e,1.1*e,.25*e,1,0,x-1.1+f,y,z+.01);pa(x-1.1+f,y,z+.01,.10,2,0,0,2.2*e,1.1*e,.25*e,1,0,x-1.1,y,z+.01)}
 if(coarse&&!tch.b)return;const h=hover(),s=h.s,ok=!h.why,c=s?S.build===SELL?[1.6*e,.3*e,.1*e]:[1.3*e,.75*e,.1*e]:ok?[.45*e,1.5*e,.35*e]:[1.6*e,.14*e,.07*e],I=h.cs.map(a=>a[0]),J=h.cs.map(a=>a[1]),x0=min(...I)*CELL-k+ox,x1=max(...I)*CELL+k+ox,z0=min(...J)*CELL-k+oz,z1=max(...J)*CELL+k+oz;if(s||S.build>=0||ok){L(x0,z0,x1,z0,3,...c,1);L(x1,z0,x1,z1,3,...c,1);L(x1,z1,x0,z1,3,...c,1);L(x0,z1,x0,z0,3,...c,1)}
 const t=s?s.t:S.build,R=t>=0&&t<UPG?reach(t,s?s.l:0):0,x=(x0+x1)/2,z=(z0+z1)/2;let lit=0;if(t===GUN)for(const q of G)if(q.t===LAMP&&hypot(q.x-(x-ox),q.z-(z-oz))<reach(LAMP,q.l))lit=10;if(R&&(ok||s))for(let n=0;n<56;n++){const a=n/56*TAU,b=(n+.6)/56*TAU,r=R+lit;L(x+cos(a)*r,z+sin(a)*r,x+cos(b)*r,z+sin(b)*r,2.4,1.7*e,1.05*e,.2*e,1)}}
function tip(){const v=S.bm===1&&(!coarse||tch.b)&&!mouse.ui;show('tip',v);if(!v)return;const h=hover(),s=h.s,b=S.build;let t,bad=false;if(s){t=`${title(s)}, ${round(s.hp/full(s)*100)}%`;const u=noUp(s),c=BT[s.t].c[s.l+1];if(b===SELL)t+=`\nSells for ${worth(s)}`;else if(b>=0&&b<UPG){t+='\nAlready built here';bad=true}else{t+=u==='Fully upgraded'?'\n'+u:`\n${u||(coarse?'Lift to upgrade for ':'Click to upgrade for ')+c}\n${BT[s.t].d[s.l+1]}`;if(!coarse)t+=`\nRight-click sells it for ${worth(s)}`}}else if(b<0)t='Pick something to build';else if(b===SELL)t='Nothing to sell here';else if(b===UPG)t='Nothing to upgrade here';else{bad=!!h.why;t=h.why||BT[b].n+', '+h.c+' scrap'+(h.old.length?'\nReplaces the wall':'')}set('tip',t);$('tip').className=bad?'g bad':'g';const w=innerWidth;$('tip').style.transform=`translate(${cl(mouse.x+(mouse.x>w-290?-20:20),8,w-8)}px,${mouse.y+(coarse?-96:min(22,innerHeight-240-mouse.y))}px)`+(mouse.x>w-290?' translateX(-100%)':'')}
// repair everything at once: buildings and the oasis itself
const fixCost=()=>{let c=(coreMax()-S.core)*.08;for(const s of G)c+=(1-s.hp/full(s))*(s.v+s.nw)*.6;return c<.5?0:ceil(c)};
function fix(){const c=fixCost();if(!c)return;if(S.scrap<c){sfx('no');say('Not enough scrap','Repairs cost '+c+'.',1.6);return}S.scrap-=c;S.core=coreMax();for(const s of G)if(s.hp<full(s)){s.hp=full(s);spark(s.x,gh(s.x,s.z)+1.2,s.z,8,[4,2.6,1])}sfx('put');say('Repaired','',1.2)}
// ── drawing ──
const lean=(x,z,d=1.2)=>({tx:(gh(x+d,z)-gh(x-d,z))/(2*d),tz:(gh(x,z+d)-gh(x,z-d))/(2*d)});
function drawS(s,x,z,o={}){const y=gh(x,z),L=s.l,t=s.t;if(t===WALL)spr(SPR['w'+L][s.m===5&&s.vr?15+s.vr:s.m===10&&s.vr?17+s.vr:s.m],x,y,z,0,0,{...lean(x,z),st:1,...o});
 else if(t===GATE){const e=lean(x,z,2.4),a=(s.op*s.op*(3-2*s.op))*1.62,n=SPR.leaf.length;spr(SPR['g'+L][s.ax],x,y,z,0,0,{...e,st:1,...o});for(const q of[-1,1]){const u=q*2.46,du=-q*cos(a),dv=s.od*sin(a),hx=s.ax?0:u,hz=s.ax?u:0,[dx,dz]=s.ax?[dv,du]:[du,dv],[f,r]=fr('leaf',atan2(-dz,dx),0,n);spr(f,x+hx,y+e.tx*hx+e.tz*hz+.04,z+hz,0,r,{...e,...o})}}
 else if(t===GUN){spr(SPR['tb'+L][0],x,y,z,0,0,o);const n=SPR['th'+L].length,[f,r]=fr('th'+L,s.yaw,0,n);spr(f,x,y+TH[L],z,TH[L],r,{...o,b:.1})}
 else if(t===ARC)spr(SPR['a'+L][0],x,y,z,0,0,o);else if(t===LAMP)spr(SPR['fl'+L][0],x,y,z,0,0,{...o,em:U.nt*2.5});
 else if(t===PUMP){spr(SPR.pump[mod(floor((T*(.45+L*.12)+s.i*.37)*10),10)],x,y,z,0,0,o);if(L)spr(SPR['pt'+L][0],x,y,z,0,0,o)}else spr(SPR['by'+L][0],x,y,z,0,0,{...lean(x,z,2),...o})}
