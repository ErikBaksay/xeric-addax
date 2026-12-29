
// ───────── dune jumps ─────────
// Twenty crests that throw the car well at any speed, found by driving the real car model over the finished terrain: [x, z, heading]
const GATES=[[304.9,-81.7,4.51],[-37.9,216.6,4.64],[115.1,229.4,5.13],[-381.9,107.4,4.51],[-263.9,-201,5.24],[233,-226.6,4.74],[-221,75.5,5.5],[-123.8,-376.1,4.82],[100.4,66,4.16],[-12,-197.3,4.27],[-126.9,-91.7,4.48],[405,33.4,5.59],[50.1,-69.3,5.04],[-384,-133.9,4.39],[-72.9,73.9,4.71],[175.1,-373.9,5.18],[281,226.5,4.39],[-73.9,390.5,4.84],[74.1,410.5,4.9],[-278.8,260.6,4.37]].map(([x,z,a],i)=>({x,z,s:sin(a),c:cos(a),i,day:0}));
// where a point lies relative to a gate: [metres past the crest, metres to the side]
const lane=(g,x,z)=>{const dx=wrap(x-g.x),dz=wrap(z-g.z);return[dx*g.s+dz*g.c,dx*g.c-dz*g.s]},inLane=(x,z,r,a=-50,b=58)=>GATES.some(g=>{const[u,v]=lane(g,x,z);return u>a&&u<b&&abs(v)<r});
const allBones=2**GATES.length-1,ramK=()=>[1,1.8,3.2][up(3)]*car().rm;
// where the marker sends the car: to the start of the run-up first, then over the crest
const runUp=g=>{const[u,v]=lane(g,C.x,C.z),k=u<-22&&abs(v)<13||u>-22&&u<4&&abs(v)<6?0:-42;return{x:g.x+g.s*k,z:g.z+g.c*k,g}};
let JH=0,JT=0;
// leaving the ground; by=1 when something threw the car, which earns nothing
function lift(by=0){Object.assign(C,{jd:0,jw:0,jk:0,jn:by,jg:null});if(by)return;C.jg=GATES.find(g=>{const[u,v]=lane(g,C.x,C.z);return abs(u)<11&&abs(v)<6.5&&C.vx*g.s+C.vz*g.c>C.sp*.75})||null;
 if(C.sp>15){const s=sin(C.yaw),c=cos(C.yaw);for(let i=0;i<8;i++){const q=i&1?-.9:.9;dust(C.x+q*c-s*(1+i*.25),C.y,C.z-q*s-c*(1+i*.25),C.vx*.35,C.vz*.35,.7,.6,dstC())}}}
// steering in the air turns the car a little, with the handbrake it spins; on touch, pull the stick back to spin
function airTurn(dt){let k=C.st,sp=inp.hb;if(tch.on&&hypot(tch.sx,tch.sy)>.5){let e=atan2(tch.sx,tch.sy)-atan2(C.vx,C.vz);e-=TAU*round(e/TAU);if(abs(e)>2.2){sp=1;k=C.jw?sign(C.jw):sign(e)}}
 if(abs(k)>.1)C.w+=(k*(sp?6.8:1.7)-C.w)*min(1,dt*(sp?5:2));else C.w*=1-dt*.4;C.jd+=C.sp*dt;C.jw+=C.w*dt}
// im is how hard the ground was hit, fall how fast the car came down
function land(im,fall){const t=C.air,k0=S.kills,f=max(im,fall),big=t>.35&&f>6;let n=0;
 if(big){const r=2.7+f*.09,d=f*5.5*ramK();for(const m of M){if(m.st===2||abs(m.y-C.y)>3)continue;const q=dist(m.x,m.z,C.x,C.z)-MT[m.t].r;if(q<r){m.tmp=T+.25;m.vx=C.vx*.5+wrap(m.x-C.x)*4;m.vz=C.vz*.5+wrap(m.z-C.z)*4;hit(m,d*(1-max(0,q)/r*.5),1);if(m.st===2)book.ram()}}n=S.kills-k0;
  if(!C.jn){for(const q of NS)if(!q.dead&&dist(q.x,q.z,C.x,C.z)<r+1.6){hitN(q,f*20*ramK());sfx('ram')}const b=S.boss;if(b&&bossUp(b)&&b.st<8&&dist(b.x,b.z,C.x,C.z)<r+2){b.hp-=f*18*ramK();b.fl=1;sfx('ram')}}
  n+=C.jk;if(n){sfx('slam');S.shake=max(S.shake,.55)}}
 // a creature underneath or a bone gate softens the blow
 if(im>19&&!n&&!C.jg)hurt(min(12,im-17));if(C.dead||C.jn)return;
 const turns=floor((abs(C.jw)+.6)/TAU),g=C.jg&&t>.6?C.jg:null,fresh=g&&g.day!==S.day,soft=t>.9&&im<7;if(soft)C.ni=min(1,C.ni+.25);if(t<1&&!n&&!turns&&!g)return;
 let v=(t>=1?8*t*t:0)+turns*15+n*5;if(fresh)v+=10;v=round(v*car().sc);S.scrap+=v;if(g)g.day=S.day;const rec=book.jump(t,C.jd,n,turns,g);
 pop(n>1?`Landed on ${n}`:n?'Squashed':turns>1?turns+' full turns':turns?'Full turn':g?'Bone jump':t>1.6?'Huge jump':'Big jump',`${t.toFixed(1)} s, ${round(C.jd)} m`+(v?`, <b>+${v} scrap</b>`:''),rec||(soft?'Soft landing, more nitro':''));if(v>=20||n)sfx('get')}
const pop=(a,b,c)=>{$('jmp').innerHTML=`<b>${a}</b><span>${b}</span>`+(c?`<em>${c}</em>`:'');JH=2;JT=2};
// the flight time rides above the car, then turns into the result
function jumpUI(dt){const e=$('jmp'),fly=S.on&&!C.dead&&!C.jn&&C.air>.6;JH-=dt;if(fly){if(JT!==1)e.innerHTML='<b></b>';JT=1;const s=C.air.toFixed(1)+' s';if(e.firstChild.textContent!==s)e.firstChild.textContent=s;JH=.12}
 const on=S.on&&!S.bm&&!S.over&&!C.dead&&JH>0;show('jmp',on);if(!on)return;const W=innerWidth,Hh=innerHeight,X=(wrap(C.x-cam.x)/U.vw+.5)*W,Y=(.5-((C.y-cam.y)*CP-wrap(C.z-cam.z)*SP)/U.vh)*Hh;e.style.transform=`translate(${cl(X,110,W-110).toFixed(1)}px,${max(170,Y-Hh/U.vh*2.6).toFixed(1)}px) translate(-50%,-100%)`;e.style.opacity=cl(JH*4,0,1)}
// tell a new driver once what the bones are for
let BT_=0;const boneTip=()=>{if(BT_||D.rec.bones||S.night||S.msg>0||C.dead)return;const g=GATES.find(g=>dist(g.x,g.z,C.x,C.z)<62);if(g){BT_=1;say('Old bones ahead','They line the best jumps. Follow the marker, line up between them and go flat out.',5)}};
