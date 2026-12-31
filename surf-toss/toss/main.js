// 앱인토스 시작: 사용자 식별키와 저장된 기록을 먼저 불러온 뒤 게임을 켠다
import { Environment, SafeArea, Screen, Storage, User } from '@apps-in-toss/web-framework';
const KEY = 'bigwave-surf-v1';
const within = (p, ms, d = null) => Promise.race([Promise.resolve().then(p).catch(() => d), new Promise(r => setTimeout(() => r(d), ms))]);
const root = document.documentElement;
function inset(i) {
  if (!i) return;
  for (const k of ['top', 'bottom', 'left', 'right']) root.style.setProperty('--in-' + k, (Number(i[k]) || 0) + 'px');
}
try { inset(SafeArea.get()); SafeArea.subscribe({ onEvent: inset }); } catch (e) { /* 일반 브라우저 */ }
const BW = (window.__BW = { save: '', query: '', key: KEY });
try { BW.query = String(Environment.initialURL || ''); } catch (e) { /* 일반 브라우저 */ }
(async () => {
  // 1) 식별키: 화면에 아무것도 띄우지 않는 익명 키
  const u = await within(() => User.getAnonymousKey(), 2500);
  const local = await within(() => Storage.getItem(KEY), 1500);
  if (u && u.type === 'HASH' && u.hash) {
    BW.key = KEY + ':' + u.hash;
    BW.save = (await within(() => Storage.getItem(BW.key), 1500)) || local || '';
  } else BW.save = local || '';
  BW.keep = {};
  await Promise.all(['slot', 'old'].map(async k => { BW.keep[k] = (await within(() => Storage.getItem(BW.key + ':' + k), 1500)) || ''; }));
  within(() => Screen.setIosSwipeBack({ isEnabled: false }), 1000);
  within(() => Screen.setAwakeMode({ enabled: true }), 1000);
  await import('./game.js');
})();
