// 토너먼트: 여덟 명이 같은 파도에서 순위를 다투는 레이스 · 아이템 · 컵 4개 · 끝판대장
import * as THREE from './three.module.min.js';
import {Rider,CHARS,BOARDS,OUTFITS} from './rider.js';
import {MAPS} from './maps.js';
import {CBOARDS} from './stage.js';
export const CUPS=[
 {id:'coral',n:'산호컵',m:['hawaii','jeju','hangang'],gift:500,un:'granny',ace:['sora','granny'],t:'처음이라면 여기부터'},
 {id:'sweet',n:'달콤컵',m:['bali','candy','dino'],gift:900,un:'rex',ace:['rex','corgi'],t:'파도가 빨라져요'},
 {id:'quest',n:'모험컵',m:['arctic','desert','nazare'],gift:1400,un:'bear',ace:['bear','pirate'],t:'거친 바다 세 곳'},
 {id:'star',n:'은하컵',m:['neon','volcano','space'],gift:2200,un:'alien',ace:['alien','bear'],t:'가장 빠른 선수들이 나와요'},
 {id:'boss',n:'끝판대장',m:['nazare'],gift:4000,un:'octo',ace:['octo'],boss:1,t:'왕문어 대마왕과 1 대 1'}];
export const DIFF=['쉬움','보통','어려움'];
export const PTS=[10,8,6,5,4,3,2,1];
export const ITEM={turbo:['🚀','부스터'],bomb:['💧','물풍선'],crab:['🦀','꽃게'],shield:['🛡️','방어막'],gull:['🐦','갈매기'],swell:['🌊','너울']};
export const OBOARD={id:'q_octo',name:'왕문어 보드',price:0,c:['#a33bd0','#ffb0d6','#2a0640'],spd:.13,turn:.32,air:.35,desc:'끝판대장을 이긴 증표',octo:1};
BOARDS.push(OBOARD);
const CC=[1.12,1.22,1.32],OFF=[.2,1.1,2.15],AGG=[10,7,5];
const ch=id=>CHARS.find(c=>c.id===id);
export function makeRace(X){const{G,P,IN,at,metre,U,scene,SAVE,fx,big,pop,$,fmt,clamp,rnd,burst}=X,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const S=SAVE.cup||(SAVE.cup={w:{},b:{},run:null,d:0,c:0});
  const C={on:false,list:[],things:[],shots:[],item:null,roll:0,boxX:0,fin:0,cool:0,hp:0,hpM:0,atk:0,ko:0,ink:0,pl:0,late:0};
  /* ---------- 진행 상황 ---------- */
  const won=(c,d)=>!!(S.w[c]&&(d==null?S.w[c].some(Boolean):S.w[c][d]));
  const open=c=>c===0||(CUPS[c].boss?[0,1,2,3].every(i=>won(i)):won(c-1));
  const hasCh=id=>['me','sora','corgi'].includes(id)||(S.un||[]).includes(id);
  const howCh=id=>id==='pirate'?'보통 난이도에서 컵 우승':(c=>c&&(c.boss?'끝판대장을 이기면 열려요':`${c.n}에서 우승하면 열려요`))(CUPS.find(c=>c.un===id));
  /* ---------- 선수들 ---------- */
  const pool={};
  const body=id=>{if(pool[id])return pool[id];const r=new Rider();r.setChar(id);const k=CHARS.findIndex(c=>c.id===id);r.setBoard(id==='octo'?OBOARD:CBOARDS[(k*5+2)%12]);r.setOutfit(OUTFITS[0]);r.bake();r.g.visible=false;r.t=k*1.7;const t=new THREE.Sprite(new THREE.SpriteMaterial({map:name(ch(id).name,id==='octo'),transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));t.scale.set(5.4,1.18,1);t.visible=false;t.renderOrder=7;scene.add(r.g,t);return pool[id]={r,t}};
  function name(t,boss){const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.font='900 54px "Noto Sans KR",sans-serif';const w=Math.min(500,x.measureText(t).width+56);x.fillStyle=boss?'#ffc247':'#ffffffe6';x.beginPath();x.roundRect(256-w/2,14,w,82,41);x.fill();x.fillStyle='#08303d';x.textAlign='center';x.textBaseline='middle';x.fillText(t,256,57,452);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx}
  let HD=null;function heads(){if(HD)return HD;HD={};const R=X.R,z=R.toneMappingExposure,sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xd9b59a,2.1));const l=new THREE.DirectionalLight(0xfff1dc,2.8);l.position.set(3,5,6);sc.add(l);const c=new THREE.PerspectiveCamera(24,1,.1,30),r=new Rider();sc.add(r.g);R.setPixelRatio(1);R.setSize(192,192,false);R.toneMappingExposure=.95;
    for(const q of CHARS){r.setChar(q.id);r.setOutfit(OUTFITS[0]);r.t=.4;r.pose.c=.25;r.update(.01);const h=r.head.position,oc=q.id==='octo',tall=q.cy>.86;c.position.set(h.x+.35,h.y+(oc?.50:.52),oc?4.7:tall?3.5:3.05);c.lookAt(h.x,h.y+(oc?.44:tall?.50:.42),0);sc.background=new THREE.Color(q.bg);R.render(sc,c);const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(R.domElement,0,0,96,96);HD[q.id]=k.toDataURL('image/jpeg',.85)}
    R.toneMappingExposure=z;X.size();return HD}
  const face=(id,k='')=>`<img class="fc ${k}" alt="" src="${heads()[id]}">`;
  const nm=id=>id==='P'?'나':ch(id).name;const cid=id=>id==='P'?SAVE.char:id;
  /* ---------- 물건 모양 ---------- */
  const tex=(e,bub=1)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');if(bub){const g=x.createRadialGradient(48,40,6,64,64,62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.55,'rgba(255,214,120,.60)');g.addColorStop(1,'rgba(255,150,40,.98)');x.fillStyle=g;x.beginPath();x.arc(64,64,60,0,7);x.fill()}x.font=`900 ${bub?64:100}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(e,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
  const spr=(t,s)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));o.scale.setScalar(s);o.visible=false;scene.add(o);return o};
  const tBox=tex('🎁'),tGull=tex('🐦',0),boxS=[...Array(6)].map(()=>spr(tBox,2.7)),gullS=[spr(tGull,1.7),spr(tGull,1.7)];
  const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.45,...o}),SG=new THREE.SphereGeometry(1,16,12);
  const shotM=std(0x38b6ff,{emissive:0x0a3a66,roughness:.12}),shotG=[...Array(4)].map(()=>{const g=new THREE.Group(),a=new THREE.Mesh(SG,shotM),b=new THREE.Mesh(new THREE.ConeGeometry(.16,.24,10),shotM);a.scale.set(.52,.56,.52);b.position.y=-.60;g.add(a,b);g.visible=false;scene.add(g);return g});
  const crabG=[...Array(5)].map(()=>{const g=new THREE.Group(),m=std(0xf0502a,{emissive:0x3a0a00}),w=std(0xffffff),k=std(0x111111);const add=(mm,x,y,z,a,b,c)=>{const o=new THREE.Mesh(SG,mm);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o)};add(m,0,.42,0,.72,.42,.52);for(const s of[-1,1]){add(m,s*.95,.72,.18,.30,.24,.20);add(m,s*1.12,.94,.18,.13,.22,.12);add(m,s*.80,.95,.18,.12,.20,.12);add(m,s*.70,.20,.35,.32,.09,.09);add(m,s*.72,.18,-.25,.32,.09,.09);add(w,s*.22,.92,.25,.15,.17,.13);add(k,s*.22,.94,.36,.07,.09,.05)}g.visible=false;scene.add(g);return g});
  const tenG=[...Array(4)].map((_,q)=>{const g=new THREE.Group(),m=std(0xa33bd0,{emissive:0x24063a}),u=std(0xffb0d6);const c=new THREE.CatmullRomCurve3([[0,-1.4,0],[.15,.8,0],[-.25,2.3,0],[-.95,3.4,0],[-1.7,3.3,0],[-1.8,2.6,0]].map(p=>V3(...p)));const n=30,tg=new THREE.TubeGeometry(c,n,1,10),p=tg.attributes.position,o=V3(0,0,0);for(let i=0;i<=n;i++){const r=.62*(1-i/n*.80);c.getPointAt(i/n,o);for(let j=0;j<=10;j++){const k=i*11+j;p.setXYZ(k,o.x+(p.getX(k)-o.x)*r,o.y+(p.getY(k)-o.y)*r,o.z+(p.getZ(k)-o.z)*r)}}tg.computeVertexNormals();g.add(new THREE.Mesh(tg,m));for(let i=3;i<11;i++){c.getPointAt(i/12,o);const r=.62*(1-i/12*.8);for(const z of[-1,1]){const s=new THREE.Mesh(SG,u);s.position.set(o.x-r*.80,o.y-(i>7?r*.5:0),o.z+z*r*.42);s.scale.setScalar(r*.28);g.add(s)}}g.visible=false;scene.add(g);return g});
  /* ---------- 경기 준비 ---------- */
  const seed=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
  function newRun(c,d){const cup=CUPS[c],all=CHARS.map(x=>x.id).filter(x=>x!=='octo'&&x!==SAVE.char);const ids=cup.boss?['octo']:[...all.filter(x=>cup.ace.includes(x)),...all.filter(x=>!cup.ace.includes(x))].slice(0,7);return S.run={c,d,r:0,ids,pts:Object.fromEntries(['P',...ids].map(i=>[i,0])),pl:[]}}
  function fixRun(){const R=S.run,i=R.ids.indexOf(SAVE.char);if(i<0||CUPS[R.c].boss)return;const n=CHARS.map(x=>x.id).find(x=>x!=='octo'&&x!==SAVE.char&&!R.ids.includes(x));if(!n)return;R.pts[n]=R.pts[SAVE.char];delete R.pts[SAVE.char];R.ids[i]=n}
  function setup(){const R=S.run,cup=CUPS[R.c],M=X.M,n=R.ids.length;for(const k in pool)pool[k].r.g.visible=pool[k].t.visible=false;Object.assign(C,{on:true,cup,d:R.d,boss:!!cup.boss,things:[],shots:[],item:null,roll:0,fin:0,cool:4,ko:0,ink:0,late:0,atk:7,atkN:0,go:0,t:0});C.hpM=C.hp=cup.boss?3+R.d*2:0;
    G.goal=Math.round(M.V*CC[R.d]*(cup.boss?84:[54,58,62][R.d])/10)*10;G.prog=0;G.clear=0;G.gull=0;P.slip=0;
    const slots=cup.boss?[20]:[13,10,7,4,-3,-6,-9];const order=[...R.ids].sort((a,b)=>R.pts[b]-R.pts[a]||seed(R.r+3,a.length)-seed(R.r+3,b.length));
    C.list=order.map((id,i)=>{const b=body(id),a=cup.ace.indexOf(id),k=CHARS.findIndex(x=>x.id===id);const sk=cup.boss?0:(a===0?.75:a===1?.45:-.55+.75*seed(k,R.c+1))+(seed(k+R.r*7,R.c*3+R.d)-.5)*.7;return{id,n:ch(id).name,b,x:0,off:slots[i],f:.3+.4*((i*.37)%1),v:G.pv||12,sk,ph:i*1.9,stun:0,turbo:0,sh:0,item:null,it:0,h:0,vh:0,spin:0,jt:rnd(4,11),fin:0,gull:0,slow:0,dg:0,psi:0,boss:id==='octo'&&cup.boss,scale:id==='octo'&&cup.boss?2.7:1,seen:0}});
    for(const r of C.list){r.x=P.x+r.off;r.b.r.g.scale.setScalar(r.scale);r.b.r.pose.wipe=0}C.pl=0;track(true)}
  function launch(){G.start0=G.start=P.x;for(const r of C.list)r.v=P.v;C.go=1;C.t=0;C.boxX=P.x+(C.boss?70:95);G.spawnX=P.x+40;C.sb=.38}
  function stop(){C.on=false;for(const k in pool)pool[k].r.g.visible=pool[k].t.visible=false;for(const o of[...boxS,...gullS,...shotG,...crabG,...tenG])o.visible=false;$('ink').classList.remove('on');G.gull=0;P.slip=0}
  /* ---------- 한 걸음 ---------- */
  const pb=()=>X.M.V*(C.on?CC[C.d]:1)*(1+.05*(G.prog||0))*(1+.03*Math.sin(G.t*.31));
  const ahead=()=>C.list.filter(r=>r.fin||r.x>P.x).length;
  function luck(pos,n){const w=C.boss?{turbo:2,bomb:6,shield:1.2}:pos<=2?{shield:3,crab:4,turbo:1.2,bomb:pos===2?2:0}:pos<=n*.65?{turbo:3,bomb:4,crab:1,shield:1.5}:{turbo:4,bomb:3,gull:2.2,swell:2};let s=0;for(const k in w)s+=w[k];let q=Math.random()*s;for(const k in w){q-=w[k];if(q<=0)return k}return'turbo'}
  function stun(r,why,by){if(r.fin||r.stun>0||r.h>.5)return false;if(r.sh>0){r.sh=0;return false}r.stun=r.boss?1.5:1.7;r.turbo=0;burst(r.X||r.x,(r.Y||2)+1,r.Z||0,24,6,r.v*.5);if(by==='P'){pop(r.boss?'왕문어 명중!':`${r.n} ${why}`);fx('trick');G.flow=Math.min(.98,G.flow+.12)}
    if(r.boss&&by==='P'){C.hp--;track(true);if(C.hp<=0&&!C.ko){C.ko=1;G.inv=99;big('끝판대장 격파!','왕문어 대마왕이 파도 속으로 사라져요',2.6);fx('fever');for(let i=0;i<4;i++)setTimeout(()=>burst(r.X,r.Y+2,r.Z,50,11,r.v*.4),i*350);setTimeout(()=>{if(G.state==='play'&&C.on){G.clear=1;X.finish()}},2300)}else if(C.hp===1&&!C.ko)big('마지막 한 방!','왕문어가 화났어요',1.2)}return true}
  /* 내가 맞았을 때: 빙글 돌면서 느려짐 */
  function slip(why,sub='점프하면 피할 수 있어요'){if(P.wipe||P.slip>0||G.inv>0||C.ko)return false;if(P.air&&P.h>.35){pop('멋지게 피했어요');fx('star');G.flow=Math.min(.98,G.flow+.1);return false}if(G.shield){G.shield=0;G.inv=1.2;big('방어막!','한 번 막았어요',.8);fx('power');return false}
    P.slip=ch(SAVE.char).tough?.72:1.05;G.turbo=0;G.inv=2.4;G.combo=0;P.air=false;P.h=P.vh=0;P.spin=P.flip=0;big(why,sub,1);fx('land');fx('no');burst(P.X,P.Y+.3,P.Z,16,5,P.v*.4);if(navigator.vibrate)try{navigator.vibrate(90)}catch(e){}return true}
  function use(k,who){const me=who==='P',x=me?P.x:who.x,f=me?P.f:who.f;const all=[{p:1,x:P.x},...C.list.filter(r=>!r.fin)];
    if(k==='turbo'){if(me){G.turbo=2*(ch(SAVE.char).bst?1.25:1);fx('fever');big('부스터!','',.7)}else who.turbo=2.1}
    if(k==='shield'){if(me){G.shield=1;fx('power');pop('방어막을 둘렀어요')}else who.sh=1}
    if(k==='crab'){C.things.push({k:'crab',x:x-3.5,f,by:who,t:0});if(me){fx('pump');pop('꽃게를 뒤에 놓았어요')}}
    if(k==='bomb'){const t=all.filter(o=>o!==who&&!(me&&o.p)&&o.x>x+.5&&o.x-x<170).sort((a,b)=>a.x-b.x)[0]||(me?all.filter(o=>!o.p&&x-o.x<40).sort((a,b)=>b.x-a.x)[0]:null);if(!t){if(me){C.item='bomb';toast2('물풍선을 맞힐 선수가 근처에 없어요')}return}
      C.shots.push({x,f,by:who,to:t.p?'P':t,t:0,T:clamp(Math.abs(t.x-x)/42,.55,1.6),x0:x,f0:f});if(me)fx('air');else if(t.p){big('물풍선!','점프하면 피할 수 있어요',.9);fx('no')}}
    if(k==='gull'){const t=all.sort((a,b)=>b.x-a.x)[0];if(t.p){if(me)return use('turbo','P');G.gull=5;big('갈매기가 붙었어요!','점프하면 떨어져 나가요',1.2);fx('no')}else{t.gull=5;if(me){pop(`갈매기가 ${t.n}에게 날아가요`);fx('power')}}}
    if(k==='swell'){for(const r of C.list)if(r.x>x&&r!==who&&!r.boss)r.slow=2.2;if(!me&&P.x>x){P.swl=1.8;big('너울이 덮쳐요!','',.9);fx('no')}if(me){big('너울 발사!','앞선 선수들이 느려져요',1);fx('wipe')}}}
  let tl=0;const toast2=t=>{if(G.t-tl<1.5)return;tl=G.t;X.toast(t)};
  function tap(){if(!C.on||G.state!=='play'||!C.item||C.roll>0||P.wipe)return;const k=C.item;C.item=null;use(k,'P');btn()}
  const inkT={v:0};
  function step(dt){if(!C.on)return;C.t+=dt;const M=X.M,play=G.state==='play';
    if(G.state==='count'){for(const r of C.list){r.x+=(P.x+r.off-r.x)*Math.min(1,dt*3)+P.v*dt*0;r.v=P.v}return}
    const base=pb(),end=G.start0+G.goal,n=C.list.length+1;G.prog=clamp((P.x-G.start0)/G.goal,0,1);C.cool-=dt;
    if(C.sb>0&&play){C.sb-=dt;if(IN.b||IN.bp){C.sb=0;G.turbo=1.0;big('로켓 출발!','',.7);fx('fever')}}
    G.gull-=dt;P.swl-=dt;if(G.gull>0&&P.air){G.gull=0;pop('갈매기를 떨쳐 냈어요');fx('star')}
    if(C.roll>0){C.roll-=dt;if(C.roll<=0){C.item=luck(ahead()+1,n);fx('star')}btn()}
    /* 상대 선수들 */
    for(const r of C.list){const gap=r.x-P.x,L=Math.max(3,metre(r.x,clamp(r.f,.1,.9)));let v=base*.94+2.6+OFF[C.d]+r.sk+.7*Math.sin(G.t*.23+r.ph*2)+(C.boss?.55:0);
      if(play){if(gap>(C.boss?15:22))v-=Math.min(C.boss?3.8-.5*C.d:3.0-.45*C.d,(gap-(C.boss?15:22))*(C.boss?.16:.055))+clamp((gap-60)*.05,0,2.6-.5*C.d);else if(gap<-18)v+=Math.min([1.6,3.0,4.0][C.d],(-gap-18)*[.05,.065,.08][C.d])+clamp((-gap-42)*.09,0,3.2)}
      if(P.wipe)v*=[.80,.86,.92][C.d];r.turbo-=dt;r.gull-=dt;r.slow-=dt;r.stun-=dt;if(r.turbo>0)v+=8.5;if(r.gull>0||r.slow>0)v*=.80;if(r.stun>0)v*=.38;if(C.ko)v*=.25;if(r.fin)v=base*.9;
      r.v+=(v-r.v)*Math.min(1,dt*(r.stun>0?6:1.6));r.x+=r.v*dt;
      let ft=.50+.25*Math.sin(G.t*(.72+.1*Math.sin(r.ph))+r.ph);for(const o of G.items)if(o.k==='obs'&&o.x-r.x>0&&o.x-r.x<11&&Math.abs(o.f-r.f)<.17)r.dg+=(o.f>.5?-1:1)*dt*1.1;for(const o of C.things)if(o.k==='crab'&&o.x-r.x>0&&o.x-r.x<9&&Math.abs(o.f-r.f)<.14&&(r.ph*7%1)<.35+.2*C.d)r.dg+=(o.f>.5?-1:1)*dt;
      r.dg*=Math.exp(-dt*1.4);ft=clamp(ft+r.dg,.10,.92);const of=r.f;r.f+=clamp(ft-r.f,-.42*dt*2,.42*dt*2);const vf=(r.f-of)*L/dt;r.psi+=(clamp(Math.atan2(vf,Math.max(5,r.v))*1.5,-.9,.9)-r.psi)*Math.min(1,dt*7);
      r.jt-=dt;if(r.jt<0&&r.h<=0&&r.stun<=0&&!r.boss){r.jt=rnd(6,14);r.vh=rnd(5.5,8.5);r.h=.01;r.sv=Math.random()<.6?6.283/(2*r.vh/11)*(Math.random()<.5?-1:1):0;r.spin=0}if(r.h>0){r.vh-=11*dt;r.h+=r.vh*dt;r.spin+=r.sv*dt;if(r.h<=0){r.h=0;r.spin=0;if(Math.abs(gap)<40)burst(r.X,r.Y,r.Z,8,4,r.v*.4)}}
      if(!r.fin&&play&&r.x>=end){r.fin=++C.fin;if(r.fin===1&&!C.boss)pop(`${r.n} 1등 통과!`)}
      if(!play||r.fin)continue;
      if(r.item){r.it-=dt;if(r.it<0&&r.stun<=0){const k=r.item,tgtMe=k==='bomb'||k==='gull'||k==='swell';if(tgtMe&&C.cool>0&&P.x>r.x&&k!=='bomb'){r.it=1.5}else if(k==='bomb'&&P.x>r.x&&P.x-r.x<170&&!C.list.some(q=>q!==r&&q.x>r.x&&q.x<P.x)&&(C.cool>0||P.x-r.x<9)){r.it=1.5}else{if(tgtMe&&P.x>r.x)C.cool=AGG[C.d];r.item=null;use(k,r)}}}
      /* 부딪힘 */
      const dx=r.x-P.x,df=(r.f-P.f)*L,w=1.5*r.scale;if(Math.abs(dx)<w&&Math.abs(df)<1.3*r.scale&&!P.wipe&&P.h<.6&&r.h<.6&&r.stun<=0&&P.slip<=0){if(G.turbo>0||G.fever>0){stun(r,'밀어내기!','P')}else if(r.turbo>0&&r.v>P.v+3&&!r.boss){slip(`${r.n}에게 밀렸어요`,'')}else if((r.bc||0)<G.t){r.bc=G.t+.7;const s=df>0?-1:1;P.f=clamp(P.f+s*.05,.03,.95);r.dg-=s*.22;const k=r.boss?-3.2:dx>0?-1.4:1.2;P.v+=k;r.v-=k*.8;fx('pump');burst((P.X+r.X)/2,P.Y+.6,(P.Z+r.Z)/2,14,5,P.v*.5)}}}
    /* 상자 · 꽃게 · 문어 다리 */
    if(play&&!C.ko){while(C.boxX<P.x+150&&C.boxX<end-70){for(const f of C.boss?[.35,.65]:[.25,.5,.75])C.things.push({k:'box',x:C.boxX,f,t:0});C.boxX+=C.boss?105:155}}
    for(const o of C.things){o.t+=dt;const dx=o.x-P.x;if(o.k==='ten'){o.up=clamp((o.t-o.d)*1.6,0,1)*clamp((o.d+5-o.t)*2,0,1)}
      if(Math.abs(dx)<2.6&&!P.wipe&&play){at(o.x,o.f,o3);const d=Math.hypot(dx,o3.Y-(P.Y+(o.k==='box'?0:.1)),o3.Z-P.Z);
        if(o.k==='box'&&d<2.7&&!(o.hid>0)){o.hid=1.6;fx('power');burst(P.X,P.Y+1,P.Z,10,4,P.v*.7);if(!C.item&&C.roll<=0){C.roll=.75;btn()}else{G.turbo=Math.max(G.turbo,.35);G.flow=Math.min(.98,G.flow+.1)}}
        if(o.k==='crab'&&d<1.5&&!(o.by==='P'&&o.t<1.2)&&!P.air){o.dead=1;slip('꽃게를 밟았어요')}
        if(o.k==='ten'&&d<1.9&&o.up>.5&&!P.air&&!o.nm){o.nm=1;slip('문어 다리에 걸렸어요','솟아오르는 곳을 피하세요')}}
      if(o.hid>0)o.hid-=dt;
      for(const r of C.list){if(r.fin||Math.abs(o.x-r.x)>1.3)continue;if(o.k==='box'&&!r.item&&!r.boss&&r.lb!==o.x){r.lb=o.x;if(Math.random()<[.42,.58,.75][C.d]){r.item=luck(1+C.list.filter(q=>q.x>r.x).length+(P.x>r.x?1:0),n);r.it=rnd(1.4,5)}}if(o.k==='crab'&&o.by!==r&&Math.abs(o.f-r.f)<.12&&r.h<=0){o.dead=1;stun(r,'꽃게 밟음!',o.by)}}}
    C.things=C.things.filter(o=>!o.dead&&o.x>P.x-30&&!(o.k==='ten'&&o.t>o.d+5.5));
    /* 날아가는 물풍선 */
    for(const s of C.shots){s.t+=dt;const u=Math.min(1,s.t/s.T),tx=s.to==='P'?P.x:s.to.x,tf=s.to==='P'?P.f:s.to.f;s.x=s.x0+(tx-s.x0)*u;s.x0+=(s.to==='P'?P.v:s.to.v)*dt*(1-u)*.9;s.f=s.f0+(tf-s.f0)*u;s.h=4.5*Math.sin(Math.PI*u)+1;if(u>=1){s.dead=1;if(s.to==='P'){if(slip('물풍선에 맞았어요'))fx('wipe')}else stun(s.to,'명중!',s.by)}}
    C.shots=C.shots.filter(s=>!s.dead);
    if(C.boss&&play&&!C.ko)bossStep(dt);
    inkT.v-=dt;if(inkT.v<=0&&C.ink){C.ink=0;$('ink').classList.remove('on')}
    if(play){const pl=ahead()+1;if(C.pl&&pl<C.pl&&G.prog>.02&&C.t>2){const r=C.list.filter(q=>q.x<=P.x).sort((a,b)=>b.x-a.x)[0];if(r&&!C.boss&&r.seen<G.t-3){r.seen=G.t;pop(pl===1?'1위로 올라섰어요!':`${r.n} 추월!`);fx('star')}}C.pl=pl;
      if(P.x>=end&&!P.wipe){G.prog=1;G.clear=1;X.finish()}else if(C.fin>=C.list.length&&!C.ko){C.late+=dt;if(C.late>(C.boss?.8:7))X.finish()}}}
  /* 끝판대장의 세 가지 공격 */
  function bossStep(dt){const b=C.list[0];C.atk-=dt;G.sur=0;if(C.srg>0){C.srg-=dt;G.sur=.30}if(C.atk>0||G.prog>.95||b.stun>0)return;const rage=C.hp===1?.65:1;C.atk=([8.5,7,5.8][C.d])*rage;const k=['ten','ink','surge'][C.atkN++%3];
    if(k==='ink'){C.ink=1;inkT.v=2.6+.5*C.d;$('ink').classList.add('on');big('먹물 발사!','앞이 안 보여도 흐름을 믿으세요',1.2);fx('wipe')}
    if(k==='ten'){big('다리 공격!','물 위로 솟는 다리를 피하세요',1.2);fx('no');const hole=rnd(.2,.8),fs=[.18,.40,.62,.84].filter(f=>Math.abs(f-hole)>.14);fs.slice(0,2+(C.d>0?1:0)).forEach((f,i)=>C.things.push({k:'ten',x:P.x+P.v*1.9+i*4,f,t:0,d:.45+i*.12}))}
    if(k==='surge'){C.srg=2.6;big('큰 파도를 일으켜요!','오른쪽으로 달아나세요',1.2);fx('wipe')}}
  const o3={};
  /* ---------- 그리기 ---------- */
  const nn=V3(0,0,0),bm=new THREE.Matrix4();
  function put(g,x,f,psi,h){at(x,clamp(f,0,1),o3);nn.set(o3.nx,o3.ny,o3.nz);const T=V3(1,0,0).addScaledVector(nn,-nn.x).normalize(),B=V3(0,0,0).crossVectors(T,nn),F=T.multiplyScalar(Math.cos(psi)).addScaledVector(B,-Math.sin(psi)).normalize(),u=nn.clone().multiplyScalar(.5);u.y+=.62;u.addScaledVector(F,-u.dot(F)).normalize();bm.makeBasis(F,u,V3(0,0,0).crossVectors(F,u));g.quaternion.setFromRotationMatrix(bm);g.position.set(o3.X-U.uOx.value+nn.x*h*.35,o3.Y+h,o3.Z+nn.z*h*.5)}
  function draw(dt){if(!C.on)return;const Q=X.Q,A=X.M.A,maxN=C.boss?1:Q===2?7:Q===1?5:3;const vis=C.list.filter(r=>r.x-P.x>-16&&r.x-P.x<150&&r.x>G.peel+A*.35).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x));let gi=0;
    C.list.forEach(r=>{const i=vis.indexOf(r),on=i>=0&&i<maxN&&!(C.ko&&r.stun<-1.2),g=r.b.r.g;g.visible=on;const tg=r.b.t;tg.visible=on&&(C.boss||i<3)&&Math.abs(r.x-P.x)<85&&r.x>P.x-4;if(!on)return;
      put(g,r.x,r.f,r.psi,r.h);r.X=o3.X;r.Y=o3.Y;r.Z=o3.Z;if(r.h>0){g.rotateY(-r.spin)}if(r.stun>0){g.rotateY(G.t*11);g.rotateX(Math.sin(G.t*9)*.25)}if(C.ko&&r.boss){g.rotateX(G.t*3);g.position.y-=Math.max(0,-r.stun)*3}
      const p=r.b.r.pose;p.lean+=(clamp(r.psi*.7,-.6,.6)-p.lean)*Math.min(1,dt*6);p.air+=((r.h>0?1:0)-p.air)*Math.min(1,dt*8);p.c=.38+.25*Math.max(0,r.turbo>0?1:0);p.look=r.x>P.x?0:.1;r.b.r.update(dt);
      if(tg.visible){tg.position.copy(g.position);tg.position.y+=(r.id==='octo'?2.35:r.id==='pirate'?3.25:2.85)*r.scale+(r.boss?.8:0);const s=clamp((r.x-P.x)/22,.8,2.1);tg.scale.set(4.6*s,1.0*s,1)}
      if(r.gull>0&&gi<2){const s=gullS[gi++];s.visible=true;s.position.set(g.position.x+Math.sin(G.t*7)*.5,g.position.y+2.9+Math.sin(G.t*11)*.3,g.position.z)}
      const near=Math.abs(r.x-P.x)<60;if(near&&Math.random()<(r.turbo>0?1:.4)&&r.h<=0)X.spray.add(r.X-1,r.Y+.1,r.Z,r.v*.5,rnd(.8,2.6)+(r.turbo>0?2:0),rnd(-1,1),.45,rnd(.15,.4)*(r.boss?3:r.turbo>0?2:1),.7);if(r.sh>0&&Math.random()<.2)X.spray.add(r.X,r.Y+1.2,r.Z,r.v,1,0,.3,.7,.9)});
    if(G.gull>0&&gi<2){const s=gullS[gi++];s.visible=true;s.position.set(P.X-U.uOx.value+Math.sin(G.t*7)*.6,P.Y+2.9+Math.sin(G.t*11)*.3,P.Z)}for(;gi<2;gi++)gullS[gi].visible=false;
    let b=0,c=0,t=0;for(const o of C.things){if(o.x-P.x>150)continue;if(o.k==='box'&&b<6&&!(o.hid>0)){const s=boxS[b++];at(o.x,o.f,o3);s.visible=true;s.position.set(o3.X-U.uOx.value+o3.nx*1.5,o3.Y+o3.ny*1.5+Math.sin(G.t*3+o.f*9)*.2,o3.Z+o3.nz*1.5)}
      if(o.k==='crab'&&c<5){const g=crabG[c++];g.visible=true;put(g,o.x,o.f,0,.05);g.rotateY(-Math.PI/2+Math.sin(G.t*5)*.3)}
      if(o.k==='ten'&&t<4&&o.up>0){const g=tenG[t++];g.visible=true;at(o.x,o.f,o3);g.position.set(o3.X-U.uOx.value,o3.Y-3.6*(1-o.up),o3.Z);g.rotation.set(0,Math.sin(G.t*2+o.f*9)*.4+(o.f*5%1),Math.sin(G.t*3+o.f*9)*.12);if(o.up<1&&Math.random()<.8)X.spray.add(o3.X+rnd(-1,1),o3.Y,o3.Z+rnd(-1,1),rnd(-1,3),rnd(3,8),rnd(-2,2),.8,rnd(.5,1.4),.7)}}
    for(;b<6;b++)boxS[b].visible=false;for(;c<5;c++)crabG[c].visible=false;for(;t<4;t++)tenG[t].visible=false;
    shotG.forEach((g,i)=>{const s=C.shots[i];g.visible=!!s;if(!s)return;at(s.x,clamp(s.f,0,1),o3);g.position.set(o3.X-U.uOx.value,o3.Y+s.h,o3.Z);g.rotation.set(G.t*8,0,G.t*6);if(Math.random()<.6)X.spray.add(o3.X,o3.Y+s.h,o3.Z,8,0,0,.3,.25,.8)})}
  /* ---------- 화면 표시 ---------- */
  let sig='';function btn(){const e=$('itm'),k=C.roll>0?Object.keys(ITEM)[Math.floor(G.t*14)%6]:C.item,s=(k||'')+(C.roll>0);if(s===sig)return;sig=s;e.classList.toggle('has',!!C.item&&C.roll<=0);e.innerHTML=k?`<span>${ITEM[k][0]}</span>${C.roll>0?'':`<b>${ITEM[k][1]}${X.TOUCH?'':' (E)'}</b>`}`:'<b>아이템</b>'}
  let dots={};function track(full){if(full){sig='x';btn();$('trk').innerHTML=C.list.map(r=>`<img data-r="${r.id}" alt="" src="${heads()[r.id]}">`).join('')+`<img class="me" data-r="P" alt="" src="${heads()[SAVE.char]}">`;dots={};$('trk').querySelectorAll('img').forEach(e=>dots[e.dataset.r]=e)}
    const p=x=>clamp(42+(x-P.x)*.95,0,100)+'%';for(const r of C.list)if(dots[r.id])dots[r.id].style.left=p(r.x);if(dots.P)dots.P.style.left='42%'}
  function hud(){if(!C.on)return false;const pl=C.pl||ahead()+1,n=C.list.length+1;$('score').textContent=pl+'위';$('mul').textContent='/ '+n+'명';$('mul').classList.remove('hot');$('cbar').style.width=(G.fever>0?1:G.flow)*100+'%';const st=C.boss?`<span id="bhp">${'♥'.repeat(Math.max(0,C.hp))}<i>${'♥'.repeat(Math.max(0,C.hpM-C.hp))}</i></span>`:`${S.run?S.run.r+1:1} / 3 경기`;if(st!==C.st){C.st=st;$('stat').innerHTML=st}$('race').innerHTML=`결승선 <b>${fmt(Math.max(0,G.goal-(P.x-G.start0)))}m</b>`;$('goalb').style.width=G.prog*100+'%';track();btn();return true}
  /* ---------- 순위와 점수 ---------- */
  function result(){const R=S.run,o=[...C.list.filter(r=>r.fin).sort((a,b)=>a.fin-b.fin).map(r=>r.id)];const rest=C.list.filter(r=>!r.fin).sort((a,b)=>b.x-a.x).map(r=>r.id);if(C.ko)return['P',...C.list.map(r=>r.id)];return G.clear?[...o,'P',...rest]:[...o,...rest,'P']}
  const table=()=>{const R=S.run;return Object.keys(R.pts).sort((a,b)=>R.pts[b]-R.pts[a]||(R.lastO?R.lastO.indexOf(a)-R.lastO.indexOf(b):0))};
  return{C,S,step,draw,setup,launch,stop,pb,tap,hud,result,table,newRun,fixRun,won,open,hasCh,howCh,heads,face,nm,cid,slip,on:()=>C.on}}
