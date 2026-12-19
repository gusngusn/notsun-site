/* 낯선 — 손님 폰 '내 캐릭터로 매장 걸어 다니기' (2026-12-19 사장님)
   screen.html?me=손님번호 로 열렸을 때만 켜짐(손님 앱 index.html 안에 띄움).
   · 내 캐릭터는 폰 안에서만 걸어 다님(파이어베이스에 아무것도 안 씀, 매장 스크린은 그대로 자리에 앉아 있음)
   · 처음엔 매장 전체가 보임 → 왼쪽 아래 동그라미를 밀면 내 캐릭터가 일어나 걷고 카메라가 따라감
   · 화면을 밀면 둘러보기, 두 손가락 = 가까이/멀리, '🍸 메뉴판' 단추 = 손님 앱 메뉴판(부모 창에 알림)
   · 12월 19일 사장님 시험 뒤: 키오스크 빼고 메뉴판 단추만, 첫 화면은 매장 전체 */
(function () {
  if (typeof PHONE === 'undefined' || !PHONE) return;
  // 12-19 사장님 "매장 자체를 넓게": 폰에서만 매장 바닥·벽·테이블 길이를 WIDE배로 넓히고 의자·병·조명·캐릭터 같은 물건은 원래 크기로 둠
  //  (장면 전체를 가로·세로로 WIDE배 늘리고 작은 물건만 되돌림 → 자리 번호·충돌·고양이 길은 원래 좌표 그대로) · ?narrow 로 끔
  const WIDE = /[?&]narrow\b/.test(location.search) ? 1 : 1.45; window.WIDE = WIDE;
  const SP = 1.7;                       // 걷는 빠르기(m/초)
  const post = m => { try { parent.postMessage(Object.assign({ ns: 1 }, m), location.origin); } catch (e) {} };

  // ---------- 화면 단추 ----------
  const st = document.createElement('style');
  st.textContent = `
  #pui{position:fixed;inset:0;pointer-events:none;z-index:8;font-family:"Do Hyeon",system-ui,sans-serif}
  #joy{position:absolute;left:22px;bottom:calc(26px + env(safe-area-inset-bottom));width:124px;height:124px;border-radius:50%;background:radial-gradient(circle,#ffffff14,#ffffff08);border:2px solid #ffffff38;pointer-events:auto;touch-action:none}
  #joy i{position:absolute;left:37px;top:37px;width:50px;height:50px;border-radius:50%;background:#ffb27acc;box-shadow:0 0 18px #ffb27a88;transition:transform .08s}
  #pbtns{position:absolute;right:12px;bottom:calc(28px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;align-items:center}
  #pui #pbtns button{width:58px;height:58px;border-radius:50%;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:#1a1214d9;border:1px solid #ffffff26;box-shadow:0 4px 12px #0007}
  #pui #pbtns button b{font-size:23px;font-weight:400;line-height:1} #pui #pbtns button span{font-size:12px;line-height:1;opacity:.9}
  #pui #pbtns button.hot{background:#ffb27a;color:#1b0d0d;border-color:#ffb27a}
  #pctx{position:absolute;left:156px;right:80px;bottom:calc(30px + env(safe-area-inset-bottom));display:flex;flex-direction:column-reverse;gap:8px;align-items:center}
  #pui #pctx button{border-radius:999px;padding:10px 14px;font-size:16px;line-height:1.15;max-width:100%}
  #pui button{pointer-events:auto;font:18px "Do Hyeon",sans-serif;border:0;border-radius:14px;padding:12px 16px;background:#1e1416e6;color:#f6eee6;border:1px solid #3a2a2b;box-shadow:0 4px 14px #0008}
  #pui button.hot{background:#ffb27a;color:#1b0d0d;border-color:#ffb27a}
  #pemo{position:absolute;right:80px;bottom:calc(150px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(3,64px);gap:8px;background:#140c0de6;border:1px solid #3a2a2b;border-radius:18px;padding:10px;box-shadow:0 6px 20px #000a}
  #pemo[hidden]{display:none}
  #pui button.near{background:#2a1a3a;border-color:#8a6aff;color:#fff;animation:pnb 1.6s ease-in-out infinite}@keyframes pnb{50%{box-shadow:0 0 0 6px #8a6aff44}}
  #pemo .ttl{grid-column:1/-1;color:#e8d8cc;font-size:15px;text-align:center;padding:2px 0 4px}
  #pflash{position:absolute;inset:0;background:#fff;opacity:0;transition:opacity .5s;pointer-events:none}
  #pui #pemo button{padding:6px 0;border-radius:12px;font-size:13px;display:grid;justify-items:center;gap:2px;background:#2a1c1e;box-shadow:none}
  #pui #pemo button b{font-size:26px;font-weight:400;line-height:1}
  #ptip{position:absolute;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);background:#140c0dd9;border:1px solid #3a2a2b;color:#e8d8cc;border-radius:999px;padding:8px 14px;font-size:15px;white-space:nowrap;transition:opacity .6s}
  `;
  document.head.appendChild(st);
  const ui = document.createElement('div'); ui.id = 'pui';
  ui.innerHTML = `<div id="joy"><i></i></div><div id="pctx"><button id="pPick" class="hot" hidden></button><button id="pNear" class="near" hidden></button></div><div id="pbtns"><button id="pSit" hidden><b>🪑</b><span>내 자리</span></button><button id="pAll"><b>🔭</b><span>전체</span></button><button id="pEmo"><b>🙂</b><span>동작</span></button><button id="pMenu" class="hot"><b>🍸</b><span>주문</span></button></div><div id="pemo" hidden></div><div id="pflash"></div><div id="ptip">왼쪽 동그라미를 밀면 내 캐릭터가 걸어요 · 화면을 밀면 둘러봐요</div>`;
  document.body.appendChild(ui);
  const $ = id => document.getElementById(id);
  setTimeout(() => { $('ptip').style.opacity = 0; }, 7000);


  // ---------- 내 캐릭터 ----------
  let walker = null, seated = null, walking = false, wKey = '', face = 0, moveAmt = 0;
  const findSeated = () => guests.find(c => c.live && !c.leaving && (c.gid === ME_ID || c.key === ME_ID));
  function makeWalker(src) {
    if (walker) scene.remove(walker.grp);
    walker = makeChar(src.nick, src.look, src.drink || 'cocktail', false, true); wKey = src.lk;
    return walker;
  }
  function standUp() {
    seated = findSeated(); if (!seated) return false;
    const p = seated.grp.position; makeWalker(seated);
    walker.grp.position.set(p.x, 0, p.z); seated.grp.visible = false; walking = true; face = camYaw + Math.PI; return true;
  }
  function sitDown() {
    if (walker) { scene.remove(walker.grp); walker = null; } walking = false; if (window.NET_SIT) window.NET_SIT(); ov = true; ovNear = true; ovDist = OV_NEAR;
    seated = findSeated(); if (seated) { seated.grp.visible = true; try { say(seated, '다시 앉았어요'); } catch (e) {} }
  }
  // ---------- 동작: 내 폰에서만 보임(매장 스크린·다른 손님 폰엔 안 보임 · 저장 안 함) ----------
  const EMOTES = [['wave', '👋', '손 흔들기', '안녕하세요!'], ['dance', '💃', '춤추기', '♪ ♫'], ['jump', '🦘', '점프', '야호!'], ['bow', '🙇', '꾸벅 인사', '반가워요'], ['heart', '💗', '머리 하트', '💗'], ['clap', '👏', '박수', '짝짝짝!'],
    ['think', '🤔', '고민 중', '음… 뭐 마시지?'], ['sleep', '😴', '꾸벅꾸벅', 'Zzz…'], ['v', '✌️', '브이', '찰칵 ✌️'], ['spin', '🌀', '빙글', '빙그르르~'], ['cheer', '🙌', '만세', '최고!'], ['shy', '🙈', '부끄', '부끄부끄…']];
  let pemoMode = '', withT = null;   // 12-19 사장님: 고른 상대는 붙잡아 둠(상대가 움직여도 창 안 꺼짐)
  window.PHONE_ME = () => { const c = myChar(); return c ? { nick: c.nick || '', gid: ME_ID } : null; };
  const showEmo = () => { pemoMode = 'emo'; $('pemo').innerHTML = EMOTES.map(([k, ic, nm]) => `<button data-k="${k}"><b>${ic}</b>${nm}</button>`).join(''); };
  $('pEmo').onclick = () => { if (!$('pemo').hidden && pemoMode === 'emo') { $('pemo').hidden = true; return; } showEmo(); $('pemo').hidden = false; };
  const myChar = () => walking && walker ? walker : (seated = findSeated()) && seated.is3d ? seated : null;
  const fx = [];   // 떠오르는 하트·음표
  function floatIcon(c, ic, n) { for (let i = 0; i < n; i++) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.font = '48px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, 32, 36);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); sp.scale.set(.18, .18, 1); const p = c.grp.position;
      sp.position.set(p.x + (Math.random() - .5) * .4, p.y + (c.topY || 1.2) - .1, p.z + (Math.random() - .5) * .2); scene.add(sp); fx.push({ sp, t0: performance.now() + i * 260, vx: (Math.random() - .5) * .15 }); } }
  $('pemo').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { doWith(b.dataset.a); $('pemo').hidden = true; return; } const c = myChar(); if (!c) return; const [k, ic, , line] = EMOTES.find(x => x[0] === b.dataset.k);
    c.emote = { k, t0: performance.now(), dur: CHAR3D.EMO[k] }; try { say(c, line); } catch (er) {}
    if (k === 'heart') floatIcon(c, '💗', 5); else if (k === 'dance') floatIcon(c, '🎵', 6); else if (k === 'sleep') floatIcon(c, '💤', 3); else if (k === 'cheer' || k === 'clap') floatIcon(c, '✨', 4);
    $('pemo').hidden = true; };
  // ---------- 옆 캐릭터와 함께 하는 동작(12-19 사장님 "접속한 캐릭터·사장 캐릭터·고양이랑 연동되는 액션") ----------
  //  내 캐릭터가 손님·사장님·고양이 가까이 가면 '💬 ○○' 단추 → 상대에 맞는 동작. 상대도 나를 보고 따라 하거나 대답함.
  //  내 말은 내 말풍선(원래 쓰던 한 줄)으로 저장 → 매장 스크린·다른 손님 폰에도 보임(규칙 변경 없음). 고양이 쓰다듬기는 매장 스크린 고양이에 하트(원래 쓰다듬기 기능).
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const WITH = {
    g: [['msg', '✉️', '메시지 보내기'], ['hello', '👋', '인사하기'], ['hi5', '🙌', '하이파이브'], ['shake', '🤝', '악수'], ['dance', '💃', '같이 춤'], ['photo', '📸', '같이 사진'], ['talk', '💬', '말 걸기']],
    o: [['msg', '✉️', '사장님께 메시지'], ['bow', '🙇', '인사하기'], ['rec', '🍸', '술 추천받기'], ['chat', '💬', '수다 떨기'], ['call', '🙋', '사장님 부르기'], ['order', '🧾', '주문하기'], ['hi5', '🙌', '하이파이브']],
    c: [['pet', '🖐', '쓰다듬기'], ['snack', '🐟', '간식 주기'], ['play', '🧶', '놀아주기']] };
  const G_OPEN = ['여기 자주 오세요?', '뭐 드세요? 맛있어 보여요', '오늘 분위기 좋네요', '혼술 오셨어요?', '여기 처음이에요?', '그 술 추천해요?'], G_REP = ['저도 처음이에요!', '여기 칵테일 맛있어요', '네 반가워요~', '자주 와요 ㅎㅎ', '좋아요! 같이 놀아요', '이거 진짜 맛있어요'];
  const O_HI = ['어서 오세요!', '반가워요 손님~', '편하게 계세요!', '오늘 와 줘서 고마워요'], O_CHAT = ['오늘 하루 어땠어요?', '천천히 드세요~', '심심하면 게임 신청해요!', '고양이들이 손님 좋아해요', '필요한 거 있으면 불러요', '오늘 밤 날씨 좋죠?'];
  let MENU_NAMES = []; try { const fill = m => { MENU_NAMES = []; (m || []).forEach(c => (c.items || []).forEach(it => { if (it && it.name && !it.soldout && !/안주|나초|가라아게|아이스크림/.test(c.name || '')) MENU_NAMES.push(it.name); })); }; fill(N.DEFAULT_MENU); if (N.watchMenu) N.watchMenu(fill); } catch (e) {}
  const share = m => post({ t: 'say', m: String(m).slice(0, 24) });
  let near = null, nearAt = 0;
  function findNear() { const me = myChar(); if (!me) return null; const p = me.grp.position; let best = null, bd = 1e9; const dist = q => Math.hypot(q.x - p.x, q.z - p.z);
    guests.forEach(c => { if (c === me || c.leaving || !c.grp.visible || c.gid === ME_ID || c.key === ME_ID) return; const d = dist(c.grp.position); if (d < 1.2 && d < bd) { bd = d; best = { k: 'g', c, name: c.nick || '손님' }; } });
    try { OWNERS3D.forEach(c => { if (!c.grp.visible) return; const d = dist(c.grp.position); if (d < 1.5 && d < bd) { bd = d; best = { k: 'o', c, name: c.nick || '사장님' }; } }); } catch (e) {}
    try { CATS.forEach((g, i) => { if (!g.visible) return; const d = dist(g.position); if (d < 1.0 && d < bd) { bd = d; best = { k: 'c', g, i, name: i ? '록이' : '말숙이' }; } }); } catch (e) {}
    return best; }
  $('pNear').onclick = () => { if (!near) return; pemoMode = 'with'; withT = near; $('pemo').innerHTML = `<div class="ttl">${near.name.replace(/[<>&]/g, '')}${near.k === 'c' ? '와' : /님$/.test(near.name) ? '과' : '님과'}</div>` + WITH[near.k].map(([k, ic, nm]) => `<button data-a="${k}"><b>${ic}</b>${nm}</button>`).join(''); $('pemo').hidden = false; };
  const lookEach = (me, tc, ms) => { const p = me.grp.position, q = tc.grp ? tc.grp.position : tc.position, u = performance.now() + (ms || 4000);
    if (me === walker) face = Math.atan2(q.x - p.x, q.z - p.z); else me.lookAt = { x: q.x, z: q.z, until: u };
    if (tc.grp) tc.lookAt = { x: p.x, z: p.z, until: u }; };
  const emo = (c, k) => { if (c && c.is3d) c.emote = { k, t0: performance.now(), dur: CHAR3D.EMO[k] }; };
  const later = (ms, f) => setTimeout(() => { try { f(); } catch (e) {} }, ms);
  function textAt(pos, h, txt) { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 80; const g = cv.getContext('2d'); g.font = '34px "Do Hyeon", sans-serif'; const w = Math.min(310, g.measureText(txt).width + 34);
    g.fillStyle = '#fff8ee'; g.beginPath(); if (g.roundRect) g.roundRect(160 - w / 2, 6, w, 62, 20); else g.rect(160 - w / 2, 6, w, 62); g.fill(); g.fillStyle = '#2a1a1a'; g.textAlign = 'center'; g.fillText(txt, 160, 50);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); sp.scale.set(.8, .2, 1); sp.position.set(pos.x, pos.y + h, pos.z); scene.add(sp); fx.push({ sp, t0: performance.now(), vx: 0, life: 2600, still: 1 }); }
  function iconsAt(pos, h, ic, n) { floatIcon({ grp: { position: { x: pos.x, y: pos.y + h - 1.1, z: pos.z } }, topY: 1.2 }, ic, n); }
  const catFx = [];
  function doWith(a) { const me = myChar(), T0 = withT || near; if (!me || !T0) return; const nm = T0.name;
    if (a === 'msg') { if (window.NET3D) NET3D.compose(T0, me); return; }
    if (T0.k === 'c') { const g = T0.g; lookEach(me, g, 3000); emo(me, a === 'play' ? 'wave' : 'pet'); catFx.push({ g, k: a, t0: performance.now() });
      if (a === 'pet') { say(me, `${nm} 쓰담쓰담`); later(500, () => { textAt(g.position, .55, '골골골~ 💗'); iconsAt(g.position, .5, '💗', 5); }); try { N.petCat(ME_ID, T0.i); } catch (e) {} }
      else if (a === 'snack') { say(me, `${nm}아 간식 먹자!`); later(600, () => { textAt(g.position, .6, '냥! 🐟'); iconsAt(g.position, .5, '✨', 3); }); }
      else { say(me, `${nm}아 놀자~`); later(400, () => { textAt(g.position, .6, '🧶 냥냥!'); }); }
      return; }
    const tc = T0.c; lookEach(me, tc, 5000);
    if (T0.k === 'g') {
      if (a === 'hello') { emo(me, 'wave'); say(me, `${nm}님 안녕하세요!`); share(`👋 ${nm}님 안녕하세요!`); later(800, () => { emo(tc, 'wave'); say(tc, pick(['반가워요!', '안녕하세요~', '어서 와요!'])); }); }
      else if (a === 'hi5') { emo(me, 'hi5'); emo(tc, 'hi5'); say(me, '하이파이브!'); share(`🙌 ${nm}님과 하이파이브!`); later(520, () => { const p = me.grp.position, q = tc.grp.position; iconsAt({ x: (p.x + q.x) / 2, y: 0, z: (p.z + q.z) / 2 }, 1.5, '✨', 4); say(tc, '짝!'); }); }
      else if (a === 'shake') { emo(me, 'shake'); emo(tc, 'shake'); say(me, '잘 부탁해요!'); share(`🤝 ${nm}님 잘 부탁해요`); later(900, () => say(tc, '저도요!')); }
      else if (a === 'dance') { emo(me, 'dance'); later(300, () => emo(tc, 'dance')); say(me, '같이 춰요 ♪'); share(`💃 ${nm}님이랑 같이 춤!`); floatIcon(me, '🎵', 5); later(500, () => floatIcon(tc, '🎶', 4)); }
      else if (a === 'photo') { emo(me, 'v'); emo(tc, 'v'); say(me, '하나 둘 셋!'); share(`📸 ${nm}님이랑 찰칵`); later(1300, () => { const f = $('pflash'); f.style.transition = 'none'; f.style.opacity = .9; requestAnimationFrame(() => { f.style.transition = 'opacity .6s'; f.style.opacity = 0; }); say(me, '찰칵 📸'); }); }
      else if (a === 'talk') { const l = pick(G_OPEN); emo(me, 'talk'); say(me, l); share(`💬 ${l}`); later(1700, () => { emo(tc, 'talk'); say(tc, pick(G_REP)); }); }
      return; }
    if (a === 'bow') { emo(me, 'bow'); say(me, '안녕하세요!'); share(`🙇 ${nm}님 안녕하세요!`); later(600, () => { emo(tc, 'bow'); say(tc, pick(O_HI)); }); }
    else if (a === 'rec') { say(me, '뭐 마실까요?'); emo(me, 'think'); later(900, () => { emo(tc, 'talk'); say(tc, MENU_NAMES.length ? `오늘은 ${pick(MENU_NAMES)} 어때요?` : '시그니처 칵테일 어때요?'); later(1600, () => emo(me, 'nod')); }); }
    else if (a === 'chat') { emo(me, 'talk'); say(me, pick(['사장님 안녕하세요~', '오늘 바빠요?', '여기 분위기 좋아요'])); later(1400, () => { emo(tc, 'talk'); say(tc, pick(O_CHAT)); }); }
    else if (a === 'call') { emo(me, 'wave'); say(me, '사장님~'); later(500, () => { emo(tc, 'nod'); say(tc, '네~ 갑니다!'); }); later(1300, () => post({ t: 'call' })); }
    else if (a === 'order') { emo(me, 'wave'); later(400, () => { emo(tc, 'nod'); say(tc, '메뉴판 드릴게요!'); }); later(1200, () => post({ t: 'menu' })); }
    else if (a === 'hi5') { emo(me, 'hi5'); emo(tc, 'hi5'); say(me, '하이파이브!'); later(520, () => { say(tc, '짝! 즐겁게 놀아요'); floatIcon(tc, '✨', 3); }); }
  }
  window.PHONE_NEAR_TICK = t => {
    if (t - nearAt > 250) { nearAt = t; near = findNear(); const b = $('pNear'); if (near) { b.hidden = false; b.textContent = `💬 ${near.name}${near.k === 'c' ? '와' : /님$/.test(near.name) ? '과' : '님과'}`; } else { b.hidden = true; } }
    for (let i = catFx.length - 1; i >= 0; i--) { const f = catFx[i], el = t - f.t0, R = f.g.children[0]; if (!R) { catFx.splice(i, 1); continue; }
      if (el > 2400) { R.position.y = 0; R.rotation.y = 0; catFx.splice(i, 1); continue; }
      if (f.k === 'pet') R.position.y = Math.abs(Math.sin(el / 160)) * .02;
      else if (f.k === 'snack') R.position.y = Math.max(0, Math.sin(Math.min(1, el / 700) * Math.PI)) * .3;
      else { R.position.y = Math.abs(Math.sin(el / 260)) * .18; R.rotation.y = Math.min(1, el / 2200) * Math.PI * 4; } } };
  // ---------- 입구에서 시작 · 빈자리 골라 앉기(12-19 사장님) ----------
  //  오늘 처음 들어오면 내 캐릭터가 입구(문 안쪽)에 서서 시작 → 빈 의자 가까이 가면 '🪑 여기 앉기' → 고른 자리를 실시간 DB(pick)에 저장
  //  → 매장 스크린·리모컨 자리 배치에도 그 자리로. 사장님이 리모컨에서 자리를 정하면 그게 먼저(바꿀 수 있음).
  const IDX_CODE = {}; try { Object.keys(CODE_IDX).forEach(c => { IDX_CODE[CODE_IDX[c]] = c; }); } catch (e) {}
  const ENTER_KEY = 'nsnet-enter-' + (N.bizDate ? N.bizDate() : '') + '-' + ME_ID;
  let entered = false, pickSeat = null, pickAt = 0, picking = false;
  function seatFree(i) { try { if (seatTaken.has(i)) { const me = findSeated(); return !!(me && me.seat === i); } } catch (e) {} return true; }
  function nearSeat() { if (!walking || !walker) return null; const p = walker.grp.position; let best = null, bd = .55;
    ALLSEATS.forEach((s, i) => { if (!IDX_CODE[i]) return; const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd && seatFree(i)) { bd = d; best = i; } }); return best; }
  $('pPick').onclick = async () => { if (pickSeat == null || picking) return; const i = pickSeat, code = IDX_CODE[i], s = ALLSEATS[i]; picking = true; $('pPick').textContent = '앉는 중…';
    try { await N.setPick(ME_ID, code); try { localStorage.setItem(ENTER_KEY, '1'); } catch (e) {} sitDown(); post({ t: 'seat', code }); }
    catch (e) { $('pPick').textContent = '못 앉았어요 · 다시'; setTimeout(() => { picking = false; }, 1200); return; }
    picking = false; };
  window.PHONE_PICK_TICK = t => { if (t - pickAt < 200) return; pickAt = t;
    if (!entered) { const s = findSeated(); if (s) { entered = true; let seen = ''; try { seen = localStorage.getItem(ENTER_KEY) || ''; } catch (e) {}
        const fixed = (() => { try { return !!(ownerState && ownerState.seats && ownerState.seats[ME_ID]) || !!N.pickOf(ME_ID); } catch (e) { return false; } })();
        if (!seen && !fixed && standUp()) { walker.grp.position.set(1.8, 0, 2.75); face = Math.PI; ov = true; ovNear = false; ovDist = 10.6 * WIDE; camYaw = 0;
          try { localStorage.setItem(ENTER_KEY, 'in'); } catch (e) {} tip('🚪 입구예요! 앉고 싶은 빈자리로 걸어가서 「🪑 여기 앉기」를 눌러요'); } } }
    pickSeat = nearSeat(); const b = $('pPick');
    if (pickSeat == null) { b.hidden = true; return; } const s = ALLSEATS[pickSeat]; b.hidden = false; if (!picking) b.textContent = `🪑 여기 앉기 · ${s.kind || '자리'}`; };
  function tip(m) { let el = $('ptip2'); if (!el) { el = document.createElement('div'); el.id = 'ptip2'; el.style.cssText = 'position:absolute;left:14px;right:14px;top:calc(60px + env(safe-area-inset-top));background:#140c0dee;border:1px solid #ff8a5c;color:#fff;border-radius:14px;padding:10px 12px;font:16px "Do Hyeon",sans-serif;text-align:center;z-index:30'; ui.appendChild(el); }
    el.textContent = m; el.hidden = false; clearTimeout(tip.t); tip.t = setTimeout(() => { el.hidden = true; }, 9000); }
  $('pSit').onclick = sitDown;
  $('pMenu').onclick = () => post({ t: 'menu' });
  $('pAll').onclick = () => { if (ov && !ovNear) { if (walking) ov = false; else { ovNear = true; ovDist = OV_NEAR; } } else { ov = true; ovNear = false; ovDist = 10.6 * WIDE; } };

  // ---------- 부딪힘 ----------
  const HW = RW / 2 - .22, HD = RD / 2 - .22;
  const blocked = (x, z) => x < -HW || x > HW || z < -HD || z > HD || solids.some(s => x > s.x0 + .06 && x < s.x1 - .06 && z > s.z0 + .06 && z < s.z1 - .06);

  // ---------- 조작 ----------
  let jx = 0, jy = 0, jId = null, jC = null;
  const joy = $('joy'), knob = joy.querySelector('i');
  joy.addEventListener('pointerdown', e => { e.preventDefault(); jId = e.pointerId; const r = joy.getBoundingClientRect(); jC = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; joy.setPointerCapture(e.pointerId); jMove(e); $('ptip').style.opacity = 0; });
  function jMove(e) { if (e.pointerId !== jId) return; let dx = (e.clientX - jC.x) / 48, dy = (e.clientY - jC.y) / 48; const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; } jx = dx; jy = dy; knob.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; }
  joy.addEventListener('pointermove', jMove);
  const jEnd = e => { if (e.pointerId !== jId) return; jId = null; jx = jy = 0; knob.style.transform = ''; };
  joy.addEventListener('pointerup', jEnd); joy.addEventListener('pointercancel', jEnd);
  // 둘러보기(한 손가락) · 가까이/멀리(두 손가락). 전체 보기(ov)와 따라가기는 각도·거리를 따로 기억
  // 12-19 사장님 "좀 크게, 너무 복잡해서 움직이기 힘들어": 첫 화면은 같은 각도로 내 자리 둘레만 가깝게(ovNear), '매장 전체 보기'를 누르면 전체 · 걷는 카메라도 더 가깝게
  const OV_NEAR = 5; let camYaw = 0, camPitch = .5, camDist = 2.5, ov = true, ovNear = false, ovYaw = 0, ovPitch = .95, ovDist = 10.6 * WIDE; /* 12-19 사장님: 처음엔 매장 전체가 한눈에 */ const touches = new Map(); let pinch = 0; const OV_MAX = 10.6 * WIDE + 1;
  cv.addEventListener('pointerdown', e => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } });
  cv.addEventListener('pointermove', e => { const p = touches.get(e.pointerId); if (!p) return;
    if (touches.size === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; if (ov) { ovYaw -= dx / innerWidth * 3.2; ovPitch = Math.max(.35, Math.min(1.45, ovPitch + dy / innerHeight * 1.6)); } else { camYaw -= dx / innerWidth * 3.2; camPitch = Math.max(.05, Math.min(1.1, camPitch + dy / innerHeight * 1.6)); } }
    p.x = e.clientX; p.y = e.clientY;
    if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) { if (ov) ovDist = Math.max(4, Math.min(OV_MAX, ovDist * pinch / d)); else camDist = Math.max(1.3, Math.min(5.5, camDist * pinch / d)); } pinch = d; } });
  const tEnd = e => { touches.delete(e.pointerId); if (touches.size < 2) pinch = 0; };
  cv.addEventListener('pointerup', tEnd); cv.addEventListener('pointercancel', tEnd);
  cv.addEventListener('wheel', e => { const k = e.deltaY > 0 ? 1.1 : .9; if (ov) ovDist = Math.max(4, Math.min(OV_MAX, ovDist * k)); else camDist = Math.max(1.3, Math.min(5.5, camDist * k)); }, { passive: true });
  // 시험용: 컴퓨터 방향키
  const keys = new Set(); addEventListener('keydown', e => keys.add(e.key)); addEventListener('keyup', e => keys.delete(e.key));

  // ---------- 매 장면 ----------
  const tgt = new THREE.Vector3(), camP = new THREE.Vector3(), lookP = new THREE.Vector3(), CENTER = new THREE.Vector3(.05, .2, .1), OVC = new THREE.Vector3(); let camInit = false;
  window.PHONE_TICK = (dt, t) => {
    let ix = jx, iy = jy; if (keys.has('ArrowLeft')) ix = -1; if (keys.has('ArrowRight')) ix = 1; if (keys.has('ArrowUp')) iy = -1; if (keys.has('ArrowDown')) iy = 1;
    const want = Math.hypot(ix, iy) > .15;
    if (!seated || seated.leaving || !seated.grp.parent) { const s = findSeated(); if (s) { seated = s; if (walking) s.grp.visible = false; } }
    if (want && !walking) standUp();
    if (want) ov = false;
    // 모습이 바뀌면(리모컨·손님 앱에서 옷 바꾸기) 걷는 캐릭터도 새로
    if (walking && seated && seated.lk !== wKey) { const p = walker.grp.position.clone(); makeWalker(seated); walker.grp.position.copy(p); seated.grp.visible = false; }
    if (walking && walker) {
      const p = walker.grp.position;
      if (want) { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
        let mx = rx * ix + fx * -iy, mz = rz * ix + fz * -iy; const L = Math.hypot(mx, mz); if (L > 1) { mx /= L; mz /= L; }
        const sp = SP * Math.min(1, Math.hypot(ix, iy)) * dt, nx = p.x + mx * sp, nz = p.z + mz * sp, stuck = blocked(p.x, p.z);
        if (stuck || !blocked(nx, p.z)) p.x = nx; if (stuck || !blocked(p.x, nz)) p.z = nz;
        // 3D 캐릭터: 가는 방향으로 부드럽게 몸을 돌림(옛 픽셀 캐릭터면 옆모습이 얇아서 카메라 쪽 ±45°까지만)
        const a = Math.atan2(mx, mz), wrap = x => Math.atan2(Math.sin(x), Math.cos(x)); let goal = a;
        if (!walker.is3d) { const cf = Math.atan2(camera.position.x - p.x, camera.position.z - p.z); const base = Math.abs(wrap(a - cf)) <= Math.PI / 2 ? cf : cf + Math.PI; goal = base + Math.max(-.8, Math.min(.8, wrap(a - base))); }
        let d = wrap(goal - face); face += d * Math.min(1, dt * 10); }
      else if (!walker.is3d) { const cf = Math.atan2(camera.position.x - walker.grp.position.x, camera.position.z - walker.grp.position.z); let d = Math.atan2(Math.sin(cf - face), Math.cos(cf - face)); face += d * Math.min(1, dt * 3); }
      moveAmt += ((want ? 1 : 0) - moveAmt) * Math.min(1, dt * 10);
      walker.grp.rotation.y = face;
      if (walker.is3d) { walker.body.position.y = 0; walker.body.rotation.z = 0; CHAR3D.pose(walker, t, moveAmt, 'stand'); if (walker.emote) { if (want) walker.emote = null; else CHAR3D.emote(walker, t); } }
      else { walker.body.position.y = Math.abs(Math.sin(t / 110)) * .05 * moveAmt + Math.abs(Math.sin(t / 520)) * .012 * (1 - moveAmt); walker.body.rotation.z = Math.sin(t / 110) * .06 * moveAmt; }
      if (walker.blinkMesh) walker.blinkMesh.visible = Math.floor(t / 160) % 23 === 0;
      tgt.set(p.x, .75, p.z);
      if (window.NET_TICK) window.NET_TICK(t, { x: p.x, z: p.z, f: face, m: moveAmt > .3 ? 1 : 0, e: walker.emote ? walker.emote.k + '|' + walker.emote.t0 : '' });
    } else if (seated) { const p = seated.grp.position; tgt.set(p.x, p.y + .9, p.z); }
    else tgt.set(.4, .8, .6);
    // 다른 손님·사장님 3D 캐릭터: 앉은 손님은 테이블·바 쪽을 보고(카메라를 따라 돌지 않음) 무릎 굽혀 앉기, 사장님은 걸을 때 팔다리
    if (window.PHONE_NEAR_TICK) window.PHONE_NEAR_TICK(t);
    if (window.PHONE_PICK_TICK) window.PHONE_PICK_TICK(t);
    if (window.CHAR3D) guests.concat(typeof OWNERS3D !== 'undefined' ? OWNERS3D : []).forEach(c => { if (!c.is3d || c.leaving) return;
      if (c.faceY == null || c.facePos !== c.grp.position.x + ',' + c.grp.position.z) { c.facePos = c.grp.position.x + ',' + c.grp.position.z; c.faceY = faceFor(c); }
      if (c.owner != null && c.walking) { const dz = (c.tz || 0) - c.grp.position.z; c.grp.rotation.y = Math.abs(dz) > .02 ? (dz > 0 ? 0 : Math.PI) : Math.PI / 2; }
      else c.grp.rotation.y = c.faceY;
      if (c.lookAt && t < c.lookAt.until) c.grp.rotation.y = Math.atan2(c.lookAt.x - c.grp.position.x, c.lookAt.z - c.grp.position.z);
      if (c.sit) { CHAR3D.seatFix(c); CHAR3D.pose(c, t, 0, 'sit'); } else CHAR3D.pose(c, t, c.walking ? .8 : 0, 'stand'); if (c.emote) CHAR3D.emote(c, t); });
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i], k = (t - f.t0) / (f.life || 1600); if (k < 0) { f.sp.visible = false; continue; } f.sp.visible = true; if (k > 1) { scene.remove(f.sp); fx.splice(i, 1); continue; } if (!f.still) f.sp.position.y += .006; f.sp.position.x += f.vx * .01; f.sp.material.opacity = 1 - k; }
    // 단추
    $('pSit').hidden = !walking; { const full = ov && !ovNear, h = full ? '<b>🎯</b><span>내 쪽</span>' : '<b>🔭</b><span>전체</span>'; const b = $('pAll'); if (b.__h !== h) { b.__h = h; b.innerHTML = h; } }
    // 카메라: 내 캐릭터 뒤 위에서 따라감(벽 밖으로는 안 나감)
    const cy = Math.sin(camPitch) * camDist, ch = Math.cos(camPitch) * camDist;
    const W = WIDE, tW = new THREE.Vector3(tgt.x * W, tgt.y, tgt.z * W);   // 넓힌 매장: 위치(tgt)는 원래 좌표, 카메라는 넓힌 좌표
    let cx = tW.x + Math.sin(camYaw) * ch, cz = tW.z + Math.cos(camYaw) * ch;
    // 벽 밖으로 나가려 하면 벽 안쪽에 멈추고 그만큼 위로 올라가 내려다봄
    const ox = cx, oz = cz; cx = Math.max(-RW * W / 2 + .2, Math.min(RW * W / 2 - .2, cx)); cz = Math.max(-RD * W / 2 + .2, Math.min(RD * W / 2 + 1.2, cz));
    const lost = Math.hypot(ox - cx, oz - cz);
    let want3 = new THREE.Vector3(cx, Math.min(RH - .2, tgt.y + cy + lost * .7), cz), look = tW;
    // 매장 전체 보기: 매장 가운데를 위·앞에서 내려다봄(폰 세로 화면에 매장이 다 들어오게)
    if (ov) { if (ovNear) OVC.set(Math.max(-RW / 2 + 1.2, Math.min(RW / 2 - 1.2, tgt.x)), .3, Math.max(-RD / 2 + .3, Math.min(RD / 2 - .3, tgt.z + .35))); else OVC.copy(CENTER); OVC.x *= W; OVC.z *= W; const CENTER_ = OVC, c = Math.cos(ovPitch) * ovDist; want3 = new THREE.Vector3(CENTER_.x + Math.sin(ovYaw) * c, CENTER_.y + Math.sin(ovPitch) * ovDist, CENTER_.z + Math.cos(ovYaw) * c); look = CENTER_; }
    if (!camInit) { camP.copy(want3); lookP.copy(look); camInit = true; } else { const k = Math.min(1, dt * (ov ? 4 : 6)); camP.lerp(want3, k); lookP.lerp(look, k); }
    camera.position.copy(camP); camera.lookAt(lookP);
    const fov = camera.aspect < .8 ? 60 : 50; if (camera.fov !== fov) { camera.fov = fov; } camera.updateProjectionMatrix();
  };
  // 앉은 자리에서 바라볼 방향: 오너바 손님 → 바 쪽, 테이블 손님 → 가장 가까운 테이블, 사장님 → 손님 쪽, 그 밖 → 매장 가운데
  function faceFor(c) { const p = c.grp.position; if (c.owner != null) return Math.PI / 2;
    const s = c.seat != null ? ALLSEATS[c.seat] : null; if (s && s.kind === '오너바') return -Math.PI / 2;
    if (s) { let bx = 0, bz = 0, bd = 1e9; TABLES.forEach(([x0, z0, x1, z1]) => { const qx = Math.max(x0, Math.min(x1, p.x)), qz = Math.max(z0, Math.min(z1, p.z)), d = Math.hypot(qx - p.x, qz - p.z); if (d < bd) { bd = d; bx = qx; bz = qz; } }); return Math.atan2(bx - p.x, bz - p.z); }
    return Math.atan2(.4 - p.x, 0 - p.z); }
  // 진짜 3D 캐릭터로 바꿔 끼우기: 이미 만들어진 손님·사장님도 새로 만듦(앉았다는 알림은 안 띄움)
  if (window.CHAR3D && !/[?&]pix\b/.test(location.search)) { window.makeChar = CHAR3D.make;
    try { guests.forEach(c => { if (c.live) c.lk = '#3d'; }); ownersKey = ''; firstSync = false; syncOwners(); syncGuests(); } catch (e) { console.error(e); } }
  window.__pov = (y, p, d, cx, cz) => { if (y != null) ovYaw = y; if (p != null) ovPitch = p; if (d != null) ovDist = d; if (cx != null) CENTER.set(cx, .2, cz); };   // 시험용
  window.__pcam = (y, p, d, o) => { if (o != null) ov = o; if (y != null) camYaw = y; if (p != null) camPitch = p; if (d != null) camDist = d; };   // 시험용
  // 부모 창(손님 앱)에서: 자리로 돌아가기 등
  addEventListener('message', e => { if (e.origin !== location.origin || !e.data || !e.data.ns) return; if (e.data.t === 'sit') sitDown(); });
})();

// ---------- 매장 넓히기(폰 전용) ----------
(function(){ if (typeof PHONE === 'undefined' || !PHONE) return; const W = window.WIDE || 1; if (W === 1 || typeof scene === 'undefined') return;
  scene.scale.set(W, 1, W);
  const box = new THREE.Box3(), sz = new THREE.Vector3(), done = new WeakSet(), keep = new Set();
  const charSet = () => { const s = new Set(); try { guests.forEach(c => c.grp && s.add(c.grp)); } catch (e) {} try { OWNERS3D.forEach(c => c.grp && s.add(c.grp)); } catch (e) {} try { CATS.forEach(c => s.add(c)); } catch (e) {} return s; };
  const shrink = o => { if (Math.abs(o.rotation.x) > 1e-3 || Math.abs(o.rotation.z) > 1e-3) {   // 기울어진 물건은 감싸서 되돌림
      const par = o.parent; if (!par) return; const w = new THREE.Group(); w.position.copy(o.position); w.scale.set(1 / W, 1, 1 / W); par.add(w); o.position.set(0, 0, 0); w.add(o); done.add(w); return; }
    o.scale.x /= W; o.scale.z /= W; o.__wx = o.scale.x; o.__wz = o.scale.z; keep.add(o); };
  function fit(o, chars){ if (done.has(o) || o.isCamera) return;
    if (o.userData && o.userData.baked) { done.add(o); return; }   // 묶인 물건은 이미 크기가 맞춰진 채로 합쳐짐
    if (o.isLight) { done.add(o); if (o.distance) o.distance *= W; return; }
    if (o.isSprite || chars.has(o) || (o.userData && o.userData.keepSize)) { done.add(o); shrink(o); return; }
    box.setFromObject(o); if (box.isEmpty()) { o.children.slice().forEach(c => fit(c, chars)); return; }
    box.getSize(sz); const fx = sz.x / W, fz = sz.z / W, big = Math.max(fx, fz), thin = Math.min(fx, fz);
    if (big < .8 || (thin < .08 && big < 2.6 && sz.y > .12 && sz.y < 2.6)) { done.add(o); shrink(o); return; }
    if (o.children.length) o.children.slice().forEach(c => fit(c, chars)); else done.add(o); }   // 큰 묶음은 표시 안 함 → 나중에 들어온 장식(테마)도 다시 봄
  const all = () => { const ch = charSet(); scene.children.slice().forEach(o => fit(o, ch)); };
  all();
  const add0 = scene.add.bind(scene); scene.add = function(...a){ const r = add0(...a); const ch = charSet(); a.forEach(o => { if (o && o.isObject3D) fit(o, ch); }); return r; };
  // 코드가 나중에 크기를 다시 정하면(나타나기·말풍선 등) 그리기 직전에 다시 되돌림
  const R0 = renderer.render.bind(renderer); let lastAll = 0;
  renderer.render = (s, c) => { const t = performance.now(); if (t - lastAll > 3000) { lastAll = t; all(); }
    keep.forEach(o => { if (!o.parent) { keep.delete(o); return; } if (o.scale.x !== o.__wx) { o.scale.x /= W; o.__wx = o.scale.x; } if (o.scale.z !== o.__wz) { o.scale.z /= W; o.__wz = o.scale.z; } });
    R0(s, c); };
})();
