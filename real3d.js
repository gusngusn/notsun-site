/* 낯선 — 손님 폰 3D 매장을 실제 매장 사진처럼(2026-12-19 대표님 "실사요소를 더 넣어서 좀 더 깔끔하고 더 진짜처럼", 매장 사진 7장)
   폰 모드(screen.html?me=)에서만. 매장 스크린 화면은 그대로.
   사진에서 옮긴 것: 테라코타 붉은 벽 + 천장 쪽 붉은 LED 띠 · 회색 콘크리트 바닥 · 술장(검은 틀, 분홍 빛 골유리 뒤판, 유리 선반, 4번째 칸은 잔)
   · 술장 위 위스키 상자 줄 · 바(어두운 상판, 회색 나무 앞판, 상판 밑 흰 LED, 발 받침) · 바 의자(검은 바가지 의자 + 흰 방석, 둥근 받침)
   · 테이블 의자(검은 바가지 의자) · 짙은 회색 테이블 · 은색 무선 버섯 조명 · 테이블 QR 받침 · 천장 빔프로젝터 */
(function () {
  if (typeof PHONE === 'undefined' || !PHONE || /[?&]old3d\b/.test(location.search)) return;
  const T = THREE, hex = m => m && m.color ? '#' + m.color.getHexString() : '';
  const gp = (m, k) => m.geometry && m.geometry.parameters ? m.geometry.parameters[k] : undefined;
  const near = (a, b, e) => Math.abs(a - b) < (e || .002);
  const lam = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
  const add = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); (p || scene).add(o); return o; };
  const tex = (w, h, draw, rx, ry) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = 8; return t; };
  let s0 = 7; const rnd = () => (s0 = (s0 * 9301 + 49297) % 233280) / 233280;
  const meshes = []; scene.traverse(o => { if (o.isMesh && o.parent === scene) meshes.push(o); });
  const kill = o => { if (o.parent) o.parent.remove(o); };

  // ---------- 바닥: 회색 콘크리트(얼룩·줄눈) ----------
  const concrete = tex(512, 512, (g, w, h) => { g.fillStyle = '#5a5552'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 70 + rnd() * 40 | 0; g.fillStyle = `rgba(${v},${v - 4},${v - 6},${.08 + rnd() * .12})`; const r = 2 + rnd() * 26; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,26,26,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, 4, 4);
  meshes.forEach(m => { if (gp(m, 'width') === RW && gp(m, 'height') === .1 && gp(m, 'depth') === RD) m.material = lam('#b0aaa4', { map: concrete });
    if (gp(m, 'width') === RW && near(gp(m, 'height'), .005) && near(gp(m, 'depth'), .02)) kill(m); });   // 옛 나무 줄무늬 지움

  // ---------- 벽: 테라코타 붉은 벽(옅은 미장 결) + 천장 쪽 붉은 LED 띠 ----------
  const plaster = tex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 225 + rnd() * 30 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 10, 2 + rnd() * 10); } }, 3, 2);
  const WALL = lam('#8a3026', { map: plaster });
  [wallBack, wallLeft, wallRight].forEach(gr => gr.children.forEach(m => { if (m.isMesh && hex(m.material) === '#6a1618') m.material = WALL; }));
  const LED = new T.MeshBasicMaterial({ color: '#ff6a5a' });
  const ledGlow = new T.MeshBasicMaterial({ color: '#ff5040', transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false });
  [[0, -RD / 2 + .07, RW, 0], [-RW / 2 + .07, 0, RD, 1], [RW / 2 - .07, 0, RD, 1]].forEach(([x, z, len, side]) => {
    const b = add(new T.BoxGeometry(side ? .03 : len, .03, side ? len : .03), LED, x, RH - .12, z);
    const g = add(new T.PlaneGeometry(len, .9), ledGlow, x + (side ? (x < 0 ? .005 : -.005) : 0), RH - .5, z + (side ? 0 : .005)); if (side) g.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; });

  // ---------- 술장: 검은 틀 · 분홍 빛 골유리 뒤판 · 유리 선반 · 4번째 칸은 잔 ----------
  const fluted = tex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd2c8'); gr.addColorStop(.5, '#ffb4a8'); gr.addColorStop(1, '#ff9e94'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(160,60,60,.18)'; g.fillRect(x + 5, 0, 2, h); } }, 6, 1);
  const FRAME = lam('#1c1a19'), GLASS = lam('#f4dcd6', { emissive: '#ffb0a0', emissiveIntensity: .35 });
  meshes.forEach(m => { const c = hex(m.material), x = m.position.x;
    if (x < -2.9 && (c === '#2a1610' || c === '#1e100c')) m.material = FRAME;   // 틀·칸막이·뒤판
    else if (x < -2.9 && c === '#3a2418' && near(gp(m, 'height'), .035)) { m.material = GLASS; m.scale.y = .45; }   // 선반 → 얇은 유리
    else if (x < -3.2 && c === '#ffa860') { m.material = new T.MeshBasicMaterial({ map: fluted }); }   // 뒤판 빛 → 분홍 골유리
    else if (near(x, -3.0, .01) && c === '#ffe2b0') m.material = new T.MeshBasicMaterial({ color: '#fff0ec' });   // 세로 조명 막대
  });
  { const bp = add(new T.PlaneGeometry(CZ1 - CZ0, CY1 - CY0), new T.MeshBasicMaterial({ map: fluted }), -3.232, (CY0 + CY1) / 2, CMID); bp.rotation.y = Math.PI / 2; }   // 벽 앞에 분홍 골유리 뒤판(옛 뒤판은 벽 속에 묻혀 안 보였음)
  scene.traverse(o => { if (o.isPointLight && near(o.position.x, -2.6, .01) && near(o.position.y, 1.4, .01)) { o.color.set('#ff9e94'); o.intensity = .45; } });
  // 4번째 칸(입구 쪽): 술병 대신 칵테일·와인 잔
  const B3z0 = CZ0 + 3 * CWd, B3z1 = CZ1;
  meshes.forEach(m => { const p = m.position; if (m.parent && p.x > -3.2 && p.x < -3.05 && p.z > B3z0 + .04 && p.z < B3z1 - .04 && p.y > CY0 && p.y < CY1 - .05) kill(m); });
  const GL = lam('#ffffff', { emissive: '#ffd8d0', emissiveIntensity: .5, transparent: true, opacity: .55 });
  const coneG = new T.ConeGeometry(.04, .05, 14, 1, true), bowlG = new T.SphereGeometry(.035, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), stemG = new T.CylinderGeometry(.004, .004, .08, 6), footG = new T.CylinderGeometry(.025, .025, .004, 12);
  for (let r = 0; r < CR; r++) for (let k = 0; k < 5; k++) { const y = CY0 + r * CRh + .02, z = B3z0 + .12 + k * (CWd - .24) / 4, x = -3.12 + (k % 2) * .06;
    add(footG, GL, x, y, z); add(stemG, GL, x, y + .04, z);
    if (r % 2) { const c = add(coneG, GL, x, y + .105, z); c.rotation.x = Math.PI; } else { const b = add(bowlG, GL, x, y + .115, z); b.rotation.x = Math.PI; } }
  // 술장 위 위스키 상자·통 줄
  for (let i = 0; i < 14; i++) { const z = CZ0 + .15 + i * (CZ1 - CZ0 - .3) / 13, h = .2 + rnd() * .12;
    if (i % 3 === 1) add(new T.CylinderGeometry(.05, .05, h, 14), lam(['#2a2a2c', '#c8bca8', '#3a2a20'][i % 3]), -3.14, CY1 + .1 + h / 2, z);
    else add(new T.BoxGeometry(.1, h, .09), lam(['#1a1a1c', '#e8e0d0', '#2a3a2a', '#5a2a1a'][i % 4]), -3.14, CY1 + .1 + h / 2, z); }

  // ---------- 술장 디테일(12-19 사장님 "술장 디테일 좀 더 살리고") ----------
  // 1~3번째 칸: 옛 단순한 병을 치우고, 실제 병 모양(둥근·네모·납작·길쭉·주둥이 긴 리큐르) + 라벨 그림 + 뚜껑으로 한 칸에 5병
  meshes.forEach(m => { const p = m.position, w = gp(m, 'width'), d = gp(m, 'depth');
    if (m.parent && p.x > -3.2 && p.x < -3.05 && p.z > CZ0 + .04 && p.z < B3z0 - .04 && p.y > CY0 && p.y < CY1 - .05 && !(w > .2) && !(d > .2) && m.material !== FRAME && m.material !== GLASS) kill(m); });
  const LABELS = Array.from({ length: 10 }, (_, i) => tex(64, 80, (g, w, h) => {
    const bg = ['#f2e8d0', '#1a1a1e', '#f6f2ea', '#2a3a2e', '#c8202e', '#e8d8a8', '#0e2a4a', '#ffffff', '#3a1a10', '#d8c8a0'][i], fg = ['#2a1a10', '#d8b060', '#1a1a1a', '#e8d8a0', '#fff2d0', '#3a2010', '#e8e0c8', '#c8202e', '#e8c070', '#1a1a1a'][i];
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = fg; g.fillRect(10, 18, w - 20, 3); g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center'; g.fillText(['SINGLE', 'RESERVE', 'MALT', 'BLEND', 'GIN', 'RYE', 'OLD', 'No.7', 'CASK', 'DRY'][i], w / 2, 38);
    g.font = '10px Georgia, serif'; g.fillText(['12 YEARS', 'AGED', 'SCOTCH', 'WHISKY', 'LONDON', 'BOURBON', 'RUM', 'SPIRIT', 'STRENGTH', 'VERMOUTH'][i], w / 2, 54); g.fillRect(16, 62, w - 32, 2); }));
  const LBLM = LABELS.map(t => new T.MeshLambertMaterial({ map: t, emissive: '#3a2a20', emissiveIntensity: .2 }));
  const LIQ = ['#c87a24', '#a85a18', '#d89a34', '#8a3a12', '#e0b050', '#dfeef2', '#2e5a2c', '#6a2a10', '#f0d890', '#b8d8e0'].map(c => lam(c, { emissive: c, emissiveIntensity: .42 }));
  const CAPS = ['#1a1a1e', '#c8a040', '#6a1a1a', '#2a2a30', '#e8e0d0'].map(c => lam(c));
  const lathe = pts => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 18);
  const SHAPES = [   // [몸통 모양(반지름, 높이) 점들, 라벨 높이, 라벨 폭]
    [lathe([[0, 0], [.036, 0], [.038, .01], [.038, .19], [.03, .215], [.014, .24], [.013, .29], [0, .29]]), .1, .06],          // 둥근 위스키
    [lathe([[0, 0], [.046, 0], [.048, .01], [.048, .13], [.036, .16], [.015, .18], [.014, .23], [0, .23]]), .07, .07],        // 낮고 통통한 병
    [lathe([[0, 0], [.03, 0], [.031, .01], [.031, .23], [.022, .25], [.01, .27], [.009, .34], [0, .34]]), .11, .05],           // 길쭉한 진·보드카
    [lathe([[0, 0], [.04, 0], [.042, .02], [.036, .12], [.02, .16], [.009, .2], [.008, .32], [0, .32]]), .07, .06],            // 주둥이 긴 리큐르
  ];
  function bottle(x, y, z, i) { const k = i % 5;
    if (k === 4) {   // 네모 병(라벨 비스듬히)
      add(new T.BoxGeometry(.075, .19, .065), LIQ[(i * 3) % LIQ.length], x, y + .095, z); add(new T.CylinderGeometry(.02, .034, .03, 12), LIQ[(i * 3) % LIQ.length], x, y + .205, z);
      add(new T.CylinderGeometry(.013, .013, .04, 10), LIQ[(i * 3) % LIQ.length], x, y + .24, z); add(new T.CylinderGeometry(.016, .016, .025, 10), CAPS[i % CAPS.length], x, y + .27, z);
      const l = add(new T.PlaneGeometry(.06, .075), LBLM[i % LBLM.length], x + .039, y + .09, z); l.rotation.y = Math.PI / 2; l.rotation.z = -.35; return; }
    const [G, ly, lw] = SHAPES[k], top = G.parameters.points[G.parameters.points.length - 1].y, rb = G.parameters.points[2].x;
    add(G, LIQ[(i * 7) % LIQ.length], x, y, z);
    add(new T.CylinderGeometry(.017, .017, .03, 10), CAPS[(i * 3) % CAPS.length], x, y + top + .01, z);
    const l = add(new T.CylinderGeometry(rb + .002, rb + .002, lw * 1.25, 16, 1, true, Math.PI / 2 - .9, 1.8), LBLM[(i * 3) % LBLM.length], x, y + ly, z); }
  for (let c = 0; c < 3; c++) for (let r = 0; r < CR; r++) for (let k = 0; k < 5; k++) { const z = CZ0 + c * CWd + .14 + k * (CWd - .28) / 4; bottle(-3.13 + (k % 2) * .03, CY0 + r * CRh + .025, z, c * 17 + r * 5 + k * 3); }
  // 선반 앞 가장자리 빛줄(유리 선반에 LED가 비침) · 칸 아래 잔 줄
  const EDGE = new T.MeshBasicMaterial({ color: '#ffe4dc' });
  for (let r = 1; r < CR; r++) add(new T.BoxGeometry(.006, .006, CZ1 - CZ0 - .1), EDGE, -2.985, CY0 + r * CRh + .005, CMID);
  const ROCK = lam('#f4e6e2', { emissive: '#ffd8d0', emissiveIntensity: .35 });
  for (let i = 0; i < 22; i++) { const z = CZ0 + .12 + i * (B3z0 - CZ0 - .24) / 21; if (i % 7 === 3) continue; add(new T.CylinderGeometry(.03, .027, .07, 12, 1, true), ROCK, -3.03, CY0 + .035, z); }
  // 위쪽 검은 철제 무늬 가림막(사진 속 술장 위 창 가리개)
  { const lat = tex(256, 256, (g, w, h) => { g.fillStyle = '#c8d4dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#141416'; g.lineWidth = 9;
      for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { const o = (y / 32) % 2 ? 16 : 0; g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o + 16, y + 16); g.lineTo(x + o, y + 32); g.lineTo(x + o - 16, y + 16); g.closePath(); g.stroke(); } }, 3, 2);
    const scr = add(new T.PlaneGeometry(1.5, RH - CY1 - .55), new T.MeshBasicMaterial({ map: lat, color: '#6a7480' }), -3.232, CY1 + .45 + (RH - CY1 - .55) / 2, CMID); scr.rotation.y = Math.PI / 2;
    const fr = add(new T.BoxGeometry(.03, RH - CY1 - .5, 1.56), FRAME, -3.23, CY1 + .45 + (RH - CY1 - .55) / 2, CMID); }

  // ---------- 바: 어두운 상판 · 회색 나무 앞판 · 상판 밑 흰 LED · 발 받침 ----------
  const wood = tex(256, 256, (g, w, h) => { g.fillStyle = '#6a6460'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${40 + rnd() * 40 | 0},${36 + rnd() * 36 | 0},${34 + rnd() * 30 | 0},${.12 + rnd() * .15})`; g.fillRect(0, y, w, 1 + rnd() * 2); } }, 1, 3);
  meshes.forEach(m => { const c = hex(m.material);
    if (c === '#4a2a1a' && near(m.position.x, -2.05)) m.material = lam('#bdb6b0', { map: wood, emissive: '#fff4e8', emissiveIntensity: .12 });
    else if (c === '#7a5038' && near(m.position.x, -2.0)) m.material = lam('#2a2725');
    else if (c === '#ffd8a0' && near(m.position.x, -1.73)) { m.material = new T.MeshBasicMaterial({ color: '#fff6ea' }); } });
  { const g = add(new T.PlaneGeometry(4.2, .5), new T.MeshBasicMaterial({ color: '#fff0dc', transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false }), -1.745, .45, -.6); g.rotation.y = Math.PI / 2; }   // 앞판에 번지는 빛
  add(new T.BoxGeometry(.03, .03, 4.1), lam('#111'), -1.69, .22, -.6);   // 발 받침

  // ---------- 의자: 검은 바가지 의자(바는 흰 방석) · 둥근 받침 ----------
  const BLK = lam('#151517'), WHT = lam('#e8e8ea'), MET = lam('#2a2a2e');
  const shellG = new T.SphereGeometry(.2, 18, 10, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), backG = new T.CylinderGeometry(.2, .19, .18, 18, 1, true, -Math.PI * .45, Math.PI * .9);
  function stool(x, z, top, face, cushion) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = face; scene.add(g);
    add(new T.CylinderGeometry(.17, .19, .025, 22), BLK, 0, .012, 0, g); add(new T.CylinderGeometry(.022, .022, top - .06, 10), BLK, 0, (top - .06) / 2, 0, g);
    add(new T.TorusGeometry(.13, .008, 6, 22), MET, 0, top * .45, 0, g).rotation.x = Math.PI / 2;
    const s = add(shellG, BLK, 0, top, 0, g); s.scale.set(1, .35, .95);
    const b = add(backG, BLK, 0, top + .1, -.005, g); b.rotation.y = Math.PI; b.material = new T.MeshLambertMaterial({ color: '#151517', side: T.DoubleSide });
    if (cushion) add(new T.CylinderGeometry(.165, .17, .03, 20), WHT, 0, top + .005, .01, g);
    return g; }
  meshes.forEach(m => { const p = m.position;
    if ((near(gp(m, 'width'), .36) && near(gp(m, 'height'), .06)) || (near(gp(m, 'width'), .06) && near(gp(m, 'height'), .5) && near(p.x, -1.35))) kill(m);
    if ((near(gp(m, 'width'), .32) && near(gp(m, 'height'), .05) && near(gp(m, 'depth'), .32)) || (near(gp(m, 'width'), .05) && near(gp(m, 'height'), .38))) kill(m); });
  STOOLS.forEach(s => stool(s.x, s.z, .54, -Math.PI / 2, true));   // 바 쪽(서쪽)을 봄
  SEATS.forEach(s => { let bx = 0, bz = 0, bd = 1e9; TABLES.forEach(([x0, z0, x1, z1]) => { const qx = Math.max(x0, Math.min(x1, s.x)), qz = Math.max(z0, Math.min(z1, s.z)), d = Math.hypot(qx - s.x, qz - s.z); if (d < bd) { bd = d; bx = qx; bz = qz; } });
    stool(s.x, s.z, .41, Math.atan2(bx - s.x, bz - s.z), false); });   // 앉는 쪽(등받이 반대)이 테이블을 봄

  // ---------- 테이블: 짙은 회색 상판(돌 질감) · 아래 나무 판 ----------
  const stone = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a4846'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const v = 60 + rnd() * 30 | 0; g.fillStyle = `rgba(${v},${v},${v},.25)`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } }, 2, 2);
  try { TOP.color.set('#8a8682'); TOP.map = stone; TOP.needsUpdate = true; } catch (e) {}
  TABLES.forEach(([x0, z0, x1, z1]) => { const w = x1 - x0, d = z1 - z0; add(new T.BoxGeometry(Math.max(.05, w - .16), .5, Math.max(.05, d - .16)), lam('#4a4440', { map: wood }), (x0 + x1) / 2, .3, (z0 + z1) / 2); });   // 아래 나무 몸통(사진처럼 막힌 판)

  // ---------- 은색 무선 버섯 조명(테이블 · 바) ----------
  meshes.forEach(m => { const c = hex(m.material); if ((c === '#c9b48a' && near(gp(m, 'width'), .04)) || (c === '#fff2c0' && near(gp(m, 'width'), .2) && near(gp(m, 'height'), .03))) kill(m); });
  const SIL = lam('#d8d4cc', { emissive: '#3a3630' }), HEAD = new T.MeshBasicMaterial({ color: '#fff4dc' });
  const pool = new T.MeshBasicMaterial({ color: '#ffd8a0', transparent: true, opacity: .22, blending: T.AdditiveBlending, depthWrite: false });
  function lamp(x, y, z) { add(new T.CylinderGeometry(.055, .065, .05, 20), SIL, x, y + .025, z); add(new T.CylinderGeometry(.007, .009, .24, 8), SIL, x, y + .17, z);
    add(new T.CylinderGeometry(.09, .08, .018, 24), SIL, x, y + .3, z); add(new T.CircleGeometry(.075, 20), HEAD, x, y + .29, z).rotation.x = Math.PI / 2;
    const p = add(new T.CircleGeometry(.26, 24), pool, x, y + .003, z); p.rotation.x = -Math.PI / 2; }
  const TT = .675;
  [[2.25, -1.97], [.52, -.4], [2.27, .55], [1.2, 1.67]].forEach(([x, z]) => lamp(x, TT, z));   // 12-19 사장님: 실제처럼 ㄱ·ㄴ 테이블 각각 2개(꺾인 두 판에 하나씩 · 12-19 매장 사진 다시 보고: ㄴ 아래 판 조명은 모서리 말고 판 가운데쯤, 오른쪽 판은 가운데)
  { const NEW = [[2.25, -1.97], [.52, -.4], [2.27, .55], [1.2, 1.67]]; let i = 0; scene.traverse(o => { if (o.isPointLight && near(o.position.y, .99, .01) && i < 4) { o.position.set(NEW[i][0], .99, NEW[i][1]); i++; } }); }
  [-2.1, .6].forEach(z => lamp(-2.0, .78, z));

  // ---------- 테이블 QR 받침(흰 카드) · 냅킨 ----------
  const qr = tex(64, 96, (g, w, h) => { g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = '9px sans-serif'; g.textAlign = 'center'; g.fillText('notsun', 32, 14);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (rnd() < .5 || (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5)) g.fillRect(12 + x * 4.4, 24 + y * 4.4, 4.4, 4.4); });
  const QRM = new T.MeshBasicMaterial({ map: qr });
  [[2.0, -1.97], [.52, -.65], [2.27, .3], [1.45, 1.67]].forEach(([x, z], i) => { const q = add(new T.PlaneGeometry(.08, .12), QRM, x, TT + .06, z); q.rotation.y = i % 2 ? 0 : Math.PI / 2; const b = add(new T.BoxGeometry(.09, .008, .03), lam('#e8e8e8'), x, TT + .004, z); b.rotation.y = q.rotation.y; });

  // ---------- 매장 소품(사진에서): 냅킨 꽂이 · 테이블 발 받침 · 바 위 스피드랙 병(은색 주둥이) · 결제기 · 큰 샴페인 · 코스터 · 정수기 ----------
  const NAP = lam('#141416'), PAPER = lam('#f2ead8', { emissive: '#3a3020', emissiveIntensity: .2 });
  [[1.75, -1.97], [.52, -.15], [2.27, .8], [.95, 1.67]].forEach(([x, z], i) => { const g = new T.Group(); g.position.set(x, TT, z); g.rotation.y = i * 1.3; scene.add(g);
    const tri = add(new T.CylinderGeometry(.06, .06, .05, 3), NAP, 0, .03, 0, g); tri.rotation.z = Math.PI / 2; add(new T.BoxGeometry(.07, .06, .045), PAPER, 0, .05, 0, g); });
  TABLES.forEach(([x0, z0, x1, z1]) => { const w = x1 - x0, d = z1 - z0; if (w > d) [z0 + .1, z1 - .1].forEach(z => add(new T.BoxGeometry(w - .2, .018, .018), MET, (x0 + x1) / 2, .2, z)); else [x0 + .1, x1 - .1].forEach(x => add(new T.BoxGeometry(.018, .018, d - .2), MET, x, .2, (z0 + z1) / 2)); });
  { const BT = .78, spout = lam('#d8d8dc', { emissive: '#606064' });
    for (let i = 0; i < 16; i++) { const z = -2.45 + i * .21, x = -2.28, L = LIQ[(i * 3) % LIQ.length], tall = i % 3 === 0 ? .3 : .24;
      add(new T.CylinderGeometry(.03, .032, tall, 14), L, x, BT + tall / 2, z); add(new T.CylinderGeometry(.012, .028, .04, 12), L, x, BT + tall + .02, z);
      add(new T.CylinderGeometry(.013, .013, .02, 8), lam('#1a1a1e'), x, BT + tall + .05, z); const sp = add(new T.CylinderGeometry(.003, .004, .07, 6), spout, x + .012, BT + tall + .09, z); sp.rotation.z = -.5;
      const lb = add(new T.CylinderGeometry(.033, .033, .08, 14, 1, true, Math.PI / 2 - .9, 1.8), LBLM[i % LBLM.length], x, BT + tall * .4, z); }
    // 결제기(파란 화면) · 큰 샴페인 · 코스터 더미 · 정수기
    const pos = new T.Group(); pos.position.set(-1.95, BT, -2.55); pos.rotation.y = Math.PI / 2 + .3; scene.add(pos);
    add(new T.BoxGeometry(.11, .03, .09), lam('#f0f0f2'), 0, .015, 0, pos); const sc = add(new T.BoxGeometry(.1, .16, .012), lam('#e8e8ea'), 0, .11, -.02, pos); sc.rotation.x = -.25;
    const scr2 = add(new T.PlaneGeometry(.085, .13), new T.MeshBasicMaterial({ color: '#3a8aff' }), 0, .112, -.012, pos); scr2.rotation.x = -.25;
    add(lathe([[0, 0], [.055, 0], [.058, .02], [.058, .26], [.04, .32], [.02, .36], [.019, .45], [0, .45]]), lam('#16301e', { emissive: '#0a1a10' }), -2.1, BT, -2.3);
    add(new T.CylinderGeometry(.059, .059, .1, 18, 1, true, Math.PI / 2 - 1, 2), lam('#f2ead0'), -2.1, BT + .14, -2.3); add(new T.CylinderGeometry(.022, .022, .09, 14), lam('#d8b050', { emissive: '#5a4010' }), -2.1, BT + .42, -2.3);
    add(new T.CylinderGeometry(.05, .05, .07, 20), lam('#b04a30'), -1.95, BT + .035, -2.12);
    const wp = new T.Group(); wp.position.set(-2.75, 0, -3.0); scene.add(wp); add(new T.BoxGeometry(.3, 1.05, .3), lam('#161618'), 0, .525, 0, wp); add(new T.BoxGeometry(.24, .02, .02), lam('#3a3a3e'), 0, .8, .16, wp);   // 12-19 사장님: 블랙 정수기
    add(new T.SphereGeometry(.012, 8, 6), new T.MeshBasicMaterial({ color: '#4a8aff' }), .08, .9, .155, wp); }

  // ---------- 벽 디테일(12-19 사장님 "매장 벽면 디테일도 좀 더 살려봐") ----------
  // 오른쪽 포스터 벽: DOGUE 포스터를 매끈한 그림으로 · 선반은 벽과 같은 붉은색 · 선반 밑 붉은 빛이 벽을 타고 번짐
  const sm = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };
  const dogue = k => sm(360, 480, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, ['#ecebf2', '#f2e4ea', '#f2f0ec'][k]); bg.addColorStop(1, ['#c8c4d4', '#d8c4d0', '#d8d4cc'][k]); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = k === 1 ? '#d8405a' : '#c41e30'; g.font = 'bold 92px Didot, "Bodoni MT", Georgia, serif'; g.textAlign = 'center'; g.fillText('DOGUE', w / 2, 88);
    const E = (x, y, rx, ry, c, r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, r || 0, 0, 7); g.fill(); };
    if (k === 0) { E(180, 440, 150, 90, '#6a6650'); E(180, 330, 78, 95, '#77735a'); for (let i = 0; i < 9; i++) { g.strokeStyle = '#5a5642'; g.lineWidth = 3; g.beginPath(); g.moveTo(110 + i * 16, 270); g.lineTo(108 + i * 16, 420); g.stroke(); }   // 목폴라
      E(190, 205, 62, 74, '#3a2418'); E(118, 238, 70, 30, '#3a2418', -.15); E(58, 246, 14, 11, '#140c0a'); E(205, 190, 9, 10, '#0a0808'); E(208, 186, 3, 3, '#fff');
      E(196, 150, 70, 46, '#6a6650'); }
    if (k === 1) { E(180, 450, 165, 110, '#a8bedc'); g.fillStyle = '#c4a080'; g.beginPath(); g.moveTo(150, 340); g.lineTo(210, 340); g.lineTo(180, 470); g.fill(); E(232, 370, 20, 14, '#ffffff');
      for (let i = 0; i < 40; i++) E(180 + Math.cos(i) * (40 + (i % 5) * 12), 200 + Math.sin(i * 1.7) * (60 + (i % 4) * 10), 22, 22, i % 2 ? '#c8987a' : '#d8a888');
      E(180, 230, 42, 52, '#d4a284'); E(162, 215, 6, 7, '#1a1010'); E(198, 215, 6, 7, '#1a1010'); E(180, 252, 12, 9, '#3a2020'); }
    if (k === 2) { E(180, 455, 170, 100, '#2e2420'); g.fillStyle = '#1e1816'; g.beginPath(); g.moveTo(90, 380); g.lineTo(180, 470); g.lineTo(270, 380); g.lineTo(250, 480); g.lineTo(110, 480); g.fill();
      E(180, 255, 66, 88, '#221a16'); E(180, 300, 36, 40, '#8a5232'); E(160, 236, 14, 9, '#8a5232'); E(200, 236, 14, 9, '#8a5232'); E(160, 236, 6, 6, '#1a0e08'); E(200, 236, 6, 6, '#1a0e08'); E(180, 318, 14, 10, '#0e0a08');
      E(180, 176, 92, 40, '#141416'); E(180, 160, 76, 34, '#1c1c20'); E(180, 128, 10, 8, '#141416'); } });
  const SMALL = [
    (g, w, h) => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202e'; g.font = 'bold 22px "Do Hyeon", sans-serif'; ['JUST', 'ONE', 'MORE', 'DRINK'].forEach((t, i) => g.fillText(t, 12, 30 + i * 22)); g.fillStyle = '#f0a040'; g.beginPath(); g.ellipse(52, 140, 26, 18, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2a20'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, 110); g.lineTo(104, 110); g.lineTo(92, 128); g.closePath(); g.moveTo(92, 128); g.lineTo(92, 150); g.stroke(); },
    (g, w, h) => { g.fillStyle = '#e8764a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { g.fillStyle = '#ffe8a8'; g.fillRect(16, 24 + i * 46, 88, 32); g.fillStyle = '#c86a2a'; g.font = 'bold 16px sans-serif'; g.fillText('BUTTER', 30, 46 + i * 46); } },
    (g, w, h) => { g.fillStyle = '#7a9ad8'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(60, 110, 26, 40, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1e'; g.beginPath(); g.arc(60, 56, 22, 0, 7); g.fill(); g.fillRect(36, 120, 48, 8); },
    (g, w, h) => { g.fillStyle = '#f4e2c8'; g.fillRect(0, 0, w, h); [[44, 100], [76, 104]].forEach(([x, y]) => { g.fillStyle = '#d82a2a'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.fillRect(x - 6, y - 4, 3, 3); g.fillRect(x + 3, y - 4, 3, 3); }); g.strokeStyle = '#3a6a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(44, 82); g.quadraticCurveTo(60, 40, 76, 86); g.stroke(); },
    (g, w, h) => { g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f2f2'; g.font = 'bold 20px "Do Hyeon", sans-serif'; ['NICE', 'PEOPLE', 'DRINK', 'NICE', 'THINGS'].forEach((t, i) => g.fillText(t, 14, 28 + i * 21)); g.beginPath(); g.ellipse(70, 145, 34, 16, 0, 0, 7); g.fill(); },
    (g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#e83a4a'; g.fillRect(8, 8, w - 16, 24); g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.fillText('CREATIVITY', 14, 26); g.fillStyle = '#a8c8e8'; g.fillRect(20, 42, 80, 110); g.fillStyle = '#e83a4a'; g.font = 'bold 18px sans-serif'; g.fillText('ON', 46, 68); g.fillText('OFF', 42, 142); g.fillStyle = '#e8763a'; g.fillRect(50, 82, 20, 40); },
    (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = '15px "Do Hyeon", sans-serif'; ['Good', 'People', 'Good', 'Drinks'].forEach((t, i) => g.fillText(t, 14, 30 + i * 18)); g.strokeStyle = '#1a1a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(70, 100); g.lineTo(100, 100); g.lineTo(85, 125); g.closePath(); g.moveTo(85, 125); g.lineTo(85, 150); g.stroke(); },
    (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.font = '15px "Do Hyeon", sans-serif'; ['MORE WINE', 'MORE FRIENDS'].forEach((t, i) => g.fillText(t, 10, 26 + i * 18)); g.fillStyle = '#8a1a2a'; g.beginPath(); g.arc(60, 104, 22, 0, Math.PI); g.fill(); g.strokeStyle = '#1a1a1a'; g.beginPath(); g.arc(60, 104, 22, 0, Math.PI); g.moveTo(38, 104); g.lineTo(82, 104); g.moveTo(60, 126); g.lineTo(60, 156); g.stroke(); },
    (g, w, h) => { g.fillStyle = '#f6eedc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(56, 40, 10, 0, 7); g.fill(); g.fillRect(48, 50, 16, 50); g.fillRect(48, 100, 6, 40); g.fillRect(58, 100, 6, 40); g.fillStyle = '#e8a040'; g.fillRect(70, 120, 30, 14); g.fillRect(96, 112, 10, 10); },
    (g, w, h) => { g.fillStyle = '#2a4a32'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(36, 70, 26, 20, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.font = 'bold 20px sans-serif'; g.fillText('Hi', 24, 78); g.fillStyle = '#f0b890'; g.fillRect(66, 60, 36, 70); [0, 1, 2, 3].forEach(i => g.fillRect(66 + i * 9, 34, 7, 30)); },
    (g, w, h) => { g.fillStyle = '#e85a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f0b890'; g.fillRect(36, 70, 48, 80); [0, 1, 2, 3].forEach(i => g.fillRect(36 + i * 12, 34, 10, 40)); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(60, 100, 18, 14, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.font = 'bold 14px sans-serif'; g.fillText('Hi', 52, 105); } ];
  meshes.forEach(m => { const w = gp(m, 'width'), h = gp(m, 'height'); if (m.geometry.type !== 'PlaneGeometry' || m.position.x < 3.1) return;
    if (near(w, .58) && near(h, .76)) { const k = [-2.2, -.9, .4].findIndex(z => near(z, m.position.z, .05)); if (k >= 0) m.material = new T.MeshBasicMaterial({ map: dogue(k), color: '#f0e4e0' }); }
    else if (near(w, .34) && near(h, .48)) kill(m); });
  SMALL.forEach((f, i) => { const big = i === 9, pw = big ? .5 : .3 + (i % 3) * .03, ph = big ? .38 : pw * 1.4;
    const p = add(new T.PlaneGeometry(pw, ph), new T.MeshBasicMaterial({ map: sm(120, 168, f), color: '#f2e2dc' }), 3.232, 1.3 + ((i * 37) % 5) * .05, -2.95 + i * .41); p.rotation.y = -Math.PI / 2; p.rotation.x = ((i * 53) % 7 - 3) * .04; });
  meshes.forEach(m => { if (near(m.position.x, 3.18) && near(gp(m, 'width'), .2) && near(gp(m, 'depth'), 4.6)) m.material = lam('#7a2a22');   // 선반도 벽색
    if (near(m.position.x, 3.06) && near(gp(m, 'depth'), 4.5)) m.material = new T.MeshBasicMaterial({ color: '#ff7060' }); });
  { const wash = sm(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,90,70,.9)'); gr.addColorStop(1, 'rgba(255,90,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const wm = new T.MeshBasicMaterial({ map: wash, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .55 });
    const a1 = add(new T.PlaneGeometry(4.6, .7), wm, 3.236, 1.6, -.7); a1.rotation.y = -Math.PI / 2;
    const a2 = add(new T.PlaneGeometry(4.6, .5), wm, 3.236, 2.25, -.7); a2.rotation.y = -Math.PI / 2; a2.rotation.x = Math.PI; }
  // 디퓨저(선반 위) · 천장 모서리 CCTV · 문 옆 스위치
  { const x = 3.16, z = 1.4; add(new T.CylinderGeometry(.03, .035, .09, 12), lam('#141416'), x, 2.02, z); for (let i = 0; i < 5; i++) { const st = add(new T.CylinderGeometry(.002, .002, .26, 4), lam('#3a2a20'), x + (i - 2) * .008, 2.16, z + (i % 2 ? .01 : -.01)); st.rotation.z = (i - 2) * .12; } }
  [[3.05, -3.05], [-3.05, 3.05]].forEach(([x, z]) => { add(new T.SphereGeometry(.06, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam('#f2f2f2'), x, RH - .42, z).rotation.x = Math.PI; add(new T.CylinderGeometry(.07, .07, .02, 16), lam('#f2f2f2'), x, RH - .41, z); });
  // 걸레받이(벽 아래 어두운 띠) · 천장 쪽 턱(어두운 상자) — 사진처럼 천장이 낮게 내려온 부분
  const SKIRT = lam('#2a1412'), SOF = lam('#3a1a16');
  add(new T.BoxGeometry(RW - .24, .08, .015), SKIRT, 0, .04, -RD / 2 + .065); [-1, 1].forEach(sd => add(new T.BoxGeometry(.015, .08, RD - .24), SKIRT, sd * (RW / 2 - .065), .04, 0));
  add(new T.BoxGeometry(RW - .24, .22, .3), SOF, 0, RH - .11, -RD / 2 + .2); add(new T.BoxGeometry(.3, .22, RD - .24), SOF, RW / 2 - .2, RH - .11, 0);

  // ---------- 천장 빔프로젝터(파란 렌즈) ----------
  { const g = new T.Group(); g.position.set(.3, RH - .25, -.2); scene.add(g); add(new T.BoxGeometry(.32, .14, .3), lam('#141416'), 0, 0, 0, g); add(new T.BoxGeometry(.04, .2, .04), lam('#141416'), 0, .17, 0, g);
    add(new T.CircleGeometry(.035, 16), new T.MeshBasicMaterial({ color: '#7ab8ff' }), 0, 0, -.151, g).rotation.y = Math.PI; }

  // ---------- 바 뒤 진열장 새로(12-19 사장님 정면 사진 + "진열장이 너무 밝아") ----------
  //  사진: 4칸짜리 짙은 틀 · 칸마다 5단(위 3단 술병 드문드문 · 4단 잔/빽빽한 병 · 맨 아래 두꺼운 칸막이 밑 잔) · 얇은 유리 선반 + 가는 빛줄
  //  · 칸 양옆 세로 LED · 연어색 골유리 뒤판(LED 옆만 밝고 나머지는 어둑하게) · 잔만 있는 칸 = 스크린 쪽 끝 · 정수기·결제기·샴페인 = 입구 쪽 끝
  { const old = []; scene.children.forEach(o => { const p = o.position; if (o.isMesh && p.x < -2.95 && p.x > -3.31 && p.z > CZ0 - .12 && p.z < CZ1 + .12 && p.y > CY0 - .12 && p.y < CY1 + .085) old.push(o); }); old.forEach(kill);
    scene.traverse(o => { if (o.isPointLight && near(o.position.x, -2.6, .01) && near(o.position.y, 1.4, .01)) { o.color.set('#ff9a80'); o.intensity = .2; o.distance = 1.6; } });
    const X = -3.14, YB = .28, YD = .78, YS = [1.22, 1.66, 2.1], YT = 2.55, UW = CWd;
    const FR = lam('#221a16'), FRD = lam('#16110f');
    // 뒤판: 연어색 골유리, 양옆(LED 쪽)만 밝고 가운데·위아래는 어둑
    const back = tex(256, 512, (g, w, h) => { g.fillStyle = '#6a3a30'; g.fillRect(0, 0, w, h);
      const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(255,170,140,.95)'); gx.addColorStop(.16, 'rgba(230,130,108,.55)'); gx.addColorStop(.5, 'rgba(200,110,92,.38)'); gx.addColorStop(.84, 'rgba(230,130,108,.55)'); gx.addColorStop(1, 'rgba(255,170,140,.95)'); g.fillStyle = gx; g.fillRect(0, 0, w, h);
      const gy = g.createLinearGradient(0, 0, 0, h); gy.addColorStop(0, 'rgba(20,8,6,.35)'); gy.addColorStop(.15, 'rgba(20,8,6,0)'); gy.addColorStop(.85, 'rgba(20,8,6,0)'); gy.addColorStop(1, 'rgba(20,8,6,.3)'); g.fillStyle = gy; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 6) { g.fillStyle = 'rgba(255,220,200,.13)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(60,20,16,.16)'; g.fillRect(x + 3, 0, 2, h); } });
    back.wrapS = back.wrapT = T.ClampToEdgeWrapping; back.repeat.set(1, 1);
    const BACK = new T.MeshBasicMaterial({ map: back, color: '#dcb4a4' });
    const LEDB = new T.MeshBasicMaterial({ color: '#ffd9bc' }), EDGE2 = new T.MeshBasicMaterial({ color: '#e8b8a4' });
    const SHG = new T.MeshLambertMaterial({ color: '#f0d8d0', transparent: true, opacity: .22, depthWrite: false });
    const GLS = new T.MeshLambertMaterial({ color: '#fff4f0', emissive: '#c08070', emissiveIntensity: .25, transparent: true, opacity: .42, depthWrite: false, side: T.DoubleSide });
    for (let c = 0; c < CN; c++) { const z0 = CZ0 + c * UW, zm = z0 + UW / 2;
      [[YB, YD], [YD, YT]].forEach(([a, b]) => { const pl = add(new T.PlaneGeometry(UW - .08, b - a - .03), BACK, -3.234, (a + b) / 2, zm); pl.rotation.y = Math.PI / 2; });
      [z0 + .07, z0 + UW - .07].forEach(z => { add(new T.BoxGeometry(.016, YT - YD - .08, .016), LEDB, -3.0, (YD + YT) / 2, z); add(new T.BoxGeometry(.016, YD - YB - .08, .016), LEDB, -3.0, (YB + YD) / 2, z); });
      YS.forEach(y => { add(new T.BoxGeometry(.27, .008, UW - .1), SHG, X + .01, y, zm); add(new T.BoxGeometry(.005, .005, UW - .12), EDGE2, -3.0, y + .002, zm); });
      add(new T.BoxGeometry(.3, .02, UW - .1), FRD, X, YD + .45 - .45 + .0, zm); }
    for (let c = 0; c <= CN; c++) add(new T.BoxGeometry(.32, YT - YB + .1, .055), FR, X, (YB + YT) / 2, CZ0 + c * UW);
    add(new T.BoxGeometry(.33, .07, CZ1 - CZ0 + .06), FR, X, YT + .03, CMID); add(new T.BoxGeometry(.33, .06, CZ1 - CZ0 + .06), FR, X, YB - .03, CMID);
    add(new T.BoxGeometry(.33, .07, CZ1 - CZ0 + .06), FRD, X, YD, CMID);   // 4단과 맨 아랫단 사이 두꺼운 칸막이
    // 술병: 어둑한 호박색 위주(빛 덜 냄) · 초록 병 · 투명 진 · 선물 상자
    const LQ = ['#7a4416', '#8a5420', '#6a3412', '#a0662a', '#5a2a10', '#c8d8dc', '#1e3a22', '#2a1a14', '#b07a30'].map(c => lam(c, { emissive: c, emissiveIntensity: .16 }));
    const CP = ['#141416', '#a8862e', '#4a1414', '#e0d8c8'].map(c => lam(c));
    function bt(x, y, z, i) { const k = i % 6;
      if (k === 5) { const h = .26 + (i % 3) * .02; add(new T.BoxGeometry(.08, h, .08), lam(['#1a1a1c', '#2a3a2e', '#6a5a48', '#3a1e16'][i % 4]), x, y + h / 2, z); const l = add(new T.PlaneGeometry(.06, .08), LBLM[i % LBLM.length], x + .041, y + h * .55, z); l.rotation.y = Math.PI / 2; return; }
      if (k === 4) { add(new T.BoxGeometry(.07, .17, .06), LQ[(i * 5) % LQ.length], x, y + .085, z); add(new T.CylinderGeometry(.013, .02, .05, 10), LQ[(i * 5) % LQ.length], x, y + .195, z); add(new T.CylinderGeometry(.016, .016, .025, 10), CP[i % CP.length], x, y + .23, z);
        const l = add(new T.PlaneGeometry(.055, .07), LBLM[i % LBLM.length], x + .036, y + .08, z); l.rotation.y = Math.PI / 2; return; }
      const [G, ly, lw] = SHAPES[k % 4], top = G.parameters.points[G.parameters.points.length - 1].y, rb = G.parameters.points[2].x;
      add(G, LQ[(i * 7) % LQ.length], x, y, z); add(new T.CylinderGeometry(.017, .017, .03, 10), CP[(i * 3) % CP.length], x, y + top + .01, z);
      add(new T.CylinderGeometry(rb + .002, rb + .002, lw * 1.25, 16, 1, true, Math.PI / 2 - .9, 1.8), LBLM[(i * 3) % LBLM.length], x, y + ly, z); }
    const rocks = (x, y, z) => add(new T.CylinderGeometry(.034, .03, .085, 12, 1, true), GLS, x, y + .043, z);
    const stem = (x, y, z, kind) => { add(new T.CylinderGeometry(.026, .026, .004, 12), GLS, x, y + .002, z); add(new T.CylinderGeometry(.003, .003, .09, 6), GLS, x, y + .047, z);
      if (kind === 0) add(new T.CylinderGeometry(.05, .006, .05, 14, 1, true), GLS, x, y + .115, z);   // 마티니
      else if (kind === 1) add(new T.SphereGeometry(.045, 12, 6, 0, Math.PI * 2, Math.PI * .55, Math.PI * .45), GLS, x, y + .14, z);   // 쿠페
      else { const b = add(new T.CylinderGeometry(.035, .028, .1, 12, 1, true), GLS, x, y + .14, z); } };   // 와인
    for (let c = 0; c < CN; c++) { const z0 = CZ0 + c * UW, zz = k => z0 + .16 + k * (UW - .32);
      if (c === 0) {   // 스크린 쪽 끝 칸: 잔만
        [[YS[2], 1], [YS[1], 0], [YS[0], 2]].forEach(([y, kind]) => { for (let i = 0; i < 7; i++) stem(-3.15 + (i % 2) * .05, y + .006, zz(i / 6), kind); });
        for (let i = 0; i < 9; i++) rocks(-3.12 + (i % 2) * .05, YD + .035, zz(i / 8));
        for (let i = 0; i < 8; i++) stem(-3.13, YB + .005, zz(i / 7), 2); continue; }
      let n = c * 11;
      [YS[2], YS[1], YS[0]].forEach((y, r) => { const cnt = 3 + ((c + r) % 3), sp = (UW - .3) / Math.max(1, cnt - 1);
        for (let i = 0; i < cnt; i++) bt(-3.14 + ((i + r) % 2) * .03, y + .006, z0 + .15 + i * sp + (((n + i) % 3) - 1) * .02, n++ * 7 + r); });
      if (c === 3) { for (let i = 0; i < 9; i++) bt(-3.15 + (i % 2) * .05, YD + .035, z0 + .1 + i * (UW - .2) / 8, i * 13 + 4);   // 입구 쪽 칸 4단: 빽빽한 병
        for (let i = 0; i < 7; i++) stem(-3.1, YB + .005 + (i % 2) * .09, zz(i / 6), 1); }   // 맨 아래: 쿠페 잔 쌓기
      else { for (let i = 0; i < 16; i++) rocks(-3.17 + (i % 2) * .07, YD + .035, z0 + .12 + (i >> 1) * (UW - .24) / 7);
        for (let i = 0; i < 8; i++) stem(-3.12, YB + .005, zz(i / 7), 2); } }
    LIQ.forEach((m, i) => { m.emissiveIntensity = .14; m.color.multiplyScalar(.8); });   // 바 위 스피드랙 병도 덜 밝게
    // 위 철제 무늬 창: 어두운 밤 + 흰 무늬, 건너편 건물 불빛 몇 개
    scene.children.forEach(o => { if (o.isMesh && near(o.position.x, -3.232) && o.position.y > CY1 + .3 && o.material && o.material.map) { const lat = tex(512, 512, (g, w, h) => { g.fillStyle = '#141a24'; g.fillRect(0, 0, w, h);
        [[90, 120], [300, 90], [210, 300], [400, 330], [120, 420]].forEach(([x, y]) => { g.fillStyle = 'rgba(255,214,150,.55)'; g.fillRect(x, y, 34, 24); });
        g.strokeStyle = '#d8dde2'; g.lineWidth = 7; for (let y = 0; y < h + 64; y += 64) for (let x = 0; x < w + 64; x += 64) { const o2 = (y / 64) % 2 ? 32 : 0; g.beginPath(); g.arc(x + o2, y, 20, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(x + o2, y + 32, 20, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(x + o2 - 20, y); g.lineTo(x + o2 - 20, y + 32); g.moveTo(x + o2 + 20, y); g.lineTo(x + o2 + 20, y + 32); g.stroke(); } }, 1, 1);
      o.material = new T.MeshBasicMaterial({ map: lat, color: '#9aa2ac' }); const hh = RH - .04 - (CY1 + .1); o.geometry = new T.PlaneGeometry(1.7, hh); o.position.y = CY1 + .1 + hh / 2; o.position.z = CMID + .1; } });   // 사진처럼 진열장 위를 크게 채움
    scene.children.forEach(o => { if (o.isMesh && near(o.position.x, -3.23) && o.material === FRAME && o.position.y > CY1 + .3) kill(o); });
    // 사진처럼: 정수기·결제기·큰 샴페인·코스터는 입구 쪽 끝으로
    scene.children.forEach(o => { const p = o.position;
      if (o.isGroup && near(p.x, -2.75) && near(p.z, -3.0)) p.set(-3.05, 0, 1.9);   // 정수기
      else if (o.isGroup && near(p.x, -1.95) && near(p.z, -2.55)) p.z = 1.3;   // 결제기
      else if (o.isMesh && near(p.x, -2.1) && near(p.z, -2.3)) p.z = 1.08;   // 샴페인
      else if (o.isMesh && near(p.x, -1.95) && near(p.z, -2.12)) p.z = 1.42; }); }   // 코스터

  // ---------- 입구·구석·테이블·오너바 소품(12-19 사장님 "화장실 안내 종이만 빼고 다") ----------
  { // 입구: 어두운 유리 양문(가운데 금속 줄 · 은색 손잡이) · 문 옆 천장에 매단 검은 철제 옷걸이
    try { doorPivot.children.forEach(m => { if (!m.isMesh) return; const w = gp(m, 'width'), h = gp(m, 'height');
      if (h > 1.8) m.material = new T.MeshLambertMaterial({ color: '#2e3a40', emissive: '#0a1418', transparent: true, opacity: .82 });
      else if (near(w, .6)) m.visible = false; else m.material = lam('#c8c8cc', { emissive: '#404044' }); });
      const dw = DX1 - DX0 - .08; add(new T.BoxGeometry(.02, DH - .06, .06), lam('#9a9a9e'), dw / 2, DH / 2, 0, doorPivot); add(new T.BoxGeometry(dw, .03, .06), lam('#9a9a9e'), dw / 2, DH * .72, 0, doorPivot); } catch (e) {}
    const RK = lam('#141416'), rx0 = .3, rx1 = 1.15, rz = RD / 2 - .16, ry = 1.95;
    add(new T.BoxGeometry(rx1 - rx0, .02, .02), RK, (rx0 + rx1) / 2, ry, rz); [rx0, rx1].forEach(x => add(new T.BoxGeometry(.02, RH - ry, .02), RK, x, (ry + RH) / 2, rz));
    add(new T.BoxGeometry(rx1 - rx0, .02, .02), RK, (rx0 + rx1) / 2, RH - .3, rz);
    for (let i = 0; i < 11; i++) { const x = rx0 + .07 + (i < 8 ? i * .04 : .45 + (i - 8) * .13), g = new T.Group(); g.position.set(x, ry, rz); g.rotation.y = Math.PI / 2 + (i % 3 - 1) * .15; scene.add(g);
      add(new T.TorusGeometry(.015, .003, 4, 8, Math.PI), lam('#c0c0c4'), 0, .01, 0, g); const a = add(new T.BoxGeometry(.012, .012, .2), RK, 0, -.06, -.05, g); a.rotation.x = .55; const b = add(new T.BoxGeometry(.012, .012, .2), RK, 0, -.06, .05, g); b.rotation.x = -.55; }
  }
  { // 바 끝 옆 구석: 골유리 칸막이 · 검은 커튼 · 블랙 음료 냉장고 · 그 위 상자
    const rib = tex(64, 256, (g, w, h) => { g.fillStyle = '#2a2428'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { g.fillStyle = 'rgba(200,170,190,.25)'; g.fillRect(x, 0, 2, h); } }, 3, 1);
    const RIB = new T.MeshLambertMaterial({ map: rib, color: '#b8a8b8', transparent: true, opacity: .85 }), BK = lam('#121214');
    const px = -2.3, pz0 = 2.86, pz1 = RD / 2 - .05, ph = 2.25;   // 고양이 탑 뒤 구석(서서 노는 자리와 안 겹치게)
    add(new T.BoxGeometry(.03, ph, pz1 - pz0), RIB, px, ph / 2, (pz0 + pz1) / 2); add(new T.BoxGeometry(.05, .04, pz1 - pz0 + .04), BK, px, ph, (pz0 + pz1) / 2);
    [pz0, pz1].forEach(z => add(new T.BoxGeometry(.05, ph, .04), BK, px, ph / 2, z));
    add(new T.CylinderGeometry(.012, .012, .5, 8), lam('#c8c8cc'), px + .22, ph - .08, pz0).rotation.z = Math.PI / 2;
    const cur = tex(128, 64, (g, w, h) => { g.fillStyle = '#26201e'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { const gr = g.createLinearGradient(x, 0, x + 10, 0); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(.5, 'rgba(90,80,76,.35)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gr; g.fillRect(x, 0, 10, h); } });
    add(new T.PlaneGeometry(.36, ph - .12), new T.MeshLambertMaterial({ map: cur, side: T.DoubleSide }), px + .2, (ph - .12) / 2, pz0);
    const fr = new T.Group(); fr.position.set(-2.8, 0, 3.04); fr.rotation.y = 0; scene.add(fr);   // 사진처럼 문이 바 쪽(안쪽)을 봄
    add(new T.BoxGeometry(.42, 1.75, .45), lam('#141416'), 0, .875, 0, fr);   // 12-19 사장님: 블랙 냉장고
    const gd = tex(128, 256, (g, w, h) => { g.fillStyle = '#0c0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8e4f0'; g.fillRect(8, 34, w - 16, h - 44); g.fillStyle = '#16161a'; g.fillRect(0, 0, w, 30);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { g.fillStyle = ['#c87a24', '#3a7a2e', '#e8d8a0', '#b83a2a', '#d8a040', '#2a4a8a'][(r + i) % 6]; g.fillRect(10 + i * 19, 62 + r * 48, 12, 36); g.fillStyle = '#9ab0c8'; g.fillRect(4, 100 + r * 48, w - 8, 2); } });
    const fd = add(new T.PlaneGeometry(.36, 1.5), new T.MeshBasicMaterial({ map: gd, color: '#b8c0cc' }), 0, .86, -.226, fr); fd.rotation.y = Math.PI;
    add(new T.BoxGeometry(.4, .22, .32), lam('#e8d8b0'), 0, 1.86, 0, fr); add(new T.BoxGeometry(.3, .12, .26), lam('#2a2a2e'), .02, 2.03, 0, fr);
    if (typeof solids !== 'undefined') try { solids.push({ x0: -3.1, x1: px + .05, z0: pz0, z1: pz1 + .1 }); } catch (e) {} }
  { // 테이블 위: 노란 질문 책 · 카드 게임 상자 · 검은 공 장식
    const BOOK = lam('#f2c84a', { emissive: '#3a2a08' }), PG = lam('#f6efe0');
    [[2.27, -.25, .3], [.52, .25, -.2]].forEach(([x, z, r]) => { const g = new T.Group(); g.position.set(x, TT, z); g.rotation.y = r; scene.add(g);
      add(new T.BoxGeometry(.15, .012, .21), PG, 0, .007, 0, g); add(new T.BoxGeometry(.155, .014, .215), BOOK, 0, .02, 0, g); add(new T.BoxGeometry(.15, .01, .2), lam('#c84a3a'), 0, .033, 0, g); });
    [[1.0, -1.97], [.6, 1.67]].forEach(([x, z], i) => { const b = add(new T.BoxGeometry(.07, .1, .05), lam(i ? '#3a9ad8' : '#3ab89a'), x, TT + .05, z); b.rotation.y = .4;
      const l = add(new T.PlaneGeometry(.05, .06), new T.MeshBasicMaterial({ color: '#f4f4f0' }), x + .02, TT + .055, z + .026); l.rotation.y = .4; });
    [[2.27, -.02], [.52, .45]].forEach(([x, z]) => { add(new T.CylinderGeometry(.025, .03, .05, 12), lam('#1a1a1c'), x, TT + .025, z); add(new T.SphereGeometry(.035, 14, 10), lam('#121214', { emissive: '#1a1a1a' }), x, TT + .085, z); }); }
  { // 오너바 작업대(스크린 쪽 끝): 검은 바 매트 · 셰이커 · 지거 · 빨대 통 · 과자 통 · 작은 잔
    const BT = .78, STL = lam('#d0d0d4', { emissive: '#505054' }), MAT = lam('#151517');
    [-1.3, -.05].forEach(z => add(new T.BoxGeometry(.24, .008, .4), MAT, -1.95, BT + .004, z));
    add(new T.CylinderGeometry(.04, .035, .16, 16), STL, -2.12, BT + .08, -2.5); add(new T.CylinderGeometry(.028, .04, .06, 16), STL, -2.12, BT + .19, -2.5); add(new T.CylinderGeometry(.012, .028, .03, 12), STL, -2.12, BT + .235, -2.5);
    add(new T.CylinderGeometry(.018, .006, .035, 10), STL, -2.0, BT + .0175 + .035, -2.38); add(new T.CylinderGeometry(.006, .022, .035, 10), STL, -2.0, BT + .0175, -2.38);
    add(new T.CylinderGeometry(.04, .036, .12, 14, 1, true), new T.MeshLambertMaterial({ color: '#f0f0f0', transparent: true, opacity: .5 }), -2.15, BT + .06, -2.28);
    for (let i = 0; i < 9; i++) { const st = add(new T.CylinderGeometry(.003, .003, .22, 5), lam('#f4f4f4'), -2.15 + ((i % 3) - 1) * .012, BT + .13, -2.28 + ((i / 3 | 0) - 1) * .012); st.rotation.z = ((i % 3) - 1) * .1; }
    add(new T.BoxGeometry(.16, .22, .12), new T.MeshLambertMaterial({ color: '#f4f0ea', transparent: true, opacity: .6 }), -2.12, BT + .11, -2.08); add(new T.BoxGeometry(.13, .16, .1), lam('#c86a28', { emissive: '#3a1a08' }), -2.12, BT + .09, -2.08);
    for (let i = 0; i < 3; i++) add(new T.CylinderGeometry(.03, .027, .07, 12, 1, true), new T.MeshLambertMaterial({ color: '#f4eeea', transparent: true, opacity: .5, side: T.DoubleSide }), -1.92, BT + .035, -2.62 + i * .08); }

  // ---------- 캣타워 없앰(12-19 사장님, 손님 폰) — 고양이도 타워에 안 올라감 ----------
  try { const tw = []; scene.children.forEach(o => { if (!o.isGroup) return; let hit = false; o.traverse(m => { if (m.isMesh && hex(m.material) === '#cdb48e') hit = true; }); if (hit) tw.push(o); });
    tw.forEach(o => { const b = new T.Box3().setFromObject(o), cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2; kill(o);
      for (let i = solids.length - 1; i >= 0; i--) { const q = solids[i]; if (cx > q.x0 && cx < q.x1 && cz > q.z0 && cz < q.z1 && q.x1 - q.x0 < 1.6) solids.splice(i, 1); } });
    if (typeof JUKE !== 'undefined') JUKE.spots = null; } catch (e) {}

  // ---------- 전체 빛: 사진처럼 어둡고 따뜻하게, 대비는 또렷하게 ----------
  scene.traverse(o => { if (o.isAmbientLight) { o.color.set('#ffb4a4'); o.intensity = .42; } if (o.isHemisphereLight && o.intensity === .35) { o.color.set('#ffd8c8'); o.groundColor.set('#3a2a28'); } });
  scene.background = new T.Color('#0a0708');
  window.__real3d = true;
})();
