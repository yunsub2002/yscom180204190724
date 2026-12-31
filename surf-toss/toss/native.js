// 앱인토스 ↔ 게임 다리: 저장, 진동, 순위표, 공유, 뒤로가기, 종료
import { Device, File, Game, graniteEvent, Screen, Share, Storage } from '@apps-in-toss/web-framework';
export const APP = 'bigwave-surf';
export const inApp = true, BOOT = window.__BW || {};
const run = f => { try { Promise.resolve(f()).catch(() => {}); } catch (e) { /* 토스 앱 밖 */ } };
const HAP = { light: 'tickWeak', select: 'tickWeak', soft: 'softMedium', rigid: 'tap', medium: 'basicMedium', heavy: 'wiggle', success: 'success', warning: 'error' };
let best = 0;
export function send(o) {
  if (o.t === 'save') run(() => Storage.setItem(BOOT.key || 'bigwave-surf-v1', o.v || ''));
  if (o.t === 'keep') run(() => Storage.setItem((BOOT.key || 'bigwave-surf-v1') + ':' + o.k, o.v || ''));   // 직접 저장한 기록, 바꾸기 전 기록
  if (o.t === 'haptic') run(() => Device.triggerHaptic({ type: HAP[o.k] || 'tap' }));
  // 순위표는 미니앱에 하나: 도전 총점만 올린다 (판이 끝난 뒤, 기록이 올랐을 때)
  if (o.t === 'score' && o.id === 'bw.total' && o.v > best) { best = o.v; run(() => Game.setLeaderboardScore({ score: String(Math.round(o.v)) })); }
  if (o.t === 'board') run(() => Game.openLeaderboard());
}
export const H = { on: true };
const KIND = { ring: 'light', tick: 'select', pump: 'soft', air: 'medium', land: 'rigid', trick: 'medium', tube: 'soft', fever: 'success', power: 'success', buy: 'success', star: 'success', no: 'warning', wipe: 'heavy', woof: 'rigid' };
let last = 0;
export function haptic(n) { if (!H.on) return; const k = KIND[n]; if (!k) return; const t = performance.now(); if (k === 'light' && t - last < 90) return; last = t; send({ t: 'haptic', k }); }
/* 점수 카드는 기기에 저장 */
export async function share(canvas) {
  await File.saveBase64({ data: canvas.toDataURL('image/jpeg', .92).split(',')[1], fileName: '빅웨이브_점수.jpg', mimeType: 'image/jpeg' });
  return 'saved';
}
/* 친구 도전장: 토스 앱에서 열리는 링크 */
export async function shareText(text, query = '') {
  try {
    const link = await Share.createLink({ path: `intoss://${APP}${query}` });
    await Share.sendMessage({ message: `${text}\n${link}` });
    return 'ok';
  } catch (e) { return 'no'; }
}
export const onBack = f => { try { graniteEvent.addEventListener('backEvent', { onEvent: f, onError() {} }); } catch (e) { /* 토스 앱 밖 */ } };
export const orient = type => run(() => Screen.setOrientation({ type }));
export async function quit() { try { await Screen.setOrientation({ type: 'portrait' }); } catch (e) { /* 무시 */ } run(() => Screen.close()); }
