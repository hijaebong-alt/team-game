/* 스키 릴레이: 같은 코스를 팀마다 같은 수의 주자가 이어 달리는 게임. 폰을 좌우로 기울여 장애물을 피함.
   진행자 화면과 참가자 폰은 같은 코스(같은 장애물)와 같은 그림 코드를 사용합니다. */
(function(){
const NOW=()=>typeof serverNow==='function'?serverNow():Date.now();
const LEG=1500;            // 한 주자의 구간 길이(거리 단위) — 모든 팀 동일
const SPEED=55;            // 기본 속도(거리 단위/초): 한 구간 약 27초
const STUN=1.1;            // 장애물에 부딪힌 뒤 느려지는 시간(초)
const LAT=2.4;             // 좌우 이동 최대 속도(폭 단위/초)
const COUNT=2;             // 바통을 받은 뒤 출발까지 대기(초)
const COL=['#e24b4a','#378add','#c98f00','#2f9e55'],TN=['빨강','파랑','노랑','초록'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtT=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---------- 코스: 시드가 같으면 누가 만들어도 똑같은 코스 ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeCourse(seed,K){
 const r=mulberry32(seed),obs=[],end=K*LEG;let s=150;
 const kind=()=>r()<0.62?'tree':'rock';
 while(s<end-90){
  const m=s%LEG;
  if(m<120||m>LEG-70){s+=30;continue}                       // 교대 구역 앞뒤에는 장애물을 두지 않음
  const x1=-0.8+r()*1.6;obs.push({s,x:x1,r:0.12,t:kind()});
  if(r()<0.4){                                              // 가끔 두 개: 사이에 지나갈 틈은 항상 남김
   let x2=x1+(r()<0.5?-1:1)*(0.78+r()*0.4);
   if(Math.abs(x2)>0.88)x2=x1>0?x1-(0.78+r()*0.4):x1+(0.78+r()*0.4);
   if(Math.abs(x2)<=0.88)obs.push({s:s+(r()*14-7),x:x2,r:0.11,t:kind()});
  }
  s+=62+r()*52;
 }
 obs.sort((a,b)=>a.s-b.s);obs.forEach((o,i)=>o.id=i);
 return{obs,end,K,seed};
}
const near=(course,s0,s1)=>{const o=course.obs;let lo=0,hi=o.length;while(lo<hi){const m=(lo+hi)>>1;if(o[m].s<s0)lo=m+1;else hi=m}const out=[];for(let i=lo;i<o.length&&o[i].s<=s1;i++)out.push(o[i]);return out};

/* ---------- 주자 움직임(참가자 폰에서 계산, 진행자는 보고받은 값으로 표시) ---------- */
function newSim(s0){return{s:s0,x:0,v:0,stun:0,hits:0,hit:{},lean:0}}
function stepSim(sim,dt,target,course){
 if(!(dt>0))return false;
 const dx=target-sim.x,mv=Math.sign(dx)*Math.min(Math.abs(dx),LAT*dt);sim.x=clamp(sim.x+mv,-1,1);sim.lean+=((mv/dt/LAT)-sim.lean)*0.25;
 if(sim.stun>0)sim.stun=Math.max(0,sim.stun-dt);
 const f=sim.stun>0?0.25+0.75*(1-sim.stun/STUN):1;               // 부딪히면 25%로 느려졌다가 서서히 회복
 sim.v=SPEED*f;sim.s+=sim.v*dt;
 let hit=false;
 for(const o of near(course,sim.s-10,sim.s+10)){
  if(!sim.hit[o.id]&&Math.abs(o.s-sim.s)<9&&Math.abs(o.x-sim.x)<o.r+0.07){sim.hit[o.id]=1;sim.hits++;sim.stun=STUN;hit=true}
 }
 return hit;
}

/* ---------- 스키장 그림: 진행자 화면과 참가자 폰이 똑같이 사용 ---------- */
function drawSlope(ctx,W,H,course,v){
 const sy=H*0.30,pu=(H*0.70)/260,cx=W/2,hw=W*0.36,sc=W/340;
 const X=x=>cx+x*hw,Y=s=>sy+(s-v.s)*pu;
 ctx.clearRect(0,0,W,H);
 let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f6fbff');g.addColorStop(1,'#d9ebfb');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // 양옆 숲
 ctx.fillStyle='#2f5d43';ctx.fillRect(0,0,cx-hw-10*sc,H);ctx.fillRect(cx+hw+10*sc,0,W,H);
 const k0=Math.floor((v.s-sy/pu)/34)-1,k1=Math.ceil((v.s+(H-sy)/pu)/34)+1;
 for(let k=k0;k<=k1;k++){
  for(const side of [-1,1]){
   const jx=(((k*73+(side>0?31:7))%11)/11)*(hw*0.32),px=cx+side*(hw+16*sc+jx),py=Y(k*34);
   ctx.fillStyle='#1f4430';ctx.beginPath();ctx.moveTo(px,py-22*sc);ctx.lineTo(px-12*sc,py+4*sc);ctx.lineTo(px+12*sc,py+4*sc);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(px,py-22*sc);ctx.lineTo(px-5*sc,py-12*sc);ctx.lineTo(px+5*sc,py-12*sc);ctx.closePath();ctx.fill();
  }
 }
 // 슬로프 결
 ctx.strokeStyle='#bfd9f0';ctx.lineWidth=1.5;
 for(let k=Math.floor((v.s-120)/42);k<=Math.ceil((v.s+280)/42);k++){const y=Y(k*42);ctx.beginPath();ctx.moveTo(X(-0.95)+((k*37)%40),y);ctx.lineTo(X(-0.95)+((k*37)%40)+26*sc,y);ctx.moveTo(X(0.2)+((k*53)%50),y+10);ctx.lineTo(X(0.2)+((k*53)%50)+20*sc,y+10);ctx.stroke()}
 // 교대 구역·출발·결승 띠
 for(let i=0;i<=course.K;i++){
  const y=Y(i*LEG);if(y<-30||y>H+30)continue;
  const fin=i===course.K,start=i===0;
  ctx.fillStyle=fin?'#222':start?'#2f9e55':(v.color||'#378add');ctx.fillRect(cx-hw-6*sc,y-9*sc,hw*2+12*sc,18*sc);
  if(fin){ctx.fillStyle='#fff';for(let q=0;q<14;q++){ctx.fillRect(cx-hw-6*sc+q*(hw*2+12*sc)/14,y-9*sc+(q%2)*9*sc,(hw*2+12*sc)/14,9*sc)}}
  ctx.fillStyle='#fff';ctx.font='bold '+(12*sc)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  if(!fin)ctx.fillText(start?'START':'🤝 교대 '+i,cx,y);
  else ctx.fillText('FINISH 🏁',cx,y+22*sc);
 }
 // 장애물
 for(const o of near(course,v.s-sy/pu-20,v.s+(H-sy)/pu+20)){
  const px=X(o.x),py=Y(o.s),hitNow=v.hitSet&&v.hitSet[o.id];
  if(o.t==='tree'){
   ctx.fillStyle='#6b4a2b';ctx.fillRect(px-3*sc,py-2*sc,6*sc,10*sc);
   for(let q=0;q<3;q++){ctx.fillStyle=q%2?'#2f8a4f':'#237a41';ctx.beginPath();ctx.moveTo(px,py-34*sc+q*9*sc);ctx.lineTo(px-17*sc+q*2*sc,py-12*sc+q*7*sc);ctx.lineTo(px+17*sc-q*2*sc,py-12*sc+q*7*sc);ctx.closePath();ctx.fill()}
   ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(px,py-34*sc);ctx.lineTo(px-6*sc,py-25*sc);ctx.lineTo(px+6*sc,py-25*sc);ctx.closePath();ctx.fill();
  }else{
   ctx.fillStyle='#8c939c';ctx.beginPath();ctx.moveTo(px-17*sc,py+6*sc);ctx.lineTo(px-11*sc,py-10*sc);ctx.lineTo(px+4*sc,py-15*sc);ctx.lineTo(px+16*sc,py-4*sc);ctx.lineTo(px+17*sc,py+6*sc);ctx.closePath();ctx.fill();
   ctx.fillStyle='#b4bbc3';ctx.beginPath();ctx.moveTo(px-11*sc,py-10*sc);ctx.lineTo(px+4*sc,py-15*sc);ctx.lineTo(px+2*sc,py-3*sc);ctx.lineTo(px-9*sc,py-2*sc);ctx.closePath();ctx.fill();
  }
 }
 // 스키 자국
 ctx.strokeStyle='#a9c8e6';ctx.lineWidth=2*sc;
 for(const d of [-5,5]){ctx.beginPath();ctx.moveTo(X(v.x)+d*sc,sy);ctx.lineTo(X(v.x)+d*sc-v.lean*20*sc,sy-90*sc);ctx.stroke()}
 // 주자
 const px=X(v.x),py=sy,lean=(v.lean||0)*0.35,col=v.color||'#378add';
 ctx.save();ctx.translate(px,py);ctx.rotate(lean);
 ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(0,18*sc,16*sc,6*sc,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#222';ctx.fillRect(-9*sc,-4*sc,5*sc,38*sc);ctx.fillRect(4*sc,-4*sc,5*sc,38*sc);        // 스키
 ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,0,10*sc,15*sc,0,0,Math.PI*2);ctx.fill();               // 몸
 ctx.fillStyle='#ffd7b0';ctx.beginPath();ctx.arc(0,-16*sc,7*sc,0,Math.PI*2);ctx.fill();                  // 머리
 ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,-19*sc,7*sc,Math.PI,0);ctx.fill();                       // 모자
 ctx.strokeStyle='#555';ctx.lineWidth=2*sc;ctx.beginPath();ctx.moveTo(-10*sc,-2*sc);ctx.lineTo(-18*sc,26*sc);ctx.moveTo(10*sc,-2*sc);ctx.lineTo(18*sc,26*sc);ctx.stroke(); // 스틱
 ctx.restore();
 if(v.stun>0.05){ctx.fillStyle='rgba(226,75,74,'+Math.min(0.35,v.stun*0.4)+')';ctx.fillRect(0,0,W,H);ctx.font=(26*sc)+'px sans-serif';ctx.textAlign='center';ctx.fillText('💥',px,py-34*sc)}
 if(v.name){ctx.font='bold '+(13*sc)+'px sans-serif';ctx.textAlign='center';ctx.fillStyle='#000a';ctx.fillText(v.name,px+1,py-41*sc+1);ctx.fillStyle='#fff';ctx.fillText(v.name,px,py-41*sc)}
}
const sizeCanvas=(cv)=>{const dpr=(typeof window!=='undefined'&&window.devicePixelRatio)||1,w=Math.max(120,cv.clientWidth||340),h=Math.round(w*1.3);
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.height=h+'px'}
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);return{ctx,W:w,H:h}};

registerGame({
 id:'ski-relay',
 order:24,
 name:'스키 릴레이',
 story:'AI가 눈 덮인 산의 모든 길을 봉쇄했습니다. 구조 요청이 담긴 바통을 스키로 이어 달려 베이스캠프까지 전달해야 합니다! 나무와 바위를 피해 달린 주자가 다음 주자에게 바통을 넘기면, 팀 전체가 AI의 봉쇄를 뚫고 설원을 가로지를 수 있습니다.',
 desc:'팀마다 같은 수의 주자(가장 적은 팀의 인원수)가 같은 코스를 한 구간씩 이어서 스키로 달립니다. 내 차례가 되면 폰이 진동하고 2초 뒤 출발합니다. 폰을 좌우로 기울여 나무와 바위를 피하세요. 부딪히면 잠시 느려집니다. 센서가 안 되면 화면 왼쪽·오른쪽을 눌러 조종할 수 있습니다. 마지막 주자가 가장 먼저 결승선을 통과한 팀이 승리합니다. (높을수록 좋음)',
 hi:true,
 fmt:v=>v>=100000?'완주 '+fmtT((1000000-v)*10):'진행 '+(v/10).toFixed(1)+'%',

 /* ---- 진행자 화면: 두 팀의 주자가 같은 스키장을 달리는 모습 ---- */
 host(c){
  if(!c.onResults){c.el.innerHTML='<p style="color:#e24b4a">index.html이 예전 버전입니다. 최신 index.html을 올린 뒤 Ctrl+F5로 새로고침하세요.</p>';return}
  const PRE=8;
  const teams=Array.from({length:c.n},(_,t)=>c.players.filter(p=>p.team===t));
  const K=Math.min(...teams.map(m=>m.length));
  if(!(K>=1)){const f=document.querySelector('#fin');if(f)f.disabled=true;c.el.innerHTML='<p>모든 팀에 참가자가 1명 이상 있어야 합니다. 대기실에서 팀을 다시 배정하세요.</p>';return}
  const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
  const run=teams.map(m=>shuf(m).slice(0,K));
  const seed=Math.floor(Math.random()*1e9),course=makeCourse(seed,K);
  const LIMIT=Math.max(120,K*70)*1000,t0=NOW()+PRE*1000;
  const cur=run.map(()=>0),fin=run.map(()=>0),done=run.map(m=>m.map(()=>false));
  const rep=run.map(m=>m.map(()=>null)),disp=run.map(()=>({s:0,x:0,v:0,stun:0,lean:0})),lastH=run.map(()=>0),flash=run.map(()=>0),banner=run.map(()=>({t:0,txt:''}));
  let ended=false;
  const O=a=>{const o={};a.forEach((v,i)=>o[i]=v);return o};
  const progOf=t=>{let s=0;run[t].forEach((p,i)=>{if(done[t][i])s+=1;else if(i===cur[t]&&rep[t][i])s+=clamp((rep[t][i].s-i*LEG)/LEG,0,1)});return s/K};
  const pub=end=>({t0,seed,leg:LEG,k:K,limit:LIMIT,ord:O(run.map(m=>m.map(p=>p.id))),cur:O(cur),end:!!end,
   sc:end?run.map((m,t)=>fin[t]?1000000-Math.round(fin[t]/10):Math.round(progOf(t)*1000)):[]});
  c.set(pub(false));
  c.el.innerHTML='<div style="text-align:center"><p class="big" id="tm" style="margin:0"></p><p class="mu" style="margin:0">같은 코스 · 팀당 '+K+'명 릴레이 · 폰을 기울여 장애물을 피하세요</p>'
   +'<div style="display:flex;gap:10px;margin-top:8px">'+run.map((m,t)=>'<div style="flex:1;min-width:0"><div style="font-weight:800;color:'+COL[t]+'">'+TN[t]+' 팀 <span id="rk'+t+'"></span></div>'
     +'<div style="position:relative"><canvas id="cv'+t+'" style="width:100%;border-radius:12px;border:3px solid '+COL[t]+';display:block"></canvas>'
     +'<div id="bn'+t+'" style="position:absolute;left:0;right:0;top:40%;text-align:center;font-weight:800;font-size:18px;color:#fff;text-shadow:0 2px 6px #000;display:none"></div></div>'
     +'<div id="ru'+t+'" style="font-size:13px;font-weight:700"></div><div id="pg'+t+'" class="mu" style="font-size:12px"></div></div>').join('')+'</div>'
   +'<div style="margin-top:10px">'+run.map((m,t)=>'<div style="position:relative;height:44px;margin:6px 0;border-radius:10px;background:linear-gradient(#e9f3ff,#cfe3f6);border:2px solid '+COL[t]+'">'
     +Array.from({length:K+1},(_,i)=>'<div style="position:absolute;top:0;bottom:0;left:'+(i/K*100)+'%;border-left:2px dashed #fff"></div>').join('')
     +'<div style="position:absolute;right:3px;top:6px;font-size:22px">🏁</div>'
     +m.map((p,i)=>'<div id="mk'+t+'_'+i+'" style="position:absolute;top:2px;left:0;margin-left:-14px;font-size:26px;line-height:1;transition:left .3s linear">🧍</div>').join('')+'</div>').join('')+'</div></div>';
  const q=s=>c.el.querySelector(s);
  const T=(id,t)=>{const e=q(id);if(e&&e.textContent!==t)e.textContent=t};
  let ac=window.__wac;if(!ac){try{ac=window.__wac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
  try{ac&&ac.resume()}catch(e){}
  const tone=(f,len,vol)=>{if(!ac)return;try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=vol||.12;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+len)}catch(e){}};
  c.onResults(rs=>{
   let ch=false;
   run.forEach((m,t)=>m.forEach((p,i)=>{
    const r=rs.find(x=>x.uid===p.id&&x.lg===i&&typeof x.v==='number');if(!r)return;
    if(typeof r.s==='number')rep[t][i]={s:r.s,x:r.x||0,sp:r.sp||0,h:r.h||0,ts:r.ts||NOW(),at:NOW()};
    if(r.done)done[t][i]=true;
   }));
   run.forEach((m,t)=>{
    while(cur[t]<K&&done[t][cur[t]]){
     cur[t]++;ch=true;
     if(cur[t]>=K){fin[t]=Math.max(1000,NOW()-t0);tone(880,.3,.15);tone(1320,.4,.12);banner[t]={t:3,txt:'🏁 골인! '+fmtT(fin[t])}}
     else{tone(700,.15,.14);banner[t]={t:2,txt:'🤝 바통 터치! → '+run[t][cur[t]].name}}
    }
   });
   if(ch)c.set(pub(false));
  });
  const order=()=>run.map((m,t)=>t).sort((a,b)=>(fin[b]?2:0)-(fin[a]?2:0)||(fin[a]&&fin[b]?fin[a]-fin[b]:progOf(b)-progOf(a)));
  let last=NOW();
  c.every(()=>{
   const now=NOW(),dt=Math.min(.2,(now-last)/1000);last=now;const tt=now-t0;
   run.forEach((m,t)=>{
    const i=Math.min(cur[t],K-1),r=rep[t][i],d=disp[t];
    let ts=i*LEG,tx=0,tv=0;
    if(r&&cur[t]<K){const age=clamp((now-r.ts)/1000,0,1.2);ts=r.s+r.sp*age;tx=r.x;tv=r.sp}
    else if(cur[t]>=K){ts=K*LEG}
    d.s+=(ts-d.s)*Math.min(1,dt*9);d.x+=(tx-d.x)*Math.min(1,dt*10);d.lean+=(((tx-d.x)*8)-d.lean)*0.2;d.v=tv;
    if(r&&r.h>lastH[t]){lastH[t]=r.h;flash[t]=STUN}
    flash[t]=Math.max(0,flash[t]-dt);d.stun=flash[t];
    const cv=q('#cv'+t);if(cv){const z=sizeCanvas(cv);drawSlope(z.ctx,z.W,z.H,course,{s:d.s,x:d.x,v:d.v,stun:d.stun,lean:d.lean,color:COL[t],name:cur[t]<K?run[t][i].name:''})}
    const bn=q('#bn'+t);if(bn){banner[t].t=Math.max(0,banner[t].t-dt);bn.style.display=banner[t].t>0?'block':'none';bn.textContent=banner[t].txt}
    T('#ru'+t,cur[t]<K?(cur[t]+1)+'번 주자 '+run[t][cur[t]].name+(r&&r.h?' · 충돌 '+r.h:''):'🙌 모든 주자 완주');
    T('#pg'+t,fin[t]?'완주 '+fmtT(fin[t]):'진행 '+(progOf(t)*100).toFixed(1)+'%');
    T('#rk'+t,fin[t]?'🏆 '+(order().indexOf(t)+1)+'위':'');
    m.forEach((p,k)=>{
     const mk=q('#mk'+t+'_'+k);if(!mk)return;let x,icon;
     if(k<cur[t]||fin[t]){x=(k+1)/K;icon='🙌'}else if(k===cur[t]){x=clamp(d.s/course.end,0,1);icon='⛷️'}else{x=k/K;icon='🧍'}
     mk.style.left=(clamp(x,0,1)*100)+'%';if(mk.textContent!==icon)mk.textContent=icon;
    });
   });
   if(tt<0){T('#tm','출발까지 '+Math.ceil(-tt/1000)+'초');return}
   if(!ended){
    const left=LIMIT-tt,all=run.every((m,t)=>fin[t]);
    T('#tm',all?'모든 팀 도착!':'남은 시간 '+fmtT(Math.max(0,left)));
    if(left<=0||all){ended=true;c.set(pub(true));T('#tm',left<=0?'⏱ 시간 종료! 결과 공개를 눌러 주세요':'🎉 모든 팀이 도착했어요! 결과 공개를 눌러 주세요')}
   }
  },33);
 },

 /* ---- 참가자 화면: 내 구간의 스키장 ---- */
 run(c){
  let g=null,course=null,sim=null,idx=-1,doneLeg=false,wasActive=false,sent=false;
  let tilt=0,tiltAt=0,touchDir=0,lastRep=0,cdEl=0,hitFlash=0,ovT=0,ac=null,permOK=false,last=performance.now();
  c.ga.innerHTML='<div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:4px"><span id="st">진행자 화면을 보세요!</span><span id="ds"></span></div>'
   +'<div style="position:relative"><canvas id="cv" style="width:100%;border-radius:14px;display:block;touch-action:none;background:#dfeeff"></canvas>'
   +'<div id="ov" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:30px;font-weight:800;color:#fff;text-shadow:0 2px 8px #000;pointer-events:none;border-radius:14px"></div></div>'
   +'<button id="sn" class="p w" style="display:none;margin-top:8px">📱 기울기 센서 켜기 (한 번만 눌러 주세요)</button><p class="mu" id="pg" style="text-align:center;margin:6px 0 0"></p>';
  const T=(id,t)=>{const e=$(id);if(e&&e.textContent!==t)e.textContent=t};
  const cv=$('#cv'),ov=$('#ov');
  const audio=()=>{if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}try{ac&&ac.resume()}catch(e){}};
  const beep=(f,len)=>{if(!ac)return;try{const o=ac.createOscillator(),gn=ac.createGain();o.frequency.value=f;gn.gain.value=.18;o.connect(gn);gn.connect(ac.destination);o.start();o.stop(ac.currentTime+len)}catch(e){}};
  const myIdx=()=>{const a=g&&g.ord&&g.ord[c.team];return a?a.indexOf(c.uid):-1};
  const finish=()=>{if(sent)return;sent=true;c.stop();if(myIdx()>=0)c.submit((g&&g.sc&&g.sc[c.team])||0)};
  c.watch(gg=>{g=gg;if(g&&g.seed!=null&&(!course||course.seed!==g.seed||course.K!==g.k))course=makeCourse(g.seed,g.k);if(g&&g.end)finish()});
  /* 기울기 센서(안드로이드는 바로, 아이폰은 버튼으로 허용) */
  const onTilt=e=>{if(e.gamma!=null){tilt=clamp(e.gamma/22,-1,1);tiltAt=performance.now()}};
  const DOE=window.DeviceOrientationEvent;
  if(DOE&&typeof DOE.requestPermission==='function'){
   const sn=$('#sn');sn.style.display='block';
   sn.onclick=async()=>{audio();try{const r=await DOE.requestPermission();if(r==='granted'){c.listen('deviceorientation',onTilt);sn.style.display='none';permOK=true}else{sn.textContent='센서가 거부됨 · 화면 왼쪽/오른쪽을 눌러 조종하세요'}}catch(e){sn.textContent='센서를 쓸 수 없어요 · 화면 왼쪽/오른쪽을 눌러 조종하세요'}};
  }else if(DOE){c.listen('deviceorientation',onTilt)}
  /* 화면 터치로 조종(센서가 없을 때 대체) */
  const pt=e=>{audio();const r=cv.getBoundingClientRect();touchDir=(e.clientX-r.left)<r.width/2?-1:1};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();pt(e)});cv.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')pt(e)});
  const rel=()=>{touchDir=0};cv.addEventListener('pointerup',rel);cv.addEventListener('pointercancel',rel);cv.addEventListener('pointerleave',rel);
  /* 바통을 받았을 때: 진동 + 화면 번쩍 + 소리 */
  const alertBaton=()=>{try{navigator.vibrate([400,150,400,150,600])}catch(e){}beep(660,.18);setTimeout(()=>beep(990,.3),220);ov.style.background='rgba(47,111,237,.55)';ovT=1.6;ov.textContent='🎿 바통을 받았어요! 출발 준비!'};
  const report=(prog,done)=>{lastRep=performance.now();c.live(Math.round(prog*1000),{lg:idx,s:Math.round(sim.s*10)/10,x:+sim.x.toFixed(3),sp:Math.round(sim.v),h:sim.hits,ts:NOW(),done:done?1:0})};
  c.every(()=>{
   const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
   idx=myIdx();const z=sizeCanvas(cv);
   if(!g||!g.ord||!course){z.ctx.clearRect(0,0,z.W,z.H);return}
   const cu=g.cur?g.cur[c.team]:0,t=g.t0?NOW()-g.t0:-1,color=COL[c.team]||'#378add';
   if(ovT>0){ovT-=dt;if(ovT<=0){ov.textContent='';ov.style.background='transparent'}}
   if(idx<0){T('#st','이번 판은 응원! 쉬는 중이에요');T('#pg','우리 팀을 큰 소리로 응원해 주세요');drawSlope(z.ctx,z.W,z.H,course,{s:(now/1000*70)%course.end,x:0,v:SPEED,color});return}
   const mine=cu===idx&&!doneLeg&&t>=0;
   if(mine&&!sim){sim=newSim(idx*LEG);cdEl=0;wasActive=true;alertBaton()}
   if(mine&&sim){
    cdEl+=dt;
    if(cdEl<COUNT){T('#st','🎿 곧 출발!');ov.textContent=String(Math.ceil(COUNT-cdEl));ov.style.background='rgba(0,0,0,.25)';ovT=0.2;if(now-lastRep>400)report(0,false)}
    else{
     const sensor=performance.now()-tiltAt<600,target=touchDir!==0?touchDir:(sensor?tilt:0);
     if(stepSim(sim,dt,target,course)){hitFlash=STUN;try{navigator.vibrate(80)}catch(e){}}
     hitFlash=Math.max(0,hitFlash-dt);
     if(cdEl-dt<COUNT&&cdEl>=COUNT){ov.textContent='GO!';ovT=0.7;ov.style.background='transparent'}
     const prog=clamp((sim.s-idx*LEG)/LEG,0,1);
     T('#st','🎿 달리는 중 · 충돌 '+sim.hits+'회');T('#ds','남은 거리 '+Math.max(0,Math.ceil((LEG*(idx+1)-sim.s)))+'m');
     T('#pg',sensor?'폰을 좌우로 기울여 피하세요':(permOK||!DOE?'센서가 없으면 화면 왼쪽/오른쪽을 누르세요':'위 버튼으로 센서를 켜거나 화면 왼쪽/오른쪽을 누르세요'));
     if(sim.s>=(idx+1)*LEG){sim.s=(idx+1)*LEG;doneLeg=true;report(1,true);ov.textContent='🏁 내 구간 완료! 바통을 넘겼어요';ov.style.background='rgba(47,158,85,.5)';ovT=3;try{navigator.vibrate([100,60,100])}catch(e){}}
     else if(now-lastRep>200)report(prog,false);
    }
    drawSlope(z.ctx,z.W,z.H,course,{s:sim.s,x:sim.x,v:sim.v,stun:hitFlash,lean:sim.lean,color,hitSet:sim.hit,name:''});
    return;
   }
   if(doneLeg){T('#st','🏁 내 구간 완료!');T('#ds','');T('#pg',g.k&&cu>=g.k?'우리 팀 완주!':'다음 주자를 응원하세요');drawSlope(z.ctx,z.W,z.H,course,{s:(idx+1)*LEG-10,x:sim?sim.x:0,v:0,color});return}
   // 순서 기다리는 중: 내 구간 코스를 미리 보여 줌 (진행자 화면과 같은 코스)
   const before=idx-cu;T('#st',t<0?'곧 출발! 내 순서는 '+(idx+1)+'번째 주자':(idx>cu?'내 순서는 '+(idx+1)+'번째 주자 · 지금 '+(cu+1)+'번째가 달리는 중':'준비!'));
   T('#ds','');T('#pg',idx>cu?(before===1?'다음이 내 차례예요! 바통이 오면 폰이 진동해요':before+'명 뒤에 내 차례예요 · 아래는 내 구간 미리보기'):'');
   drawSlope(z.ctx,z.W,z.H,course,{s:idx*LEG+((now/1000*80)%LEG),x:Math.sin(now/700)*0.5,v:SPEED,lean:Math.cos(now/700),color});
  },33);
 }
});
})();

