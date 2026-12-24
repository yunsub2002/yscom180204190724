// 주인공: 큰 머리 + 안경 + 파란 민소매 + 입에 문 링 과자 (만화풍 3D)
import * as THREE from './three.module.min.js';
import {RACERS,PARTS} from './racers.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const BOARDS=[
 {id:'b0',name:'첫 보드',price:0,c:['#f6f0df','#e4572e','#1d6fa5'],spd:0,turn:0,air:0,desc:'모든 게 무난해요'},
 {id:'b1',name:'레몬 피쉬',price:250,c:['#ffd93b','#14304a','#ffffff'],spd:0,turn:.35,air:.05,desc:'방향 전환이 가벼워요'},
 {id:'b2',name:'번개 슬라이더',price:500,c:['#0f1c2e','#ffd93b','#29c7e8'],spd:.07,turn:.05,air:.05,desc:'속도가 빨라요'},
 {id:'b3',name:'하늘 점퍼',price:900,c:['#5ec8f2','#ffffff','#ff5c8a'],spd:.02,turn:.1,air:.35,desc:'더 높이 날아요'},
 {id:'b4',name:'호랑이 건',price:1500,c:['#ff8a1f','#1a1208','#fff1d6'],spd:.10,turn:.15,air:.15,desc:'큰 파도에 강해요'},
 {id:'b5',name:'오로라 프로',price:2600,c:['#1b1147','#39f0b4','#c86bff'],spd:.12,turn:.3,air:.35,desc:'전부 최고예요'}];
export const OUTFITS=[
 {id:'o0',name:'기본 옷',price:0,top:'#1f66d6',short:'#1b2230',shoe:'#e9f4ff'},
 {id:'o1',name:'딸기 레드',price:200,top:'#e23b4e',short:'#ffffff',shoe:'#ffd7dc'},
 {id:'o2',name:'라임 소다',price:400,top:'#7bd23b',short:'#23402a',shoe:'#fff7c2'},
 {id:'o3',name:'핫핑크 나이트',price:800,top:'#ff3fa4',short:'#2a0f3a',shoe:'#7df9ff'},
 {id:'o4',name:'황금 사장님',price:2000,top:'#f2b705',short:'#3a2203',shoe:'#fff3b0'}];
// 세 명: rig = 뼈대 길이 (엉덩이 높이, 웅크림, 발 간격, 다리, 몸통, 어깨, 팔, 뻗는 정도, 머리)
export const CHARS=[
 {id:'me',kind:'man',cy:.80,bg:'#1ba0b8',name:'링사장',desc:'링 과자를 문 사장님',tr:'속도가 조금 빨라요',spd:.04,turn:0,air:0,def:{top:'#1f66d6',short:'#1b2230',shoe:'#e9f4ff'},rig:{hip:.80,cr:.36,fx:.40,leg:.40,tl:.44,sx:.25,sy:.10,arm:.33,rx:1,hy:.17,hs:1.06}},
 {id:'sora',kind:'girl',cy:.83,bg:'#ff9d7a',name:'소라',desc:'바다에서 자란 서퍼',tr:'더 높이 점프해요',spd:0,turn:0,air:.2,def:{top:'#ff6f61',short:'#17324f',shoe:'#fff3df'},rig:{hip:.86,cr:.37,fx:.40,leg:.43,tl:.42,sx:.160,sy:.035,arm:.335,rx:1,hy:.165,hs:.95}},
 {id:'corgi',kind:'dog',cy:.68,bg:'#7ecb5a',name:'웰시코기 식빵이',desc:'파도 타는 식빵 엉덩이',tr:'방향을 가볍게 틀어요',spd:0,turn:.3,air:0,def:{top:'#ffc21f',short:'#e23b4e',shoe:'#ffffff'},rig:{hip:.50,cr:.17,fx:.31,leg:.235,tl:.46,sx:.20,sy:.06,arm:.215,rx:.64,hy:.13,hs:1.02}},...RACERS];
const std=(c,r=.7,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
export class Rider{
  constructor(){this.g=new THREE.Group();this.boardMat=std('#ffffff',.28);this.board=this.makeBoard();this.g.add(this.board);
    this.t=0;this.pose={c:.35,lean:0,tuck:0,air:0,grab:0,wipe:0,look:0,arm:0};this.setChar('me');this.setBoard(BOARDS[0])}
  setChar(id){this.ch=CHARS.find(c=>c.id===id)||CHARS[0];const K=this.ch.id;this.rig=this.ch.rig;
    if(this.body){this.g.remove(this.body);this.body.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
    const body=this.body=new THREE.Group();this.g.add(body);this.wag=[];this.isF=undefined;
    const ch=this.ch,dog=ch.kind==='dog'||ch.kind==='octo',girl=ch.kind==='girl',X=PARTS[K],wet=ch.wet;this.lite=false;this.snack=null;this.tail=null;this.tongue=null;this.stub=null;this.ten=null;
    this.M={skin:std(ch.skin||(dog?'#e58a35':girl?'#f6b892':'#f3ae88'),dog?.85:.58,{emissive:ch.em||(dog?'#2b1204':'#3a190e')}),top:std('#1f66d6',.38,{metalness:.25}),short:std('#1b2230',.85),shoe:std('#e9f4ff',.6),sole:std('#4aa3dd',.6),hair:std(girl?'#4a2a1c':'#3a2618',girl?.6:.95),black:std('#15110f',.4),white:std('#fdfdfd',.35),fur:std(ch.fur||'#fff4e4',.9,{emissive:'#241a12'}),pink:std('#f58a94',.6,{emissive:'#30090c'}),lip:std('#c4685c',.6),ring:std('#ea8f2a',.75,{emissive:'#4a1f04'})};
    const M=this.M;const seg=(r1,r2,m)=>{const mk=(g)=>{const o=new THREE.Mesh(g,m);body.add(o);return o};return{o:mk(new THREE.CylinderGeometry(r2,r1,1,16)),a:mk(new THREE.SphereGeometry(r1,16,12)),b:mk(new THREE.SphereGeometry(r2,16,12))}};
    const two=f=>[0,1].map(f);
    if(dog){this.legs=two(()=>({th:seg(.150,.120,M.skin),sh:seg(.112,.094,M.fur),ft:this.paw(body,1.25)}));this.arms=two(()=>({up:seg(.100,.088,M.skin),fo:seg(.097,.078,M.fur),h:this.paw(body,.86,1)}))}
    else if(girl){this.legs=two(()=>({th:seg(.128,.098,M.short),sh:seg(.080,.060,wet?M.short:M.skin),ft:this.foot(body,.86)}));this.arms=two(()=>({up:seg(.070,.060,M.top),fo:seg(.054,.044,wet?M.top:M.skin),h:this.hand(body,.86)}))}
    else{this.legs=two(()=>({th:seg(.165,.125,M.short),sh:seg(.105,.085,M.skin),ft:this.foot(body,1)}));this.arms=two(()=>({up:seg(.092,.078,X?M.top:M.skin),fo:seg(.078,.062,X?M.top:M.skin),h:this.hand(body,1)}))}
    this.armM=[M.skin,M.skin];if(girl)this.armM=[M.top,wet?M.top:M.skin];else if(X)this.armM=[M.top,M.top];if(dog)this.armM=[M.skin,M.fur];
    const P=dog?[[0,-.33],[.20,-.32],[.285,-.20],[.300,-.04],[.275,.12],[.235,.25],[.12,.33],[0,.34]]:girl?[[0,-.29],[.150,-.28],[.185,-.17],[.160,-.03],[.180,.10],[.178,.20],[.120,.285],[.070,.315],[0,.32]]:[[0,-.30],[.20,-.29],[.27,-.18],[.285,-.02],[.26,.16],[.215,.28],[.10,.34],[0,.35]];
    const lathe=(p,m,n=28)=>new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p.map(q=>new THREE.Vector2(...q))).getPoints(26).map(v=>new THREE.Vector2(Math.max(0,v.x),v.y)),n),m);
    this.torso=new THREE.Group();const tb=lathe(P,dog?M.skin:M.top);tb.scale.z=.86;this.torso.add(tb);body.add(this.torso);
    this.hip=new THREE.Group();const hp=new THREE.Mesh(new THREE.SphereGeometry(dog?.285:girl?.182:.262,22,16),dog?M.skin:M.short);hp.scale.set(1,dog?.86:.72,.90);this.hip.add(hp);body.add(this.hip);
    const H=this.head=new THREE.Group();body.add(H);const adder=G=>(geo,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);G.add(o);return o};
    const add=adder(H);if(X)X(this,add,adder,M);else if(dog)this.corgi(add,adder,M);else if(girl)this.sora(add,adder,M);else this.boss(add,M);
    if(ch.kind==='octo'){this.torso.visible=this.hip.visible=false;for(const l of[...this.legs,...this.arms])for(const o of[l.th,l.sh,l.up,l.fo])if(o)o.o.visible=o.a.visible=o.b.visible=false;for(const l of this.legs)l.ft.visible=false;for(const a of this.arms)a.h.visible=false}
    this.setOutfit(this.out||OUTFITS[0]);if(this.crownOn)this.setCrown(true)}
  /* 링사장: 뿔테 안경, 짧은 머리, 입에 링 과자 */
  boss(add,M){
    const S=new THREE.SphereGeometry(1,28,22);
    {const g=new THREE.SphereGeometry(1,56,44),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k),w=1+.13*Math.exp(-Math.pow((y+.50)/.34,2))-.05*Math.exp(-Math.pow((y-.35)/.35,2));p.setX(k,p.getX(k)*.40*w);p.setZ(k,p.getZ(k)*.39*w+(p.getZ(k)>0?.02*Math.exp(-Math.pow((y+.45)/.35,2)):0));p.setY(k,y*(y<0?.43:.45))}g.computeVertexNormals();add(g,M.skin,0,.42,0)}   // 볼살 있는 얼굴
    add(S,M.skin,-.405,.38,-.01,.06,.105,.075);add(S,M.skin,.405,.38,-.01,.06,.105,.075);
    const cap=new THREE.SphereGeometry(1,64,30,0,Math.PI*2,0,Math.PI*.43);add(cap,M.hair,0,.450,-.022,.436,.482,.428,-.43);   // 짧은 머리
    for(const s of[-1,1]){add(S,M.hair,s*.372,.49,-.10,.055,.15,.19);add(S,M.white,s*.145,.405,.335,.078,.046,.045);add(S,M.black,s*.140,.402,.372,.033,.036,.02);
      add(new THREE.BoxGeometry(.17,.03,.04),M.hair,s*.150,.535,.352,1,1,1,-.15,s*.22,s*-.06);
      const f=new THREE.Shape();const w=.128,h=.088,r=.045;f.moveTo(-w+r,-h);f.lineTo(w-r,-h);f.quadraticCurveTo(w,-h,w,-h+r);f.lineTo(w,h-r);f.quadraticCurveTo(w,h,w-r,h);f.lineTo(-w+r,h);f.quadraticCurveTo(-w,h,-w,h-r);f.lineTo(-w,-h+r);f.quadraticCurveTo(-w,-h,-w+r,-h);
      const pts=f.getPoints(6).map(p=>V(p.x,p.y,0));pts.pop();add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true,'catmullrom',.2),44,.0135,6,true),M.black,s*.155,.405,.415,1,1,1,0,s*.20);
      const lens=add(new THREE.ShapeGeometry(f),new THREE.MeshStandardMaterial({color:'#cfe8ff',transparent:true,opacity:.16,roughness:.05,metalness:.3}),s*.155,.405,.414,1,1,1,0,s*.20);lens.renderOrder=3;
      add(new THREE.BoxGeometry(.012,.02,.40),M.black,s*.345,.425,.205,1,1,1,0,-s*.30)}
    add(new THREE.CylinderGeometry(.012,.012,.06,6),M.black,0,.425,.432,1,1,1,0,0,Math.PI/2);
    add(S,M.skin,0,.318,.400,.062,.052,.062);add(S,M.skin,-.045,.30,.372,.035,.03,.035);add(S,M.skin,.045,.30,.372,.035,.03,.035);
    add(S,M.black,0,.150,.350,.075,.062,.03);                                                           // 벌린 입
    this.snack=add(new THREE.TorusGeometry(.098,.044,10,22),M.ring,0,.148,.415,1,1,1);
    const rg=add(new THREE.TorusGeometry(.10,.018,6,20),M.lip,0,.150,.362,.86,.72,1);
  }
  /* 소라: 높이 묶은 머리, 링 과자 머리끈 */
  sora(add,adder,M){const S=new THREE.SphereGeometry(1,40,30);
    {const g=new THREE.SphereGeometry(1,56,44),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k),w=1+.05*Math.exp(-Math.pow((y+.35)/.30,2))-.16*Math.max(0,-y-.45);p.setX(k,p.getX(k)*.385*w);p.setZ(k,p.getZ(k)*.375*w);p.setY(k,y*(y<0?.44:.45))}g.computeVertexNormals();add(g,M.skin,0,.42,0)}
    add(S,M.skin,-.385,.37,-.01,.045,.08,.055);add(S,M.skin,.385,.37,-.01,.045,.08,.055);
    const cap=new THREE.SphereGeometry(1,64,34,0,Math.PI*2,0,Math.PI*.50);add(cap,M.hair,0,.445,-.035,.425,.475,.425,-.62);
    for(const s of[-1,1]){add(S,M.hair,s*.20,.665,.225,.225,.115,.175,.55,s*.25,s*-.50);add(S,M.hair,s*.375,.40,.075,.050,.200,.070,.05,0,s*.05);                 // 앞머리·옆머리
      add(S,M.white,s*.145,.375,.318,.070,.082,.050,0,s*.28);add(S,std('#5a3216',.35),s*.142,.370,.352,.047,.060,.022,0,s*.28);add(S,M.black,s*.141,.370,.366,.026,.036,.014,0,s*.28);add(S,std('#ffffff',.2,{emissive:'#ffffff'}),s*.141+.018,.397,.378,.013,.015,.008);
      add(new THREE.TorusGeometry(.076,.011,6,18,Math.PI*.86),M.black,s*.147,.383,.350,1,1.06,.7,0,s*.30,Math.PI*.07);add(S,M.black,s*.222,.424,.322,.026,.010,.010,0,s*.5,s*.55);                 // 속눈썹
      add(new THREE.CapsuleGeometry(.010,.070,3,8),M.hair,s*.150,.498,.333,1,1,1,-.25,s*.25,Math.PI/2-s*.12);add(S,std('#ff9a8d',.9,{transparent:true,opacity:.55}),s*.232,.268,.292,.052,.030,.018,0,s*.65)}
    add(S,M.skin,0,.300,.372,.026,.022,.026);
    add(new THREE.TorusGeometry(.066,.012,8,22,Math.PI),M.lip,0,.222,.352,1,1,.6,.12,0,Math.PI);add(S,std('#a8322f',.6),0,.212,.345,.052,.026,.020);add(S,M.white,0,.222,.356,.040,.009,.010);
    const tr=adder(this.torso);tr(new THREE.TorusGeometry(.082,.017,8,24),M.short,0,.302,0,1,.86,1,Math.PI/2);tr(new THREE.CylinderGeometry(.060,.070,.20,16),M.skin,0,.36,0);
    const T=new THREE.Group();T.position.set(0,.735,-.300);this.head.add(T);const ad=adder(T);ad(new THREE.TorusGeometry(.070,.030,10,22),M.ring,0,0,-.02,1,1,1,.9);
    const RN=13,CN=14,tg=new THREE.BufferGeometry(),ix=[];tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(RN*CN*3),3));tg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(RN*CN*3),3));for(let i=0;i<RN-1;i++)for(let j=0;j<CN;j++){const a=i*CN+j,b=i*CN+(j+1)%CN;ix.push(a,a+CN,b,b,a+CN,b+CN)}tg.setIndex(ix);const tm=new THREE.Mesh(tg,M.hair);tm.frustumCulled=false;T.add(tm);this.tail={g:tg,RN,CN}}
  /* 묶은 머리: 중심선을 매 프레임 휘어서 관을 다시 만든다 */
  wind(t,air){const{g,RN,CN}=this.tail,p=g.attributes.position.array,n=g.attributes.normal.array;let x=0,y=.01,z=-.03,k=0;const L=.066;
    for(let i=0;i<RN;i++){const u=i/(RN-1),a=.62-u*(1.75-.60*air)+Math.sin(t*4.4-u*4.2)*.26*u,b=.55*u+.30*air*u+Math.sin(t*3.3-u*3.6)*.32*u;            // a 위로 솟은 각도, b 옆으로 날리는 각도
      const ca=Math.cos(a),dx=-Math.sin(b)*ca,dy=Math.sin(a)*.9,dz=-Math.cos(b)*ca,dl=Math.hypot(dx,dy,dz);const R=.030+.088*Math.pow(Math.sin(Math.PI*Math.min(1,.10+u*.90)),.72)*(1-.25*u)*(u>.999?0:1)-(u>.999?.029:0);
      const T=V(dx/dl,dy/dl,dz/dl),S=V(Math.cos(b),0,-Math.sin(b)).normalize(),N=S.clone().cross(T).normalize();
      for(let j=0;j<CN;j++){const q=j/CN*6.2832,c=Math.cos(q),s=Math.sin(q),nx=S.x*c+N.x*s,ny=S.y*c+N.y*s,nz=S.z*c+N.z*s;p[k]=x+nx*R;p[k+1]=y+ny*R;p[k+2]=z+nz*R;const e=Math.pow(u,5);n[k]=nx*(1-e)+T.x*e;n[k+1]=ny*(1-e)+T.y*e;n[k+2]=nz*(1-e)+T.z*e;k+=3}
      x+=T.x*L;y+=T.y*L;z+=T.z*L}
    g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}
  /* 식빵이: 큰 귀, 흰 주둥이, 구명조끼, 짧은 다리 */
  corgi(add,adder,M){const S=new THREE.SphereGeometry(1,40,30);const tan=M.skin,wh=M.fur;
    add(S,tan,0,.360,0,.390,.345,.350);add(S,wh,0,.505,.165,.072,.215,.200,-.12);add(S,wh,0,.235,.095,.330,.215,.265);for(const s of[-1,1])add(S,wh,s*.225,.255,.120,.165,.165,.180);
    add(S,wh,0,.268,.335,.150,.112,.165);add(S,wh,0,.225,.300,.125,.090,.150);add(S,M.black,0,.322,.488,.052,.038,.032);
    add(S,std('#7d2b2b',.7),0,.180,.375,.078,.046,.070);const tg=new THREE.Group();tg.position.set(.018,.176,.425);this.head.add(tg);adder(tg)(S,M.pink,0,-.048,.018,.048,.074,.020,-.30);this.tongue=tg;
    for(const s of[-1,1]){add(S,M.black,s*.158,.420,.302,.040,.050,.026,0,s*.45);add(S,std('#ffffff',.2,{emissive:'#ffffff'}),s*.158+.014,.440,.326,.012,.014,.008);add(S,wh,s*.150,.512,.268,.036,.022,.022,0,s*.4,s*.25);
      const e=new THREE.Group();e.position.set(s*.225,.590,-.030);e.rotation.set(-.06,s*-.10,s*-.27);this.head.add(e);const a=adder(e);const ear=(w,h,d)=>{const g=new THREE.SphereGeometry(1,28,22),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=(p.getY(k)+1)/2,q=Math.pow(1-y,.62)*1.02+.02;p.setX(k,p.getX(k)*w*(.35+.65*q)*(y>.02?1:.9));p.setZ(k,p.getZ(k)*d*(.4+.6*q));p.setY(k,y*h)}g.computeVertexNormals();return g};a(ear(.155,.40,.070),tan,0,-.06,0);a(ear(.095,.30,.040),M.pink,0,-.02,.040);this.wag.push([e,s])}
    const t=adder(this.torso);t(S,wh,0,-.02,.105,.215,.275,.170);const vp=[[.285,-.16],[.330,-.145],[.340,-.03],[.325,.10],[.290,.215],[.235,.262],[.200,.262]];
    const v=new THREE.Mesh(new THREE.LatheGeometry(vp.map(q=>new THREE.Vector2(...q)),30),M.top);v.scale.z=.90;v.material.side=2;this.torso.add(v);t(new THREE.TorusGeometry(.334,.017,8,40),M.acc=std('#e23b4e',.6),0,-.045,0,1.015,.915,1,Math.PI/2);t(new THREE.TorusGeometry(.318,.017,8,40),M.acc,0,.115,0,1.0,.90,1,Math.PI/2);t(new THREE.BoxGeometry(.075,.055,.03),M.black,0,-.045,.312);t(new THREE.BoxGeometry(.075,.055,.03),M.black,0,.115,.298);
    const hh=adder(this.hip);for(const s of[-1,1])hh(S,wh,s*.115,-.055,-.150,.140,.135,.120);const tl=new THREE.Group();tl.position.set(0,.115,-.235);this.hip.add(tl);adder(tl)(S,tan,0,.045,-.035,.062,.090,.062,-.5);adder(tl)(S,wh,0,.105,-.070,.042,.048,.042);this.stub=tl}
  foot(p,k=1){const f=new THREE.Group();const a=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),this.M.shoe);a.scale.set(.10*k,.085*k,.185*k);a.position.set(0,.06,.05);const s=new THREE.Mesh(new THREE.SphereGeometry(1,20,10),this.M.sole);s.scale.set(.106*k,.035,.19*k);s.position.set(0,.015,.05);f.add(a,s);p.add(f);return f}
  hand(p,k=1){const h=new THREE.Group(),m=this.M.skin,add=(g,x,y,z,sx,sy,sz,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x*k,y*k,z*k);o.scale.set(sx*k,sy*k,sz*k);o.rotation.z=rz;h.add(o)};const S=new THREE.SphereGeometry(1,14,12),F=new THREE.CapsuleGeometry(.019,.055,3,8);
    add(S,0,.035,0,.066,.072,.040);for(let i=0;i<4;i++)add(F,(i-1.5)*.034,.118-Math.abs(i-1.4)*.010,0,1,1,1,-(i-1.5)*.16);add(F,.078,.045,.004,1.1,.95,1.1,-.85);p.add(h);return h}
  paw(p,k=1,hand=0){const h=new THREE.Group(),S=new THREE.SphereGeometry(1,18,14),add=(m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(S,m);o.position.set(x*k,y*k,z*k);o.scale.set(sx*k,sy*k,sz*k);h.add(o)};const w=this.M.fur,q=this.M.pink;
    if(hand){add(w,0,.045,0,.092,.092,.070);for(let i=-1;i<2;i++)add(w,i*.052,.118-Math.abs(i)*.018,.004,.034,.038,.036);add(q,0,.045,.058,.040,.034,.018);for(let i=-1;i<2;i++)add(q,i*.046,.108-Math.abs(i)*.016,.030,.016,.018,.014)}
    else{add(w,0,.045,.045,.092,.060,.125);for(let i=-1;i<2;i++)add(w,i*.052,.040,.150-Math.abs(i)*.018,.036,.040,.040)}p.add(h);return h}
  fpv(on){if(this.isF===on||this.lite)return;this.isF=on;if(this.ch.kind==='octo'){this.head.visible=!on;return}this.head.visible=this.torso.visible=this.hip.visible=!on;const a=this.arms[0];for(const o of[a.up.o,a.up.a,a.up.b,a.fo.o,a.fo.a,a.fo.b,a.h])o.visible=!on;const f=this.arms[1],[u,w]=this.armM,T=this.M.top;for(const o of[f.up.o,f.up.a,f.up.b])o.material=on?T:u;for(const o of[f.fo.o,f.fo.a,f.fo.b])o.material=on&&this.ch.kind!=='dog'?T:w}
  /* 경쟁자용: 부위마다 색을 칠한 한 덩어리로 합쳐서 그리는 횟수를 줄인다 (약 90 → 16번) */
  bake(){if(this.lite)return;const mat=Rider.LM||(Rider.LM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,onBeforeCompile:s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*vec3(.17,.14,.12);')}}));
    const join=(root,list,base)=>{root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(base||root.matrixWorld).invert(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=V(0,0,0),P=[],N=[],C=[],I=[];for(const o of list){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal;if(!n)continue;m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);const c=o.material.color,e=o.material.emissive||c,k0=P.length/3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(Math.min(1,c.r+e.r*.5),Math.min(1,c.g+e.g*.5),Math.min(1,c.b+e.b*.5))}if(g.index)for(let i=0;i<g.index.count;i++)I.push(k0+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(k0+i)}
      const g=new THREE.BufferGeometry();g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return new THREE.Mesh(g,mat)};
    const ms=r=>{const a=[];r.traverse(o=>{if(o.isMesh&&!o.material.transparent)a.push(o)});return a};this.pose.c=.35;this.update(.001);
    if(this.ten)for(const [g] of this.ten){const j=join(g,ms(g));g.clear();g.add(j);j.userData.keep=1}
    for(const G of[this.head,this.torso,this.hip,...this.legs.map(l=>l.ft),...this.arms.map(a=>a.h)]){const keep=G===this.head&&this.ten?this.ten.map(t=>t[0]):[];keep.forEach(k=>G.remove(k));const j=join(G,ms(G));G.clear();G.add(j,...keep)}
    for(const l of[...this.legs,...this.arms])for(const k of['th','sh','up','fo']){const s=l[k];if(!s)continue;if(!s.o.visible){this.body.remove(s.o,s.a,s.b);l[k]={L:1,o:new THREE.Object3D()};continue}const base=new THREE.Matrix4().compose(s.a.position,s.o.quaternion,V(1,1,1));s.o.updateMatrix();for(const o of[s.o,s.a,s.b]){o.updateMatrix();o.matrixWorld.copy(o.matrix)}
      const keepU=[s.o,s.a,s.b],inv=base;const P=join({updateMatrixWorld(){},matrixWorld:base},keepU,inv);this.body.remove(...keepU);this.body.add(P);l[k]={L:1,o:P}}
    this.crown=null;this.lite=true;return this}
  setCrown(on){this.crownOn=on;if(this.crown){this.head.remove(this.crown);this.crown=null}if(!on)return;const c=this.crown=new THREE.Group(),g=std('#ffc93a',.22,{metalness:.65,emissive:'#6a3d00'}),y=this.ch.cy;
    const add=(geo,m,x,yy,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,yy,z);c.add(o)};add(new THREE.CylinderGeometry(.215,.195,.11,28,1,true),Object.assign(g,{side:2}),0,.05,0);add(new THREE.TorusGeometry(.198,.018,8,30),g,0,0,0);c.children[1].rotation.x=Math.PI/2;
    for(let i=0;i<7;i++){const a=i/7*6.2832;add(new THREE.ConeGeometry(.055,.13,4),g,Math.sin(a)*.208,.155,Math.cos(a)*.208);add(new THREE.SphereGeometry(.026,10,8),std(['#ff3b57','#35c7ff','#7dff8a'][i%3],.2),Math.sin(a)*.212,.05,Math.cos(a)*.212);add(new THREE.SphereGeometry(.024,8,6),g,Math.sin(a)*.21,.225,Math.cos(a)*.21)}
    c.position.set(0,y,-.02);c.rotation.x=-.10;this.head.add(c)}
  makeBoard(){const L=2.05,W=.52,n=26,m=8,p=[],uv=[],ix=[];const half=t=>W/2*Math.pow(Math.max(0,1-Math.pow(Math.abs(t*2-1-.04),2.5+(t<.5?1.2:0))),.62);
    for(const side of[1,-1]){const b=p.length/3;for(let i=0;i<=n;i++){const t=i/n,x=(t-.5)*L,w=half(t),rk=.20*Math.pow(Math.max(0,t-.45)/.55,2.6)+.05*Math.pow(Math.max(0,.3-t)/.3,2);for(let j=0;j<=m;j++){const s=j/m*2-1,e=Math.sqrt(Math.max(0,1-s*s));p.push(x,rk+(side>0?.028+.030*e:.028-.026*e),s*w);uv.push(t,s*.5+.5)}}
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=b+i*(m+1)+j;side>0?ix.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1):ix.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const o=new THREE.Group();o.add(new THREE.Mesh(g,this.boardMat));
    const fin=new THREE.Shape();fin.moveTo(0,0);fin.lineTo(.16,0);fin.quadraticCurveTo(.05,-.08,.0,-.17);fin.quadraticCurveTo(-.03,-.06,0,0);for(const z of[-.13,0,.13]){const f=new THREE.Mesh(new THREE.ShapeGeometry(fin),new THREE.MeshStandardMaterial({color:'#222',side:2}));f.position.set(-.86,.02,z);o.add(f)}return o}
  setBoard(b){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');const[a,d,e]=b.c;x.fillStyle=a;x.fillRect(0,0,256,64);
    if(b.id==='b4'){x.fillStyle=d;for(let i=0;i<11;i++){x.beginPath();x.moveTo(i*24,0);x.lineTo(i*24+13,0);x.lineTo(i*24+2,30);x.fill();x.beginPath();x.moveTo(i*24+12,64);x.lineTo(i*24+25,64);x.lineTo(i*24+13,36);x.fill()}}
    else if(b.id==='gold'){const g=x.createLinearGradient(0,0,256,64);[[0,e],[.25,a],[.5,d],[.75,a],[1,e]].forEach(k=>g.addColorStop(...k));x.fillStyle=g;x.fillRect(0,0,256,64);x.strokeStyle=e;x.lineWidth=3;x.strokeRect(8,8,240,48)}
    else if(b.id.startsWith('q_')){for(let i=0;i<22;i++){x.fillStyle=i%2?d:a;x.beginPath();x.moveTo(150,32);x.arc(150,32,200,i*.2856,(i+1)*.2856);x.fill()}x.fillStyle=e;x.beginPath();x.arc(150,32,19,0,7);x.fill();x.fillStyle=a;x.beginPath();x.moveTo(139,40);x.lineTo(139,26);x.lineTo(145,33);x.lineTo(150,22);x.lineTo(155,33);x.lineTo(161,26);x.lineTo(161,40);x.fill();x.fillStyle=e;x.fillRect(0,0,14,64);x.fillRect(236,0,8,64)}
    else if(b.id==='b2'){x.fillStyle=d;x.beginPath();x.moveTo(40,20);x.lineTo(150,8);x.lineTo(135,30);x.lineTo(235,24);x.lineTo(110,56);x.lineTo(126,36);x.fill();x.fillStyle=e;x.fillRect(0,0,24,64)}
    else if(b.id==='b5'){const g=x.createLinearGradient(0,0,256,64);g.addColorStop(0,e);g.addColorStop(.5,a);g.addColorStop(1,d);x.fillStyle=g;x.fillRect(0,0,256,64);x.fillStyle=d;for(let i=0;i<256;i+=3)x.fillRect(i,32+Math.sin(i*.06)*13,3,3)}
    else{x.fillStyle=d;x.fillRect(178,0,24,64);x.fillStyle=e;x.fillRect(206,0,10,64);x.fillStyle=e;x.fillRect(0,29,256,5);x.fillStyle=d;x.beginPath();x.arc(92,32,15,0,7);x.fill()}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(this.boardMat.map)this.boardMat.map.dispose();this.boardMat.map=t;this.boardMat.needsUpdate=true}
  setOutfit(o){this.out=o;if(o.id==='o0')o={...o,...this.ch.def};this.M.top.color.set(o.top);if(this.M.acc)this.M.acc.color.set(o.short);this.M.short.color.set(o.short);this.M.shoe.color.set(o.shoe);
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,128);for(let i=0;i<420;i++){x.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'120,150,210'},${.25+Math.random()*.6})`;x.fillRect(Math.random()*128,Math.random()*128,2,2)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.repeat.set(3,2);t.colorSpace=THREE.SRGBColorSpace;this.M.top.map=t;this.M.top.emissive.set(o.top).multiplyScalar(.10);this.M.top.needsUpdate=true}
  lim(s,a,b){if(s.L){s.o.position.copy(a);s.o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return}const d=b.clone().sub(a),l=d.length();s.o.position.copy(a).addScaledVector(d,.5);s.o.scale.y=l;s.o.quaternion.setFromUnitVectors(V(0,1,0),d.multiplyScalar(1/Math.max(l,1e-4)));s.a.position.copy(a);s.b.position.copy(b)}
  ik(a,b,l1,l2,pole){const d=b.clone().sub(a);let L=d.length();const m=(l1+l2)*.995;if(L>m){d.multiplyScalar(m/L);L=m;b.copy(a).add(d)}const u=d.clone().multiplyScalar(1/L);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));const p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return a.clone().addScaledVector(u,x).addScaledVector(p,h)}
  /* 로컬 축: +x 앞, +y 위, +z 파도 아래쪽(카메라 쪽) */
  update(dt){this.t+=dt;const P=this.pose,t=this.t,K=this.rig;const c=P.c+.03*Math.sin(t*6),ln=P.lean,q=K.rx;
    const hipY=K.hip-K.cr*c-P.air*.04,hz=-.02-ln*.10;const hip=V(-.06,hipY,hz-.10*c),chest=V(.03+.13*c,hipY+K.tl-.05*c,hz+.06+.10*c-ln*.10);
    const feet=[V(-K.fx,.075,.0),V(K.fx,.085,.0)];
    if(P.wipe){feet[0].set(-.35+Math.sin(t*13)*.2,.2,.25);feet[1].set(.35,.25+Math.cos(t*11)*.2,-.2)}
    this.hip.position.copy(hip);const up=chest.clone().sub(hip).normalize();this.torso.position.copy(hip).lerp(chest,.52);this.torso.quaternion.setFromUnitVectors(V(0,1,0),up);
    for(let i=0;i<2;i++){const s=i?1:-1,h=hip.clone().add(V(s*(K.sx*.56),-.03,0));const k=this.ik(h,feet[i].clone().add(V(0,.10,0)),K.leg,K.leg,V(s*.75,.1,1));this.lim(this.legs[i].th,h,k);this.lim(this.legs[i].sh,k,feet[i].clone().add(V(0,.10,-.02)));this.legs[i].ft.position.copy(feet[i]);this.legs[i].ft.rotation.y=s*.25}
    const w=Math.sin(t*3.1)*.05;const sh=[chest.clone().add(V(-K.sx,K.sy,0)),chest.clone().add(V(K.sx,K.sy,0))];
    let hb=V(-.80*q,chest.y+.10+w-ln*.18+.12*P.arm,.20+ln*.25),hf=V(.82*q+.03,chest.y+.02-w+ln*.14,.30-ln*.20);
    if(P.tuck>0){hf.lerp(V(.72*q+.03,chest.y-.02,.38),P.tuck);hb.lerp(V(-.52*q,chest.y+.16,-.55*q),P.tuck)}          // 튜브 안: 뒷손으로 벽 만지기
    if(P.air>0){hf.lerp(V(.78*q+.03,chest.y+.38,.25),P.air);hb.lerp(V(-.82*q,chest.y+.42,.20),P.air)}
    if(P.grab>0){hb.lerp(V(-.10,.12,.24),P.grab)}
    if(P.wipe){hb.set(-.6+Math.sin(t*15)*.2,chest.y+.4,.3);hf.set(.6,chest.y+.4+Math.sin(t*17)*.2,-.2)}
    let al=K.arm;if(this.isF&&!P.wipe){al=.62;sh[1].set(-.66,1.32,.48);hf.set(.42+.12*P.tuck,1.50+.10*w+ln*.10+.22*P.air,.34-ln*.16)}                 // 1인칭: 팔이 화면 아래에서 뻗어 나오게
    [hb,hf].forEach((h,i)=>{const e=this.ik(sh[i],h,al,al,V(i?.2:-.2,-1,-.25));this.lim(this.arms[i].up,sh[i],e);this.lim(this.arms[i].fo,e,h);const H=this.arms[i].h;H.position.copy(h);H.quaternion.setFromUnitVectors(V(0,1,0),h.clone().sub(e).normalize())});
    this.head.position.copy(chest).add(V(.02,K.hy,.03));this.head.rotation.set(.10*c-ln*.12,.12+P.look,ln*.10-.04);this.head.scale.setScalar(K.hs);
    if(this.stub)this.stub.rotation.y=Math.sin(t*(this.ch.id==='rex'?4:16))*(this.ch.id==='rex'?.30:.55);if(this.ten)for(const [g,i,dn] of this.ten){g.rotation.z=dn?Math.sin(t*2+i)*.03:Math.sin(t*3.1+i*1.7)*.22+.10+P.air*.25;g.rotation.y=-(i/8*6.283+.39)+(dn?0:Math.sin(t*2.3+i*2.1)*.20)}
    if(this.lite)return;
    if(this.ch.id==='me'){this.snack.rotation.z=t*1.2;this.snack.position.z=.415+Math.max(0,Math.sin(t*9))*.012}
    if(this.ch.id==='sora')this.wind(t,P.air);       // 바람에 날리는 머리
    if(this.ch.id==='corgi'){this.wag.forEach(([e,s])=>{e.rotation.z=s*(-.27-.10*P.air-.05*Math.sin(t*7+s))});this.tongue.rotation.set(Math.sin(t*9)*.16-.05,0,-.22+Math.sin(t*6)*.18)}}
}
