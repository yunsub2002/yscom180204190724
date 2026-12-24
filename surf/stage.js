// 도전 모드: 바다마다 5단계, 결승선, 라이벌, 메달, 정복 보드, 엔딩
import {MAPS} from './maps.js';
import {BOARDS} from './rider.js';
export const STG=[
 {n:'몸풀기',t:'결승선까지 기본 파도예요',go:'결승선까지 달려요!',a:1,v:1,T:46,ob:.12},
 {n:'빠른 물살',t:'물거품이 갑자기 몰려와요',go:'물거품이 몰려오면 달아나세요',a:1.08,v:1.05,T:54,ob:.26,ev:['surge']},
 {n:'춤추는 장애물',t:'장애물이 위아래로 움직여요',go:'움직이는 장애물을 피하세요',a:1.16,v:1.09,T:62,ob:.38,mv:1,ev:['surge']},
 {n:'돌풍',t:'바람이 불면 반대로 버텨요',go:'돌풍은 반대로 버티세요',a:1.24,v:1.13,T:70,ob:.46,mv:1,ev:['surge','gust','gust']},
 {n:'보스 파도',t:'파도가 커지고 보스 라이벌이 나와요',go:'보스를 이기고 바다를 정복해요!',a:1.32,v:1.17,T:80,ob:.54,mv:1.25,ev:['grow','surge','gust'],boss:1}];
const BOSS={hawaii:'파도왕 코코',jeju:'해녀 대장 순덕',hangang:'오리배 선장',bali:'산호 도사',candy:'설탕 공주 말랑',nazare:'폭풍 할아버지',dino:'공룡 조련사 렉스',arctic:'얼음 곰 대리',desert:'미라 삼촌',neon:'네온 디제이 짱',volcano:'용암 셰프',space:'외계인 뽀글'};
const NAMES=['옆집 삼촌','짠물 할매','튜브 박사','갈매기 최씨','물개 형님','새벽 서퍼','미역 부장','보드 세 개 누나','파도 과장님','해변 유치원생'];
export const idx=id=>MAPS.findIndex(m=>m.id===id);
export const goalOf=(m,s)=>Math.round(m.V*STG[s].v*STG[s].T/10)*10;
export const topOf=(m,s)=>Math.round((7000+idx(m.id)*1000)*[1,1.8,3,4.6,6.6][s]/100)*100;
/* 컴퓨터 라이벌 셋: 이름과 마지막 점수는 바다·단계마다 정해져 있음 */
export function rivals(m,s){const k=idx(m.id)*5+s,T=topOf(m,s),h=i=>{const x=Math.sin(k*12.9898+i*78.233)*43758.5453;return x-Math.floor(x)};const n=[...NAMES];const pick=i=>n.splice(Math.floor(h(i)*n.length),1)[0];
  return[{n:STG[s].boss?BOSS[m.id]:pick(1),s:T,boss:!!STG[s].boss},{n:pick(2),s:Math.round(T*(.58+.10*h(4))/10)*10},{n:pick(3),s:Math.round(T*(.28+.10*h(5))/10)*10}]}
export const pace=(r,p,i)=>Math.round(r.s*Math.min(1,Math.max(0,Math.pow(p,1.25)+.035*Math.sin(p*19+i*2.3)*Math.sin(Math.PI*Math.min(1,p)))));
export const MEDAL=['','동','은','금'];
export const stageGift=(m,s)=>80+s*50+idx(m.id)*12;
export const MEDALGIFT=[0,30,60,120];
/* 정복 보드: 보스를 깨면 받는 바다 전용 보드 */
const CB=[['hawaii','하와이',['#0e7a5f','#ffe08a','#ffffff']],['jeju','제주',['#ff7a3d','#3a1c3f','#ffd36b']],['hangang','한강',['#ffc3dc','#ffffff','#e4553d']],['bali','발리',['#12b5a6','#e9fff4','#ffb84d']],['candy','솜사탕',['#ff8fc0','#fff3b0','#8fd8ff']],['nazare','폭풍',['#33434d','#e9eef0','#ffd23b']],['dino','공룡',['#5d8a35','#f3e3a4','#3b2a18']],['arctic','오로라',['#0b2f4a','#5effc0','#d9f6ff']],['desert','사막',['#e2a64a','#2f6fa8','#fff0c9']],['neon','네온',['#12082e','#ff2fa0','#2ff0ff']],['volcano','용암',['#1c0f10','#ff4a12','#ffc02e']],['space','은하',['#2a1470','#ff9ae0','#8fe9ff']]];
export const CBOARDS=CB.map(([id,n,c])=>({id:'q_'+id,map:id,name:n+' 정복 보드',price:0,c,spd:.09,turn:.22,air:.25,desc:'보스 파도를 이긴 증표'}));
export const GOLD={id:'gold',name:'전설의 황금 보드',price:0,c:['#ffcf3f','#fff6c9','#b06a00'],spd:.15,turn:.38,air:.45,desc:'금메달 60개의 주인'};
BOARDS.push(...CBOARDS,GOLD);
