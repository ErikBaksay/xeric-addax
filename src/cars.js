// ───────── the four cars: each is one smooth body field plus its own fittings. Ground at y=0, nose at +z ─────────
const G2=(x,s)=>exp(-x*x/(s*s));
// Erg: a low fastback coupe
const ergBody=()=>{const top=z=>z>.7?mix(1.30,1.135,ss(.7,2.45,z)**1.1):z<-1.2?mix(1.33,1.20,ss(-1.2,-2.45,z)):1.31,roof=z=>z>-.2?1.80-.50*abs((z+.2)/1.22)**2.15:1.80-.47*abs((-.2-z)/1.78)**1.8;
 const f=(X,y,z)=>{const x=abs(X);const w=.945+.055*G2(z+1.38,.55)*ss(.75,1.15,y)+.045*G2(z-1.45,.55)-.13*ss(1.5,2.6,abs(z))-.16*((y-.98)/.4)**2*(y>.98?1:.5),L=2.44-.30*x*x-.12*((y-.95)/.3)**2;
  let d=smax(smax(x-w,y-top(z)-.045*G2(x-.60,.2)*ss(.6,1.3,abs(z))+.02*G2(x,.1)*ss(1,1.4,z)*0,.17),abs(z)-L,.20);d=smax(d,.66-y,.10);
  const cab=smax(smax(x-(.80-.42*(y-1.25)),y-roof(z),.15),1.1-y,.05);d=smin(d,cab,.07);
  for(const c of[1.45,-1.45])if(x>.45)d=smax(d,.635-hypot(z-c,y-.56),.03);return d};
 return[f,[-1.08,.6,-2.54,1.08,1.86,2.54]]};
// wheel openings shared by the three tall cars
const arch=(d,x,y,z,W,x0,r=.635)=>{for(const c of W)if(x>x0)d=smax(d,r-hypot(z-c,y-.56),.03);return d};
// Majlis: a big modern luxury 4x4. Full shoulders over the wheels, a long level roof and an upright tail
const mRoof=z=>z>.05?1.99-.05*(z-.05)**2:1.99-.07*((.05-z)/2.2)**2;
const majBody=()=>[(X,y,z)=>{const x=abs(X),r=ss(-.2,-2.3,z),w=.985-.075*((y-1.02)/.4)**2-.15*ss(1.55,2.6,abs(z))+.040*G2(z+1.42,.62)*ss(.80,1.2,y)+.028*G2(z-1.45,.55)-.026*G2(y-.93,.10)*ss(1.15,.75,abs(z)),
  t=z>0?mix(1.43,1.31,ss(.9,2.6,z)**1.25)+.026*G2(x-.52,.13)*ss(1,1.4,z)*ss(2.5,2.1,z):1.43+.035*r;let d=smax(smax(x-w,y-t,.15),abs(z)-2.55+.27*x*x+.10*((y-1)/.3)**2,.17);d=smax(d,.66-y,.09);
  const q=y-1.44,c=smax(smax(smax(x-.875+.30*q+.05*r+.05*q*q,y-mRoof(z)+.07*x*x,.15),(z-1.16+q*1.30+.16*x*x)/1.64,.09),(-z-2.47+q*.52+.10*x*x)/1.13,.13);d=smin(d,smax(c,1.2-y,.05),.085);return arch(d,x,y,z,[1.45,-1.45],.45)},[-1.09,.6,-2.64,1.09,2.05,2.64]];
// Wadi: a short, square-cut 4x4 with separate wings
const wadBody=()=>[(X,y,z)=>{const x=abs(X),t=mix(1.475,1.435,ss(.9,2.3,z))-.085*ss(.60,.66,x)*ss(.85,.95,z);let d=smax(smax(x-.93+.03*((y-1)/.4)**2,y-t,.045),abs(z)-2.28+.03*x*x,.06);d=smax(d,.70-y,.05);
  const q=y-1.46,c=smax(smax(smax(x-.89+.10*q,y-2.10+.03*x*x,.07),(z-.98+q*.30)/1.04,.05),-z-2.22,.06);d=smin(d,smax(c,1.2-y,.03),.02);return arch(d,x,y,z,[1.45,-1.45],.45)},[-1.02,.62,-2.36,1.02,2.18,2.36]];
// Dhow: a crew-cab pickup with an open bed; the bed is carved out around the wheel houses
const dhoBody=()=>[(X,y,z)=>{const x=abs(X),t=z>.95?mix(1.38,1.27,ss(.95,2.6,z)):z>-.74?1.38:1.43;let d=smax(smax(x-.955+.05*((y-1)/.4)**2+.10*ss(1.9,2.8,z),y-t-.022*G2(x-.45,.14)*ss(1,1.4,z),.07),abs(z)-2.66+.20*x*x*(z>0)+.05*((y-1)/.3)**2*(z>0),.09);d=smax(d,.68-y,.06);
  const q=y-1.38,c=smax(smax(smax(x-.86+.24*q,y-1.93+.04*((z-.05)/.7)**2+.05*x*x,.10),(z-1.02+q*.98+.09*x*x)/1.4,.06),(-z-.72+q*.12)/1.01,.07);d=smin(d,smax(c,1.2-y,.04),.04);
  d=arch(d,x,y,z,[1.55,-1.60],.66);const bed=max(x-.78,1.10-y,abs(z+1.68)-.86),house=max(.60-x,hypot(z+1.60,y-.56)-.75);return smax(d,-max(bed,-house),.02)},[-1.06,.62,-2.74,1.06,2.0,2.74]];
// Sabkha: folded bare metal, every face flat. A bonnet, a steep windscreen, a level roof, then a long louvred back
const sabBody=()=>[(X,y,z)=>{const x=abs(X),e=.012,mx=(...a)=>a.reduce((p,q)=>smax(p,q,e)),up=(x+.62*(y-1.27)-.985)/1.177;
  let d=mx((x+.14*(1.27-y)-.985)/1.01,up,(y-1.36+.17*(z-1.1))/1.014,y-1.42,(z+.38*(y-1.02)-2.58)/1.07,(z-1.1*(y-.86)-2.52)/1.487,(x+.62*(z-2.0)-.93)/1.177,(x-.40*(z+1.85)-.965)/1.077,(-z-2.46+.30*(1.36-y))/1.044,.66-y);
  const c=mx((x+.62*(y-1.27)-.965)/1.177,(z-1.16+(y-1.36)*1.70)/1.972,y-1.93,(y-1.93-.37*(z+.85))/1.066,-z-2.36,1.2-y);d=min(d,c);
  for(const w of[1.45,-1.45])if(x>.45){const a=abs(z-w),b=abs(y-.56);d=smax(d,.625-max(a,b,(a+b)*.7071),.01)}return d},[-1.04,.6,-2.6,1.04,2.0,2.66]];
// n name, t type, d what it is best at; paint: colour it leaves the works in; wz wheels, nz how far the nose sits ahead of the Erg's
// gun [height, z]; door armour z ranges and heights; slats: side-window bars [y, z front, z rear, slope front, slope rear]; scr: windscreen bars z
// driving: ac pull, ts top speed m/s, gr grip, sd slide on slopes, ar damage taken, rm ramming, sc scrap picked up
const CARS=[
 {n:'Erg',t:'Fastback',d:'Fastest over open sand',f:ergBody,m:0,paint:[.016,.078,.050],wz:[1.45,-1.45],nz:0,gun:[2.0,.05],dr:[[-.60,.04],[.10,.76]],py:[.80,1.24],sl:[1.40,.52,-.98,.13,.09],scr:[1.0,.72,.44],ac:1,ts:0,gr:1,sd:1,ar:1,rm:1,sc:1,rf:[1.94,-.42,-1.42,.60,.36],nr:[-.72,.42,.21]},
 {n:'Majlis',t:'Luxury SUV',d:'Takes 25% less damage',f:majBody,m:31,paint:[.008,.010,.015],wz:[1.45,-1.45],nz:.06,gun:[2.095,.05],dr:[[-.72,.00],[.06,.76]],py:[.88,1.30],sl:[1.54,.72,-2.02,.11,.05],scr:[.98,.78,.56],ac:.95,ts:-2,gr:1,sd:1,ar:.75,rm:1.15,sc:1,rf:[2.05,-.42,-1.80,.64,.62],nr:[-1.53,.50,.27]},
 {n:'Wadi',t:'Square 4x4',d:'Grips and climbs best',f:wadBody,m:32,paint:[.40,.27,.14],wz:[1.45,-1.45],nz:-.16,gun:[2.20,.10],dr:[[-.70,.00],[.06,.76]],py:[.84,1.32],sl:[1.57,.76,-2.02,.03,.0],scr:[.965,.90,.83],ac:1.05,ts:-3,gr:1.2,sd:.55,ar:1,rm:1,sc:1,rf:[2.18,-.40,-1.92,.74,.62],nr:[-1.10,.62,.32]},
 {n:'Dhow',t:'Pickup',d:'Hauls 30% more scrap',f:dhoBody,m:33,paint:[.13,.010,.016],wz:[1.55,-1.60],nz:.22,gun:[2.16,-1.40],dr:[[-.62,.04],[.10,.80]],py:[.84,1.24],sl:[1.47,.72,-.58,.10,.0],scr:[1.0,.80,.58],ac:1,ts:-2,gr:1,sd:.9,ar:1,rm:1,sc:1.3,rf:[2.02,.52,-.70,.64,.56],nr:[-.10,.54,.28]},
 {n:'Sabkha',t:'Steel wedge',d:'Rams 60% harder',f:sabBody,m:34,paint:[.40,.41,.415],wz:[1.45,-1.45],nz:.06,gun:[2.04,-.18],dr:[[-.80,-.04],[.04,.78]],py:[.84,1.20],sl:[1.43,.80,-1.55,.15,-.20],scr:[1.02,.70,.38],ac:.95,ts:-2.5,gr:.95,sd:1.1,ar:1,rm:1.6,sc:1,rf:[2.00,-.58,-1.66,.52,.28],nr:[-.70,.42,.14]}];
const tyre=()=>sdf((x,y,z)=>{const r=hypot(y,z),a=atan2(y,z),s=x>0?1:-1;const c=smax(abs(x)-.155,abs(r-.37)-.105,.07);const l=sin(a*18+s*1.57+abs(x)*9)>-.15?0:.022;return c+l*ss(.42,.46,r)*1},[-.19,-.52,-.52,.19,.52,.52],.021,2);
const rim=()=>{const o=[lathe([[.27,-.10],[.29,.11],[.25,.12],[.23,.04],[.05,.02]],3,24)];for(let i=0;i<10;i++){const a=i/10*TAU;o.push(tube([[cos(a)*.05,.08,sin(a)*.05],[cos(a+.08)*.26,.09,sin(a+.08)*.26]],[.028,.02],3,5))}o.push(sph(0,.09,0,.06,.03,.06,1,6));const m=cat(o);return m};
// surface queries on the body field of the car being built, so bolt-on plates follow its curves
let BF;const topY=(x,z)=>{let y=2.3;while(y>.7&&BF(abs(x),y,z)>0)y-=.006;return y},sideX=(y,z)=>{let x=1.2;while(x>.3&&BF(x,y,z)>0)x-=.006;return x};
const plate=(tp,a0,a1,b0,b1,o,m,s=1)=>{const n=9,v=[],I=[],w=n+3;for(let j=0;j<w;j++)for(let i=0;i<w;i++){const e=i===0||j===0||i===w-1||j===w-1,a=mix(a0,a1,cl((i-1)/n,0,1)),b=mix(b0,b1,cl((j-1)/n,0,1)),P=tp?[a,topY(a,b),b]:[sideX(a,b),a,b],q=.03,X=abs(P[0]),N=nrm([BF(X+q,P[1],P[2])-BF(X-q,P[1],P[2]),BF(X,P[1]+q,P[2])-BF(X,P[1]-q,P[2]),BF(X,P[1],P[2]+q)-BF(X,P[1],P[2]-q)]);const sg=tp?sign(P[0])||1:s,k=e?-.02:o;v.push(sg*(X+N[0]*k),P[1]+N[1]*k,P[2]+N[2]*k,N[0]*sg,N[1],N[2],m);if(i&&j){const c=j*w+i;I.push(c-w-1,c-w,c,c-w-1,c,c-1)}}return{v,i:I}};
// a round spot lamp facing +z, and a jerry can
const lampR=(x,y,z,r,yaw=0)=>at(cat(sph(0,0,0,r*.86,r*.86,r*.3,6,8),tilt(lathe([[.02,-.05],[r*.8,-.045],[r,.0],[r,.03],[r*.86,.035]],1,16),PI/2)),x,y,z,yaw),tilt=(m,p)=>pose2([at(m,0,0,0,0,p)])[0],can=(x,y,z,m=19)=>box(x,y,z,.09,.17,.15,m,.03);
let CB=[],TY,RI,RL,FL,FM,FO,RB;
// ── fittings of each car ──
const ergKit=(p,T)=>{const ty=TY,ri=WH;for(const s of[1,-1]){T([[s*.42,.68,-2.3],[s*.42,.68,-2.56]],.05,3);
  // lamps: big inner and small outer rounds, chrome bezels, tail lamps, mirrors
  p.push(at(cat(sph(0,0,0,.125,.125,.05,6,9),lathe([[.125,-.03],[.150,.0],[.150,.03],[.120,.045]],3,18)),s*.535,1.055,2.285,s*.15,-.35),at(cat(sph(0,0,0,.085,.085,.04,6,8),lathe([[.085,-.03],[.105,.0],[.105,.03],[.082,.04]],3,16)),s*.765,1.045,2.13,s*.34,-.35));
  p.push(sph(s*.62,1.06,-2.27,.16,.075,.06,23,8),sph(s*1.04,1.36,.60,.10,.07,.06,0,8));T([[s*.86,1.30,.62],[s*1.02,1.34,.60]],.02);
  // roof rack rails and feet
  if(!LK.roof){T([[s*.62,1.93,.42],[s*.62,1.93,-1.15]],.022);T([[s*.62,2.01,.44],[s*.62,2.01,-1.17]],.02);for(const z of[.35,-.35,-1.05])T([[s*.60,1.72-.16*(z<-1),z],[s*.62,2.01,z]],.018)}}
 if(!LK.roof){for(let i=0;i<8;i++)T([[-.62,1.93,.42-i*.222],[.62,1.93,.42-i*.222]],.014);T([[-.62,2.01,.44],[.62,2.01,.44]],.02);T([[-.62,2.01,-1.17],[.62,2.01,-1.17]],.02);
 p.push(box(0,2.02,.50,.56,.05,.045,1,.02));for(let i=0;i<8;i++)p.push(box(-.49+i*.14,2.02,.545,.055,.036,.012,6,.01))}
 // load: spare, jerry cans, bedroll, shovel; then the snorkel
 if(LK.load&&!LK.roof){p.push(at(ty,.18,2.04,-.86,0,0,PI/2,.78),at(ri,.18,2.04,-.86,0,0,0,.74),box(-.38,2.10,-.98,.09,.17,.15,22,.03),box(-.38,2.10,-.64,.09,.17,.15,19,.03));
 p.push(tube([[-.50,2.04,-.34],[-.2,2.05,-.34],[.1,2.04,-.34]],[.10,.105,.10],4,10));T([[.55,2.05,.3],[.55,2.05,-.7]],.016,9);p.push(box(.55,2.05,.36,.08,.012,.11,7,.01))}
 T([[.86,1.22,1.05],[.88,1.36,.88],[.72,1.78,.40],[.70,1.98,.34]],.04);p.push(box(.70,2.03,.36,.055,.07,.06,1,.02));};
const majKit=(p,T)=>{const nose=(x,y,s=1)=>{let z=2.62;while(z>1.6&&BF(abs(x),y,z*s)>0)z-=.001;return z};for(const s of[1,-1]){T([[s*.48,.68,-2.38],[s*.48,.68,-2.66]],.05,3);
  // slim twin lamps swept into the wings, bright intakes, mirrors on stalks, polished side steps, low roof rails
  T([[s*.54,1.155,nose(.54,1.155)+.005],[s*.68,1.165,nose(.68,1.165)+.005],[s*.81,1.18,nose(.81,1.18)+.004]],.030,6);T([[s*.55,1.085,nose(.55,1.085)+.005],[s*.68,1.09,nose(.68,1.09)+.005],[s*.79,1.10,nose(.79,1.10)+.004]],.014,6);T([[s*.60,.83,nose(.6,.83)+.002],[s*.76,.86,nose(.76,.86)+.002]],.022,3);
  p.push(at(box(0,0,0,.10,.062,.050,3,.04),s*1.07,1.50,.80,s*.15));T([[s*.86,1.45,.82],[s*1.04,1.47,.80]],.02,1);T([[s*.99,1.50,.875],[s*1.15,1.50,.86]],.012,3);
  p.push(box(s*1.04,.64,0,.09,.022,.76,3,.015));if(!LK.roof)T([[s*.70,1.93,.28],...[.12,-.5,-1.1,-1.7].map(z=>[s*(.705-.03*ss(-.2,-2.3,z)),mRoof(z)+.045,z]),[s*.66,1.89,-2.02]],.022,3)}
 // travel load strapped to the roof: sand boards one side, two cans and a canvas roll on the other
 if(LK.load&&!LK.roof){const rf=z=>mRoof(z)-.005;for(const x of[-.47,-.30]){p.push(box(x,rf(-1.15)+.05,-1.15,.078,.013,.52,24,.008));for(let i=0;i<9;i++)p.push(box(x,rf(-1.15)+.068,-1.59+i*.11,.055,.008,.024,1,.004))}
 p.push(can(.42,rf(-.78)+.16,-.78,19),can(.22,rf(-.78)+.16,-.78,22),tube([[.08,rf(-1.4)+.12,-1.40],[.34,rf(-1.4)+.125,-1.41],[.60,rf(-1.4)+.11,-1.40]],[.105,.12,.105],4,12));
 for(const z of[-.90,-1.40])T([[-.66,rf(z)+.02,z],[-.56,rf(z)+.085,z],[-.20,rf(z)+.085,z],[-.10,rf(z)+.02,z]],.012,2)}
 // grille: one smooth bright frame with five polished blades; then a full-width tail light, bright tail strip and gun ring
 const gw=y=>.46+.04*(y-1.005)/.2,gz=(x,y)=>nose(x,y)+.006,pw=v=>sign(v)*abs(v)**.42;T(Array.from({length:49},(_,i)=>{const a=i/48*TAU,y=1.005+.20*pw(sin(a)),x=gw(y)*pw(cos(a));return[x,y,gz(x,y)]}),.024,3);
 for(let k=-2;k<3;k++){const y=1.005+k*.068,w=gw(y)*(1-abs(k*.34)**4)**.25;T(Array.from({length:9},(_,i)=>{const x=w*(i/4-1);return[x,y,gz(x,y)]}),.013,3)}
 T(Array.from({length:15},(_,i)=>{const x=-.80+i*.80/7;return[x,1.255,-nose(x,1.255,-1)-.006]}),.030,23);T(Array.from({length:11},(_,i)=>{const x=-.65+i*.13;return[x,1.195,-nose(x,1.195,-1)-.002]}),.012,3);
 p.push(at(lathe([[.33,.0],[.30,.045],[.20,.045],[.20,.0]],3,28),.02,1.978,.05))};
const wadKit=(p,T)=>{const ty=TY,ri=WH;for(const s of[1,-1]){T([[s*.45,.70,-2.15],[s*.45,.70,-2.42]],.045,3);
  // square lamps in dark surrounds, stacked tail lamps, flat mirrors, door hinges, wing-top grab rails
  p.push(box(s*.745,1.14,2.235,.135,.135,.04,1,.02),box(s*.745,1.15,2.27,.095,.095,.02,6,.02),box(s*.745,.93,2.255,.075,.032,.02,22,.01));for(const y of[1.22,1.08])p.push(box(s*.80,y,-2.27,.05,.055,.02,y>1.1?23:22,.015));
  p.push(box(s*1.05,1.56,.86,.075,.10,.025,1,.02));T([[s*.88,1.46,.92],[s*1.03,1.52,.87]],.018);for(const z of[.80,.03])for(const y of[1.05,1.30])p.push(box(s*.94,y,z,.02,.025,.05,1,.008));T([[s*.80,1.40,1.95],[s*.80,1.46,1.88],[s*.80,1.46,1.30],[s*.80,1.40,1.23]],.016);
  // full-length roof rack
  if(!LK.roof){T([[s*.76,2.18,.62],[s*.76,2.18,-2.12]],.024);T([[s*.76,2.29,.62],[s*.76,2.29,-2.12]],.022);for(let i=0;i<7;i++)T([[s*.76,2.08,.55-i*.44],[s*.76,2.29,.55-i*.44]],.016)}}
 if(!LK.roof){for(let i=0;i<13;i++)T([[-.76,2.18,.62-i*.228],[.76,2.18,.62-i*.228]],.015);for(const z of[.62,-2.12])T([[-.76,2.29,z],[.76,2.29,z]],.022);for(const x of[-.54,-.20,.20,.54])p.push(lampR(x,2.35,.62,.085))}
 // spare on the tail door, ladder beside it, snorkel up the windscreen post
 p.push(at(ty,.20,1.28,-2.44,PI/2,0,0,.92),at(ri,.20,1.28,-2.47,0,-PI/2,0,.9));for(const x of[-.78,-.52])T([[x,.95,-2.31],[x,LK.roof?1.95:2.05,-2.31],[x,LK.roof?2.10:2.24,-2.22],[x,LK.roof?2.12:2.30,-2.10]],.018);for(let i=0;i<6;i++)T([[-.78,1.0+i*.20,-2.31],[-.52,1.0+i*.20,-2.31]],.014);
 T([[.90,1.26,1.32],[.97,1.38,1.16],[.95,1.55,.98],[.86,2.08,.80]],.042);p.push(box(.86,2.16,.82,.06,.075,.065,1,.02));
 // load: crates, cans, canvas, sand ladders and a shovel
 if(LK.load&&!LK.roof){p.push(box(-.38,2.32,-.78,.28,.13,.22,9,.015),box(-.38,2.30,-1.34,.26,.11,.20,19,.02),can(.60,2.36,-.62,22),can(.40,2.36,-.62,19),can(.60,2.36,-.96,19),can(.40,2.36,-.96,19));p.push(tube([[-.60,2.30,-1.82],[0,2.31,-1.82],[.60,2.30,-1.82]],[.11,.12,.11],4,12));for(const x of[.38,.60]){p.push(box(x,2.215,-1.38,.085,.012,.36,24,.008));for(let i=0;i<7;i++)p.push(box(x,2.232,-1.68+i*.1,.06,.008,.022,1,.004))}T([[-.70,2.22,.35],[-.70,2.22,-.55]],.016,9);p.push(box(-.70,2.22,.42,.07,.012,.11,7,.01))}};
const dhoKit=(p,T)=>{const ty=TY,ri=WH,[gy,gz]=CARS[3].gun;for(const s of[1,-1]){T([[s*.95,.62,-1.05],[s*1.10,.60,-1.02]],.05,3);
  p.push(at(box(0,0,0,.155,.085,.05,6,.03),s*.735,1.115,2.525,s*.30),at(box(0,0,0,.175,.012,.055,1,.008),s*.735,1.21,2.52,s*.30),box(s*.86,1.18,-2.655,.055,.15,.025,23,.02),sph(s*1.06,1.44,.78,.095,.075,.06,1,8));T([[s*.88,1.40,.80],[s*1.03,1.42,.78]],.02);
  // bed rails and the hoop behind the cab
  T([[s*.87,1.46,-.86],[s*.87,1.46,-2.56]],.022);T([[s*.80,1.12,-.94],[s*.79,1.80,-.92],[s*.66,2.02,-.90],[0,2.06,-.90]],.036);T([[s*.79,1.80,-.92],[s*.84,1.46,-1.42]],.026)}
 if(!LK.roof)for(const x of[-.48,-.16,.16,.48])p.push(lampR(x,2.12,-.86,.075));
 // gun post standing in the bed
 p.push(at(lathe([[.28,.0],[.26,.05],[.0,.05]],24,18),.0,1.10,gz),at(lathe([[.10,.05],[.075,.12],[.065,gy-1.24],[.15,gy-1.20],[.15,gy-1.17]],24,18),.0,1.10,gz));for(let i=0;i<3;i++){const a=i/3*TAU+.5;T([[sin(a)*.34,1.12,gz+cos(a)*.34],[sin(a)*.06,1.55,gz+cos(a)*.06]],.022,24)}
 // load: spare, ammunition, cans, canvas on the cab roof
 if(LK.load){p.push(at(ty,-.24,1.26,-2.12,0,0,PI/2,.80),at(ri,-.24,1.27,-2.12,0,0,0,.76),box(-.48,1.22,-1.06,.22,.11,.13,19,.015),box(-.46,1.42,-1.07,.17,.08,.11,9,.015),can(.40,1.28,-2.34,22),can(.40,1.28,-2.02,19),can(.18,1.28,-2.36,19));if(!LK.roof){p.push(tube([[-.50,2.0,-.42],[0,2.02,-.42],[.50,2.0,-.42]],[.085,.09,.085],4,12));for(const x of[-.3,.3])p.push(tube([[x-.02,2.015,-.42],[x+.02,2.015,-.42]],.10,1,12))}}
 T([[.84,1.28,1.28],[.90,1.40,1.05],[.80,1.86,.56],[.77,1.98,.50]],.036);p.push(box(.77,2.03,.52,.05,.06,.055,1,.02))};
// u: upgrade levels 0-2 for [engine, tyres, armour, ram, gun, rockets]; c: which car
const sabKit=(p,T)=>{for(const s of[1,-1]){T([[s*.48,.70,-2.3],[s*.48,.70,-2.56]],.05,1);
  // two slit lamps stacked at each front corner, three upright red slits at each rear corner, wedge mirrors, flat sills
  for(const[y,w]of[[1.10,.15],[1.02,.11]])p.push(at(box(0,0,0,w,.017,.03,6,.006),s*.70,y,2.36,s*.55));
  for(let i=0;i<3;i++)p.push(box(s*(.50+i*.10),1.19,-2.425,.020,.10,.03,23,.006));
  p.push(at(box(0,0,0,.10,.045,.07,1,.012),s*1.06,1.44,.82,s*.35));T([[s*.90,1.38,.84],[s*1.02,1.43,.82]],.02);p.push(box(s*.99,.66,0,.06,.05,.76,1,.012));
  // low roof frame with a row of square lamps at the front
  if(!LK.roof)T([[s*.52,1.985,.02],[s*.52,1.985,-.86],[s*.52,1.62,-1.86]],.018)}
 if(!LK.roof){p.push(box(0,1.985,.04,.53,.03,.03,1,.01));for(let i=0;i<8;i++)p.push(box(-.42+i*.12,1.987,.072,.046,.020,.010,6,.006))}
 p.push(at(lathe([[.33,.0],[.30,.045],[.20,.045],[.20,.0]],1,8),.02,1.932,-.18));
 // load: a canvas roll across the roof and a can either side of the gun
 if(LK.load&&!LK.roof){p.push(tube([[-.40,2.035,-.74],[0,2.04,-.74],[.40,2.035,-.74]],[.09,.10,.09],4,12),at(can(0,0,0,19),.43,2.03,-.30,0,PI/2),at(can(0,0,0,22),-.40,2.03,-.30,0,PI/2));for(const x of[-.25,.25])p.push(tube([[x-.02,2.037,-.74],[x+.02,2.037,-.74]],.105,1,12))}
 // louvres stepping down the back
 for(let i=0;i<8;i++){const z=-1.02-i*.13;p.push(box(0,1.93+.37*(z+.85)+.020,z,.44,.012,.050,34,.006))}};
// roof setups that fit every car. rf: height of the platform, its front and back, half width, and where a light bar sits
const roofKit=(p,T,c)=>{const[y,z0,z1,w,zl]=CARS[c].rf,m=(z0+z1)/2,l=(z0-z1)/2;
 if(LK.roof===2){const Y=topY(0,zl)+.13;for(const s of[1,-1]){T([[s*(w-.04),topY(w-.04,zl-.06)-.02,zl-.06],[s*(w-.04),Y,zl]],.022);p.push(sph(s*(w+.07),Y,zl,.03,.075,.06,1,8))}p.push(box(0,Y,zl-.012,w+.06,.072,.045,1,.02));for(let i=0;i<12;i++){const x=(i-5.5)*w/5.7;p.push(box(x,Y,zl+.036,w/5.7*.41,.050,.012,6,.012))}for(const s of[1,-1])p.push(box(0,Y+s*.066,zl+.045,w+.04,.008,.02,3,.004));return}
 if(LK.roof<3)return;
 // platform on feet that reach down to whatever the roof does below
 for(const s of[1,-1]){T([[s*w,y,z0],[s*w,y,z1]],.026);for(const z of[z0-.08,m,z1+.08]){const x=w-.05;T([[s*x,topY(x,z)-.03,z],[s*w,y,z]],.022)}}for(let i=0;i<=8;i++){const z=mix(z0,z1,i/8);T([[-w,y,z],[w,y,z]],i%8?.014:.026)}
 if(LK.roof===3){ // a wedge tent, hinged at the front: hard base, canvas walls, pale lid, ladder down the back
  const h=.15,H=c===3?.40:.46,W=w+.03,Z=z0+.02,z2=z1-.02,yb=y+.05,r=(a,b,d,e,k)=>p.push(quad(a,b,d,e,k));p.push(box(0,yb,m,W,.035,l+.02,1,.02));const F=yb+.03,A=F+h,B=F+H;
  for(const s of[1,-1]){const x=s*(W-.03);r([x,F,Z-.03],[x,F,z2+.03],[x,B,z2+.03],[x,A,Z-.03],4);T([[x,F,m],[x,mix(A,B,.5),m]],.014,3);T([[s*(W-.02),F,z2+.10],[s*(W-.02),B-.02,z2+.04]],.016,3)}
  r([-W+.03,F,z2+.03],[W-.03,F,z2+.03],[W-.03,B,z2+.03],[-W+.03,B,z2+.03],4);r([-W+.03,F,Z-.03],[W-.03,F,Z-.03],[W-.03,A,Z-.03],[-W+.03,A,Z-.03],4);
  const L=hypot(Z-z2,B-A)/2,a=atan2(B-A,Z-z2);p.push(at(box(0,0,0,W+.03,.028,L+.03,48,.02),0,(A+B)/2+.02,m,0,a));for(const k of[-.5,0,.5])p.push(at(box(0,.032,0,W+.02,.008,.022,1,.004),0,(A+B)/2+.02+k*(A-B)*.9,m+k*(Z-z2)*.9,0,a));
  p.push(box(0,F+H*.45,z2+.018,.20,H*.36,.012,2,.03));for(const s of[1,-1])T([[s*.17+.38*(c!==2),F+.02,z2-.02],[s*.17+.38*(c!==2),F-.30,z2-.16]],.016,3);for(let i=0;i<2;i++)T([[-.17+.38*(c!==2),F-.09-i*.12,z2-.07-i*.055],[.17+.38*(c!==2),F-.09-i*.12,z2-.07-i*.055]],.012,3)
 }else{ // basket: raised rim, spare wheel, and cans when there is a load to carry
  const Y=y+.13;for(const s of[1,-1]){T([[s*w,Y,z0],[s*w,Y,z1]],.022);for(let i=0;i<=4;i++){const z=mix(z0,z1,i/4);T([[s*w,y,z],[s*w,Y,z]],.016)}}for(const z of[z0,z1]){T([[-w,Y,z],[w,Y,z]],.022);for(const x of[-.4,0,.4])T([[x*w*1.4,y,z],[x*w*1.4,Y,z]],.014)}
  const zs=LK.load?z1+.37:m,x=LK.load?w-.36:0;p.push(at(TY,x,y+.10,zs,0,0,PI/2,.80),at(WH,x,y+.10,zs,0,0,0,.76));T([[x-.33,y+.07,zs],[x,y+.24,zs],[x+.33,y+.07,zs]],.014,2);
  if(LK.load){p.push(can(-w+.13,y+.19,z1+.22,19),can(-w+.13,y+.19,z1+.56,22));if(l>.5)p.push(tube([[-w+.12,y+.12,z0-.14],[0,y+.125,z0-.14],[w-.12,y+.12,z0-.14]],[.095,.105,.095],4,12))}}};
// a flat four-cornered sheet seen from both sides
const quad=(a,b,c,d,m)=>{const n=nrm(crs(sub(b,a),sub(d,a))),v=[];for(const s of[1,-1])for(const q of[a,b,c,d])v.push(q[0]+n[0]*s*.006,q[1]+n[1]*s*.006,q[2]+n[2]*s*.006,n[0]*s,n[1]*s,n[2]*s,m);return{v,i:[0,1,2,0,2,3,4,6,5,4,7,6]}};
// bumpers for show: the ram upgrade bolts its own steel on top
const bumpKit=(p,T,c,nz,ram)=>{const b=LK.bump;
 if(b===1){p.push(box(0,.80,2.60+nz,.78,.125,.10,24,.035));for(const s of[1,-1]){p.push(at(box(0,0,0,.20,.115,.085,24,.03),s*.90,.80,2.475+nz,s*.62));T([[s*.80,.72,2.38+nz],[s*.64,.80,2.56+nz]],.05,1);T([[s*.70,.90,2.60+nz],[s*.60,1.20,2.56+nz],[s*.30,1.30,2.52+nz],[0,1.30,2.52+nz]],.036,1);p.push(at(lathe([[.045,-.015],[.075,.0],[.045,.015]],22,12),s*.56,.76,2.74+nz,0,PI/2),lampR(s*.34,1.17,2.585+nz,.085),box(s*.34,1.075,2.56+nz,.025,.03,.03,1,.01))}
  T([[-.60,1.10,2.575+nz],[.60,1.10,2.575+nz]],.022,1);p.push(at(lathe([[.0,-.21],[.095,-.21],[.095,-.18],[.055,-.17],[.062,-.10],[.055,-.03],[.062,.04],[.055,.10],[.062,.17],[.095,.18],[.095,.21],[.0,.21]],3,16),0,.965,2.60+nz,0,0,PI/2),box(.28,.965,2.60+nz,.06,.09,.08,1,.02),box(-.27,.965,2.60+nz,.045,.09,.08,1,.02),box(0,.83,2.715+nz,.16,.045,.025,3,.012));T([[0,.955,2.665+nz],[0,.85,2.75+nz],[0,.74,2.77+nz]],.012,3);T([[0,.74,2.77+nz],[.045,.70,2.79+nz],[.03,.65,2.80+nz],[-.03,.655,2.79+nz]],.018,22)}
 if(b===2&&ram<2){p.push(box(0,.76,2.58+nz,.74,.07,.085,24,.03));for(const s of[1,-1]){p.push(at(box(0,0,0,.17,.065,.075,24,.02),s*.84,.76,2.47+nz,s*.6));T([[s*.80,.70,2.40+nz],[s*.60,.76,2.52+nz]],.045,1);
   for(let i=0;i<4;i++){const x=.14+i*.215,d=x*x*.20;p.push(tube([[s*x,.78,2.60+nz-d],[s*x*1.03,.80,2.82+nz-d],[s*x*1.06,.93,2.99+nz-d],[s*x*1.07,1.13,3.05+nz-d]],[.066,.055,.036,.004],16,9),at(lathe([[.085,.0],[.085,.05],[.07,.06]],1,12),s*x,.78,2.60+nz-d,0,PI/2))}
   for(let i=0;i<2;i++){const x=.16+i*.26;p.push(tube([[s*x,1.22,2.56+nz],[s*x,1.18,2.72+nz],[s*x*1.02,1.05,2.83+nz],[s*x*1.03,.90,2.84+nz]],[.045,.040,.027,.004],16,8))}}
  T([[-.62,.80,2.54+nz],[-.55,1.18,2.54+nz],[-.44,1.23,2.54+nz],[.44,1.23,2.54+nz],[.55,1.18,2.54+nz],[.62,.80,2.54+nz]],.04,1)}
 if(b===3&&ram<2){p.push(at(sdf((x,y,z)=>smax(smax(abs(x)-1.02,abs(y)-.33,.03),abs(z-1.1*y*y)-.026,.02),[-1.08,-.38,-.1,1.08,.38,.22],.03,22),0,.66,2.90+nz),box(0,.345,3.035+nz,1.02,.035,.03,27,.01),box(0,.985,3.025+nz,1.03,.022,.022,1,.01));for(const s of[1,-1]){p.push(box(s*1.03,.66,2.965+nz,.018,.31,.085,1,.01));T([[s*.50,.66,2.36+nz],[s*.55,.60,2.88+nz]],.05,1);T([[s*.40,.80,2.56+nz],[s*.40,.86,2.92+nz]],.034,3);for(const y of[.50,.84])for(const x of[.30,.75])p.push(sph(s*x,y,2.935+nz+1.1*(y-.66)**2,.022,.022,.014,3,6))}T([[-.62,.78,2.60+nz],[.62,.78,2.60+nz]],.045,1)}};
// a larger polished wheel with paired slim spokes
const rimL=(id=3)=>{const o=[lathe([[.31,.06],[.335,.112],[.31,.124],[.28,.07],[.05,.02]],id,30)];for(let i=0;i<9;i++)for(const k of[-.09,.09]){const a=i/9*TAU+k;o.push(tube([[cos(a)*.06,.085,sin(a)*.06],[cos(a+k*.4)*.305,.105,sin(a+k*.4)*.305]],[.017,.013],id,5))}o.push(sph(0,.09,0,.065,.03,.065,id,6));return cat(o)};
// colours for the looks below: [name, swatch, values]
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2),FLC=['','#b8321a','#1d8f88','#e6d5b0','#26221f','#d29a2c'],SEC=[['Cream','#ddcfae'],['Black','#1d1b1b'],['White','#e9e7e2'],['Red','#a82a1c'],['Orange','#d2661a'],['Teal','#17706d'],['Navy','#22385a'],['Brass','#a5792c']],
 LIT=[['Warm','#ffe2ad',[9.5,8.2,6.2]],['White','#f2f6ff',[8.0,8.5,9.4]],['Amber','#ffa62e',[11.5,6.1,1.35]],['Red','#ff3b22',[13,1.7,.75]]],
 DST=[['Sand','#c39d72',[.56,.41,.27]],['Salt white','#ece6da',[.80,.77,.71]],['Red earth','#a94f2c',[.55,.20,.10]],['Coal black','#3a3532',[.10,.09,.085]],['Violet','#8f5fc0',[.42,.22,.66]]],
 NIT=[['Blue','#5aa8ff',[1.4,3.2,8],[9,9,10]],['Green','#59e07a',[1.0,7.2,1.9],[8,10,8]],['Violet','#b46cff',[4.6,1.2,8.2],[10,8.5,10]],['Gold','#ffc54a',[8.6,4.2,.6],[11,10,7]]];
// free visual parts, chosen per car in the garage. To add one: a row here, and use LK.<k> where the part is built
const LOOKS=[{k:'eng',n:'Bonnet',o:['Clean','Engine out'],d:['Everything stays under the metal','Supercharger through the bonnet']},{k:'load',n:'Load',o:['Empty','Packed'],d:['Nothing strapped on','Cans, canvas and spares for a long trip']},{k:'rim',n:'Wheels',o:['Dark','Polished','Bronze'],d:['Black five-spokes','Bright twin-spokes','Twin-spokes cast in bronze'],need:[,,'far']},{k:'dirt',n:'Dirt',o:['Washed','Dusty','Filthy'],d:['Fresh from the wash','A day in the dunes','A month in the dunes']},{k:'tro',n:'Trophy',o:['None','Addax horns','Swallower tooth','Nest heart'],d:['Nothing on the bonnet','Two long spiral horns, swept back','As long as an arm, bolted to the bonnet','Still beating in its cage. Glows at night'],need:[,'week','boss','nests']},{k:'past',n:'Scars',o:['Hidden','Shown'],d:['Repaired and repainted','Claw marks, and a stroke for every 50 kills']},
 // g: garage tab (1 body, 2 paint, 3 effects), r: changes at run time only, so the car need not be drawn again
 {k:'roof',n:'Roof',o:['As built','Bare','Light bar','Roof tent','Rack and spare'],d:['The roof this car came with','Nothing up there but the gun','One wide row of lamps','Sleep above the scorpions','A basket with a spare wheel'],need:[,,,'dawn']},
 {k:'bump',n:'Front bumper',o:['Standard','Winch bar','Fangs','Plough blade'],d:['The bull bar it came with','Heavy steel with a winch and hook','Curved spikes. For show, the ram upgrade does the work','A dozer blade. For show, the ram upgrade does the work'],need:[,,'rush']},
 {k:'flag',n:'Flag',c:FLC,o:['None','Red','Teal','Cream','Black','Gold'],d:['No flag','On a tall whip that bends as you drive','On a tall whip that bends as you drive','On a tall whip that bends as you drive','On a tall whip that bends as you drive','On a tall whip that bends as you drive'],need:[,,,,,'five'],r:1},
 {k:'emb',n:'Emblem',o:['Plain','Star','Sun','Horns','Checks'],d:['Nothing on the flag','A star on the flag','A sun on the flag','Addax horns on the flag','Checks, for whoever gets there first'],r:1},
 {k:'pat',g:2,n:'Pattern',o:['Plain','Racing stripes','Two-tone','Dune camo','Old rally'],d:['One colour all over','Two broad stripes, nose to tail','Roof and lower sides in the second colour','Sand and shadow over your paint','Faded bands and a big number'],need:[,,,,'fly']},
 {k:'sec',g:2,n:'Second colour',c:SEC.map(q=>q[1]),o:SEC.map(q=>q[0]),d:SEC.map(()=>'For patterns and lettering')},
 {k:'fin',g:2,n:'Finish',o:['Gloss','Matte','Bare metal','Sun-bleached'],d:['Polished lacquer','Flat, no shine at all','Brushed steel with a hint of the paint','Faded by the sun, with rust coming through'],need:[,,'steel']},
 {k:'num',g:2,n:'Name or number',o:['None','Roof','Bonnet','Roof and bonnet','Brass plate'],d:['Nothing written on the car','Painted behind the gun','Painted on the bonnet','Painted on both','Engraved, bolted to the bonnet'],need:[,,,,'full']},
 {k:'lit',g:3,n:'Headlights',c:LIT.map(q=>q[1]),o:LIT.map(q=>q[0]),d:['Soft yellow, as standard','Clear and cold','Deep amber, easy on the eyes','For driving like something is chasing it'],need:[,,,'quick'],r:1},
 {k:'trk',g:3,n:'Tyre tracks',o:['Blocks','Arrows','Ribs','Paddles','Hoofprints'],d:['The usual off-road tread','Arrows that point the way you went','Fine straight lines','Wide scoops for loose sand','As if an addax had passed'],need:[,,,,'turn'],r:1},
 {k:'dst',g:3,n:'Dust',c:DST.map(q=>q[1]),o:DST.map(q=>q[0]),d:['The colour of the dunes','Salt off a dry lake','Red earth from far away','Coal dust','Nobody knows where it comes from'],need:[,,,,'slam'],r:1},
 {k:'nit',g:3,n:'Nitro flame',c:NIT.map(q=>q[1]),o:NIT.map(q=>q[0]),d:['Burns hot and blue','Copper in the fuel','A little of everything in the fuel','Pure sunlight'],need:[,,,'sweep'],r:1},
 {k:'horn',g:3,n:'Horn',o:['Truck','Bulb horn','Addax call','War horn'],d:['Two deep notes','Honk honk','A low bleat across the dunes','They will know you are coming'],need:[,,,'whole'],r:1}];
CARS.forEach((q,i)=>{q.look={eng:0,load:1,rim:+(i===1),dirt:1,tro:0,past:1};for(const k of LOOKS)q.look[k.k]??=0;q.look.name='';q.look0={...q.look};q.paint0=q.paint});let LK=CARS[0].look,WH,HIST=()=>[0,0];
function carParts(u=[0,0,0,0,0,0],c=FIT.car,look=CARS[c].look){LK=look;const K=CARS[c],nz=K.nz,W=K.wz;if(!CB[c]){const[f,b]=K.f();CB[c]={f,m:sdf(f,b,.027,K.m)}}BF=CB[c].f;TY=TY||tyre();RI=RI||rim();
 FL=FL||sdf((x,y,z)=>{const r=hypot(y,z);return smax(smax(abs(r-.67)-.045,abs(x)-.10,.05),-.02-y,.03)},[-.16,-.1,-.8,.16,.8,.8],.03,1);FO=FO||sdf((x,y,z)=>{const a=abs(z),b=abs(y),r=max(a,b,(a+b)*.7071);return smax(smax(abs(r-.655)-.035,abs(x)-.10,.01),.10-y,.01)},[-.16,-.02,-.8,.16,.8,.8],.026,1);FM=FM||sdf((x,y,z)=>{const r=hypot(y,z);return smax(smax(abs(r-.67)-.045,abs(x)-.10,.05),-.02-y,.03)},[-.16,-.1,-.8,.16,.8,.8],.03,31);
 const p=[CB[c].m],ty=TY,ri=WH=LK.rim>1?RB=RB||rimL(18):LK.rim?RL=RL||rimL():RI,ts=[1,1.09,1.17][u[1]],tx=[.94,.97,1.02][u[1]];for(const s of[1,-1])for(const z of W){p.push(at(ty,s*tx,.50*ts,z,0,z*.7,0,ts),at(ri,s*(tx+.05*ts),.50*ts,z,0,0,-s*PI/2,ts));if(u[1])p.push(at(ty,s*(tx-.13),.50*ts,z,0,z*.7+.17,0,ts*.995));if(u[1]>1)p.push(tube(Array.from({length:25},(_,i)=>[s*(tx+.19),.50*ts+cos(i/24*TAU)*.315,z+sin(i/24*TAU)*.315]),.026,18,6,0));p.push(at(c===1?FM:c>3?FO:FL,s*.965,.56,z))}
 const T=(a,r=.028,m=1)=>p.push(tube(a,r,m,7));
 // every car: bull bar, skid plate, rock sliders, tow point
 if(!LK.bump||u[3]>1&&LK.bump>1){T([[-.80,.70,2.42+nz],[-.62,.78,2.66+nz],[.62,.78,2.66+nz],[.80,.70,2.42+nz]],.045,c===1?3:1);if(c!==1){T([[-.44,.76,2.66+nz],[-.42,1.12,2.64+nz],[-.34,1.20,2.60+nz],[.34,1.20,2.60+nz],[.42,1.12,2.64+nz],[.44,.76,2.66+nz]],.034);T([[-.15,.78,2.66+nz],[-.15,1.20,2.60+nz]],.02);T([[.15,.78,2.66+nz],[.15,1.20,2.60+nz]],.02)}}bumpKit(p,T,c,nz,u[3]);
 p.push(box(0,.62,2.35+nz,.55,.03,.22,3,.02),box(0,.70,-2.42-nz,.72,.07,.09,c===1?31:1,.03));for(const s of[1,-1])T([[s*1.0,.60,.78],[s*1.05,.58,.6],[s*1.05,.58,-.6],[s*1.0,.60,-.78]],.042);
 [ergKit,majKit,wadKit,dhoKit,sabKit][c](p,T);roofKit(p,T,c);
 // optional supercharger through the bonnet; side-exit exhausts come with the full engine upgrade
 if(LK.eng){const y=topY(0,1.42);p.push(box(0,y+.09,1.40,.21,.13,.36,3,.03),box(0,y+.27,1.44,.25,.06,.30,1,.03));for(let i=0;i<5;i++)p.push(box(0,y+.09,1.12+i*.14,.225,.135,.018,1,.008));for(const s of[.12,-.12])for(const z of[1.28,1.44,1.60])p.push(at(lathe([[.0,.02],[.045,.02],[.05,.0],[.062,.10],[.075,.115],[.06,.12]],3,14),s,y+.32,z));T([[.24,y+.06,1.72],[.30,y+.02,1.80],[.30,y-.06,1.9]],.035,18)}
 // trophies stand on the front edge of the bonnet, clear of the supercharger behind them
 if(LK.tro){const z=2.02,y=topY(0,z),Y=y-.03;if(LK.tro&1&&LK.tro!==3||LK.tro>3)for(const s of[1,-1]){const n=46,A=[],R=[];for(let i=0;i<=n;i++){const t=i/n,a=t*TAU*1.9,w=.055*sin(t*PI)*(1-t*.4);A.push([s*(.13+.50*t+cos(a)*w),Y+1.12*sin(t*1.6)+.05*t,z+.05-.75*t*t-.12*t+sin(a)*w]);R.push(mix(.078,.012,t)*(1+.13*sin(t*92)))}p.push(tube(A,R,16,9),at(lathe([[.0,.09],[.07,.085],[.095,.03],[.10,.0]],1,14),s*.13,Y+.02,z+.05))}
  if(LK.tro===2||LK.tro>3){p.push(box(0,Y+.05,z-.06,.17,.05,.20,1,.015));p.push(tube([[0,Y+.05,z-.16],[0,Y+.30,z-.18],[0,Y+.56,z-.06],[0,Y+.76,z+.16],[0,Y+.86,z+.42]],[.135,.125,.10,.06,.006],16,14));for(const h of[.12,.20])p.push(tube(Array.from({length:17},(_,i)=>[cos(i/16*TAU)*.145,Y+h,z-.17+sin(i/16*TAU)*.145]),.017,3,5))}
  if(LK.tro===3||LK.tro>3){p.push(box(0,Y+.04,z-.05,.19,.04,.19,1,.012),sph(0,Y+.28,z-.05,.165,.19,.165,25,14));for(let i=0;i<6;i++){const a=i/6*TAU;p.push(tube([[cos(a)*.18,Y+.06,z-.05+sin(a)*.18],[cos(a)*.215,Y+.28,z-.05+sin(a)*.215],[cos(a)*.14,Y+.47,z-.05+sin(a)*.14],[0,Y+.53,z-.05]],.014,1,5))}}}
 if(u[0]>1)for(const s of[1,-1]){for(let i=0;i<4;i++)T([[s*.93,.92,.76-i*.13],[s*1.08,.88,.72-i*.13],[s*1.14,.74,.56-i*.13]],.034,3);T([[s*1.14,.74,.62],[s*1.15,.72,-.55],[s*1.16,.76,-.80],[s*1.22,.92,-.98]],.066,3,1);T([[s*1.215,.905,-.965],[s*1.235,.945,-1.01]],.072,1)}
 // armour: riveted plates that follow the body, then window slats and bonnet armour
 if(u[2])for(const s of[1,-1]){for(const[a,b]of K.dr){p.push(plate(0,...K.py,a,b,.035,24,s));for(const y of[K.py[0]+.04,K.py[1]-.04])for(let i=0;i<4;i++){const z=mix(a+.05,b-.05,i/3);p.push(sph(s*(sideX(y,z)+.04),y,z,.018,.018,.018,3,5))}}if(!c)p.push(plate(1,min(s*.12,s*.66),max(s*.12,s*.66),-2.30,-1.90,.035,24))}
 if(u[2]>1){for(const s of[1,-1]){p.push(plate(1,min(s*.30,s*.70),max(s*.30,s*.70),1.0,2.05,.04,24));for(let i=0;i<4;i++)for(const x of[.35,.65]){const z=1.06+i*.31;p.push(sph(s*x,topY(x,z)+.045,z,.02,.02,.02,3,5))}for(let i=0;i<4;i++){const[y0,a,b,e,f]=K.sl,y=y0+i*.09,X=s*(sideX(y,(a+b)/2)+.03);T([[c?X:s*(sideX(y,.45-i*.10)+.03),y,a-i*e],[X,y,b+i*f]],.022,24)}}
  if(!c)for(let i=0;i<6;i++){const z=-1.08-i*.12;T([[-.56,topY(.5,z)+.05,z],[0,topY(0,z)+.05,z],[.56,topY(.5,z)+.05,z]],.026,24)}for(let i=0;i<7;i++){const x=-.54+i*.18;T(K.scr.map(z=>[x,topY(x,z)+.04,z+(c?.03:0)]),.016,24)}}
 // ram: spikes, then a V plough
 if(u[3]===1&&LK.bump!==2){const nz=K.nz+(LK.bump>2?.32:LK.bump?.06:0);for(let i=0;i<9;i++){const x=-.80+i*.20;p.push(tube([[x,.76,2.56+nz-abs(x)*.12],[x*1.03,.76,2.74+nz-abs(x)*.12],[x*1.08,.79,3.06+nz-abs(x)*.16]],[.055,.045,.003],3,8))}for(const x of[-.36,.36])p.push(tube([[x,1.16,2.60+nz],[x,1.18,2.92+nz]],[.045,.003],3,8))}
 if(u[3]>1){for(const s of[1,-1]){p.push(at(sdf((x,y,z)=>smax(smax(abs(x)-.66,abs(y)-.36+.06*(x*s+.6),.03),abs(z-.55*(y*y))-.028,.02),[-.72,-.42,-.1,.72,.42,.2],.03,24),s*.53,.62,2.93+nz,s*.50,0,0));for(const y of[.40,.86])T([[s*.45,.72,2.45+nz],[s*.55,y,2.86+nz]],.04,1);for(let i=0;i<4;i++){const t=.2+i*.3;p.push(tube([[s*(.02+t*.95),.98,3.22+nz-t*.52],[s*(.02+t*1.0),1.05,3.42+nz-t*.54]],[.04,.003],3,7))}}p.push(box(0,.64,3.20+nz,.045,.38,.05,3,.02))}
 return p}
