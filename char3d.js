/* 낯선 — 손님 폰 3D 매장용 '진짜 3D 캐릭터' (2026-12-19 사장님: "캐릭터 디자인도 진짜 3D 캐릭터처럼, 움직임도 더 자연스럽게")
   폰 모드(screen.html?me=)에서만 씀. 매장 스크린은 그대로(종이 인형처럼 세운 픽셀 캐릭터).
   손님이 고른 모습(성별·머리 모양·머리색·피부·옷·바지/치마·안경·모자 등)을 둥근 3D 인형으로 옮기고,
   몸·머리·팔·다리를 따로 움직여 걷기(팔다리 교차)·앉기(무릎 굽힘)·숨쉬기·고개 끄덕임·눈 깜빡임을 함. */
(function () {
  if (typeof PHONE === 'undefined' || !PHONE) return;
  const HEX = /^#[0-9a-f]{6}$/i, isHex = c => HEX.test(c || '');
  const shadeC = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
  const MC = new Map(); const mat = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); let m = MC.get(k); if (!m) { m = new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {})); MC.set(k, m); } return m; };
  const GC = new Map(); const geo = (k, f) => { let g = GC.get(k); if (!g) { g = f(); GC.set(k, g); } return g; };
  const mesh = (parent, g, m, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); if (sx != null) o.scale.set(sx, sy, sz); parent.add(o); return o; };
  const sph = (r, ws, hs, ps, pl, ts, tl) => geo(`s${r},${ws},${hs},${ps},${pl},${ts},${tl}`, () => new THREE.SphereGeometry(r, ws || 24, hs || 16, ps || 0, pl == null ? Math.PI * 2 : pl, ts || 0, tl == null ? Math.PI : tl));
  const cyl = (rt, rb, h, s) => geo(`c${rt},${rb},${h},${s}`, () => new THREE.CylinderGeometry(rt, rb, h, s || 16));
  const box = (w, h, d) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
  const HR = .23;   // 머리 반지름

  // 얼굴 그림(눈·볼·입) — 머리 앞쪽 곡면에 붙임
  function faceTex(o) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const eye = '#2a1a1e', L = [92, 164], Y = 132;
    if (o.closed) {   // 눈 감은 그림: 눈 자리를 피부색으로 덮고 곡선
      L.forEach(x => { g.fillStyle = o.skin; g.beginPath(); g.ellipse(x, Y, 17, 22, 0, 0, 7); g.fill(); g.strokeStyle = eye; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(x, Y - 2, 12, .2 * Math.PI, .8 * Math.PI); g.stroke(); });
    } else if (o.ey === 1) {   // 웃는 눈 ^^
      L.forEach(x => { g.strokeStyle = eye; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(x, Y + 6, 13, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); });
    } else {
      L.forEach(x => { g.fillStyle = eye; g.beginPath(); g.ellipse(x, Y, 16, o.ey === 3 ? 13 : 21, 0, 0, 7); g.fill();
        g.fillStyle = '#5a3a4a'; g.beginPath(); g.ellipse(x, Y + 6, 9, 9, 0, 0, Math.PI); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, Y - 7, 5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 5, Y + 5, 2.5, 0, 7); g.fill();
        if (o.ey === 2 || o.fem) { g.strokeStyle = eye; g.lineWidth = 3; g.beginPath(); g.moveTo(x + (x < 128 ? -13 : 13), Y - 10); g.lineTo(x + (x < 128 ? -19 : 19), Y - 16); g.stroke(); } });
    }
    if (!o.closed) {
      g.fillStyle = '#f39aa6'; [70, 186].forEach(x => { g.beginPath(); g.ellipse(x, Y + 34, 17, 10, 0, 0, 7); g.fill(); });
      g.strokeStyle = '#8a3a3a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(128, Y + 30, 9, .15 * Math.PI, .85 * Math.PI); g.stroke();
      g.strokeStyle = shadeC(o.hair, .9); g.lineWidth = 5; [[92, -1], [164, 1]].forEach(([x]) => { g.beginPath(); g.moveTo(x - 12, Y - 34); g.quadraticCurveTo(x, Y - 40, x + 12, Y - 34); g.stroke(); });   // 눈썹
    }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  const FACE_G = () => sph(HR + .002, 32, 20, Math.PI / 2 - .9, 1.8, Math.PI / 2 - .7, 1.4);

  function makeChar3D(nick, look, drink, sit, me) {
    look = look || {};
    const style = /^[mf][0-3][01][0-3]$/.test(look.style || '') ? look.style : 'm000';
    const fem = style[0] === 'f', hs = +style[1], bt = +style[2], ac = +style[3];
    const ex = /^[0-9a-z]{5}$/.test(look.ex || '') ? [...look.ex].map(c => parseInt(c, 36)) : [0, 0, 0, 0, 0];
    const [hx, tp, ey, ax2] = ex;
    let cs = ''; try { cs = look.__cos != null ? look.__cos : (look.cos ? (N.cosOf(THEME, look, N.bizDate()) || {}).k || '' : ''); } catch (e) { cs = ''; }
    const has = k => String(cs).split('+').some(x => x.includes(k));
    let hair = isHex(look.hair) ? look.hair : '#1c1416', skin = isHex(look.skin) ? look.skin : '#f0c4a0', shirt = isHex(look.shirt) ? look.shirt : '#2f3a52', pants = isHex(look.pants) ? look.pants : '#2a2f45';
    if (has('santasuit')) { shirt = '#d6262e'; pants = '#d6262e'; } if (has('elf')) { shirt = '#2a8a4a'; pants = '#c8262e'; } if (has('rudsuit')) { shirt = '#8a5a34'; pants = '#6a4226'; } if (has('treesuit')) { shirt = '#1f7a3a'; pants = '#1f6a34'; }
    const SK = mat(skin), SH = mat(shirt), PA = mat(pants), HA = mat(hair), SHOE = mat('#1c1a20');
    const skirt = fem && (bt === 1 || tp === 5);
    const grp = new THREE.Group(), body = new THREE.Group(), rig = new THREE.Group(); grp.add(body); body.add(rig);
    const HIP = .36; rig.position.y = HIP;
    // 다리: 엉덩이 → 무릎 → 발
    const legs = [-1, 1].map(s => { const hip = new THREE.Group(); hip.position.set(s * .072, 0, 0); rig.add(hip);
      mesh(hip, cyl(.062, .056, .18), skirt ? SK : PA, 0, -.09, 0);
      const knee = new THREE.Group(); knee.position.y = -.18; hip.add(knee);
      mesh(knee, cyl(.054, .048, .13), skirt ? SK : PA, 0, -.065, 0);
      mesh(knee, box(.1, .065, .17), SHOE, 0, -.155, .028); mesh(knee, sph(.05, 12, 8), SHOE, 0, -.15, .1, 1, .65, 1);
      return { hip, knee }; });
    // 몸통
    const torso = new THREE.Group(); rig.add(torso);
    mesh(torso, cyl(.135, .14, .1), skirt ? SH : PA, 0, .03, 0, 1, 1, .78);
    if (skirt) mesh(torso, cyl(.13, .22, .2, 20), tp === 5 ? SH : PA, 0, -.05, 0, 1, 1, .85);
    mesh(torso, cyl(fem ? .118 : .132, fem ? .132 : .142, .3, 20), SH, 0, .22, 0, 1, 1, .74);
    mesh(torso, sph(fem ? .118 : .132, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), SH, 0, .37, 0, 1, .45, .74);   // 둥근 어깨
    if (has('santasuit')) { mesh(torso, cyl(.145, .145, .04), mat('#1a1a1a'), 0, .1, 0, 1, 1, .78); mesh(torso, box(.05, .04, .02), mat('#e8c040'), 0, .1, .112); }
    if (tp === 2 && !cs) mesh(torso, box(.035, .14, .01), mat('#c8303a'), 0, .27, .1);   // 넥타이
    mesh(torso, cyl(.05, .055, .07), SK, 0, .41, 0);   // 목
    // 팔: 어깨 → 팔꿈치 → 손
    const arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * (fem ? .148 : .162), .34, 0); torso.add(sh);
      mesh(sh, sph(.05, 12, 8), SH, 0, 0, 0); mesh(sh, cyl(.048, .044, .15), SH, 0, -.075, 0);
      const el = new THREE.Group(); el.position.y = -.15; sh.add(el);
      mesh(el, cyl(.042, .038, .12), tp === 10 || tp === 7 ? SK : SH, 0, -.06, 0);
      const hand = mesh(el, sph(.046, 14, 10), SK, 0, -.13, 0);
      return { sh, el, hand }; });
    // 머리
    const head = new THREE.Group(); head.position.y = .62; torso.add(head);
    mesh(head, sph(HR, 32, 24), SK, 0, 0, 0, 1, .96, .96);
    [-1, 1].forEach(s => mesh(head, sph(.045, 12, 8), SK, s * .222, -.02, 0, .6, 1, 1));
    const faceM = new THREE.MeshBasicMaterial({ map: faceTex({ ey, fem, hair, skin }), alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const face = mesh(head, FACE_G(), faceM, 0, 0, 0, 1, .96, .96); face.renderOrder = 1;
    const blinkMesh = mesh(head, FACE_G(), new THREE.MeshBasicMaterial({ map: faceTex({ closed: 1, skin, hair }), alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 0, 0, .001, 1, .96, .96); blinkMesh.visible = false; blinkMesh.renderOrder = 2;
    if (has('rudnose')) mesh(head, sph(.04, 12, 8), mat('#e01a2a', { emissive: '#a00010', emissiveIntensity: .6 }), 0, -.05, .225);
    // 머리카락
    const male = !fem, capTL = hx === 7 ? 1.4 : hx === 15 ? .95 : (male && (hx === 3 || hx === 11 || hx === 12 || hx === 14 || hx === 16)) ? 1.05 : 1.2;
    mesh(head, sph(HR + .018, 32, 16, 0, Math.PI * 2, 0, capTL), HA, 0, .005, 0, 1.02, .98, 1);
    mesh(head, sph(HR + .02, 32, 16, Math.PI * .9, Math.PI * 1.2, 0, fem ? 2.15 : 1.8), HA, 0, 0, -.004, 1.02, .98, 1.02);   // 옆·뒷머리
    if (fem && !(hx === 3 || hx === 12)) [-1, 1].forEach(s => mesh(head, sph(.075, 14, 10), HA, s * .165, .07, .14, 1, .9, .6));   // 앞머리 볼륨
    const longHair = (fem && (hs === 2 || hx === 4 || hx === 11 || hx === 18)) || (male && hs === 2);
    if (longHair) { mesh(head, sph(.22, 20, 14), HA, 0, -.2, -.12, 1.05, 1.35, .5); [-1, 1].forEach(s => mesh(head, sph(.08, 12, 10), HA, s * .19, -.2, -.02, .7, 1.8, .8)); }
    if (hs === 1) [-1, 1].forEach(s => mesh(head, sph(.07, 12, 10), HA, s * .21, -.1, .02, .6, 1.7, .9));
    if (hs === 3 && fem) { mesh(head, sph(.09, 14, 10), HA, .24, .08, -.1, .8, 1, .8); mesh(head, sph(.07, 14, 10), HA, .27, -.1, -.1, .7, 1.6, .7); }
    if (hs === 3 && male) mesh(head, sph(.08, 14, 10), HA, 0, .25, .02, 1, .7, 1);
    if (hx === 2) mesh(head, sph(.095, 16, 12), HA, 0, .265, -.04);   // 똥머리
    if (hx === 9) [-1, 1].forEach(s => { mesh(head, sph(.085, 16, 12), HA, s * .16, .2, -.02); mesh(head, cyl(.05, .05, .02), mat('#ff7ab0'), s * .15, .14, -.02); });
    if (hx === 5) { mesh(head, sph(.09, 16, 12), HA, 0, .02, -.29, .75, 1.5, .75); mesh(head, cyl(.035, .035, .03), mat('#e23b4a'), 0, .1, -.26); }   // 포니테일
    if (hx === 8) for (let i = 0; i < 6; i++) { const a = -1.2 + i * .48, sp = mesh(head, geo('cone', () => new THREE.ConeGeometry(.05, .13, 8)), HA, Math.sin(a) * .15, .2 + Math.cos(a) * .04, Math.cos(a) * .05); sp.rotation.z = -a * .5; }
    if (hx === 10) mesh(head, box(.2, .04, .04), mat('#b48aff'), 0, .17, -.17);
    // 소품
    const HAT = ac === 2 || ax2 === 2 || ax2 === 7 || has('santa') || has('elf');
    if (ac === 1 || ax2 === 6) { const fr = mat(ax2 === 6 ? '#ff7ab0' : '#2a1e1e'); [-1, 1].forEach(s => { mesh(head, geo('tor', () => new THREE.TorusGeometry(.046, .007, 8, 24)), fr, s * .082, -.005, .222); if (ax2 === 6) mesh(head, geo('lens', () => new THREE.CircleGeometry(.044, 20)), mat('#ffc4da'), s * .082, -.005, .221); }); mesh(head, box(.06, .008, .008), fr, 0, .005, .226); }
    if (ax2 === 1) { const k = mat('#141018'); [-1, 1].forEach(s => mesh(head, box(.1, .055, .012), k, s * .082, -.002, .228)); mesh(head, box(.05, .01, .01), k, 0, .01, .23); }
    if (ac === 2 && !has('santa') && !has('elf')) { const cc = mat(shadeC(shirt, .7)); mesh(head, sph(HR + .03, 28, 14, 0, Math.PI * 2, 0, 1.15), cc, 0, .02, 0); const br = mesh(head, cyl(.15, .15, .016, 24), cc, 0, .1, .2, 1, 1, .9); br.rotation.x = .25; }
    if ((ax2 === 2 || ax2 === 7) && !has('santa') && !has('elf')) { const bc = mat(shadeC(shirt, .85)); mesh(head, sph(HR + .032, 28, 14, 0, Math.PI * 2, 0, 1.3), bc, 0, .02, 0); mesh(head, sph(.05, 12, 8), mat('#f4f0ea'), 0, .28, 0); }
    if (ax2 === 4 && !HAT) { const hb = mesh(head, geo('hb', () => new THREE.TorusGeometry(HR + .02, .014, 8, 32, Math.PI)), mat('#ff7ab0'), 0, .03, .03); hb.rotation.y = Math.PI / 2; hb.rotation.z = -.15; }
    if (ax2 === 8) { const hp = mat('#2a2a32'); const band = mesh(head, geo('hp', () => new THREE.TorusGeometry(HR + .035, .015, 8, 32, Math.PI)), hp, 0, 0, 0); band.rotation.y = Math.PI / 2; [-1, 1].forEach(s => { const e = mesh(head, cyl(.06, .06, .05, 18), mat('#ff7ab0'), s * .24, -.02, 0); e.rotation.z = Math.PI / 2; }); }
    if (ax2 === 3) [-1, 1].forEach(s => mesh(head, sph(.018, 8, 6), mat('#ffd84a', { emissive: '#806000', emissiveIntensity: .4 }), s * .225, -.075, 0));
    if (ax2 === 5) { mesh(head, sph(.03, 10, 8), mat('#ffe060'), .15, .17, .1); [0, 1, 2, 3, 4].forEach(i => { const a = i / 5 * Math.PI * 2; mesh(head, sph(.028, 10, 8), mat('#ff8ac0'), .15 + Math.cos(a) * .035, .17 + Math.sin(a) * .035, .095); }); }
    if (ac === 3) [-1, 1].forEach(s => mesh(head, sph(.04, 10, 8), mat('#e23b4a'), .14 + s * .04, .2, .02, 1.2, .8, .6));
    if (has('santa')) { const red = mat('#d6262e'), wh = mat('#f8f6f2'); const h = mesh(head, geo('santa', () => new THREE.ConeGeometry(.22, .34, 20)), red, -.03, .26, -.02); h.rotation.z = .35; const brim = mesh(head, geo('sbrim', () => new THREE.TorusGeometry(.215, .04, 10, 28)), wh, 0, .13, 0); brim.rotation.x = Math.PI / 2; mesh(head, sph(.05, 12, 8), wh, -.15, .4, -.02); }
    else if (has('elf')) { const h = mesh(head, geo('elf', () => new THREE.ConeGeometry(.2, .36, 20)), mat('#2a8a4a'), .03, .27, -.02); h.rotation.z = -.4; const brim = mesh(head, geo('ebrim', () => new THREE.TorusGeometry(.21, .03, 10, 28)), mat('#c8262e'), 0, .13, 0); brim.rotation.x = Math.PI / 2; }
    if (has('rud')) [-1, 1].forEach(s => { const a = mesh(head, cyl(.014, .018, .16, 6), mat('#8a5a34'), s * .12, .27, 0); a.rotation.z = -s * .35; const b = mesh(head, cyl(.012, .014, .08, 6), mat('#8a5a34'), s * .17, .31, 0); b.rotation.z = -s * 1.1; });
    // 손에 든 잔(서 있을 때만 — 앉으면 테이블 잔이 따로 놓임)
    const glass = new THREE.Group(); arms[1].hand.add(glass); glass.position.set(0, .02, .04);
    { const dk = (typeof DRINK3D !== 'undefined' && DRINK3D[drink]) || ['#e05a7a', 'mart'], [col, ty] = dk, liq = mat(col, { emissive: col, emissiveIntensity: .35 }), gl = mat('#cfe2ea');   // 유리: 이 장면에선 투명 재료가 안 보여서 연한 색으로
      if (ty === 'mart') { mesh(glass, cyl(.006, .006, .07, 6), gl, 0, .035, 0); mesh(glass, geo('mcone', () => new THREE.ConeGeometry(.055, .06, 16, 1, true)), gl, 0, .1, 0).rotation.x = Math.PI; mesh(glass, geo('mliq', () => new THREE.ConeGeometry(.045, .045, 16)), liq, 0, .095, 0).rotation.x = Math.PI; }
      else if (ty === 'flute') { mesh(glass, cyl(.006, .006, .05, 6), gl, 0, .025, 0); mesh(glass, cyl(.022, .018, .11, 12), liq, 0, .1, 0); }
      else if (ty === 'mug') { mesh(glass, cyl(.04, .04, .1, 14), liq, 0, .05, 0); mesh(glass, cyl(.041, .041, .025, 14), mat('#fffaf0'), 0, .11, 0); }
      else { mesh(glass, cyl(.035, .033, .07, 14), gl, 0, .035, 0); mesh(glass, cyl(.031, .03, .035, 14), liq, 0, .02, 0); } }
    glass.visible = !sit;
    // 이름표 · 그림자
    const topY = HIP + .62 + .25 + (HAT ? .14 : 0);
    const lb = label(nick, me ? '#ffd36a' : '#e8d8cc'); lb.position.y = topY + .1; grp.add(lb);
    if (!sit) { const sh = new THREE.Mesh(new THREE.CircleGeometry(.24, 18), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .3, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .01; grp.add(sh); }
    scene.add(grp);
    const c = { grp, body, blinkMesh, lb, n: { h: (topY - .1) / PXM }, look, drink, nick, sit, me, bubble: null, sayAt: 0, ph: Math.random() * 6, rig, legs, arms, head, torso, glass, is3d: true, HIP, topY };
    pose3D(c, 0, 0, sit ? 'sit' : 'stand'); return c;
  }

  // ---------- 움직임 ----------
  // mode: 'walk'(걷기, w=0~1 세기) · 'stand'(서서 숨쉬기) · 'sit'(앉아서 잔 들기·고개 끄덕)
  function pose3D(c, t, w, mode) {
    const s = t / 1000, ph = c.ph, L = c.legs, A = c.arms;
    A.forEach(a => { a.el.rotation.z = 0; a.sh.rotation.y = 0; }); c.torso.rotation.z = 0; c.rig.rotation.set(0, 0, 0); if (c.sitY != null && mode === 'sit') c.rig.position.y = c.sitY;
    if (mode === 'sit') {
      L.forEach((l, i) => { l.hip.rotation.x = -1.5 + Math.sin(s * 1.3 + ph + i * 2) * .04; l.knee.rotation.x = 1.45 + Math.sin(s * 1.7 + ph + i) * .12; l.hip.rotation.z = (i ? 1 : -1) * .05; });
      A[0].sh.rotation.x = -.55; A[0].el.rotation.x = -.7; A[0].sh.rotation.z = .1;
      const sip = (Math.sin(s * .35 + ph) + 1) / 2, lift = sip > .93 ? (sip - .93) / .07 : 0;   // 가끔 한 모금
      A[1].sh.rotation.x = -.5 - lift * .7; A[1].el.rotation.x = -.9 - lift * .8; A[1].sh.rotation.z = -.1;
      c.head.rotation.x = Math.sin(s * .9 + ph) * .05 - lift * .2; c.head.rotation.z = Math.sin(s * .5 + ph) * .06; c.head.rotation.y = Math.sin(s * .3 + ph) * .25;
      c.torso.rotation.x = .08; c.torso.scale.y = 1 + Math.sin(s * 2.2 + ph) * .012; return; }
    const k = Math.max(0, Math.min(1, w)), f = s * 9.5 + ph, sw = Math.sin(f);
    L.forEach((l, i) => { const d = i ? -sw : sw; l.hip.rotation.x = d * .62 * k; l.hip.rotation.z = 0; l.knee.rotation.x = Math.max(0, -Math.cos(f + (i ? Math.PI : 0))) * .85 * k; });
    A.forEach((a, i) => { const d = i ? sw : -sw; a.sh.rotation.x = d * .55 * k + (1 - k) * Math.sin(s * 1.6 + ph + i) * .05; a.sh.rotation.z = (i ? -1 : 1) * (.06 + (1 - k) * .04); a.el.rotation.x = -.25 - k * .25 - (i && c.glass.visible ? (1 - k) * .9 : 0); });
    c.torso.rotation.x = k * .08; c.torso.rotation.y = sw * .12 * k; c.torso.scale.y = 1 + Math.sin(s * 2.2 + ph) * .012 * (1 - k);
    c.head.rotation.x = -k * .04 + Math.sin(s * 1.1 + ph) * .03 * (1 - k); c.head.rotation.z = Math.sin(s * .7 + ph) * .05 * (1 - k); c.head.rotation.y = Math.sin(s * .4 + ph) * .3 * (1 - k);
    c.rig.position.y = c.HIP + Math.abs(Math.cos(f)) * .035 * k;
  }
  // 앉은 손님: 의자 높이에 엉덩이를 맞춤(오너바 의자 .56 · 테이블 의자 .43 · 스탠딩 방석)
  function seatFix(c) {
    if (c.seatOK === c.grp.position.y) return; c.seatOK = c.grp.position.y;
    let top; const s = c.seat != null ? ALLSEATS[c.seat] : null;
    if (s) top = s.kind === '오너바' ? .56 : .43; else top = c.grp.position.y + .21;
    c.rig.position.y = c.sitY = top - c.grp.position.y + .055; c.lb.position.y = c.topY + .1 - (c.HIP - c.rig.position.y);
  }
  // ---------- 동작(손님 폰에서 고르는 것, 2026-12-19 사장님 "캐릭터로 할 수 있는 옵션이 많았으면") ----------
  // c.emote = { k, t0, dur } — 기본 자세 위에 덮어씀(앞뒤 0.2초는 부드럽게 섞임)
  const EMO = { hi5: 1600, shake: 2200, pet: 3000, talk: 3000, nod: 1600, wave: 2600, dance: 5200, jump: 1500, bow: 1800, heart: 2600, clap: 2400, think: 3200, sleep: 4000, v: 2400, spin: 1600, cheer: 2600, shy: 2600 };
  function emote(c, t) {
    const e = c.emote; if (!e) return; const el = t - e.t0; if (el > e.dur) { c.emote = null; c.rig.rotation.set(0, 0, 0); c.glass.visible = !c.sit; return; }
    const a = Math.max(0, Math.min(1, el / 200, (e.dur - el) / 200)), s = el / 1000, A = c.arms, L = c.legs, sit = c.sit;
    const mix = (o, k, v) => { o[k] = o[k] * (1 - a) + v * a; };
    const up = (arm, side, z, x, ez) => { mix(arm.sh.rotation, 'z', side * z); mix(arm.sh.rotation, 'x', x || 0); mix(arm.el.rotation, 'x', ez || 0); };
    c.glass.visible = !sit && !['heart', 'clap', 'cheer', 'dance'].includes(e.k);
    switch (e.k) {
      case 'hi5': { const k = Math.min(1, el / 500); up(A[1], 1, .35, -2.7 * k, -.15); mix(c.torso.rotation, 'x', -.06); break; }
      case 'shake': up(A[1], 1, .15, -1.15 + Math.sin(s * 16) * .18 * (el < 1600 ? 1 : 0), -.35); mix(c.head.rotation, 'x', .12); break;
      case 'pet': { up(A[1], 1, .1, -1.0 - Math.sin(s * 6) * .15, -.3); mix(c.torso.rotation, 'x', .45); mix(c.head.rotation, 'x', .3);
        if (!sit) { L.forEach(l => { mix(l.hip.rotation, 'x', -1.0); mix(l.knee.rotation, 'x', 1.7); }); c.rig.position.y -= .14 * a; } break; }
      case 'talk': up(A[1], 1, .3 + Math.sin(s * 5) * .15, -.7 + Math.sin(s * 7) * .25, -1.1); up(A[0], -1, .2, -.4 + Math.sin(s * 6 + 1) * .2, -.8); mix(c.head.rotation, 'x', Math.sin(s * 8) * .08); mix(c.head.rotation, 'z', Math.sin(s * 3) * .1); break;
      case 'nod': mix(c.head.rotation, 'x', Math.max(0, Math.sin(s * 9)) * .35); break;
      case 'wave': up(A[1], 1, 2.5, 0, 0); mix(A[1].el.rotation, 'z', Math.sin(s * 13) * .6); mix(c.head.rotation, 'z', -.12); break;
      case 'dance': { const b = Math.sin(s * 9); up(A[0], -1, 1.2 + b * .9, -.3, -.6); up(A[1], 1, 1.2 - b * .9, -.3, -.6); mix(c.torso.rotation, 'z', b * .18); mix(c.head.rotation, 'z', -b * .2);
        if (!sit) { c.rig.position.y += Math.abs(Math.cos(s * 9)) * .05 * a; mix(c.rig.rotation, 'y', Math.sin(s * 2.2) * .9); L.forEach((l, i) => mix(l.knee.rotation, 'x', Math.max(0, (i ? b : -b)) * .7)); } break; }
      case 'jump': { const ph = (el % 750) / 750, h = Math.sin(ph * Math.PI); up(A[0], -1, 2.6 * h, 0, 0); up(A[1], 1, 2.6 * h, 0, 0); c.rig.position.y += h * (sit ? .06 : .28) * a; if (!sit) L.forEach(l => mix(l.knee.rotation, 'x', (1 - h) * .5)); break; }
      case 'bow': { const k = Math.sin(Math.min(1, el / (e.dur * .8)) * Math.PI); mix(c.torso.rotation, 'x', .75 * k); mix(c.head.rotation, 'x', .3 * k); up(A[0], -1, .05, .2, 0); up(A[1], 1, .05, .2, 0); break; }
      case 'heart': up(A[0], -1, 2.75, 0, 0); up(A[1], 1, 2.75, 0, 0); mix(A[0].el.rotation, 'z', -1.5); mix(A[1].el.rotation, 'z', 1.5); mix(c.head.rotation, 'z', Math.sin(s * 4) * .12); break;
      case 'clap': { const k = Math.abs(Math.sin(s * 14)); up(A[0], -1, -(.25 + k * .3), -1.25, -.5); up(A[1], 1, -(.25 + k * .3), -1.25, -.5); mix(c.head.rotation, 'x', -.1); break; }
      case 'think': up(A[1], 1, .25, -.9, -2.1); up(A[0], -1, -.35, -.5, -1.4); mix(c.head.rotation, 'z', .22); mix(c.head.rotation, 'x', -.1); break;
      case 'sleep': mix(c.head.rotation, 'x', .35 + Math.sin(s * 2.4) * .12); mix(c.head.rotation, 'z', .15); mix(c.torso.rotation, 'x', .12); up(A[0], -1, .05, 0, 0); up(A[1], 1, .05, 0, 0); if (c.blinkMesh) c.blinkMesh.visible = true; break;
      case 'v': up(A[1], 1, .5, -1.1, -1.7); mix(A[1].sh.rotation, 'y', -.3); mix(c.head.rotation, 'z', -.18); mix(c.torso.rotation, 'z', .08); break;
      case 'spin': if (!sit) mix(c.rig.rotation, 'y', Math.min(1, el / (e.dur - 250)) * Math.PI * 2); up(A[0], -1, 1.3, 0, 0); up(A[1], 1, 1.3, 0, 0); break;
      case 'cheer': { const k = Math.abs(Math.sin(s * 7)); up(A[0], -1, 2.2 + k * .5, 0, -.3); up(A[1], 1, 2.2 + k * .5, 0, -.3); c.rig.position.y += k * (sit ? .02 : .08) * a; break; }
      case 'shy': up(A[0], -1, -.45, -1.0, -2.0); up(A[1], 1, -.45, -1.0, -2.0); mix(c.head.rotation, 'x', .25); mix(c.head.rotation, 'y', Math.sin(s * 3) * .25); mix(c.torso.rotation, 'y', Math.sin(s * 3) * .15); break;
    }
  }
  window.CHAR3D = { make: makeChar3D, pose: pose3D, seatFix, emote, EMO };
})();
