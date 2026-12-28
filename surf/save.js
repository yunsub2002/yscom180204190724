// 기록 백업: 저장 자리 두 개(직접 저장 · 바꾸기 전 기록)와 다른 기기로 옮기는 백업 코드
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const sum=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}h>>>=0;let o='';for(let i=0;i<5;i++){o+=AB[h&63];h>>>=6}return o};
/* 글자 줄이기(LZW): 카카오톡이나 메모에 한 번에 붙여 넣을 수 있는 길이로 */
function squeeze(t){const D=new Map();for(let i=0;i<256;i++)D.set(String.fromCharCode(i),i);let w='',out='',b=0,n=0;const put=c=>{const L=Math.max(9,Math.ceil(Math.log2(D.size+1)));b=b*2**L+c;n+=L;while(n>=6){n-=6;const k=Math.floor(b/2**n);out+=AB[k];b-=k*2**n}};
  for(const c of t){const k=w+c;if(D.has(k))w=k;else{put(D.get(w));D.set(k,D.size);w=c}}if(w)put(D.get(w));if(n)out+=AB[b*2**(6-n)];return out}
function expand(s){const D=[];for(let i=0;i<256;i++)D.push(String.fromCharCode(i));let b=0,n=0,p=0,w='',out='';for(;;){const L=Math.max(9,Math.ceil(Math.log2(D.length+(w?2:1))));while(n<L){if(p>=s.length)return out;const k=AB.indexOf(s[p++]);if(k<0)throw 0;b=b*64+k;n+=6}n-=L;const c=Math.floor(b/2**n);b-=c*2**n;const e=c<D.length?D[c]:c===D.length&&w?w+w[0]:null;if(e===null)throw 0;out+=e;if(w)D.push(w+e[0]);w=e;if(out.length>200000)throw 0}}
export const pack=o=>{const b=squeeze(unescape(encodeURIComponent(JSON.stringify(o))));return`BWS1.${b}.${sum(b)}`};
/* 남이 준 코드일 수도 있으니 짧은 글자·숫자·참거짓만 남긴다 */
function clean(v,d=0){if(v===null||typeof v==='boolean')return v;if(typeof v==='number')return Number.isFinite(v)?v:0;if(typeof v==='string')return/^[\w.\-]{0,40}$/.test(v)?v:'';if(d>6||typeof v!=='object')return null;if(Array.isArray(v))return v.slice(0,200).map(x=>clean(x,d+1));const o={};for(const k of Object.keys(v).slice(0,400))if(/^[\w.\-]{1,40}$/.test(k)&&!/^(__proto__|constructor|prototype)$/.test(k))o[k]=clean(v[k],d+1);return o}
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),nums=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
/* 모양이 어긋난 칸은 버려서, 불러온 뒤 게임이 멈추지 않게 한다 */
export function tidy(raw,known){const o=clean(raw);if(!obj(o)||!Number.isFinite(o.rings)||!Array.isArray(o.maps))return null;const list=(k,ok,df)=>{o[k]=(Array.isArray(o[k])?o[k]:[]).filter((x,i,a)=>ok.includes(x)&&a.indexOf(x)===i);if(!o[k].includes(df))o[k].unshift(df)};
  list('maps',known.maps,'hawaii');list('boards',known.boards,'b0');list('outs',known.outs,'o0');if(!o.maps.includes(o.map))o.map='hawaii';if(!o.boards.includes(o.board))o.board='b0';if(!o.outs.includes(o.out))o.out='o0';if(!known.chars.includes(o.char))o.char='me';if(!known.modes.includes(o.mode))delete o.mode;
  for(const k of['rings','xp','shield','streak'])o[k]=Math.max(0,Math.min(1e9,Math.round(+o[k]||0)));for(const k of['stars','best','ach'])if(!obj(o[k]))o[k]={};for(const k in o.stars)if(!Array.isArray(o.stars[k])||!known.maps.includes(k))delete o.stars[k];
  if(!obj(o.stg))o.stg={};for(const k in o.stg){const s=o.stg[k];if(!known.maps.includes(k)||!obj(s)||!Number.isFinite(s.c)||!nums(s.m,5)||!nums(s.s,5))delete o.stg[k]}
  if(!obj(o.sum)||!Number.isFinite(o.sum.rings)||!Number.isFinite(o.sum.runs))delete o.sum;
  const c=o.cup;if(c!==undefined){if(!obj(c))delete o.cup;else{for(const k of['w','b']){if(!obj(c[k]))c[k]={};for(const i in c[k])if(!/^[0-4]$/.test(i)||!nums(c[k][i],3))delete c[k][i]}c.un=(Array.isArray(c.un)?c.un:[]).filter(x=>known.chars.includes(x));c.c=[0,1,2,3,4].includes(c.c)?c.c:0;c.d=[0,1,2].includes(c.d)?c.d:0;
    const r=c.run;if(r!==null&&!(obj(r)&&[0,1,2,3,4].includes(r.c)&&[0,1,2].includes(r.d)&&[0,1,2].includes(r.r)&&Array.isArray(r.ids)&&r.ids.length&&r.ids.every(x=>known.chars.includes(x))&&obj(r.pts)&&['P',...r.ids].every(x=>Number.isFinite(r.pts[x]))&&Array.isArray(r.pl)))c.run=null}}
  return o}
export function unpack(text,known){const t=String(text||'').replace(/\s+/g,''),m=t.match(/BWS1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{5})/);if(!m)return{err:/BWS1/.test(t)?'코드가 중간에 잘렸어요. 처음부터 끝까지 다시 복사해 주세요':'백업 코드가 아니에요. BWS1로 시작하는 글자를 넣어 주세요'};if(sum(m[1])!==m[2])return{err:'코드가 조금 달라졌어요. 전체를 다시 복사해 주세요'};
  try{const o=tidy(JSON.parse(decodeURIComponent(escape(expand(m[1])))),known);return o?{o}:{err:'읽을 수 없는 코드예요'}}catch(e){return{err:'읽을 수 없는 코드예요'}}}
export async function copy(t,box){try{await navigator.clipboard.writeText(t);return true}catch(e){try{box.focus();box.select();box.setSelectionRange(0,t.length);return document.execCommand('copy')}catch(x){return false}}}
