/* 이어 지르기: 팀원들이 차례대로 외치고 개인별 상대 데시벨을 팀 합계에 더하는 릴레이 게임 */
(function(){
const NOW=()=>typeof serverNow==='function'?serverNow():Date.now();
const COLORS=['#e24b4a','#378add','#c98f00','#2f9e55'];
const TEAM_NAMES=['빨강','파랑','노랑','초록'];
const TURN_MS=8000,LEAD_MS=3000,SHOUT_END=7000;
const fmt=v=>Number(v||0).toFixed(1)+' dB';
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
registerGame({
 id:'shout-relay',
 order:25,
 name:'이어 지르기',
 story:'팀원들이 차례로 함성을 이어 외칩니다! 한 사람씩 바통을 이어받아 팀의 함성을 쌓고, 마지막 주자까지 힘껏 외쳐 가장 큰 누적 함성을 만들어 보세요!',
 desc:'팀원 한 명씩 차례대로 4초간 외치고, 각 주자가 기록한 주변 소음 대비 최고 음량(dB)을 더해 팀 점수를 만듭니다. 진행자 화면에 주자별 기록과 누적 합계가 실시간으로 표시됩니다. 팀별 인원수가 다르면 인원이 적은 팀에 맞춰 각 팀에서 같은 수의 주자를 무작위로 선정하고, 나머지는 응원합니다. 마이크를 허용하고, 폰을 입에서 비슷한 거리에 두고 외쳐 주세요. 상대 dB 점수의 합계가 높은 팀이 이깁니다.',
 hi:true,
 fmt,
 host(c){
  const fin=()=>document.querySelector('#fin');
  const allTeams=Array.from({length:c.n},(_,t)=>c.players.filter(p=>p.team===t));
  const unassigned=c.players.filter(p=>p.team==null),targetCount=allTeams.length?Math.min(...allTeams.map(a=>a.length)):0;
  const players=allTeams.map(a=>shuffle(a).slice(0,targetCount)),counts=players.map(a=>a.length);
  const selectedIds=new Set(players.flatMap(a=>a.map(p=>p.id)));
  const valid=c.players.length>=2&&!unassigned.length&&players.length>=2&&targetCount>0&&counts.every(x=>x===targetCount);
  let g={setup:true,count:targetCount,done:false,scoresRound:0,teams:players.map(ps=>({order:ps.map(p=>p.id),names:ps.map(p=>p.name),scores:Array(targetCount).fill(null)}))},results=[];
  c.set(g);
  const readySet=()=>new Set(results.filter(r=>r.ready===1).map(r=>r.uid));
  const lockFinish=()=>{const b=fin();if(b)b.disabled=!(g&&g.done)};
  const renderSetup=()=>{
   if(fin())fin().disabled=true;
   c.el.innerHTML='<div style="padding:14px;text-align:left"><h2 style="margin:0 0 8px">📣 이어 지르기</h2>'
    +'<p>팀원들이 한 명씩 차례대로 외치고 각 주자의 데시벨을 더합니다.</p>'
    +allTeams.map((ps,t)=>'<p style="margin:5px 0;color:'+COLORS[t]+'"><b>'+TEAM_NAMES[t]+' 팀</b> · '+ps.length+'명 중 '+(valid?players[t].length:0)+'명 참가'+(valid&&ps.length>targetCount?' · '+(ps.length-targetCount)+'명은 응원':'')+'</p>').join('')
    +(valid?'<p class="mu">인원수가 다른 팀은 가장 적은 팀에 맞춰 주자를 무작위로 뽑았습니다. 선택된 '+targetCount+'명씩이 플레이하며, 모든 주자가 마이크를 허용하면 시작할 수 있습니다.</p>'
     :'<p style="color:#e24b4a">진행하려면 2팀 이상에 참가자를 배정하고, 모든 참가자를 팀에 배정해 주세요.</p>')
    +'<p id="srReady" class="mu">마이크 준비 확인 중…</p><button id="srStart" class="p w" '+(!valid?'disabled':'')+'>모든 참가자의 준비를 기다리는 중</button></div>';
   updateReady();
  };
  const updateReady=()=>{
   if(g&&!g.setup)return;
   const ready=readySet(),readyCount=[...selectedIds].filter(uid=>ready.has(uid)).length,el=c.el.querySelector('#srReady'),btn=c.el.querySelector('#srStart');
   if(el)el.textContent='선정된 주자 마이크 준비 '+readyCount+' / '+selectedIds.size+'명';
   if(btn){btn.disabled=!valid||readyCount<selectedIds.size;btn.textContent=readyCount<selectedIds.size?'선정된 주자의 마이크 허용을 기다리는 중':'▶ 이어 지르기 시작'}
  };
  const liveReading=(uid,round)=>{
   const r=results.find(x=>x.uid===uid&&x.round===round&&typeof x.db==='number');
   return r?Math.max(0,Math.min(60,r.db)):0;
  };
  const renderGame=()=>{
   lockFinish();
   const sec=Math.max(0,Math.ceil((g.startAt-NOW())/1000));
   c.el.innerHTML='<div style="padding:10px;text-align:left"><h2 id="srTitle" style="margin:0 0 4px"></h2>'
    +'<p id="srClock" class="mu" style="margin:0 0 8px"></p>'
    +g.teams.map((tm,t)=>'<section style="margin:9px 0;padding:10px;border:1px solid '+COLORS[t]+';border-radius:12px">'
     +'<b style="font-size:19px;color:'+COLORS[t]+'">'+TEAM_NAMES[t]+' 팀</b> <span id="srTotal'+t+'" style="font-size:20px;font-weight:800">합계 0.0 dB</span>'
     +'<div id="srMembers'+t+'" style="margin-top:6px"></div></section>').join('')
    +'<p class="mu">주자가 외치는 동안 현재 기록이 표시되고, 차례가 끝날 때 팀 합계에 더해집니다.</p></div>';
   draw();
  };
  const draw=()=>{
   if(!g)return;
   const done=g.done,round=Math.max(0,Math.min(g.count,Math.floor((NOW()-g.startAt)/TURN_MS)));
   const active=done?-1:Math.min(g.count-1,round);
   const elapsed=NOW()-g.startAt,phase=elapsed<0?'시작까지 '+Math.ceil(-elapsed/1000)+'초':done?'모든 주자 완료 · 결과 공개를 눌러 주세요':elapsed<g.count*TURN_MS?(elapsed%TURN_MS<LEAD_MS?'주자 준비 · '+Math.ceil((LEAD_MS-elapsed%TURN_MS)/1000)+'초':'지금 외치세요!'):'기록 정리 중';
   const ttl=c.el.querySelector('#srTitle'),clk=c.el.querySelector('#srClock');
   if(ttl)ttl.textContent=done?'🎉 릴레이 완료':'주자 '+(active+1)+' / '+g.count;
   if(clk)clk.textContent=phase;
   g.teams.forEach((tm,t)=>{
    const total=(tm.scores||[]).reduce((a,b)=>a+(Number(b)||0),0);
    const te=c.el.querySelector('#srTotal'+t);if(te)te.textContent='누적 합계 '+fmt(total);
    const me=c.el.querySelector('#srMembers'+t);if(!me)return;
    me.innerHTML=tm.names.map((name,i)=>{
     const val=tm.scores[i],current=!done&&i===active?liveReading(tm.order[i],active):0;
     const body=val==null?(i===active?'🔊 '+fmt(current)+' · 외치는 중':'대기'):fmt(val);
     return '<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px solid #ffffff18"><span>'+(i<active||val!=null?'✓':i===active?'▶':'○')+' '+esc(name)+'</span><b>'+body+'</b></div>';
    }).join('');
   });
  };
  c.onResults(rs=>{
   results=rs;
   if(!g||g.setup){updateReady();return}
   if(g.done)return;
   const elapsed=NOW()-g.startAt;
   const round=Math.floor(elapsed/TURN_MS);
   if(round>=(g.count)){g.done=true;g.scores=g.teams.map(tm=>tm.scores.reduce((a,b)=>a+(Number(b)||0),0));c.set(g);renderGame();return}
   if(round>=0&&elapsed%TURN_MS>=SHOUT_END&&g.scoresRound<round+1){
    g.teams.forEach(tm=>{if(tm.scores[round]==null)tm.scores[round]=liveReading(tm.order[round],round)});
    g.scoresRound=round+1;lastSet=NOW();c.set(g);
   }
   draw();
  });
  c.every(()=>{
   if(!g||g.setup){updateReady();return}
   const elapsed=NOW()-g.startAt,round=Math.floor(elapsed/TURN_MS);
   if(!g.done&&round>=g.count){g.done=true;g.scores=g.teams.map(tm=>tm.scores.reduce((a,b)=>a+b,0));c.set(g);renderGame();return}
   if(!g.done&&round>=0&&elapsed%TURN_MS>=SHOUT_END&&g.scoresRound<round+1){
    g.teams.forEach(tm=>{if(tm.scores[round]==null)tm.scores[round]=liveReading(tm.order[round],round)});
    g.scoresRound=round+1;c.set(g);
   }
   draw();
  },100);
  renderSetup();
  c.el.querySelector('#srStart').onclick=()=>{
   const n=targetCount,startAt=NOW()+7000;
   g={startAt,count:n,done:false,scoresRound:0,teams:players.map(ps=>({order:ps.map(p=>p.id),names:ps.map(p=>p.name),scores:Array(n).fill(null)}))};
   results=[];c.set(g);renderGame();
  };
 },
 run(c){
  let stream=null,ac=null,an=null,buf=null,g=null,ready=false,sent=false,base=[],peak=0,lastLive=0,lastRound=-1;
  const stopMic=()=>{try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}try{ac&&ac.close()}catch(e){}};
  const finish=()=>{if(sent||!g||!g.done)return;sent=true;stopMic();c.stop();c.submit(Number(g.scores[c.team]||0))};
  c.ready(async()=>{
   const selected=!!(g&&g.setup&&g.teams&&g.teams[c.team]&&g.teams[c.team].order.includes(c.uid));
   if(g&&g.setup&&!selected){c.ga.innerHTML='<p class="big">이번 게임은 응원합니다 🙌</p><p class="mu">인원수가 적은 팀에 맞춰 주자를 선정했습니다.</p>';return}
   c.ga.innerHTML='<div style="text-align:center;padding:12px"><p id="srStatus" class="mu">마이크 권한을 확인하는 중입니다.</p><div id="srCue" style="font-size:34px;font-weight:800;margin:12px"></div><div style="height:22px;background:var(--bd);border-radius:99px;overflow:hidden"><div id="srBar" style="height:100%;width:0;background:linear-gradient(90deg,#2f9e55,#ffc107,#e24b4a)"></div></div><p id="srDb" class="big" style="font-size:40px;margin:8px 0">0.0 dB</p><p id="srHint" class="mu"></p><button id="srRetry" class="p w" style="display:none">마이크 다시 허용</button></div>';
   const set=(sel,val)=>{const e=$(sel);if(e)e.textContent=val};
   const meter=()=>{if(!an)return -90;an.getFloatTimeDomainData(buf);let v=0;for(let i=0;i<buf.length;i++)v+=buf[i]*buf[i];return 20*Math.log10(Math.max(Math.sqrt(v/buf.length),1e-7))};
   const enableMic=async()=>{
    try{
     stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
     ac=new(window.AudioContext||window.webkitAudioContext)();await ac.resume();
     an=ac.createAnalyser();an.fftSize=2048;ac.createMediaStreamSource(stream).connect(an);buf=new Float32Array(an.fftSize);
     ready=true;set('#srStatus','마이크 준비 완료 · 주자 순서를 기다리세요');c.live(0,{ready:1});
     const btn=$('#srRetry');if(btn)btn.style.display='none';
    }catch(e){
     ready=false;set('#srStatus','마이크를 사용할 수 없습니다. 브라우저에서 마이크 권한을 허용해 주세요.');
     const btn=$('#srRetry');if(btn){btn.style.display='block';btn.onclick=()=>enableMic()}
    }
   };
   await enableMic();
   c.every(()=>{
    if(!ready||!g||g.setup)return;
    const now=NOW(),elapsed=now-g.startAt,round=Math.floor(elapsed/TURN_MS),idx=g.teams[c.team].order.indexOf(c.uid);
    const active=round>=0&&round<g.count&&idx===round&&elapsed%TURN_MS>=LEAD_MS&&elapsed%TURN_MS<SHOUT_END;
    if(base.length<100){const n=meter();if(n>-89)base.push(n)}
    if(round!==lastRound&&round>=0){lastRound=round;peak=0}
    if(active){const floor=base.length?base.slice().sort((x,y)=>x-y)[Math.floor(base.length*.2)]:-60;peak=Math.max(peak,Math.max(0,Math.min(60,meter()-floor)))}
    if(g.startAt>now)set('#srCue','출발까지 '+Math.ceil((g.startAt-now)/1000)+'초');
    else if(round>=g.count)set('#srCue','결과 정리 중');
    else if(active)set('#srCue','📣 크게 외치세요!');
    else if(elapsed%TURN_MS<LEAD_MS)set('#srCue','차례 준비 · '+Math.max(1,Math.ceil((LEAD_MS-elapsed%TURN_MS)/1000))+'초');
    else set('#srCue','다음 주자를 기다려 주세요');
    set('#srDb',active?fmt(peak):'현재 기록 '+fmt(peak));
    const bar=$('#srBar');if(bar)bar.style.width=(peak/60*100)+'%';
    set('#srHint',idx<0?'관전 중':idx<round?'내 차례 완료':idx===round?'내 차례입니다':'내 차례를 기다리세요');
    if(active&&performance.now()-lastLive>120){lastLive=performance.now();c.live(0,{ready:1,round,db:Math.round(peak*10)/10})}
   },80);
  });
  c.watch(state=>{
   g=state;
   if(g&&g.setup&&g.teams&&g.teams[c.team]&&!g.teams[c.team].order.includes(c.uid))
    c.ga.innerHTML='<p class="big">이번 게임은 응원합니다 🙌</p><p class="mu">인원이 적은 팀에 맞춰 주자가 선정되었습니다.</p>';
   if(g&&g.done)finish();
  });
 }
});
})();
