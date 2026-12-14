/* 넌센스 문제 빨리 풀기: 100문항 중 매회 7문항 무작위 출제 */
(function(){
const BANK=[["세상에서 가장 뜨거운 바다는?",["열받아"]],["왕이 넘어지면?",["킹콩"]],["소가 웃으면?",["우하하"]],["오리가 얼면?",["언덕"]],["자동차가 놀라면?",["카놀라유"]],["신이 화가 나면?",["신경질"]],["세상에서 가장 큰 코는?",["멕시코"]],["세상에서 가장 억울한 도형은?",["원통"]],["세상에서 가장 지루한 중학교는?",["로딩중"]],["세상에서 가장 빠른 닭은?",["후다닥"]],["세상에서 가장 뜨거운 전화는?",["화상전화"]],["세상에서 가장 쉬운 숫자는?",["190000"]],["세상에서 가장 가난한 왕은?",["최저임금"]],["세상에서 가장 긴 음식은?",["참기름"]],["세상에서 가장 무서운 비는?",["낭비"]],["세상에서 가장 뜨거운 개는?",["핫도그"]],["세상에서 가장 차가운 전쟁은?",["냉전"]],["세상에서 가장 뜨거운 복숭아는?",["천도복숭아"]],["세상에서 가장 뜨거운 과일은?",["천도복숭아"]],["세상에서 가장 뜨거운 산은?",["화산"]],["도둑이 가장 싫어하는 아이스크림은?",["누가바"]],["소가 계단을 오르면?",["소오름"]],["고양이가 지옥에 가면?",["헬로키티"]],["개가 사람을 가르치면?",["개인지도"]],["세상에서 가장 장사를 잘하는 동물은?",["판다"]],["세상에서 가장 잘 자는 사람은?",["이미자"]],["세상에서 가장 착한 사자는?",["자원봉사자"]],["세상에서 가장 뜨거운 국은?",["천국"]],["세상에서 가장 오래 사는 곰은?",["곰곰이"]],["세상에서 가장 큰 문은?",["대문"]],["세상에서 가장 작은 문은?",["소문"]],["세상에서 가장 바쁜 떡은?",["헐레벌떡"]],["세상에서 가장 급한 떡은?",["후다닥"]],["세상에서 가장 가벼운 물은?",["콧물"]],["세상에서 가장 무거운 물은?",["괴로움"]],["세상에서 가장 멋없는 춤은?",["엉거주춤"]],["세상에서 가장 뜨거운 바지는?",["핫팬츠"]],["세상에서 가장 아픈 말은?",["고통"]],["세상에서 가장 빨리 먹는 떡은?",["꿀떡"]],["세상에서 가장 뜨거운 새는?",["불새"]],["세상에서 가장 좋은 절은?",["친절"]],["세상에서 가장 나쁜 절은?",["좌절"]],["세상에서 가장 큰 절은?",["대절"]],["세상에서 가장 억센 절은?",["강철"]],["세상에서 가장 바쁜 절은?",["친절"]],["세상에서 가장 조용한 집은?",["침묵"]],["세상에서 가장 큰 방은?",["가방"]],["세상에서 가장 작은 방은?",["쪽방"]],["세상에서 가장 높은 방은?",["옥탑방"]],["세상에서 가장 슬픈 별은?",["이별"]],["세상에서 가장 많이 먹는 별은?",["샛별"]],["세상에서 가장 잘 우는 별은?",["눈물별"]],["세상에서 가장 무서운 학교는?",["공포학교"]],["세상에서 가장 빠른 학교는?",["속성학교"]],["세상에서 가장 추운 학교는?",["냉동학교"]],["세상에서 가장 뜨거운 학교는?",["불꽃학교"]],["세상에서 가장 억울한 과일은?",["참외"]],["세상에서 가장 잘 익는 과일은?",["익은 과일"]],["세상에서 가장 성격 급한 과일은?",["바나나"]],["세상에서 가장 착한 과일은?",["사과"]],["세상에서 가장 지저분한 강은?",["요강"]],["세상에서 가장 긴 강은?",["요강"]],["세상에서 가장 슬픈 강은?",["눈물강"]],["세상에서 가장 빠른 강은?",["급류"]],["세상에서 가장 작은 차는?",["주차"]],["세상에서 가장 큰 차는?",["대형차"]],["세상에서 가장 힘센 차는?",["탱크"]],["세상에서 가장 뜨거운 차는?",["홍차"]],["세상에서 가장 시원한 차는?",["냉차"]],["세상에서 가장 억울한 차는?",["누명차"]],["세상에서 가장 잘 웃는 꽃은?",["웃음꽃"]],["세상에서 가장 슬픈 꽃은?",["눈물꽃"]],["세상에서 가장 높은 꽃은?",["고산화"]],["세상에서 가장 바쁜 꽃은?",["분주화"]],["세상에서 가장 무서운 꽃은?",["공포꽃"]],["세상에서 가장 똑똑한 물고기는?",["고등어"]],["세상에서 가장 공부 잘하는 물고기는?",["고등어"]],["세상에서 가장 빨리 달리는 물고기는?",["광어"]],["세상에서 가장 예의 바른 물고기는?",["인사하는 물고기"]],["세상에서 가장 잠이 많은 물고기는?",["잠꾸러기 물고기"]],["세상에서 가장 큰 바위는?",["대바위"]],["세상에서 가장 작은 바위는?",["조약돌"]],["세상에서 가장 따뜻한 돌은?",["온돌"]],["세상에서 가장 차가운 돌은?",["냉돌"]],["세상에서 가장 무서운 돌은?",["돌연변이"]],["세상에서 가장 힘든 숫자는?",["구구단"]],["세상에서 가장 외로운 숫자는?",["1"]],["세상에서 가장 바쁜 숫자는?",["일"]],["옆으로 눕히면 무한대가 되는 숫자는?",["8"]],["세상에서 가장 슬픈 숫자는?",["영점"]],["세상에서 가장 빠른 떡은?",["번개떡"]],["세상에서 가장 고마운 떡은?",["감사떡"]],["세상에서 가장 긴 떡은?",["가래떡"]],["세상에서 가장 작은 떡은?",["콩떡"]],["세상에서 가장 무서운 떡은?",["귀신떡"]],["세상에서 가장 싫어하는 사람이 많은 나라는?",["미움"]],["세상에서 가장 잘 사는 나라는?",["잘살아"]],["세상에서 가장 잠이 많은 나라는?",["잠나라"]],["세상에서 가장 바쁜 나라는?",["일본"]],["세상에서 가장 큰 나라는?",["대한국"]]].map(([q,a])=>({q,a}));
const NOW=()=>typeof serverNow==='function'?serverNow():Date.now();
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s==null?'':s).toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
registerGame({
 id:'nonsense-quiz',order:28,name:'넌센스 문제 빨리 풀기',
 story:'재치 있는 답을 가장 먼저 외쳐 보세요! 팀에서 빠른 정답을 내면 점수를 가져갑니다.',
 desc:'100개의 짧은 넌센스 문제 중 매번 다른 7문제가 무작위로 나옵니다. 문제는 진행자 화면에만 표시되고 참가자는 휴대폰에 답을 입력합니다. 문제마다 15초 동안 답을 입력하세요. 한 문항에서 가장 먼저 정답을 제출한 참가자의 팀이 1점을 얻습니다. 틀린 답은 점수가 없으며, 팀 누적 점수가 가장 높은 팀이 승리합니다.',
 hi:true,fmt:v=>v+'점',
 host(c){
  const mem=c.players.filter(p=>p.team!=null&&p.team<c.n),questions=shuffle(BANK.slice()).slice(0,7);
  if(!mem.length){c.el.innerHTML='<p>참가자를 팀에 배정해 주세요.</p>';return}
  const score=Array(c.n).fill(0),seen={},answered=new Set();let r=-1,phase='ready',deadline=0,handle=0,winner=null;
  const pub=x=>c.set(Object.assign({r,ph:phase,score:score.slice(),end:false},x||{}));
  c.el.innerHTML='<div style="text-align:center"><p id="rd" class="mu"></p><div id="q" style="font-size:clamp(30px,5vw,52px);font-weight:850;min-height:120px;display:grid;place-items:center"></div><p id="msg" class="big" style="margin:8px"></p><div id="teams" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"></div></div>';
  const paint=()=>{document.querySelector('#teams').innerHTML=score.map((s,t)=>'<div style="min-width:130px;padding:12px;border:2px solid '+['#e24b4a','#378add','#c98f00','#2f9e55'][t]+';border-radius:14px"><b>'+['빨강','파랑','노랑','초록'][t]+' 팀</b><div style="font-size:34px;font-weight:800">'+s+'점</div></div>').join('')};
  const next=()=>{r++;winner=null;answered.clear();
   if(r>=7){phase='end';document.querySelector('#q').textContent='🎉 7문제 완료';document.querySelector('#msg').textContent='결과 공개를 눌러 점수를 확정하세요';pub({end:true});return}
   phase='ask';deadline=NOW()+15000;const q=questions[r];document.querySelector('#rd').textContent='문제 '+(r+1)+' / 7 · 15초';document.querySelector('#q').textContent=q.q;document.querySelector('#msg').textContent='가장 먼저 정답을 제출한 팀이 1점';pub({dl:deadline});handle=c.after(()=>{phase='reveal';document.querySelector('#msg').textContent=winner?('🏆 '+winner.teamName+' 팀이 먼저 맞혔어요!'):('정답: '+q.a[0]);pub({answer:q.a[0],winner:winner&&winner.team,winnerName:winner&&winner.name});paint();c.after(next,4800)},15000);
  };
  paint();pub({r:-1,ph:'ready'});
  c.onResults(rs=>{
   if(phase!=='ask'||winner)return;
   const list=rs.filter(x=>x.r===r&&typeof x.k==='number'&&x.answer&&mem.some(p=>p.id===x.uid)&&!answered.has(x.uid)).sort((a,b)=>(a.answerAt||a.at||0)-(b.answerAt||b.at||0));
   for(const a of list){answered.add(a.uid);seen[a.uid]=a.k;const q=questions[r],ok=q.a.some(v=>norm(v)===norm(a.answer));
    if(ok){const p=mem.find(p=>p.id===a.uid);winner={team:p.team,name:p.name,teamName:['빨강','파랑','노랑','초록'][p.team]};score[p.team]++;phase='reveal';clearTimeout(handle);document.querySelector('#msg').textContent='정답: '+q.a[0]+' · ⚡ '+winner.teamName+' 팀 '+winner.name+' 님 정답!';pub({answer:q.a[0],winner:winner.team,winnerName:winner.name});paint();c.after(next,4800);break}
   }
  });
  c.after(next,1800);
 },
 run(c){
  let g=null,k=0,sent=false;const used={};
  c.ga.innerHTML='<div id="box"></div>';c.live(0);
  const finish=()=>{if(sent)return;sent=true;c.stop();c.submit(g&&g.score?g.score[c.team]||0:0)};
  const draw=()=>{const b=document.querySelector('#box');if(!b||!g)return;
   if(g.end){finish();b.innerHTML='<p class="big">🎉</p><p style="text-align:center">끝! 진행자 화면에서 결과를 확인하세요.</p>';return}
   if(g.ph!=='ask'){b.innerHTML='<p class="mu" style="text-align:center">곧 다음 문제가 나옵니다.</p>';return}
   const head='<p class="mu" style="text-align:center">문제 '+(g.r+1)+' / 7</p><p style="font-size:27px;font-weight:800;text-align:center">'+'진행자 화면의 문제를 보고 답을 입력하세요'+'</p>';
   if(used[g.r]){b.innerHTML=head+'<p class="mu" style="text-align:center">답을 제출했어요. 정답 발표를 기다려 주세요.</p>';return}
   b.innerHTML=head+'<div style="display:flex;gap:8px"><input id="ans" type="text" maxlength="24" autocomplete="off" placeholder="답을 입력하세요" style="flex:1;min-width:0;text-align:center"><button class="p" id="send">정답 제출</button></div><p class="mu" id="timer" style="text-align:center"></p>';
   const send=()=>{const el=document.querySelector('#ans'),v=el&&el.value.trim();if(!v||used[g.r])return;used[g.r]=1;k++;c.live(0,{r:g.r,answer:v,answerAt:NOW(),k});draw()};
   document.querySelector('#send').onclick=send;document.querySelector('#ans').onkeydown=e=>{if(e.key==='Enter')send()};
  };
  c.watch(gg=>{g=gg;if(g&&g.end){finish();draw();return}draw()});
  c.every(()=>{if(!g||g.ph!=='ask')return;const e=document.querySelector('#timer');if(e)e.textContent='남은 시간 '+Math.max(0,Math.ceil((g.dl-NOW())/1000))+'초'},250);
 }
});
})();
