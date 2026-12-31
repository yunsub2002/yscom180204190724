// ../surf 의 게임 파일을 가져와 앱인토스에 맞게 바꾼다 (원본은 그대로 둔다)
import fs from 'node:fs';import path from 'node:path';
const SRC=['../surf','../surf3'].find(d=>fs.existsSync(path.join(d,'game.js')));if(!SRC)throw new Error('surf 폴더가 이 폴더 옆에 있어야 해요');
const rd=f=>fs.readFileSync(path.join(SRC,f),'utf8').replace(/\r\n/g,'\n');
const sub=(s,list,n)=>{for(const[a,b]of list){const c=s.split(a).length-1;if(c!==1)throw new Error(`${n}: "${a.slice(0,60)}" ${c}번 나옴`);s=s.replace(a,()=>b)}return s};
fs.rmSync('src',{recursive:true,force:true});fs.mkdirSync('src');fs.rmSync('public',{recursive:true,force:true});fs.mkdirSync('public/fonts',{recursive:true});
for(const f of['engine.js','wave.js','maps.js','maps2.js','stage.js','rider.js','racers.js','race.js','save.js','audio.js','thumbs.js','three.module.min.js'])fs.copyFileSync(path.join(SRC,f),'src/'+f);
for(const f of fs.readdirSync('toss/fonts'))fs.copyFileSync('toss/fonts/'+f,'public/fonts/'+f);   // 토스용 문구까지 들어 있는 글꼴
fs.copyFileSync('toss/native.js','src/native.js');fs.copyFileSync('toss/main.js','src/main.js');fs.copyFileSync('toss/toss.css','src/toss.css');
const g=sub(rd('game.js'),[
 ["import {inApp,BOOT,send,H,haptic,share,shareText} from './native.js';","import {inApp,BOOT,send,H,haptic,share,shareText,onBack,orient,quit} from './native.js';"],
 ["const SITE='https://yunsub2002.github.io/yscom180204190724/surf/';","const SITE='';"],
 ["base=/github\\.io$/.test(location.hostname)?location.origin+location.pathname:SITE,url=`${base}?vs=","url=`?vs="],
 ["const q=(location.search.match(/[?&]vs=","const q=((BOOT.query||location.search).match(/[?&]vs="],
 ["(\\d{1,8})(?:&|$)/","(\\d{1,8})(?:[&#]|$)/"],
 ["toast('점수 카드를 저장했어요')","toast('점수 카드를 기기에 저장했어요')"],
 ["  if('serviceWorker' in navigator&&/github\\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}","  if(SAVE.ori==='landscape')orient('landscape')}\n/* 뒤로가기: 열린 창 닫기 → 멈춤 → 첫 화면 → 종료 확인 */\nfunction back(){if(G.state==='load'||G.state==='count')return;const s=[...document.querySelectorAll('.sheet.on')].pop();if(s){if(s.id==='pause')$('pause').classList.remove('on'),SND.pause(false),paused=false,toMenu();else open(s.id,false);return}if(G.state==='play')return pauseG(true);if(G.state==='over')return toMenu();open('exit',true)}\nonBack(back);$('ex-y').onclick=()=>{save();setTimeout(quit,260)};"],
 ["if(k==='hap')haptic('trick');","if(k==='hap')haptic('trick');if(k==='ori')orient(v);"],
 ["window.__g={","SAVE.ori=SAVE.ori||'portrait';window.__g={back,"],
],'game.js');fs.writeFileSync('src/game.js',g);
let h=rd('index.html');const i0=h.indexOf('<link rel="manifest"'),i1=h.indexOf('\n',i0);h=h.slice(0,i0)+'<link rel="icon" href="data:,">\n'+h.slice(i1+1);
h=h.replace(/<meta name="claude:search"[^>]*>\n/,'').replace(/<script type="module"[^>]*src="[^"]*game\.js"[^>]*><\/script>/,'<script type="module" src="/src/main.js"></script>');
h=sub(h,[
 ['<a class="pill" href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>','<button type="button" class="pill" data-open="priv">개인정보 안내</button>'],
 ['<a class="pill" href="support.html" target="_blank" rel="noopener">도움말·문의</a>',''],
 ['<br>키보드: 방향키 또는 WASD, Space, E(아이템), C(시점), P(멈춤)',''],
 ['아이템 단추(키보드 E)로','아이템 단추로'], ['게임센터 순위표 보기','토스 순위표 보기'],['점수 카드 자랑하기','점수 카드 저장'],
 ['<div class="opt">시점<div>','<div class="opt">화면 방향<div><button type="button" data-set="ori:portrait">세로</button><button type="button" data-set="ori:landscape">가로</button></div></div><div class="opt">시점<div>'],
 ['<div id="conf"></div>','<div id="conf"></div>\n<div id="exit" class="sheet"><div><h2 class="disp" style="justify-content:center">게임을 끝낼까요?</h2><p>기록은 저장돼 있어요.</p><div class="bt2" style="justify-content:center"><button type="button" class="pill" data-close="exit" style="background:var(--ring);color:#3a1f00">계속 하기</button><button type="button" class="pill" id="ex-y">끝내기</button></div></div></div>\n<div id="priv" class="sheet"><div><h2 class="disp">개인정보 안내<button type="button" data-close="priv">닫기</button></h2><p>이 게임은 이름, 연락처, 위치를 받지 않고 광고도 없어요.</p><p>기록을 이어 주려고 토스가 만든 익명 식별키를 쓰고, 점수, 링 과자, 고른 캐릭터와 보드, 설정을 토스 앱 저장소에 보관해요. 판이 끝나면 도전 총점을 토스 순위표에 올려요.</p><p>설정의 ‘모든 기록 지우기’를 누르면 저장된 기록이 지워져요.</p></div></div>'],
],'index.html');
const k=h.lastIndexOf('</style>',h.indexOf('</head>'));h=h.slice(0,k)+h.slice(k);
fs.writeFileSync('index.html',h.replace('</body>','<link rel="stylesheet" href="/src/toss.css"></body>'));
const m=fs.readFileSync('index.html','utf8');if(!m.includes('/src/main.js'))throw new Error('main.js 연결 안 됨');
console.log('게임 파일 준비 완료:',SRC);
