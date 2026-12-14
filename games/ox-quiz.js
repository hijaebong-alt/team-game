/* OX 퀴즈: 100문항 중 실행마다 중복 없이 7문항을 무작위 출제 */
(function(){
const BANK=[["대한민국의 수도는 서울이다.",1],["한글날은 10월 9일이다.",1],["1년은 보통 365일이다.",1],["윤년은 366일이다.",1],["한 시간은 60분이다.",1],["한 분은 60초이다.",1],["삼각형의 변은 3개이다.",1],["정사각형의 네 변은 모두 길이가 같다.",1],["사각형의 내각의 합은 360도이다.",1],["원에는 꼭짓점이 있다.",0],["물은 섭씨 0도에서 얼기 시작한다.",1],["물은 섭씨 100도에서 끓는다(해수면 기준).",1],["얼음은 물보다 밀도가 낮다.",1],["지구는 태양 주위를 돈다.",1],["달은 스스로 빛을 낸다.",0],["태양은 별이다.",1],["지구에는 자연 위성인 달이 하나 있다.",1],["화성은 붉은 행성이라고 불린다.",1],["토성은 고리가 보이는 행성이다.",1],["태양계에서 가장 큰 행성은 목성이다.",1],["사람은 보통 폐 두 개를 가지고 있다.",1],["심장은 피를 온몸으로 보낸다.",1],["성인의 뼈는 보통 206개이다.",1],["사람의 몸에서 가장 큰 기관은 피부이다.",1],["사람은 귀로 소리를 듣는다.",1],["눈동자는 빛의 양에 따라 크기가 변한다.",1],["치아는 뼈와 완전히 같은 조직이다.",0],["식물은 광합성으로 양분을 만든다.",1],["대부분의 식물은 뿌리로 물을 흡수한다.",1],["선인장은 사막에서 살 수 있다.",1],["고래는 물고기이다.",0],["박쥐는 포유류이다.",1],["펭귄은 새이다.",1],["타조는 날 수 있는 새이다.",0],["개구리는 양서류이다.",1],["거북이는 파충류이다.",1],["거미의 다리는 8개이다.",1],["곤충은 다리가 6개이다.",1],["문어의 다리는 8개이다.",1],["돌고래는 아가미로 숨 쉰다.",0],["꿀벌은 꽃가루를 옮기는 데 도움을 준다.",1],["북극곰은 남극에 산다.",0],["낙타의 혹에는 물이 그대로 저장되어 있다.",0],["기린의 목뼈 수는 사람보다 많다.",0],["치타는 육지에서 매우 빠른 동물이다.",1],["코알라는 곰과 동물이다.",0],["상어는 뼈 대신 연골이 발달했다.",1],["달팽이는 등껍데기를 가진 연체동물이다.",1],["플라밍고는 보통 분홍빛을 띤다.",1],["수달은 물속에서 눈을 뜰 수 있다.",1],["대한민국의 국기는 태극기이다.",1],["대한민국의 화폐 단위는 원이다.",1],["대한민국의 국화는 무궁화이다.",1],["대한민국의 광복절은 8월 15일이다.",1],["어린이날은 5월 5일이다.",1],["현충일은 6월 6일이다.",1],["설날은 음력 1월 1일이다.",1],["추석은 음력 8월 15일이다.",1],["대한민국은 사계절이 뚜렷한 편이다.",1],["제주도는 대한민국의 섬이다.",1],["태평양은 세계에서 가장 넓은 바다이다.",1],["에베레스트산은 세계에서 가장 높은 산이다.",1],["사하라 사막은 아프리카에 있다.",1],["아마존강은 남아메리카에 있다.",1],["일본의 수도는 도쿄이다.",1],["프랑스의 수도는 파리이다.",1],["이탈리아의 수도는 로마이다.",1],["호주의 수도는 시드니이다.",0],["캐나다의 수도는 오타와이다.",1],["이집트에는 피라미드가 있다.",1],["올림픽은 보통 4년마다 열린다.",1],["축구 한 팀은 경기 중 보통 11명이 뛴다.",1],["농구 한 팀은 코트에서 보통 5명이 뛴다.",1],["배구 한 팀은 코트에서 보통 6명이 뛴다.",1],["야구는 보통 9회까지 진행한다.",1],["테니스에서 0점을 러브라고 부른다.",1],["마라톤 공식 거리는 약 42.195km이다.",1],["탁구공은 정육면체 모양이다.",0],["수영 경기에서 물안경은 필수 장비이다.",0],["체스판은 64칸이다.",1],["컴퓨터 키보드의 한글 자판에는 자음과 모음이 있다.",1],["인터넷 주소에서 .com은 웹사이트 주소의 한 종류이다.",1],["스마트폰 화면은 손가락 터치로 조작할 수 있다.",1],["배터리가 충전되면 전기가 저장된다.",1],["카메라는 빛을 받아 사진을 찍는다.",1],["전자레인지는 음식을 데우는 데 사용된다.",1],["나침반 바늘은 보통 북쪽을 가리킨다.",1],["자석은 모든 금속을 똑같이 끌어당긴다.",0],["빛은 소리보다 빠르게 이동한다.",1],["소리는 진공에서 잘 전달된다.",0],["숫자 0은 짝수이다.",1],["소수 2는 짝수이다.",1],["10은 3으로 나누어떨어진다.",0],["정삼각형의 세 각은 모두 60도이다.",1],["1킬로미터는 1000미터이다.",1],["1미터는 100센티미터이다.",1],["1킬로그램은 1000그램이다.",1],["오각형의 변은 5개이다.",1],["시계의 긴바늘은 보통 분을 가리킨다.",1],["일주일은 7일이다.",1]].map(([q,a])=>({q,a:!!a}));
const NOW=()=>typeof serverNow==='function'?serverNow():Date.now();
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
registerGame({
 id:'ox-quiz',order:27,name:'OX 퀴즈',
 story:'운동회 OX 퀴즈가 시작됩니다! 팀원들과 정답을 맞혀 점수를 모으세요.',
 desc:'100개의 쉬운 상식 문제 중 매번 다른 7문제가 무작위로 나옵니다. 문제는 진행자 화면에만 표시되고 참가자는 휴대폰에서 O 또는 X를 고르세요. 제한 시간 뒤 정답을 공개하고, 팀원들이 맞힌 수를 합산합니다. 전체 정답 수가 가장 많은 팀이 승리합니다.',
 hi:true,fmt:v=>v+'개 정답',
 host(c){
  if(!c.onResults){c.el.innerHTML='<p>최신 게임 화면을 새로고침해 주세요.</p>';return}
  const mem=c.players.filter(p=>p.team!=null&&p.team<c.n),questions=shuffle(BANK.slice()).slice(0,7);
  if(!mem.length){c.el.innerHTML='<p>참가자를 팀에 배정해 주세요.</p>';return}
  const score=Array(c.n).fill(0),answers={},seen={};let round=-1,phase='ready',open=false,handle=0;
  const publish=x=>c.set(Object.assign({r:round,ph:phase,score:score.slice(),end:false},x||{}));
  c.el.innerHTML='<div style="text-align:center"><p id="rd" class="mu"></p><div id="q" style="font-size:clamp(30px,5vw,52px);font-weight:850;min-height:120px;display:grid;place-items:center"></div><p id="msg" class="big" style="margin:8px"></p><div id="teams" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"></div></div>';
  const teamView=()=>{document.querySelector('#teams').innerHTML=score.map((s,t)=>'<div style="min-width:130px;padding:12px;border:2px solid '+['#e24b4a','#378add','#c98f00','#2f9e55'][t]+';border-radius:14px"><b>'+['빨강','파랑','노랑','초록'][t]+' 팀</b><div style="font-size:34px;font-weight:800">'+s+'점</div></div>').join('')};
  const close=()=>{if(!open)return;open=false;phase='reveal';const q=questions[round];let right=0;
   mem.forEach(p=>{if(answers[p.id]===q.a){score[p.team]++;right++}});
   document.querySelector('#q').textContent=(q.a?'O':'X')+' · '+q.q;
   document.querySelector('#msg').textContent='정답 '+right+'명 · 팀 점수를 공개했습니다';
   document.querySelector('#rd').textContent='문제 '+(round+1)+' / 7';teamView();publish({answer:q.a,correct:right});
   c.after(next,4700);
  };
  const next=()=>{round++;if(round>=7){phase='end';document.querySelector('#q').textContent='🎉 7문제 완료';document.querySelector('#msg').textContent='결과 공개를 눌러 점수를 확정하세요';publish({end:true});return}
   answersClear();open=true;phase='ask';const q=questions[round];
   document.querySelector('#rd').textContent='문제 '+(round+1)+' / 7 · 8초 안에 선택';document.querySelector('#q').textContent=q.q;
   document.querySelector('#msg').textContent='O 또는 X를 선택하세요';publish({});handle=c.after(close,8000);
  };
  const answersClear=()=>{Object.keys(answers).forEach(k=>delete answers[k])};
  teamView();document.querySelector('#q').textContent='준비되면 곧 시작합니다';publish({r:-1,ph:'ready'});
  c.onResults(rs=>rs.forEach(r=>{if(!open||r.r!==round||typeof r.k!=='number'||r.k<=(seen[r.uid]||0)||!mem.some(p=>p.id===r.uid)||typeof r.ox!=='boolean')return;
    seen[r.uid]=r.k;answers[r.uid]=r.ox;if(mem.every(p=>answers[p.id]!==undefined)){clearTimeout(handle);c.after(close,500)}
  }));
  c.after(next,1800);
 },
 run(c){
  const mine={};let g=null,sent=false,k=0;
  c.ga.innerHTML='<div id="box"></div>';c.live(0);
  const finish=()=>{if(sent)return;sent=true;c.stop();const n=g&&g.score?g.score[c.team]||0:0;c.submit(n)};
  const draw=()=>{const b=document.querySelector('#box');if(!b||!g)return;
   if(g.end){finish();b.innerHTML='<p class="big">🎉</p><p style="text-align:center">퀴즈가 끝났습니다. 진행자 화면을 보세요!</p>';return}
   if(g.ph!=='ask'){b.innerHTML='<p class="mu" style="text-align:center">곧 시작합니다. 진행자 화면을 보세요!</p>';return}
   const head='<p class="mu" style="text-align:center">문제 '+(g.r+1)+' / 7</p><p style="font-size:24px;font-weight:750;text-align:center">'+'진행자 화면의 문제를 보고 정답을 고르세요'+'</p>';
   if(mine[g.r]!==undefined){b.innerHTML=head+'<p class="big" style="text-align:center">'+(mine[g.r]?'O':'X')+' 제출 완료</p><p class="mu" style="text-align:center">정답 공개를 기다려 주세요</p>';return}
   b.innerHTML=head+'<div style="display:flex;gap:12px"><button class="p" id="oxo" style="flex:1;height:100px;font-size:42px">O</button><button id="oxx" style="flex:1;height:100px;font-size:42px">X</button></div>';
   const send=v=>{mine[g.r]=v;k++;c.live(0,{r:g.r,ox:v,k});draw()};document.querySelector('#oxo').onclick=()=>send(true);document.querySelector('#oxx').onclick=()=>send(false);
  };
  c.watch(gg=>{g=gg;if(g&&g.end){finish();draw();return}draw()});
 }
});
})();
