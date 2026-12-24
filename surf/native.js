// 앱(아이폰) ↔ 웹 다리: 앱에서는 진동·게임센터·공유·저장을 아이폰 기능으로, 웹에서는 가능한 것만
const W=window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.bw;
export const inApp=!!W, BOOT=window.__BW||{};
export const send=o=>{try{W&&W.postMessage(o)}catch(e){}};
export const H={on:true};
const KIND={ring:'light',tick:'select',pump:'soft',air:'medium',land:'rigid',trick:'medium',tube:'soft',fever:'success',power:'success',buy:'success',star:'success',no:'warning',wipe:'heavy',woof:'rigid'};
let last=0;export function haptic(n){if(!H.on)return;const k=KIND[n];if(!k)return;const t=performance.now();if(k==='light'&&t-last<70)return;last=t;
  if(inApp)send({t:'haptic',k});else if(navigator.vibrate)try{navigator.vibrate(k==='heavy'?160:k==='medium'||k==='rigid'?24:k==='success'?[18,40,18]:8)}catch(e){}}
export async function share(canvas,text){
  if(inApp){send({t:'share',text,img:canvas.toDataURL('image/jpeg',.92)});return 'ok'}
  const b=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.92));const f=new File([b],'bigwave.jpg',{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text});return 'ok'}catch(e){if(e.name==='AbortError')return 'ok'}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='빅웨이브_점수.jpg';a.click();return 'saved'}

export async function shareText(text,url){
  if(inApp){send({t:'share',text:text+' '+url});return 'ok'}
  if(navigator.share){try{await navigator.share({text,url});return 'ok'}catch(e){if(e.name==='AbortError')return 'ok'}}
  try{await navigator.clipboard.writeText(text+' '+url);return 'copied'}catch(e){const t=document.createElement('textarea');t.value=text+' '+url;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();return ok?'copied':'no'}}
