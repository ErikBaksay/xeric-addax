// ───────── progress: saves, settings, records, trophies, relics, car histories ─────────
// Everything lives under one key in this browser. Test runs and ?day= runs never touch it.
const KEY='xeric-addax',SLOTS=6,REAL=!Q.has('day')&&!Q.has('only')&&(!Q.has('test')||Q.has('save'));
const TRO=[['dawn','First dawn','Survive a night','Roof tent'],['whole','Nothing lost','Survive a night without losing a building, with twenty or more standing at dusk','Turquoise paint and war horn'],['boss','Tooth and all','Kill the Swallower','Swallower tooth'],['quick','Quick work','Kill the Swallower within 45 seconds of it rising','Red headlights'],['nests','Nest breaker','Destroy 10 nests in total','Nest heart'],['sweep','Clean sweep','Leave no nest standing','Gold nitro flame'],
 ['rush','Rush hour','Run over ten creatures in five seconds','Fangs bumper'],['road','Road toll','Run over 500 creatures in total','Ember paint'],['week','A week in the sand','Reach day 7','Addax horns'],['ten','Ten dawns','Reach day 10','Gold paint'],['far','The long way','Drive 50 km in total','Bronze wheels'],['fly','Air time','Stay in the air for over a second','Old rally pattern'],['leap','Dune leaper','Fly 50 metres in one jump','Sky paint'],['slam','Special delivery','Land on three creatures at once','Violet dust'],['turn','Full turn','Spin all the way round in the air and land it','Hoofprint tracks'],['bones','Old bones','Jump all twenty bone gates','Saffron paint'],['full','Fully loaded','Buy all twelve upgrades in one run','Brass plate'],['steel','Steel ring','Have ten steel walls standing','Bare metal finish'],['five','Five of a kind','Survive a night in each of the five cars','Gold flag']];
// small and permanent: cost in relics for each level, and what one level gives
const PERK=[['Buried stash',[1,2,3],l=>`New runs start with ${120+40*l} scrap`],['Old masonry',[1,2,3],l=>`The oasis can take ${l*10}% more damage`],['Full crates',[1,2,3],l=>`Crates hold ${l*10}% more scrap`],['Deep tank',[1,2,3],l=>`Nitro refills ${l*15}% faster`],['Salvage crew',[1,2,3],l=>`A wreck costs ${25-5*l}% of your scrap`]];
const N0=(v,a,b,d=0)=>{v=+v;return v>=a&&v<=b?v:d},I0=(v,a,b,d=0)=>round(N0(v,a,b,d)),arr=v=>Array.isArray(v)?v:[];
// builds a complete, valid record out of whatever was read, so an old, damaged or edited save can never break the game
function clean(o){o=o&&typeof o==='object'?o:{};const s=o.set||{},r=o.rec||{},D={v:1,nid:I0(o.nid,1,1e6,1),last:I0(o.last,0,1e6),relics:I0(o.relics,0,9999),perk:PERK.map((p,i)=>I0(arr(o.perk)[i],0,p[1].length)),got:{},runs:[]};
 for(const t of TRO)if(o.got&&o.got[t[0]])D.got[t[0]]=N0(o.got[t[0]],1,1e14,1);
 D.set={car:I0(s.car,0,CARS.length-1),mute:!!s.mute,looks:CARS.map((c,i)=>{const l=arr(s.looks)[i]||{},q={paint:I0(l.paint,0,PAINT.length-1,PAINT.findIndex(p=>p[1].join()===c.paint0.join()))};for(const k of LOOKS)q[k.k]=I0(l[k.k],0,k.o.length-1,c.look0[k.k]);q.name=cleanName(l.name);return q})};
 D.rec={day:I0(r.day,0,1e4),kills:I0(r.kills,0,1e7),bk:I0(r.bk,0,1e5),bt:N0(r.bt,0,1e5),nests:I0(r.nests,0,1e6),road:I0(r.road,0,1e7),runs:I0(r.runs,0,1e6),air:N0(r.air,0,60),leap:N0(r.leap,0,2e3),slam:I0(r.slam,0,300),bones:I0(r.bones,0,allBones)};
 D.cars=CARS.map((_,i)=>{const c=arr(o.cars)[i]||{};return{m:N0(c.m,0,1e10),kills:I0(c.kills,0,1e7),day:I0(c.day,0,1e4),wr:I0(c.wr,0,1e6),nt:I0(c.nt,0,1e5)}});
 for(const q of arr(o.runs).slice(0,SLOTS)){if(!q||!N0(q.id,1,1e6)||D.runs.some(z=>z.id===q.id))continue;const n={id:I0(q.id,1,1e6),at:N0(q.at,0,1e14),day:I0(q.day,1,1e4,1),t:N0(q.t,0,DAY),scrap:N0(q.scrap,0,1e8),kills:I0(q.kills,0,1e7),bk:I0(q.bk,0,1e4),core:N0(q.core,1,2000,1000),hp:N0(q.hp,1,100,100),ni:N0(q.ni,0,1,1),tip:I0(q.tip,0,1),car:I0(q.car,0,CARS.length-1),up:UPS.map((_,i)=>I0(arr(q.up)[i],0,2)),b:[],n:[]};
  for(const b of arr(q.b).slice(0,1300)){const[t,l,ax,i,j,hp,v]=arr(b).map(Number);if(!(t>=0&&t<UPG&&t%1===0&&l>=0&&l<BT[t].c.length&&l%1===0&&abs(i)<20&&abs(j)<20&&i%1===0&&j%1===0))continue;n.b.push([t,l,ax?1:0,i,j,N0(hp,1,BT[t].hp[l],BT[t].hp[l]),N0(v,0,1e4)])}
  for(const s of arr(q.n).slice(0,12)){const[x,z,hp,mh,v,dead]=arr(s).map(Number);if(abs(x)<900&&abs(z)<900&&mh>0&&mh<1e7)n.n.push([x,z,N0(hp,0,mh,mh),mh,v?1:0,I0(dead,0,1e4)])}
  D.runs.push(n);D.nid=max(D.nid,n.id+1)}
 if(!D.runs.some(q=>q.id===D.last))D.last=D.runs.reduce((a,q)=>!a||q.at>a.at?q:a,null)?.id||0;return D}
let D,KEPT=false;
function readD(){let o=null;try{localStorage.setItem(KEY+'?','1');localStorage.removeItem(KEY+'?');KEPT=REAL;if(REAL)o=JSON.parse(localStorage.getItem(KEY))}catch(e){}D=clean(o)}
const writeD=()=>{if(KEPT)try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){KEPT=false}};
const lastRun=()=>D.runs.find(q=>q.id===D.last),perk=i=>D.perk[i],coreMax=()=>1000+100*perk(1),has=id=>!!D.got[id];
// ── looks that are earned: a paint or an option may name the trophy it needs; anything can be tried on, only what is yours stays on
const lockP=p=>p[3]&&!has(p[3])?p[3]:'',lockL=(q,v)=>q.need&&q.need[v]&&!has(q.need[v])?q.need[v]:'',paintI=c=>PAINT.findIndex(p=>p[1]===c.paint||p[1].join()===c.paint.join());
const keep=()=>CARS.forEach((c,i)=>{const s=D.set.looks[i],p=paintI(c);if(!lockP(PAINT[p]))s.paint=p;for(const q of LOOKS)if(!lockL(q,c.look[q.k]))s[q.k]=c.look[q.k];s.name=c.look.name});
function settle(){keep();D.set.car=FIT.car;dress()}
function dress(){CARS.forEach((c,i)=>{const s=D.set.looks[i];c.paint=PAINT[lockP(PAINT[s.paint])?0:s.paint][1];for(const q of LOOKS)c.look[q.k]=lockL(q,s[q.k])?0:s[q.k];c.look.name=s.name});FIT.paint=car().paint}
// what is being tried on but not earned yet
const howTo=t=>TRO.find(x=>x[0]===t)[2]
// what a car has been through, as [strokes painted on the doors, how scarred]
HIST=c=>{const h=D&&D.cars[c];if(!h||!CARS[c].look.past)return[0,0];const w=h.kills+h.wr*60;return[min(20,floor(h.kills/50)),w<150?0:w<500?1:w<1200?2:w<2500?3:4]};
// ── saving and restoring a run ──
// a run is kept at dawn, at dusk and whenever you stop during the day; a night always starts over from dusk
function saveRun(dusk){if(!S.on||S.over)return;if(S.night){writeD();return}if(!S.id)S.id=D.nid++;const e=v=>round(v*100)/100,q={id:S.id,at:Date.now(),day:S.day,t:e(dusk?DAY-8:S.t),scrap:e(S.scrap),kills:S.kills,bk:S.bk,core:e(S.core),hp:max(1,round(C.hp)),ni:e(C.ni),tip:S.tip?1:0,car:FIT.car,up:[...FIT.up],b:G.filter(s=>s.hp>0).map(s=>[s.t,s.l,s.ax,s.i,s.j,round(max(1,s.hp)),round(s.v+s.nw)]),n:NS.map(n=>[round(n.x),round(n.z),round(n.hp),n.mh,n.v,n.dead])};
 const k=D.runs.findIndex(z=>z.id===S.id);if(k>=0)D.runs[k]=q;else if(D.runs.length<SLOTS)D.runs.push(q);D.last=S.id;D.set.car=FIT.car;writeD()}
const dropRun=id=>{D.runs=D.runs.filter(q=>q.id!==id);if(D.last===id)D.last=[...D.runs].sort((a,b)=>b.at-a.at)[0]?.id||0;writeD()};
function restore(q){reset();FIT.up=[...q.up];Object.assign(S,{id:q.id,day:q.day,t:q.t,scrap:q.scrap,kills:q.kills,bk:q.bk,core:min(q.core,coreMax()),tip:q.tip});C.hp=q.hp;C.ni=q.ni;G=[];blk.clear();
 for(const[t,l,ax,i,j,hp,v]of q.b){const cs=t===GATE?ax?[[i,j],[i,j+1]]:[[i,j],[i+1,j]]:t===BAY?[[i,j],[i+1,j],[i,j+1],[i+1,j+1]]:[[i,j]];if(cs.some(c=>on(...c)))continue;const s=addS(t,cs,ax);s.l=l;s.hp=hp;s.v=v}topo();
 if(q.n.length)NS=q.n.map(([x,z,hp,mh,v,dead])=>({x,z,hp,mh,cd:0,fl:0,v,dead,wake:0}))}
// ── what gets counted while driving ──
let RO=[];const toast=[];let TT=0;
const award=id=>{if(!S.on||has(id))return;D.got[id]=Date.now();toast.push(TRO.find(t=>t[0]===id))};
const book={
 kill(mine){if(!S.on)return;if(mine)D.cars[FIT.car].kills++;if(S.kills>D.rec.kills)D.rec.kills=S.kills},
 ram(){if(!S.on)return;D.rec.road++;RO=RO.filter(t=>T-t<5);RO.push(T);if(RO.length>=10)award('rush');if(D.rec.road>=500)award('road')},
 nest(){if(!S.on)return;D.rec.nests++;if(D.rec.nests>=10)award('nests');if(!alive())award('sweep')},
 wreck(){D.cars[FIT.car].wr++},
 drive(dt){const c=D.cars[FIT.car];c.m+=C.sp*dt;if(C.air>1)award('fly');if(c.m>5e4||D.cars.reduce((a,q)=>a+q.m,0)>=5e4)award('far')},
 // a landed jump; returns a line when it beats an earlier record
 jump(t,d,n,turns,g){const r=D.rec,a=r.leap&&d>r.leap+.5,b=r.air&&t>r.air+.05,e=x=>round(x*100)/100;r.leap=max(r.leap,e(d));r.air=max(r.air,e(t));r.slam=max(r.slam,n);if(d>=50)award('leap');if(n>2)award('slam');if(turns)award('turn');let s='';if(g&&!(r.bones>>g.i&1)){r.bones|=1<<g.i;const k=GATES.filter(q=>r.bones>>q.i&1).length;s=`Bone gate ${k} of ${GATES.length}`;if(k===GATES.length)award('bones')}return s||(a?'Your farthest jump yet':b?'Your longest flight yet':'')},
 // returns what to add to the message about the kill
 boss(b){const s=b.up?T-b.up:0,n=S.day/BEV|0,r=D.rec;r.bk++;D.relics+=n;award('boss');if(s&&s<45)award('quick');const best=s&&(!r.bt||s<r.bt),old=r.bt;if(best)r.bt=round(s*10)/10;return`${n} ${n>1?'relics':'relic'}.`+(best&&old?` ${round(s)} seconds, your fastest yet.`:'')},
 dusk(){saveRun(1);S.b0=G.length;S.gone=0},
 dawn(){const c=D.cars[FIT.car];c.nt++;c.day=max(c.day,S.day);award('dawn');if(S.b0>=20&&!S.gone)award('whole');if(S.day>=7)award('week');if(S.day>=10)award('ten');if(D.cars.every(q=>q.nt))award('five');const old=D.rec.day,nw=old>1&&S.day>old&&!S.nr;D.rec.day=max(old,S.day);if(nw)S.nr=1;return nw?'Your best day yet. ':''},
 build(){if(G.filter(s=>s.t===WALL&&s.l>1).length>=10)award('steel')},
 buy(){if(FIT.up.every(v=>v>1))award('full')},
 over(){D.rec.runs++;const b=S.day>=D.rec.day&&S.day>1;D.rec.day=max(D.rec.day,S.day);if(S.id)dropRun(S.id);S.id=0;writeD();return b?' No run has lasted longer.':''}};
// a trophy waits until nothing more pressing is being said
function toasts(dt){const b=S.on&&!GAR&&(JH>0||S.msg>0)||!S.on||S.over||S.pause;if(!b){if(TT>0)TT-=dt;else if(toast.length){const t=toast.shift();$('toa').innerHTML=ico('cup')+`<b>${t[1]}</b><span>${t[3]?t[3]+', now yours for every car':t[2]}</span>`;TT=4.5;sfx('get')}}slot()}
// ── backup code: the whole record, squeezed into text ──
const sum=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const pipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
async function encode(){let b=new TextEncoder().encode(JSON.stringify(D)),k='XA0';if(self.CompressionStream){b=await pipe(b,new CompressionStream('deflate-raw'));k='XA1'}let s='';for(const c of b)s+=String.fromCharCode(c);s=btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');return k+'.'+sum(s)+'.'+s}
async function decode(t){const[k,h,s]=t.replace(/\s+/g,'').split('.');if(!/^XA[01]$/.test(k)||!s)throw Error('This is not a Xeric Addax backup code.');if(sum(s)!==h||s.length>4e5)throw Error('Part of the code is missing or changed. Copy all of it and try again.');
 let b=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(k==='XA1'){if(!self.DecompressionStream)throw Error('This browser is too old to read the code.');b=await pipe(b,new DecompressionStream('deflate-raw'))}return clean(JSON.parse(new TextDecoder().decode(b)))}
// ───────── title screen and the page behind it ─────────
let LOST=false,PT=0,PAGE=false,ask='',NEW=null,HINT='';
const nf=v=>Math.round(v).toLocaleString('en'),ago=t=>{const m=(Date.now()-t)/6e4;return m<2?'just now':m<60?`${floor(m)} min ago`:m<1440?`${floor(m/60)} h ago`:new Date(t).toLocaleDateString()},km=m=>m<1e4?(m/1e3).toFixed(1):nf(m/1e3);
function ttl(){const q=lastRun(),r=D.rec,g=$('go'),n=$('nw');g.dataset.a=q&&!LOST?'c':'n';g.textContent=q&&!LOST?`Continue, day ${q.day}`:LOST?'Try again':'Drive';n.hidden=!q;n.dataset.a=LOST?'c':'n';if(q)n.textContent=LOST?`Continue, day ${q.day}`:'New run';
 $('mo').textContent=q?'Saves and trophies':'Trophies and relics';$('best').textContent=[r.day>1&&`Best day ${r.day}`,r.kills&&`most kills ${nf(r.kills)}`,r.bk&&`Swallowers killed ${r.bk}`].filter(x=>x).join(', ')}
const lockT=v=>{for(const i of['go','nw','mo'])$(i).disabled=v};
// renders the car if it changed, with the count on the main button, then puts the title back
async function dressing(){lockT(true);while(FIT.key!==fitKey())await refit((d,t)=>load($('go'),d,t));lockT(false);ttl()}
async function play(a,id){if($('go').disabled||busy)return;const q=a==='c'?D.runs.find(z=>z.id===(id||D.last)):null;if(a==='c'&&!q)return;if(!q&&D.runs.length>=SLOTS){PT=0;HINT=`You have ${SLOTS} saves, the most this game keeps. Delete one to start a new run.`;openP();return}
 audio();AC?.resume();if(PAGE)closeP();busy=true;if(id&&id!==D.last){FIT.car=q.car;FIT.paint=car().paint;carUI()}FIT.up=q?[...q.up]:[0,0,0,0,0,0];await dressing();busy=false;LOST=false;brand();$('ttl').className='';$('sub').textContent=SUB;start(q);document.activeElement?.blur()}
async function leave(){if(!S.on||S.over)return;saveRun();pause(false);S.on=false;S.msg=0;document.body.classList.remove('play');const q=lastRun();if(q)restore(q);carUI();ttl();portraits([FIT.car]);dressing()}
function openP(i=PT){PT=i;PAGE=true;ask='';document.body.classList.add('pgo');pageUI()}
function closeP(){PAGE=false;HINT='';NEW=null;document.body.classList.remove('pgo');ttl()}
const PG=[()=>(HINT?`<p class="wn">${HINT}</p>`:'')+(D.runs.length?[...D.runs].sort((a,b)=>b.at-a.at).map(q=>`<div class="rw"><img src="${PIC[q.car]||''}" alt=""><p><b>Day ${q.day}</b><span>${CARS[q.car].n}, ${nf(q.kills)} kills, ${nf(q.scrap)} scrap</span><span>${q.at?ago(q.at):''}${q.id===D.last?', last played':''}</span></p><button class="bt pr" data-go="${q.id}">Continue</button><button class="bt" data-del="${q.id}">${ask==='d'+q.id?'Really delete?':'Delete'}</button></div>`).join(''):'<p>No saves yet. A run is kept every dawn and dusk, and whenever you stop during the day.</p>')+`<p class="nt">${KEPT?`Up to ${SLOTS} runs, kept in this browser. If the oasis falls, that run is over and its save goes with it.`:REAL?'This browser does not allow saving here, so everything is forgotten when you close the page. A backup code still works.':'Test runs are not saved.'}</p>`,
 ()=>`<p class="nt">${Object.keys(D.got).length} of ${TRO.length} won. Some unlock a look for every car.</p><div class="gr">`+TRO.map(t=>`<div class="trp${has(t[0])?' ok':''}">${ico(has(t[0])?'cup':'lock')}<b>${t[1]}</b><span>${t[2]}</span>${t[3]?`<em>${t[3]}</em>`:''}</div>`).join('')+'</div>',
 ()=>`<p class="nt"><b class="bigr">${D.relics} ${D.relics===1?'relic':'relics'}</b> Every Swallower you kill leaves some behind, more on later nights. What you buy here lasts through every run.</p>`+PERK.map((p,i)=>{const l=perk(i),m=l>=p[1].length,c=p[1][l];return`<div class="rw"><p><b>${p[0]}</b><span>${l?p[2](l)+(m?'':'. Next: '+p[2](l+1).replace(/^./,c=>c.toLowerCase())):p[2](1)}</span></p>${lv(l,3)}<button class="bt${m||D.relics<c?'" disabled':' pr"'} data-perk="${i}">${m?'Complete':c+(c>1?' relics':' relic')}</button></div>`}).join(''),
 ()=>{const r=D.rec;return`<div class="gr nums">${[[r.day>1?r.day:0,'best day'],[nf(r.kills),'most kills in a run'],[r.bk,r.bk===1?'Swallower killed':'Swallowers killed'],[r.bt?r.bt.toFixed(1)+' s':'None','fastest Swallower kill'],[nf(r.nests),'nests destroyed'],[nf(r.road),'creatures run over'],[r.leap?round(r.leap)+' m':0,'farthest jump'],[r.air?r.air.toFixed(1)+' s':0,'longest flight'],[GATES.filter(g=>r.bones>>g.i&1).length+' of '+GATES.length,'bone gates jumped']].map(q=>`<div><b>${q[0]}</b><span>${q[1]}</span></div>`).join('')}</div>`+CARS.map((c,i)=>{const h=D.cars[i];return`<div class="rw"><img src="${PIC[i]||''}" alt=""><p><b>${c.n}</b><span>${h.m<50?'Not driven yet':`${km(h.m)} km, ${nf(h.kills)} kills, ${h.wr} ${h.wr===1?'wreck':'wrecks'}${h.day>1?`, best day ${h.day}`:''}`}</span></p></div>`}).join('')+'<p class="nt">A car earns a stroke on its doors for every 50 kills and picks up scars along the way. Hide them in the garage, under Body.</p>'},
 ()=>`<p>This code holds all your saves, trophies, relics, records and settings. Paste it into the game in another browser to carry on there.</p><textarea id="bo" readonly rows="4" aria-label="Your backup code">Working</textarea><button class="bt pr" id="bcp">Copy code</button><p id="bcm" class="nt"></p><p>Have a code from somewhere else?</p><textarea id="bi" rows="4" aria-label="Paste a backup code" placeholder="Paste a code here" spellcheck="false" autocapitalize="off"></textarea>${NEW?`<p class="wn">The code holds ${NEW.runs.length} ${NEW.runs.length===1?'save':'saves'}, ${Object.keys(NEW.got).length} trophies and a best day of ${NEW.rec.day||1}. It replaces everything kept in this browser.</p><button class="bt pr" id="byes">Replace mine</button> <button class="bt" id="bno">Keep mine</button>`:'<button class="bt" id="buse">Use this code</button>'}<p id="bim" class="wn"></p>`,
 ()=>`<div class="ky">${keyUI()}</div>`];
function pageUI(){$('pgt').innerHTML=['Saves','Trophies','Relics','Records','Backup','Controls'].map((n,i)=>`<button data-t="${i}" aria-pressed="${i===PT}" class="${i===PT?'on':''}">${n}</button>`).join('');const b=$('pgb');b.innerHTML=PG[PT]();if(PT===4)encode().then(c=>{if($('bo'))$('bo').value=c})}
async function adopt(){D=NEW;NEW=null;writeD();FIT.car=lastRun()?.car??D.set.car;dress();mute=D.set.mute;const q=lastRun();q?restore(q):reset();LOST=false;PT=0;HINT=KEPT?'Your progress is loaded.':'Your progress is loaded, but this browser will forget it when you close the page.';lockT(true);await portraits();pageUI();dressing()}
$('pg').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(d.t){PT=+d.t;ask='';HINT='';NEW=null;pageUI();$('pgb').scrollTop=0;$('pgt').children[PT].focus()}else if(b.id==='pgx')closeP();else if(d.go)play('c',+d.go);
 else if(d.del){if($('go').disabled)return;if(ask!=='d'+d.del){ask='d'+d.del;pageUI();$('pgb').querySelector(`[data-del="${d.del}"]`).focus()}else{const l=+d.del===D.last;dropRun(+d.del);ask='';HINT='';pageUI();if(l){const q=lastRun();if(q)restore(q);else reset();dressing()}}}
 else if(d.perk){const p=PERK[d.perk],l=perk(d.perk),c=p[1][l];if(c&&D.relics>=c){D.relics-=c;D.perk[d.perk]++;writeD();pageUI()}}
 else if(b.id==='bcp'){const t=$('bo');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){t.focus();t.select();try{ok=document.execCommand('copy')}catch(e){}}$('bcm').textContent=ok?'Copied.':'Copying is blocked here. The code is selected, so copy it by hand.'}
 else if(b.id==='buse'){const v=$('bi').value;try{NEW=await decode(v);pageUI();$('bi').value=v;$('byes').scrollIntoView({block:'nearest'})}catch(e){NEW=null;$('bim').textContent=/code|browser/.test(e.message)?e.message:'The code cannot be read.'}}
 else if(b.id==='bno'){NEW=null;pageUI()}else if(b.id==='byes'&&!$('go').disabled)adopt()});
$('pg').addEventListener('keydown',e=>{if(e.code==='Escape')closeP()});
// another tab of the same game saved something: take it over unless a run is going on here
addEventListener('storage',e=>{if(e.key===KEY&&KEPT&&!S.on&&!busy&&!$('go').disabled){readD();ttl();if(PAGE&&!NEW&&PT<4)pageUI()}});
