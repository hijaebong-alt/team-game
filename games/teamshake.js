/* 이어 흔들기: 모든 참가자가 자기 차례에 할당된 횟수만큼 흔들어 팀별 같은 목표를 채우는 게임 */
(function(){
const NOW=()=>typeof serverNow==='function'?serverNow():Date.now();
const COLORS=['#e24b4a','#378add','#c98f00','#2f9e55'];
const TEAM_NAMES=['빨강','파랑','노랑','초록'];
const MAX_TOTAL=2000;
const fmtTime=ms=>{
 const v=Math.max(0,Number(ms)||0),s=Math.floor(v/1000),m=Math.floor(s/60);
 return m?m+':'+String(s%60).padStart(2,'0'):(s+'.'+Math.floor(v%1000/100)+'초');
};
const distribute=(total,count)=>{
 const base=Math.floor(total/count),extra=total%count;
 return Array.from({length:count},(_,i)=>base+(i<extra?1:0));
};
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
registerGame({
 id:'teamshake',
 order:23,
 name:'이어 흔들기',
 story:'AI가 막아선 최후의 문은 팀 전체가 힘을 이어야 열립니다. 정해진 흔들기 횟수를 팀원에게 고르게 나누고, 바통을 이어 받아 먼저 목표를 채우세요!',
 desc:'모든 참가자가 팀별로 차례를 이어 흔듭니다. 각 팀의 총 목표 횟수는 같고, 팀원 수에 따라 한 사람당 횟수를 최대한 고르게 나눕니다. 나누어떨어지지 않으면 앞 순서 주자가 1회씩 더 맡습니다. 진행자가 팀별 목표 횟수를 설정합니다. 내 차례에 스마트폰을 흔들어 내 몫을 채운 뒤 다음 주자에게 바통을 넘기세요. 움직임 센서를 사용할 수 없으면 화면 버튼을 눌러 횟수를 셀 수 있습니다. 목표 횟수가 같은 팀끼리 먼저 완료한 팀이 이깁니다.',
 hi:false,
 fmt:fmtTime,

 host(c){
  const unassigned=c.players.filter(p=>p.team==null);
  const teams=Array.from({length:c.n},(_,t)=>shuffle(c.players.filter(p=>p.team===t)));
  const maxTeam=Math.max(0,...teams.map(m=>m.length));
  const activeTeams=teams.filter(m=>m.length).length;
  if(c.players.length<2||unassigned.length||activeTeams<2){
   const fin=document.querySelector('#fin');if(fin)fin.disabled=true;
   c.el.innerHTML='<div style="padding:16px"><h2>이어 흔들기 설정</h2><p style="color:#e24b4a">이어 흔들기는 2팀 이상, 모든 참가자가 팀에 배정된 상태에서 진행합니다. 대기실에서 팀을 확인해 주세요.</p></div>';
   return;
  }
  const defTotal=Math.min(MAX_TOTAL,Math.max(100,maxTeam*10));
  let state=null,lastResults=[],lastPub=0;
  const lockFinish=()=>{const fin=document.querySelector('#fin');if(fin)fin.disabled=!(state&&state.done)};
  const totalEl=()=>c.el.querySelector('#tsTotal');
  const quotaRows=()=>{
   const input=totalEl(),raw=input?Number(input.value):defTotal;
   const total=Math.max(maxTeam,Math.min(MAX_TOTAL,Number.isFinite(raw)?Math.floor(raw):defTotal));
   return {total,qs:teams.map(m=>distribute(total,m.length))};
  };
  c.el.innerHTML='<div style="padding:14px;text-align:left">'
   +'<h2 style="margin:0 0 6px">🔄 이어 흔들기</h2>'
   +'<p class="mu">모든 참가자가 한 번씩 차례를 맡습니다. 팀별 총 횟수는 같고, 팀원별 몫은 최대 1회 차이로 나뉩니다.</p>'
   +'<label style="display:block;margin:14px 0 4px;font-weight:700">팀별 총 흔들기 횟수'
   +'<input id="tsTotal" type="number" min="'+maxTeam+'" max="'+MAX_TOTAL+'" step="1" value="'+defTotal+'" style="display:block;width:100%;padding:12px;font-size:20px;margin-top:6px"></label>'
   +'<div id="tsPreview" style="margin:10px 0"></div>'
   +'<p id="tsReady" class="mu">참가자 준비 확인 중…</p>'
   +'<button class="p w" id="tsStart" disabled>모든 참가자의 준비를 기다리는 중</button></div>';
  const updatePreview=()=>{
   const el=c.el.querySelector('#tsPreview');if(!el)return;
   const {total,qs}=quotaRows();
   el.innerHTML=teams.map((m,t)=>'<div style="margin:7px 0;padding:9px 11px;border-radius:10px;background:#ffffff10;border-left:4px solid '+COLORS[t]+'">'
    +'<b style="color:'+COLORS[t]+'">'+TEAM_NAMES[t]+' 팀</b> · 총 '+total+'회'
    +'<div class="mu" style="margin-top:3px">'+m.map((p,i)=>esc(p.name)+' '+qs[t][i]+'회').join('　')+'</div></div>').join('');
  };
  const updateReady=()=>{
   if(state)return;
   const ready=new Set(lastResults.filter(r=>r.ready===1).map(r=>r.uid));
   const label=c.el.querySelector('#tsReady'),button=c.el.querySelector('#tsStart');
   if(label)label.textContent='준비 완료 '+ready.size+' / '+c.players.length+'명';
   if(button){button.disabled=ready.size<c.players.length;button.textContent=ready.size<c.players.length?'모든 참가자의 준비를 기다리는 중':'▶ 이어 흔들기 시작'}
  };
  const renderRun=()=>{
   lockFinish();
   if(!state)return;
   const status=c.el.querySelector('#tsStatus'),timer=c.el.querySelector('#tsTimer');
   const total=state.total;
   if(status)status.textContent=state.done?(state.timedOut?'시간 종료 · 완료한 횟수로 순위를 정합니다':'모든 팀 완료 · 결과 공개를 눌러 주세요'):'팀별 총 목표 '+total+'회 · 모든 팀에 같은 목표';
   if(timer){
    const left=state.startAt-NOW();
    timer.textContent=left>0?'출발까지 '+Math.ceil(left/1000)+'초':state.done?'게임 종료':('진행 '+fmtTime(Math.max(0,NOW()-state.startAt))+' / 제한 '+fmtTime(state.limitMs));
   }
   state.teams.forEach((tm,t)=>{
    const totalDone=tm.counts.reduce((a,b)=>a+b,0),finished=tm.turn>=tm.order.length;
    const p=c.el.querySelector('#tsProgress'+t),b=c.el.querySelector('#tsBar'+t),who=c.el.querySelector('#tsWho'+t);
    if(p)p.textContent=finished?'완료 · '+fmtTime(tm.finishAt-state.startAt):totalDone+' / '+total+'회';
    if(b)b.style.width=Math.min(100,totalDone/total*100)+'%';
    if(who)who.textContent=finished?'팀원 전원 완료':tm.names.map((name,i)=>i<tm.turn?'✓ '+name:(i===tm.turn?'▶ '+name+' ('+tm.quotas[i]+'회)':'· '+name+' ('+tm.quotas[i]+'회)')).join('　');
   });
  };
  const finish=(timedOut)=>{
   if(!state||state.done)return;
   state.done=true;state.timedOut=!!timedOut;
   state.scores=state.teams.map(tm=>{
    if(tm.finishAt)return Math.max(0,tm.finishAt-state.startAt);
    const done=tm.counts.reduce((a,b)=>a+b,0);
    return state.limitMs+Math.max(0,state.total-done)*1200;
   });
   c.set(state);renderRun();
  };
  const processResults=rs=>{
   lastResults=rs;
   if(!state){updateReady();return}
   if(state.done){renderRun();return}
   const now=NOW();let changed=false,turnPassed=false;
   state.teams.forEach(tm=>{
    const i=tm.turn;if(i>=tm.order.length)return;
    const r=rs.find(x=>x.uid===tm.order[i]&&typeof x.v==='number');
    if(!r)return;
    const n=Math.max(tm.counts[i],Math.min(tm.quotas[i],Math.max(0,Math.floor(r.v))));
    if(n!==tm.counts[i]){tm.counts[i]=n;changed=true}
    if(r.turnDone===1&&n>=tm.quotas[i]){
     tm.turn++;changed=true;turnPassed=true;
     if(tm.turn>=tm.order.length)tm.finishAt=now;
    }
   });
   if(state.teams.every(tm=>tm.turn>=tm.order.length)){finish(false);return}
   if(now>=state.startAt+state.limitMs){finish(true);return}
   if(changed&&(turnPassed||now-lastPub>=450)){lastPub=now;c.set(state)}
   renderRun();
  };
  const setupInput=totalEl();
  setupInput.addEventListener('input',updatePreview);
  c.el.querySelector('#tsStart').onclick=()=>{
   const {total,qs}=quotaRows(),PRE=6000,startAt=NOW()+PRE*1000,limitMs=Math.max(180000,total*1500);
   state={total,startAt,limitMs,done:false,teams:teams.map((m,t)=>({
    order:m.map(p=>p.id),names:m.map(p=>p.name),quotas:qs[t],counts:m.map(()=>0),turn:0,finishAt:0
   }))};
   c.el.innerHTML='<div style="padding:14px;text-align:left">'
    +'<h2 id="tsStatus">이어 흔들기 준비 중</h2><p class="big" id="tsTimer" style="margin:4px 0 10px"></p>'
    +state.teams.map((tm,t)=>'<div style="margin:12px 0;padding:12px;border:1px solid '+COLORS[t]+';border-radius:14px">'
     +'<b style="font-size:19px;color:'+COLORS[t]+'">'+TEAM_NAMES[t]+' 팀</b> <span class="mu" id="tsProgress'+t+'">0 / '+total+'회</span>'
     +'<div style="height:12px;margin:8px 0;border-radius:99px;background:#ffffff20;overflow:hidden"><div id="tsBar'+t+'" style="height:100%;width:0;background:'+COLORS[t]+';transition:width .2s"></div></div>'
     +'<div class="mu" id="tsWho'+t+'"></div></div>').join('')
    +'<p class="mu">모든 팀이 같은 목표 횟수를 채웁니다. 각 팀원의 몫은 인원수에 맞춰 고르게 나뉩니다.</p></div>';
   lastPub=NOW();c.set(state);renderRun();
  };
  updatePreview();updateReady();lockFinish();
  c.onResults(processResults);
  c.every(()=>{
   if(state&&!state.done&&NOW()>=state.startAt+state.limitMs)finish(true);
   renderRun();
  },250);
 },

 run(c){
  c.ready(async()=>{
   const motionOK=await askMotion('motion');
   let g=null,count=0,turnIndex=-1,turnDone=false,sent=false,tapMode=!motionOK,gotSensor=false,warm=0,lastPeak=0,lastLive=0,low={x:0,y:0,z:0},prevPeak=0;
   const teamData=()=>g&&g.teams&&g.teams[c.team];
   const index=()=>{const t=teamData();return t?t.order.indexOf(c.uid):-1};
   const quota=()=>{const t=teamData(),i=index();return t&&i>=0?t.quotas[i]:0};
   const active=()=>{const t=teamData(),i=index();return !!(g&&!g.done&&t&&i>=0&&i===t.turn&&NOW()>=g.startAt&&!turnDone)};
   c.ga.innerHTML='<p class="mu" id="tsState" style="text-align:center">진행자가 게임을 준비하고 있습니다.</p>'
    +'<p class="big" id="tsCount" style="margin:8px 0">0</p>'
    +'<div style="height:16px;background:var(--bd);border-radius:99px;overflow:hidden"><div id="tsFill" style="height:100%;width:0;background:var(--pr);transition:width .15s"></div></div>'
    +'<p id="tsTeamProgress" class="mu" style="text-align:center;margin-top:10px"></p>'
    +'<button id="tsTap" class="p w" style="display:none;height:150px;font-size:26px;touch-action:none;user-select:none">흔들기 대신 눌러 주세요</button>';
   const text=(sel,val)=>{const e=$(sel);if(e&&e.textContent!==val)e.textContent=val};
   const send=(done=false)=>{
    if(turnDone&&!done)return;
    if(done)turnDone=true;
    c.live(count,{ready:1,turnDone:done?1:0});
   };
   const step=()=>{
    if(!active())return;
    count=Math.min(quota(),count+1);
    if(count>=quota())send(true);
    else if(performance.now()-lastLive>300){lastLive=performance.now();send(false)}
    draw();
   };
   const draw=()=>{
    const t=teamData(),i=index(),q=quota();
    if(!g){text('#tsState','진행자가 팀별 목표 횟수를 설정하고 있습니다.');return}
    const progress=t?t.counts.reduce((a,b)=>a+b,0):0;
    text('#tsTeamProgress',t?'우리 팀 '+progress+' / '+g.total+'회':'');
    const tap=$('#tsTap');
    if(g.done){text('#tsState','🎉 목표 완료! 팀 기록을 제출했습니다.');text('#tsCount','완료');if(tap)tap.style.display='none';return}
    if(i<0){text('#tsState','이번 게임은 관전합니다. 진행자에게 팀 배정을 확인해 주세요.');return}
    count=Math.max(count,t.counts[i]||0);
    text('#tsCount',i===t.turn?count+' / '+q+'회':i<t.turn?'✔':'⏳');
    if(tap)tap.style.display=tapMode&&active()?'block':'none';
    if(NOW()<g.startAt){text('#tsState','출발까지 '+Math.ceil((g.startAt-NOW())/1000)+'초 · 내 몫 '+q+'회');return}
    if(turnDone||i<t.turn){text('#tsState','구간 완료! 다음 주자에게 바통을 넘겼습니다.');if(tap)tap.style.display='none';return}
    if(i===t.turn){text('#tsState','내 차례! '+(tapMode?'버튼을 눌러 횟수를 채우세요':'스마트폰을 힘차게 흔드세요')+' · 내 몫 '+q+'회');return}
    text('#tsState','내 차례를 기다려 주세요 · 내 몫 '+q+'회');
   };
   c.watch(data=>{
    g=data;
    if(g&&g.teams&&g.teams[c.team]){
     const t=g.teams[c.team],i=t.order.indexOf(c.uid);
     if(i>=0)count=Math.max(count,t.counts[i]||0);
     if(g.done&&!sent){sent=true;turnDone=true;c.submit(g.scores[c.team]||0);return}
    }
    draw();
   });
   if(motionOK)c.listen('devicemotion',e=>{
    const a=e.acceleration,gr=e.accelerationIncludingGravity;
    if(a&&a.x!=null&&(a.x!==0||a.y!==0||(a.z||0)!==0)){
     gotSensor=true;const v=Math.hypot(a.x,a.y,a.z||0),now=performance.now();
     if(v>8&&now-lastPeak>180){lastPeak=now;step()}
    }else if(gr&&gr.x!=null){
     if(!warm){low={x:gr.x,y:gr.y,z:gr.z||0};warm++;gotSensor=true;return}
     low.x=low.x*.85+gr.x*.15;low.y=low.y*.85+gr.y*.15;low.z=low.z*.85+(gr.z||0)*.15;
     const v=Math.hypot(gr.x-low.x,gr.y-low.y,(gr.z||0)-low.z),now=performance.now();
     gotSensor=true;
     if(v>7.5&&now-lastPeak>180){lastPeak=now;step()}
    }
   });
   const tap=$('#tsTap');
   if(tap)tap.onpointerdown=e=>{e.preventDefault();step()};
   if(motionOK)c.after(()=>{if(!gotSensor){tapMode=true;draw()}},1800);
   c.every(draw,100);
   draw();
  });
 }
});
})();
