/* 낯선 — 손님 폰 실시간 (2026-12-19 사장님)
   ① 손님끼리 걷는 모습 실시간으로 보기: 걷는 동안에만 1초에 3번 내 위치를 파이어베이스 '실시간 데이터베이스'(RTDB)에 올리고, 다른 손님 위치를 받아 그 캐릭터를 걷게 함.
      앉으면 지움 · 폰을 닫으면 서버가 자동으로 지움(onDisconnect) · 위치는 오늘 날짜 칸(walk/날짜/uid)에만.
   ② 메시지: 손님 → 손님(msgs/날짜/받는 uid, 받는 사람만 읽음) · 손님 → 사장님 폰(ntfy 알림, 넷리파이 중계 함수).
   · 연습 모드(config 비움)는 이 폰 저장소로 흉내(탭 두 개로 시험 가능).
   · RTDB 무료 한도: 동시 접속 100, 한 달 전송 10GB. 한도가 넘어 RTDB가 꺼져도 주문·게임(Firestore)은 그대로이고 걷기는 각자 폰에서만 보임. */
(function () {
  if (typeof PHONE === 'undefined' || !PHONE) return;
  const N = window.Notsun, LIVE = !!(N && N.LIVE);
  const DBURL = 'https://notsun-guestbook-default-rtdb.asia-southeast1.firebasedatabase.app';
  let day = ''; try { day = N.bizDate(); } catch (e) { day = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10); }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const W = () => window.WIDE || 1;

  // ---------- 저장소: 진짜(RTDB) / 연습(이 폰 localStorage) ----------
  let db = null, myKey = LIVE ? '' : ME_ID, ready = !LIVE;
  const wantReady = [];
  const whenReady = f => { if (ready) f(); else wantReady.push(f); };
  if (LIVE) N.rtdb().then(d => { db = d; if (!db) return;   // 데이터베이스 연결은 common.js가 한 번만
    firebase.auth().onAuthStateChanged(u => { if (!u || ready) return; myKey = u.uid; ready = true; wantReady.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } }); }); });
  const LSW = 'nsnet-walk-' + day, LSM = 'nsnet-msgs-' + day;
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  function putWalk(v) { whenReady(() => {
    if (LIVE) { const r = db.ref(`walk/${day}/${myKey}`); if (v) { r.set(v).catch(() => {}); if (!putWalk.od) { putWalk.od = 1; r.onDisconnect().remove(); } } else r.remove().catch(() => {}); return; }
    const m = lsGet(LSW, {}); if (v) m[myKey] = v; else delete m[myKey]; lsSet(LSW, m); }); }
  function onWalk(cb) { whenReady(() => {
    if (LIVE) { db.ref(`walk/${day}`).on('value', s => cb(s.val() || {}), () => {}); return; }
    const read = () => cb(lsGet(LSW, {})); read(); addEventListener('storage', e => { if (e.key === LSW) read(); }); setInterval(read, 1500); }); }
  function sendMsg(to, m) { return new Promise((ok, no) => whenReady(() => {
    if (LIVE) { const r = db.ref(`msgs/${day}/${to}`).push(m); r.then(() => { ok(); try { N.pushMsg && N.pushMsg(to, r.key); } catch (e) {} }, no); return; }   /* 12-20 받는 손님 폰 알림 */
    const l = lsGet(LSM, []); l.push({ ...m, to }); lsSet(LSM, l.slice(-60)); ok(); })); }
  function onMsg(cb) { whenReady(() => { const since = Date.now() - 5000;
    if (LIVE) { db.ref(`msgs/${day}/${myKey}`).limitToLast(20).on('child_added', s => { const v = s.val(); if (v && (v.t || 0) > since) cb(v); }, () => {}); return; }
    let seen = lsGet(LSM, []).length; const read = () => { const l = lsGet(LSM, []); if (l.length > seen) l.slice(seen).forEach(v => { if (v.to === myKey && (v.t || 0) > since) cb(v); }); seen = l.length; };
    addEventListener('storage', e => { if (e.key === LSM) read(); }); setInterval(read, 1500); }); }

  // ---------- ① 내 위치 보내기(걷는 동안만 · 초당 3번 · 바뀔 때만) ----------
  let last = null, lastAt = 0;
  window.NET_TICK = (t, st) => { if (t - lastAt < 330) return;
    const r = v => Math.round(v * 100) / 100, v = { x: r(st.x), z: r(st.z), f: r(st.f), m: st.m, e: st.e || '', g: ME_ID, t: Date.now() };
    const same = last && Math.abs(last.x - v.x) < .02 && Math.abs(last.z - v.z) < .02 && Math.abs(last.f - v.f) < .06 && last.m === v.m && last.e === v.e;
    if (same && t - lastAt < 10000) return; lastAt = t; last = v; putWalk(v); };
  window.NET_SIT = () => { last = null; putWalk(null); };
  addEventListener('pagehide', () => putWalk(null));

  // ---------- 다른 손님 걷기 받기 ----------
  const keyOf = c => LIVE ? c.uid : c.gid;
  const remote = new Map();   // key → { x, z, f, m, e, home }
  onWalk(m => { const now = Date.now(), alive = new Set();
    Object.keys(m || {}).forEach(k => { const v = m[k]; if (!v || k === myKey || v.g === ME_ID || now - (v.t || 0) > 90000) return; alive.add(k);
      const r = remote.get(k) || {}; Object.assign(r, { x: +v.x || 0, z: +v.z || 0, f: +v.f || 0, m: v.m ? 1 : 0, e: v.e || '' }); remote.set(k, r); });
    remote.forEach((r, k) => { if (!alive.has(k)) r.gone = 1; }); });
  let prevT = performance.now();
  (function loop() { requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(.1, (now - prevT) / 1000); prevT = now;
    if (!remote.size) return; let gs = []; try { gs = guests; } catch (e) { return; }
    remote.forEach((r, k) => { const c = gs.find(g => !g.leaving && keyOf(g) === k); if (!c) { if (r.gone) remote.delete(k); return; }
      const p = c.grp.position;
      if (r.gone) { if (r.home) { p.set(r.home.x, r.home.y, r.home.z); c.sit = r.home.sit; } c.walking = false; c.lookAt = null; remote.delete(k); return; }
      if (!r.home) { r.home = { x: p.x, y: p.y, z: p.z, sit: c.sit }; c.sit = false; p.set(r.x, 0, r.z); c.faceY = null; }
      const kk = Math.min(1, dt * 7); p.x += (r.x - p.x) * kk; p.z += (r.z - p.z) * kk; p.y = 0;
      c.walking = !!r.m || Math.hypot(r.x - p.x, r.z - p.z) > .05;
      c.lookAt = { x: p.x + Math.sin(r.f), z: p.z + Math.cos(r.f), until: now + 400 };
      if (r.e && r.e !== r.e0) { r.e0 = r.e; const ek = r.e.split('|')[0]; try { if (c.is3d && CHAR3D.EMO[ek]) c.emote = { k: ek, t0: now, dur: CHAR3D.EMO[ek] }; } catch (e) {} } });
  })();

  // ---------- ② 메시지 ----------
  const css = document.createElement('style');
  css.textContent = `#nmsg,#nin{position:fixed;left:12px;right:12px;z-index:60;background:#140c0df2;border:1px solid #5a3a3b;border-radius:18px;padding:12px 14px;color:#f3e6da;font:16px 'Do Hyeon',sans-serif;box-shadow:0 8px 24px #000b}
  #nmsg{bottom:calc(150px + env(safe-area-inset-bottom))} #nmsg[hidden],#nin[hidden]{display:none}
  #nmsg h4{margin:0 0 8px;font-weight:400;font-size:17px} #nmsg .chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
  #nmsg .chips button,#nmsg .row button,#nin .row button{font:15px 'Do Hyeon',sans-serif;border-radius:12px;border:1px solid #5a3a3b;background:#2a1a1b;color:#f3e6da;padding:7px 10px}
  #nmsg textarea{width:100%;box-sizing:border-box;height:62px;border-radius:12px;border:1px solid #5a3a3b;background:#0d0809;color:#fff;font:16px 'Do Hyeon',sans-serif;padding:8px;resize:none}
  #nmsg .row,#nin .row{display:flex;gap:8px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap} #nmsg .row .go,#nin .row .go{background:#ff8a5c;border-color:#ff8a5c;color:#2a1200}
  #nmsg .note{font-size:13px;color:#c9b6a8;margin-top:6px;min-height:1em}
  #nin{top:calc(64px + env(safe-area-inset-top));animation:ninp .35s ease-out} @keyframes ninp{from{transform:translateY(-20px);opacity:0}} #nin b{color:#ffc28a} #nin p{margin:4px 0 0;font-size:18px;word-break:break-all}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'nmsg'; box.hidden = true; document.body.appendChild(box);
  const inb = document.createElement('div'); inb.id = 'nin'; inb.hidden = true; document.body.appendChild(inb);
  const QUICK = { g: ['안녕하세요! 😊', '같이 한잔해요 🍻', '게임 같이 해요!', '어떤 술 드세요?', '옆자리 가도 돼요?'], o: ['사장님 추천 부탁해요', '물 좀 주세요', '계산할게요', '음악 소리 조금만요', '여기 너무 좋아요 👍'] };
  let ownerAt = 0;
  const block = () => lsGet('nsnet-block', []);
  function myInfo(me) { let seat = ''; try { if (me && me.seat != null && ALLSEATS[me.seat]) seat = ALLSEATS[me.seat].kind || ''; } catch (e) {} const p = window.PHONE_ME ? PHONE_ME() : null; return { nick: (p && p.nick) || (me && me.nick) || '손님', seat }; }
  // target: { k:'g'|'o', name, key? , c? }
  function compose(T0, me) {
    const tgt = T0.k === 'o' ? { k: 'o', name: T0.name } : { k: 'g', name: T0.name, key: T0.key || (T0.c ? keyOf(T0.c) : '') };
    if (tgt.k === 'g' && !tgt.key) { box.innerHTML = `<h4>✉️ ${esc(tgt.name)}님은 메시지를 받을 수 없어요</h4><div class="note">QR로 들어온 손님에게만 보낼 수 있어요.</div><div class="row"><button data-x>닫기</button></div>`; box.hidden = false; box.querySelector('[data-x]').onclick = () => box.hidden = true; return; }
    box.innerHTML = `<h4>✉️ ${esc(tgt.name)}${tgt.k === 'o' || /님$/.test(tgt.name) ? '' : '님'}께 메시지</h4><div class="chips">${QUICK[tgt.k].map(q => `<button>${esc(q)}</button>`).join('')}</div>
      <textarea maxlength="60" placeholder="하고 싶은 말 (60자까지)"></textarea><div class="note">${tgt.k === 'o' ? '사장님 리모컨과 휴대폰 알림으로 가요.' : '이 손님 폰에만 보여요. 매장 스크린엔 안 떠요.'}</div>
      <div class="row"><button data-x>닫기</button><button class="go" data-go>보내기</button></div>`;
    box.hidden = false; const ta = box.querySelector('textarea'), note = box.querySelector('.note');
    box.querySelectorAll('.chips button').forEach(b => b.onclick = () => { ta.value = b.textContent; ta.focus(); });
    box.querySelector('[data-x]').onclick = () => { box.hidden = true; };
    box.querySelector('[data-go]').onclick = async () => { const tx = ta.value.trim().slice(0, 60); if (!tx) { ta.focus(); return; } const info = myInfo(me), go = box.querySelector('[data-go]'); go.disabled = true;
      try {
        if (tgt.k === 'o') { if (Date.now() - ownerAt < 20000) { note.textContent = '조금 뒤에 다시 보내 주세요 (20초).'; go.disabled = false; return; }
          // 12-19 사장님 "사장한테 메시지가 안 돼": 리모컨 '손님 메시지' 칸(RTDB omsg)에 넣고 + 휴대폰 알림(ntfy)도 같이 · 둘 중 하나만 돼도 보낸 걸로
          const m = { fu: LIVE ? myKey : ME_ID, fg: ME_ID, fn: info.nick.slice(0, 10), st: (info.seat || '').slice(0, 10), tx, t: Date.now() };
          const a = new Promise((ok, no) => whenReady(() => { if (LIVE) db.ref(`omsg/${day}`).push(m).then(ok, no); else { const l = lsGet('nsnet-omsg-' + day, []); l.push(m); lsSet('nsnet-omsg-' + day, l.slice(-60)); ok(); } }));
          const b = fetch('/.netlify/functions/ntfy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: `💬 ${info.nick} 손님 메시지${info.seat ? ' · ' + info.seat : ''}`, message: tx, priority: 4, tags: ['speech_balloon'] }) }).then(r => { if (!r.ok) throw 0; });
          const res = await Promise.allSettled([Promise.race([a, new Promise((_, no) => setTimeout(no, 8000))]), b]);
          if (!res.some(x => x.status === 'fulfilled')) throw new Error('send'); ownerAt = Date.now(); }
        else await sendMsg(tgt.key, { fu: LIVE ? myKey : ME_ID, fg: ME_ID, fn: info.nick.slice(0, 10), tx, t: Date.now() });
        try { say(me, '✉️ 보냈어요!'); } catch (e) {} box.hidden = true;
      } catch (e) { note.textContent = e.message === 'test' ? '시험 서버라 사장님 폰엔 안 가요(진짜 사이트에선 가요).' : '못 보냈어요. 잠시 뒤 다시 해 주세요.'; go.disabled = false; } };
  }
  let inT = 0;
  onMsg(v => { if (!v || !v.tx || block().includes(v.fu)) return;
    inb.innerHTML = `<div>✉️ <b>${esc(v.fn || '손님')}</b>${/님$/.test(v.fn || '') ? '' : '님'}의 메시지</div><p>${esc(v.tx)}</p><div class="row"><button data-b>🚫 안 받기</button><button data-x>닫기</button><button class="go" data-r>답장</button></div>`;
    inb.hidden = false; try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) {}
    try { const c = guests.find(g => g.gid === v.fg); if (c) say(c, '✉️'); } catch (e) {}
    clearTimeout(inT); inT = setTimeout(() => { inb.hidden = true; }, 20000);
    inb.querySelector('[data-x]').onclick = () => { inb.hidden = true; };
    inb.querySelector('[data-b]').onclick = () => { const b = block(); b.push(v.fu); lsSet('nsnet-block', b.slice(-50)); inb.hidden = true; };
    inb.querySelector('[data-r]').onclick = () => { inb.hidden = true; let me = null; try { me = guests.find(g => g.gid === ME_ID); } catch (e) {} compose({ k: 'g', name: v.fn || '손님', key: v.fu }, me); };
  });
  window.NET3D = { compose };
})();
