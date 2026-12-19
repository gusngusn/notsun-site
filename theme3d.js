/* 낯선 — 손님 폰 테마 장식 더 화려하게 (2026-12-19 사장님 "시기별 테마화면을 좀 더 디테일하고 화려하게, 트리 위치도 실제 매장처럼")
   · 손님 폰(screen.html?me=)에서만. 매장 스크린은 그대로.
   · 크리스마스: 입구 들어오자마자 오른쪽 구석에 큰 트리(별·장식 공·반짝이 전구·선물 상자) + 벽 위 가랜드 전구 + 입구 옆 리스·양말 + 천장에 매단 큰 공 + 테이블 위 작은 트리·촛불 + 앞벽 커튼 전구 + 입구 빨간 러그
   · 다른 테마: 천장 가로지르는 삼각 깃발 + 반짝이 전구(테마 색)
   · 장식은 DECO 안에 넣음 → 테마가 바뀌면 같이 지워짐. 반짝이 전구는 점(Points) 4묶음이라 가벼움 */
(function () {
  if (typeof PHONE === 'undefined' || !PHONE || typeof DECO === 'undefined') return;
  const MAT = {}, mat = (c, e) => MAT[c + '|' + (e || '')] || (MAT[c + '|' + (e || '')] = e ? new THREE.MeshLambertMaterial({ color: c, emissive: e, emissiveIntensity: .55 }) : new THREE.MeshLambertMaterial({ color: c }));
  const mesh = (p, g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const DOT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  let tw = [], extraSolid = null, root = null, star = null, balls = [], spin = [], snow = null, bob = [];
  // 반짝이 전구: 색마다 점 묶음 하나(주기 다르게)
  function bulbs(parent, pts, cols, size) { const by = cols.map(() => []); pts.forEach((p, i) => by[i % cols.length].push(p[0], p[1], p[2]));
    by.forEach((arr, i) => { if (!arr.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      const m = new THREE.PointsMaterial({ color: cols[i], size: size || .09, map: DOT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
      const o = new THREE.Points(g, m); o.userData.tw = 1; parent.add(o); tw.push({ m, base: new THREE.Color(cols[i]), ph: i * 1.7, sp: 2.2 + i * .6 }); }); }
  function starMesh(r) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }); g.center(); return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#ffd23a', emissive: '#ffb000', emissiveIntensity: .9 })); }

  function christmas() {
    // 1) 입구 들어오자마자 오른쪽 구석 큰 트리 (문 오른쪽 끝 x 2.35 · 앞벽 z 3.3 · 오른쪽 벽 x 3.3)
    const TX = 2.86, TZ = 2.84, T = new THREE.Group(); T.position.set(TX, 0, TZ); T.userData.keepSize = 1; root.add(T);
    mesh(T, new THREE.CylinderGeometry(.22, .18, .24, 18), mat('#b8202a'), 0, .12, 0); mesh(T, new THREE.CylinderGeometry(.225, .225, .04, 18), mat('#e8c060', '#806020'), 0, .2, 0);
    mesh(T, new THREE.CylinderGeometry(.06, .07, .2, 10), mat('#5a3a20'), 0, .32, 0);
    const L = 5, R0 = .5; for (let i = 0; i < L; i++) { const r = R0 * (1 - i * .16), h = .62 - i * .04, y = .4 + i * .34 + h / 2; mesh(T, new THREE.ConeGeometry(r, h, 22), mat(i % 2 ? '#1d7a3c' : '#17652f'), 0, y, 0);
      mesh(T, new THREE.ConeGeometry(r * .98, .06, 22), mat('#f4f8ff'), 0, y - h / 2 + .04, 0); }   // 가지 끝 눈
    const TOPY = .4 + (L - 1) * .34 + .62; star = starMesh(.13); star.position.set(0, TOPY + .06, 0); star.userData.tw = 1; T.add(star);
    const cone = y => { const k = (y - .4) / (TOPY - .4); return Math.max(.05, R0 * (1 - k * .92)); };
    const OC = ['#d6262e', '#ffd23a', '#c8d0e0', '#2a6ad6', '#d6262e', '#ff8ac0'];
    for (let i = 0; i < 34; i++) { const y = .5 + Math.random() * (TOPY - .7), a = i * 2.39, r = cone(y) * .93, c = OC[i % OC.length];
      mesh(T, new THREE.SphereGeometry(i % 5 ? .04 : .055, 10, 8), mat(c, c === '#c8d0e0' ? '#606878' : c), Math.sin(a) * r, y, Math.cos(a) * r); }
    const sp = []; for (let i = 0; i < 90; i++) { const k = i / 90, y = .45 + k * (TOPY - .5), a = k * Math.PI * 2 * 5.5, r = cone(y) * 1.02; sp.push([Math.sin(a) * r, y, Math.cos(a) * r]); }
    bulbs(T, sp, ['#fff2c8', '#ff4a4a', '#ffd23a', '#7ac8ff'], .085);
    // 선물 상자
    [[.42, .05, .2, '#d6262e', '#ffd23a'], [.15, .36, .16, '#2a6ad6', '#ffffff'], [-.3, .3, .22, '#1d7a3c', '#d6262e'], [.38, -.3, .14, '#ffd23a', '#d6262e'], [-.05, .45, .12, '#f4f0ff', '#2a6ad6'], [-.42, -.1, .18, '#ff8ac0', '#ffffff']].forEach(([x, z, s, c, rb]) => {
      if (Math.hypot(x, z) < .25) return; const px = x * .95 - .15, pz = z * .95 - .2, b = new THREE.Group(); b.position.set(px, 0, pz); b.rotation.y = x * 3; T.add(b);
      mesh(b, new THREE.BoxGeometry(s, s * .8, s), mat(c), 0, s * .4, 0); mesh(b, new THREE.BoxGeometry(s * 1.02, s * .82, s * .16), mat(rb), 0, s * .4, 0); mesh(b, new THREE.BoxGeometry(s * .16, s * .82, s * 1.02), mat(rb), 0, s * .4, 0);
      mesh(b, new THREE.TorusGeometry(s * .14, s * .05, 6, 12), mat(rb), -s * .1, s * .86, 0); mesh(b, new THREE.TorusGeometry(s * .14, s * .05, 6, 12), mat(rb), s * .1, s * .86, 0); });
    const pl = new THREE.PointLight('#ffb870', .7, 2.6); pl.position.set(-.4, 1.2, -.5); T.add(pl);
    try { extraSolid = { x0: TX - .42 - .18, x1: TX + .6, z0: TZ - .42 - .18, z1: TZ + .6 }; solids.push(extraSolid); } catch (e) {}
    // 2) 벽 위 가랜드(초록 띠) + 늘어진 전구
    const gar = (x0, z0, x1, z1, y) => { const len = Math.hypot(x1 - x0, z1 - z0), g = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, len, 8), mat('#1f6a34')); g.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
      g.rotation.set(0, 0, 0); if (Math.abs(x1 - x0) > Math.abs(z1 - z0)) g.rotation.z = Math.PI / 2; else g.rotation.x = Math.PI / 2; root.add(g);
      const pts = [], n = Math.round(len / .14); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, sag = Math.abs(Math.sin(k * Math.PI * Math.max(2, Math.round(len / .8)))) * .16; pts.push([x, y - .04 - sag, z]); }
      bulbs(root, pts, ['#ff3a3a', '#3aff6a', '#ffd23a', '#5ab0ff'], .07);
      for (let i = 0; i < n; i += 4) { const k = i / n, c = ['#d6262e', '#ffd23a', '#c8d0e0'][(i / 4) % 3]; mesh(root, new THREE.SphereGeometry(.05, 8, 6), mat(c, c), x0 + (x1 - x0) * k, y - .07, z0 + (z1 - z0) * k); } };
    gar(-1.6, -3.2, 3.2, -3.2, 3.0); gar(3.2, -3.1, 3.2, 2.3, 3.0);   // 앞벽은 폰 화면에서 안 보이게 열려 있어서 앞벽엔 장식 안 함
    // 3) 트리 옆 오른쪽 벽에 리스 · 양말 3개
    const W = new THREE.Group(); W.position.set(3.22, 1.8, 1.92); W.rotation.y = -Math.PI / 2; root.add(W);
    mesh(W, new THREE.TorusGeometry(.24, .075, 10, 26), mat('#1d7a3c'), 0, 0, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(W, new THREE.SphereGeometry(.03, 8, 6), mat('#d6262e', '#801010'), Math.cos(a) * .24, Math.sin(a) * .24, .07); }
    mesh(W, new THREE.BoxGeometry(.2, .08, .04), mat('#d6262e'), 0, -.24, .08); mesh(W, new THREE.BoxGeometry(.05, .18, .04), mat('#d6262e'), -.05, -.33, .08); mesh(W, new THREE.BoxGeometry(.05, .18, .04), mat('#d6262e'), .05, -.33, .08);
    ['#d6262e', '#1d7a3c', '#2a6ad6'].forEach((c, i) => { const g = new THREE.Group(); g.position.set(3.22, 1.0, 1.66 + i * .26); g.rotation.y = -Math.PI / 2; root.add(g);
      mesh(g, new THREE.BoxGeometry(.13, .26, .05), mat(c), 0, 0, 0); mesh(g, new THREE.BoxGeometry(.2, .09, .05), mat(c), .04, -.15, 0); mesh(g, new THREE.BoxGeometry(.15, .07, .06), mat('#f4f4f4'), 0, .14, 0); });
    bulbs(root, [1.66, 1.92, 2.18].map(z => [3.2, 1.2, z]), ['#ffe8a0'], .06);
    // 5) 천장에 매단 큰 장식 공
    [[1.6, -1.2, '#d6262e'], [.2, .9, '#ffd23a'], [1.4, 1.1, '#2a6ad6'], [-.6, -1.9, '#c8d0e0'], [2.6, .5, '#d6262e'], [-.5, 2.2, '#1d7a3c'], [.9, -2.5, '#ffd23a'], [2.7, -2.2, '#ff8ac0']].forEach(([x, z, c], i) => {
      const g = new THREE.Group(), L = .35 + (i % 3) * .2; g.position.set(x, 3.2, z); root.add(g);
      mesh(g, new THREE.BoxGeometry(.01, L, .01), mat('#d8d0c0'), 0, -L / 2, 0); mesh(g, new THREE.SphereGeometry(.1, 16, 12), mat(c, c === '#c8d0e0' ? '#707888' : c), 0, -L - .1, 0); mesh(g, new THREE.CylinderGeometry(.03, .03, .04, 8), mat('#e8c060'), 0, -L + .01, 0);
      balls.push({ g, ph: i * 1.3, y0: 3.2 }); });
    // 6) 테이블 위 작은 트리·촛불
    [[1.5, -1.97], [.52, -1.0], [2.27, 1.05], [1.85, 1.67]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, .68, z); root.add(g);
      mesh(g, new THREE.ConeGeometry(.06, .16, 10), mat('#1d7a3c'), 0, .1, 0); mesh(g, new THREE.SphereGeometry(.015, 6, 4), mat('#ffd23a', '#ffb000'), 0, .19, 0);
      mesh(g, new THREE.CylinderGeometry(.022, .022, .07, 10), mat('#f4ecd8'), .1, .035, .02); });
    bulbs(root, [[2.15, .79, -1.95], [.62, .79, -.73], [2.37, .79, .57], [2.37, .79, 1.22]], ['#ffb050'], .1);
    // 7) 입구 빨간 러그
    { const r = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.3), mat('#9a1820')); r.rotation.x = -Math.PI / 2; r.position.set(1.8, .012, 2.55); root.add(r);
      const e = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.2), mat('#c8a050')); e.rotation.x = -Math.PI / 2; e.position.set(1.8, .011, 2.55); root.add(e); }
  }
  function generic(k) { const cols = (typeof THEME_LIGHT !== 'undefined' && THEME_LIGHT[k]) || ['#ffd890']; const cs = Array.isArray(cols) ? cols : [cols];
    // 천장을 가로지르는 삼각 깃발 3줄 + 전구
    [-2.7, 2.6].forEach((z, r) => { const pts = []; for (let i = 0; i <= 22; i++) { const k2 = i / 22, x = -2.9 + k2 * 6.0, y = 3.02 - Math.sin(k2 * Math.PI) * .18; pts.push([x, y, z]);
        if (i % 2 === 0 && i < 22) { const c = cs[(i / 2 + r) % cs.length], f = new THREE.Mesh(new THREE.ConeGeometry(.08, .2, 3), mat(c, c)); f.rotation.set(Math.PI, 0, 0); f.position.set(x + .14, y - .12, z); root.add(f); } }
      bulbs(root, pts, cs.concat(['#fff2c8']), .07); }); }


  // ======== 12-19 사장님 "테마가 좀 더 물씬 나게, 다른 테마도" — 모든 테마 공통 틀 + 테마별 소품 ========
  const TT = .69, BARX = -1.55, BARZ0 = -2.8, BARZ1 = 1.6;
  const G = (x, y, z, keep) => { const g = new THREE.Group(); g.position.set(x, y, z); if (keep) g.userData.keepSize = 1; root.add(g); return g; };
  const glowMat = c => new THREE.MeshBasicMaterial({ color: c });
  function neon(txt, col, x, y, z, ry, w) {   // 천장에 매단 네온 간판(앞뒤 양면) — 벽 포스터에 안 가려지게
    x = 1.4; y = 2.55; z = -.35; ry = 0; w = Math.min(w, 2.0);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
    let fs = 140; g.font = `bold ${fs}px "Do Hyeon", "Black Han Sans", sans-serif`; while (g.measureText(txt).width > 930 && fs > 60) { fs -= 6; g.font = `bold ${fs}px "Do Hyeon", "Black Han Sans", sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) { g.shadowColor = col; g.shadowBlur = 30 + i * 15; g.strokeStyle = col; g.lineWidth = 16 - i * 4; g.strokeText(txt, 512, 132); }
    g.shadowBlur = 10; g.fillStyle = '#fff6f0'; g.fillText(txt, 512, 132);
    const t = new THREE.CanvasTexture(c), S = new THREE.Group(); S.position.set(x, y, z); S.userData.keepSize = 1; root.add(S);
    mesh(S, new THREE.BoxGeometry(w * 1.02, w * .27, .03), mat('#0c0a0e'), 0, 0, 0);
    [1, -1].forEach(sd => { const m = mesh(S, new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), 0, 0, sd * .02); if (sd < 0) m.rotation.y = Math.PI; });
    [-w * .4, w * .4].forEach(dx => mesh(S, new THREE.BoxGeometry(.008, 3.2 - y - w * .13, .008), mat('#888888'), dx, (3.2 - y) / 2 + w * .07, 0));
    const pl = new THREE.PointLight(col, .8, 3.0); pl.position.set(0, -.3, 0); S.add(pl); return S; }
  function tint(cols) { cols.forEach((c, i) => { const pl = new THREE.PointLight(c, .55, 4.2); pl.position.set([2.3, .4, 1.6, -.6][i % 4], 2.6, [-2.2, 1.9, .2, -.8][i % 4]); root.add(pl); }); }
  function barGarland(cols, leaf) {   // 오너바 앞 띠 + 전구
    const len = BARZ1 - BARZ0; if (leaf) { const g = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, len, 8), mat(leaf)); g.rotation.x = Math.PI / 2; g.position.set(BARX, .72, (BARZ0 + BARZ1) / 2); root.add(g); }
    const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40, z = BARZ0 + len * k; pts.push([BARX - .02, .7 - Math.abs(Math.sin(k * Math.PI * 6)) * .14, z]);
      if (!leaf && i % 2 === 0 && i < 40) { const c = cols[(i / 2) % cols.length], f = new THREE.Mesh(new THREE.ConeGeometry(.06, .16, 3), mat(c, c)); f.rotation.x = Math.PI; f.position.set(BARX - .03, .6 - Math.abs(Math.sin(k * Math.PI * 6)) * .14, z + .05); root.add(f); } }
    bulbs(root, pts, cols, .075); }
  function icicles(col) {   // 벽 위 고드름 전구(뒷벽·오른쪽 벽)
    const pts = []; for (let x = -1.6; x <= 3.2; x += .1) for (let j = 0; j < 1 + (Math.round(x * 10) % 3 + 3) % 3; j++) pts.push([x, 3.08 - j * .09, -3.2]);
    for (let z = -3.1; z <= 2.3; z += .1) for (let j = 0; j < 1 + (Math.round(z * 10) % 3 + 3) % 3; j++) pts.push([3.2, 3.08 - j * .09, z]); bulbs(root, pts, [col, '#ffffff'], .06); }
  function runner(col, edge) { TABLES.forEach(([x0, z0, x1, z1]) => { const w = x1 - x0, d = z1 - z0, along = w > d, r = new THREE.Mesh(new THREE.PlaneGeometry(along ? w - .1 : .22, along ? .22 : d - .1), mat(col));
      r.rotation.x = -Math.PI / 2; r.position.set((x0 + x1) / 2, TT + .002, (z0 + z1) / 2); root.add(r);
      if (edge) { const e = new THREE.Mesh(new THREE.PlaneGeometry(along ? w - .08 : .25, along ? .25 : d - .08), mat(edge)); e.rotation.x = -Math.PI / 2; e.position.set((x0 + x1) / 2, TT + .001, (z0 + z1) / 2); root.add(e); } }); }
  function hang(list, make) { list.forEach(([x, z, L], i) => { const g = G(x, 3.2, z, 1); mesh(g, new THREE.BoxGeometry(.008, L, .008), mat('#d8d0c0'), 0, -L / 2, 0); const o = make(g, i); o.position.y = -L - .1; balls.push({ g, ph: i * 1.1, y0: 3.2 }); }); }
  const HANG = [[1.6, -1.2, .4], [.2, .9, .6], [1.4, 1.1, .5], [-.6, -1.9, .45], [2.6, .5, .55], [-.5, 2.0, .4], [.9, -2.5, .6], [2.7, -2.2, .4], [-1.0, .3, .5], [1.0, -.2, .35], [2.0, 2.2, .5], [-.2, -.7, .6]];
  const TCEN = [[1.5, -1.97], [.52, -1.0], [2.27, 1.05], [1.85, 1.67], [.52, .2]];
  const heartShape = s => { const h = new THREE.Shape(); h.moveTo(0, -s); h.bezierCurveTo(s * 1.4, -s * .1, s * .8, s * 1.1, 0, s * .45); h.bezierCurveTo(-s * .8, s * 1.1, -s * 1.4, -s * .1, 0, -s); const g = new THREE.ExtrudeGeometry(h, { depth: s * .4, bevelEnabled: false }); g.center(); return g; };
  function balloon(p, c, x, y, z, s) { const b = mesh(p, new THREE.SphereGeometry(s || .12, 14, 12), mat(c, c), x, y, z); b.scale.y = 1.15; b.material = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .25 });
    mesh(p, new THREE.BoxGeometry(.004, y - .02, .004), mat('#eeeeee'), x, (y - .1) / 2, z); return b; }
  function pumpkin(p, x, y, z, s, lit) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, m = mesh(g, new THREE.SphereGeometry(s * .55, 12, 10), mat('#ff7a1a', lit ? '#8a3a00' : null), Math.cos(a) * s * .32, s * .8, Math.sin(a) * s * .32); m.scale.set(.8, 1, .8); }
    mesh(g, new THREE.CylinderGeometry(s * .06, s * .08, s * .3, 6), mat('#3a6a20'), 0, s * 1.4, 0);
    if (lit) { [[-.22, .95], [.22, .95]].forEach(([dx, dy]) => { const e = mesh(g, new THREE.ConeGeometry(s * .1, s * .14, 3), glowMat('#ffe03a'), dx * s, dy * s, s * .78); e.rotation.x = Math.PI / 2; });
      mesh(g, new THREE.BoxGeometry(s * .5, s * .1, .01), glowMat('#ffd03a'), 0, s * .62, s * .8); const pl = new THREE.PointLight('#ff9a2a', .5, 1.4); pl.position.set(0, s, s); g.add(pl); } return g; }
  function lanternR(p, x, y, z, c, s) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); s = s || 1;
    const b = mesh(g, new THREE.CylinderGeometry(.14 * s, .14 * s, .3 * s, 14), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .7 }), 0, 0, 0); b.scale.set(1, 1, 1);
    mesh(g, new THREE.SphereGeometry(.15 * s, 14, 8), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .7 }), 0, 0, 0).scale.set(1, .9, 1);
    mesh(g, new THREE.CylinderGeometry(.08 * s, .08 * s, .04, 10), mat('#2a1a12'), 0, .16 * s, 0); mesh(g, new THREE.CylinderGeometry(.08 * s, .08 * s, .04, 10), mat('#2a1a12'), 0, -.16 * s, 0);
    mesh(g, new THREE.BoxGeometry(.015, .14 * s, .015), mat('#ffd23a'), 0, -.25 * s, 0); return g; }
  function wallFlat(x, y, z, ry, w, h, draw) { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); draw(c.getContext('2d'), c.width, c.height);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; m.userData.keepSize = 1; root.add(m); return m; }
  function snowIn(n, col) { const a = []; for (let i = 0; i < n; i++) a.push((Math.random() - .5) * 6.2, Math.random() * 3.1, (Math.random() - .5) * 6.2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); snow = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: .05, map: DOT, transparent: true, depthWrite: false, opacity: .9 })); root.add(snow); }
  const RW2 = 3.22;   // 오른쪽 벽 안쪽

  function extras(k) {
    if (k !== 'christmas' && !extraSolid) try { extraSolid = { x0: 2.25, x1: 3.4, z0: 2.3, z1: 3.4 }; solids.push(extraSolid); } catch (e) {}   // 입구 오른쪽 구석 소품 자리
    if (k === 'christmas') {
      tint(['#ff4a3a', '#3aff7a', '#ffb060']); neon('Merry Christmas', '#ff3a4a', RW2, 2.55, -.9, -Math.PI / 2, 1.9); icicles('#cfe8ff');
      barGarland(['#ff3a3a', '#ffd23a', '#3aff6a', '#ffffff'], '#1f6a34'); runner('#a8141c', '#e8c060'); snowIn(260, '#ffffff');
      // 오너바 앞 띠에 리본·방울
      for (let z = BARZ0 + .3; z < BARZ1; z += .62) { const g = G(BARX - .06, .74, z, 1); mesh(g, new THREE.TorusGeometry(.05, .02, 6, 10), mat('#d6262e'), -.0, 0, -.04).rotation.y = Math.PI / 2; mesh(g, new THREE.TorusGeometry(.05, .02, 6, 10), mat('#d6262e'), 0, 0, .04).rotation.y = Math.PI / 2; mesh(g, new THREE.SphereGeometry(.045, 10, 8), mat('#ffd23a', '#a07000'), 0, -.12, 0); }
      // 천장 눈송이
      hang(HANG.filter((_, i) => i >= 8), (g) => { const s = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = mesh(s, new THREE.BoxGeometry(.26, .022, .01), glowMat('#eaf4ff'), 0, 0, 0); b.rotation.z = i * Math.PI / 3; } g.add(s); s.userData.sp = .6; spin.push(s); return s; });
      // 트리 옆 눈사람 · 지팡이 사탕 · 눈 더미
      { const g = G(2.2, 0, 3.0, 1); mesh(g, new THREE.SphereGeometry(.22, 16, 12), mat('#f4f8ff'), 0, .2, 0); mesh(g, new THREE.SphereGeometry(.16, 16, 12), mat('#f4f8ff'), 0, .5, 0); mesh(g, new THREE.SphereGeometry(.11, 14, 10), mat('#f4f8ff'), 0, .72, 0);
        mesh(g, new THREE.CylinderGeometry(.08, .08, .14, 12), mat('#1a1a1e'), 0, .87, 0); mesh(g, new THREE.CylinderGeometry(.12, .12, .015, 14), mat('#1a1a1e'), 0, .8, 0); mesh(g, new THREE.TorusGeometry(.12, .03, 6, 14), mat('#d6262e'), 0, .62, 0).rotation.x = Math.PI / 2;
        const n = mesh(g, new THREE.ConeGeometry(.022, .1, 8), mat('#ff8a1a'), 0, .72, -.13); n.rotation.x = -Math.PI / 2; [-.04, .04].forEach(dx => mesh(g, new THREE.SphereGeometry(.014, 6, 4), mat('#111'), dx, .76, -.1)); g.rotation.y = 0; }
      [[2.45, 2.42], [3.1, 2.3]].forEach(([x, z]) => { const g = G(x, 0, z, 1); mesh(g, new THREE.CylinderGeometry(.025, .025, .6, 8), mat('#f4f4f4'), 0, .3, 0); for (let i = 0; i < 4; i++) mesh(g, new THREE.CylinderGeometry(.027, .027, .05, 8), mat('#d6262e'), 0, .1 + i * .13, 0);
        const hk = mesh(g, new THREE.TorusGeometry(.07, .025, 6, 12, Math.PI), mat('#d6262e'), -.07, .6, 0); });
      [[2.6, 2.55, .4], [3.0, 2.2, .3], [2.3, 3.15, .3]].forEach(([x, z, s]) => { const m = mesh(root, new THREE.SphereGeometry(s, 14, 8), mat('#f4f8ff'), x, 0, z); m.scale.y = .18; });
      // 뒷벽 리스 2개
      [-1.0, 3.0].forEach(x => { const W = G(x, 2.3, -3.2, 1); mesh(W, new THREE.TorusGeometry(.2, .065, 10, 24), mat('#1d7a3c'), 0, 0, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mesh(W, new THREE.SphereGeometry(.026, 8, 6), mat(i % 2 ? '#ffd23a' : '#d6262e', '#601010'), Math.cos(a) * .2, Math.sin(a) * .2, .06); } mesh(W, new THREE.BoxGeometry(.16, .07, .03), mat('#d6262e'), 0, -.2, .07); });
      return; }
    if (k === 'halloween') {
      tint(['#ff7a1a', '#9a3aff', '#3aff6a']); neon('Happy Halloween', '#ff8a1a', RW2, 2.55, -.9, -Math.PI / 2, 1.9); barGarland(['#ff8a1a', '#9a5ae0', '#1a1a1a'], null); runner('#1a1418', '#ff7a1a');
      // 입구 오른쪽 구석: 호박 더미 · 마녀 솥 · 해골 허수아비
      { const g = G(2.8, 0, 2.8, 1); pumpkin(g, 0, 0, 0, .36, 1); pumpkin(g, .32, 0, -.3, .26, 1); pumpkin(g, -.3, 0, -.2, .22, 1); pumpkin(g, .05, .55, 0, .18, 1);
        const c = G(2.3, 0, 3.0, 1); mesh(c, new THREE.SphereGeometry(.22, 14, 10, 0, Math.PI * 2, Math.PI * .35, Math.PI * .65), mat('#1a1a1e'), 0, .22, 0); mesh(c, new THREE.CircleGeometry(.17, 16), glowMat('#6aff4a'), 0, .3, 0).rotation.x = -Math.PI / 2;
        const pl = new THREE.PointLight('#6aff4a', .7, 1.6); pl.position.set(0, .6, 0); c.add(pl); for (let i = 0; i < 5; i++) { const b = mesh(c, new THREE.SphereGeometry(.03, 8, 6), glowMat('#9aff7a'), (Math.random() - .5) * .2, .34 + i * .05, (Math.random() - .5) * .2); b.userData.y0 = b.position.y; b.userData.ph = i; bob.push(b); } }
      // 천장 박쥐 · 유령
      hang(HANG, (g, i) => { if (i % 3 === 0) { const gh = new THREE.Group(); mesh(gh, new THREE.SphereGeometry(.12, 14, 10), mat('#f4f4f8', '#404048'), 0, .05, 0); const sk = mesh(gh, new THREE.ConeGeometry(.13, .3, 14, 1, true), new THREE.MeshLambertMaterial({ color: '#f4f4f8', emissive: '#404048', side: THREE.DoubleSide }), 0, -.12, 0);
          [-.04, .04].forEach(dx => mesh(gh, new THREE.SphereGeometry(.018, 6, 4), mat('#111'), dx, .07, .11)); g.add(gh); return gh; }
        const b = new THREE.Group(); mesh(b, new THREE.SphereGeometry(.05, 8, 6), mat('#1a1020'), 0, 0, 0); [-1, 1].forEach(sd => { const w = mesh(b, new THREE.BoxGeometry(.16, .01, .08), mat('#1a1020'), sd * .1, 0, 0); w.rotation.z = sd * .3; });
        [-.02, .02].forEach(dx => mesh(b, new THREE.SphereGeometry(.01, 4, 4), glowMat('#ff3a2a'), dx, .02, .045)); g.add(b); b.userData.sp = 1.5 + (i % 3) * .5; spin.push(b); return b; });
      // 구석 거미줄
      [[-1.6, -3.2, 0], [3.2, -3.2, -Math.PI / 2], [3.2, 2.3, -Math.PI / 2]].forEach(([x, z, ry]) => wallFlat(x + (ry ? -.02 : .45), 2.75, z + (ry ? .45 : .02), ry, .9, .9, (g, w, h) => { g.strokeStyle = 'rgba(235,235,245,.75)'; g.lineWidth = 2;
        for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI / 2; g.beginPath(); g.moveTo(w, 0); g.lineTo(w - Math.cos(a) * w, Math.sin(a) * h); g.stroke(); }
        for (let r = 30; r < w; r += 36) { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; const x2 = w - Math.cos(a) * r, y2 = Math.sin(a) * r; i ? g.quadraticCurveTo(w - Math.cos(a - .13) * r * .9, Math.sin(a - .13) * r * .9, x2, y2) : g.moveTo(x2, y2); } g.stroke(); } }));
      TCEN.forEach(([x, z]) => { const g = G(x, TT, z, 1); pumpkin(g, 0, 0, 0, .09, 1); mesh(g, new THREE.CylinderGeometry(.02, .02, .1, 8), mat('#2a2a2e'), .12, .05, 0); mesh(g, new THREE.SphereGeometry(.015, 6, 4), glowMat('#ffb040'), .12, .11, 0); });
      return; }
    if (k === 'valentine' || k === 'white' || k === 'rose' || k === 'pepero') {
      const P = { valentine: ['#ff3a6a', '#ff9ab8', '#ffffff'], white: ['#8ac8ff', '#ffffff', '#ffb0d0'], rose: ['#e8142a', '#ff9ab0', '#ffffff'], pepero: ['#8a4a20', '#ff6a9a', '#f6e8c8'] }[k];
      const T = { valentine: 'Happy Valentine', white: 'Happy White Day', rose: 'Happy Rose Day', pepero: 'Pepero Day' }[k];
      tint([P[0], P[1]]); neon(T, P[0], RW2, 2.55, -.9, -Math.PI / 2, 1.9); barGarland(P, null); runner(k === 'white' ? '#8ac8ff' : (k === 'pepero' ? '#8a4a20' : '#e8487a'), k === 'white' ? '#ffffff' : '#ffd0dc');
      // 천장 하트 · 풍선
      hang(HANG, (g, i) => { const h = new THREE.Mesh(heartShape(.1), new THREE.MeshLambertMaterial({ color: P[i % 2], emissive: P[i % 2], emissiveIntensity: .35 })); h.rotation.z = Math.PI; g.add(h); h.userData.sp = .7; spin.push(h); return h; });
      // 입구 오른쪽 구석: 풍선 다발 + 큰 하트 + 곰 인형(빼빼로데이는 큰 빼빼로)
      { const g = G(2.8, 0, 2.8, 1); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 + (i % 3) * .07, b = balloon(g, P[i % 3], Math.cos(a) * r, 1.55 + (i % 4) * .14, Math.sin(a) * r, .13); b.userData.y0 = b.position.y; b.userData.ph = i; bob.push(b); }
        mesh(g, new THREE.BoxGeometry(.14, .14, .14), mat('#d8c0a0'), 0, .07, 0);
        const H = new THREE.Mesh(heartShape(.32), new THREE.MeshLambertMaterial({ color: P[0], emissive: P[0], emissiveIntensity: .45 })); H.rotation.z = Math.PI; H.position.set(-.45, 1.15, .2); H.rotation.y = -.6; g.add(H);
        if (k === 'pepero') { [['#5a2a18', -.4], ['#ff7aa8', -.15], ['#f6f0e0', .12], ['#5a2a18', .38]].forEach(([c, dx], i) => { mesh(g, new THREE.CylinderGeometry(.05, .05, .4, 10), mat('#d8a050'), dx, .2, -.45); mesh(g, new THREE.CylinderGeometry(.06, .06, 1.0 + i * .1, 10), mat(c), dx, .4 + .5 + i * .05, -.45); }); }
        else { const b = G(2.35, 0, 3.0, 1), C = k === 'white' ? '#f4f0ea' : '#c8946a'; mesh(b, new THREE.SphereGeometry(.18, 14, 12), mat(C), 0, .2, 0); mesh(b, new THREE.SphereGeometry(.13, 14, 12), mat(C), 0, .45, 0); [-.1, .1].forEach(dx => mesh(b, new THREE.SphereGeometry(.05, 10, 8), mat(C), dx, .56, 0));
          [-.04, .04].forEach(dx => mesh(b, new THREE.SphereGeometry(.014, 6, 4), mat('#111'), dx, .47, -.12)); const hh = new THREE.Mesh(heartShape(.07), mat(P[0], P[0])); hh.rotation.z = Math.PI; hh.position.set(0, .22, -.18); b.add(hh); } }
      // 테이블: 꽃병 장미 · 작은 하트 초
      TCEN.forEach(([x, z], i) => { const g = G(x, TT, z, 1); mesh(g, new THREE.CylinderGeometry(.035, .045, .14, 10), new THREE.MeshLambertMaterial({ color: '#d8f0ff', transparent: true, opacity: .6 }), 0, .07, 0);
        for (let j = 0; j < 3; j++) { mesh(g, new THREE.CylinderGeometry(.004, .004, .14, 4), mat('#2a7a3a'), (j - 1) * .02, .2, 0); mesh(g, new THREE.SphereGeometry(.03, 10, 8), mat(k === 'pepero' ? P[1] : P[0], k === 'white' ? '#406080' : '#600818'), (j - 1) * .025, .28 + (j % 2) * .02, 0); }
        mesh(g, new THREE.CylinderGeometry(.02, .02, .05, 8), mat('#f4ecd8'), .11, .025, .03); mesh(g, new THREE.SphereGeometry(.013, 6, 4), glowMat('#ffb040'), .11, .06, .03); });
      return; }
    if (k === 'spring') {
      tint(['#ff9ac8', '#fff0f4']); neon('Spring Night', '#ff7ab8', RW2, 2.55, -.9, -Math.PI / 2, 1.9); barGarland(['#ffb0d0', '#ffffff', '#b0e8a0'], null); runner('#f49ac0', '#fff0f4');
      // 입구 오른쪽 구석: 벚꽃 나무
      { const g = G(2.8, 0, 2.8, 1); mesh(g, new THREE.CylinderGeometry(.18, .16, .3, 14), mat('#c8b8a8'), 0, .15, 0); const tr = mesh(g, new THREE.CylinderGeometry(.05, .08, 1.5, 8), mat('#5a3a2a'), 0, 1.0, 0);
        [[.3, 1.4, -.1], [-.3, 1.55, .1], [.1, 1.85, .2], [-.1, 1.7, -.3], [.35, 1.75, .25], [-.35, 1.3, -.15], [0, 2.05, 0], [.2, 1.25, .3]].forEach(([x, y, z], i) => { const b = mesh(g, new THREE.IcosahedronGeometry(.28 + (i % 3) * .05, 1), new THREE.MeshLambertMaterial({ color: i % 2 ? '#ffc0d8' : '#ffd8e8', emissive: '#803050', emissiveIntensity: .25, flatShading: true }), x, y, z); });
        const pts = []; for (let i = 0; i < 70; i++) pts.push([(Math.random() - .5) * .9, 1.2 + Math.random() * .95, (Math.random() - .5) * .9]); bulbs(g, pts, ['#fff2f8', '#ffc0dc'], .07);
        for (let i = 0; i < 14; i++) { const p = mesh(root, new THREE.CircleGeometry(.03, 5), mat('#ffc0d8'), 2.2 + Math.random() * 1.0, .012, 2.2 + Math.random() * 1.0); p.rotation.x = -Math.PI / 2; } }
      hang(HANG, (g, i) => { const f = new THREE.Group(); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; mesh(f, new THREE.CircleGeometry(.05, 8), new THREE.MeshLambertMaterial({ color: i % 2 ? '#ffb0d0' : '#ffffff', emissive: '#603040', side: THREE.DoubleSide }), Math.cos(a) * .05, Math.sin(a) * .05, 0); } mesh(f, new THREE.CircleGeometry(.025, 8), glowMat('#ffd23a'), 0, 0, .002); g.add(f); f.userData.sp = .5; spin.push(f); return f; });
      TCEN.forEach(([x, z]) => { const g = G(x, TT, z, 1); mesh(g, new THREE.CylinderGeometry(.04, .03, .12, 10), mat('#f4f0ea'), 0, .06, 0); for (let j = 0; j < 4; j++) mesh(g, new THREE.SphereGeometry(.04, 8, 6), mat(j % 2 ? '#ffc0d8' : '#ffffff', '#603040'), Math.cos(j * 1.6) * .04, .17 + (j % 2) * .04, Math.sin(j * 1.6) * .04); });
      return; }
    if (k === 'summer') {
      tint(['#3ad0ff', '#ffe03a', '#ff7a5a']); neon('Summer Vacance', '#3ad0ff', RW2, 2.55, -.9, -Math.PI / 2, 1.9); barGarland(['#3ad0ff', '#ffe03a', '#ff5a7a', '#5aff9a'], null); runner('#2a9ac0', '#f6e8c8');
      { const g = G(2.8, 0, 2.8, 1); mesh(g, new THREE.CylinderGeometry(.2, .18, .26, 14), mat('#c87a3a'), 0, .13, 0);
        for (let i = 0; i < 7; i++) { const s = mesh(g, new THREE.CylinderGeometry(.06 - i * .004, .07 - i * .004, .3, 8), mat(i % 2 ? '#8a6a3a' : '#a07a48'), Math.sin(i * .15) * .06 * i, .4 + i * .28, 0); s.rotation.z = -.08; }
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, l = new THREE.Group(); l.position.set(.25, 2.3, 0); l.rotation.y = a; g.add(l); const lf = mesh(l, new THREE.BoxGeometry(.7, .02, .16), mat('#2a9a4a'), .35, -.12, 0); lf.rotation.z = -.4; }
        [[.18, 2.15, .1], [.3, 2.12, -.08]].forEach(([x, y, z]) => mesh(g, new THREE.SphereGeometry(.07, 10, 8), mat('#6a4a2a'), x, y, z));
        const bb = G(2.3, 0, 3.05, 1); const ball = mesh(bb, new THREE.SphereGeometry(.16, 16, 12), new THREE.MeshLambertMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); ['#ff3a3a', '#ffffff', '#3a8aff', '#ffffff', '#ffd23a', '#ffffff'].forEach((col, i) => { x.fillStyle = col; x.fillRect(i * 22, 0, 22, 64); }); return new THREE.CanvasTexture(c); })() }), 0, .16, 0);
        // 서핑보드(벽에 기댐)
        const sb = G(3.1, 0, 2.05, 1); const b = mesh(sb, new THREE.CylinderGeometry(.2, .2, .03, 20), mat('#ff8a3a'), 0, .85, 0); b.scale.set(1, 1, 4.2); b.rotation.x = Math.PI / 2 - .12; b.rotation.y = Math.PI / 2; }
      hang(HANG, (g, i) => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); ['#ff3a3a', '#ffffff', '#3a8aff', '#ffffff', '#ffd23a', '#ffffff'].forEach((col, j) => { x.fillStyle = col; x.fillRect(j * 22, 0, 22, 64); });
        const b = new THREE.Mesh(new THREE.SphereGeometry(.1, 14, 10), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), emissive: '#202020' })); g.add(b); b.userData.sp = .8; spin.push(b); return b; });
      TCEN.forEach(([x, z]) => { const g = G(x, TT, z, 1); const p = mesh(g, new THREE.SphereGeometry(.06, 10, 8), mat('#e8b830'), 0, .07, 0); p.scale.y = 1.3; mesh(g, new THREE.ConeGeometry(.04, .09, 6), mat('#2a9a4a'), 0, .17, 0);
        mesh(g, new THREE.ConeGeometry(.05, .05, 8, 1, true), new THREE.MeshLambertMaterial({ color: '#ff6a9a', side: THREE.DoubleSide }), .12, .09, 0).rotation.x = Math.PI; mesh(g, new THREE.CylinderGeometry(.003, .003, .12, 4), mat('#c8a070'), .12, .06, 0); });
      return; }
    if (k === 'seollal' || k === 'chuseok') {
      const P = k === 'seollal' ? ['#e8242a', '#2a5ad6', '#ffd23a'] : ['#ff9a2a', '#e8242a', '#ffe080'];
      tint([P[0], P[2]]); neon(k === 'seollal' ? '새해 복 많이 받으세요' : '풍성한 한가위', P[0], RW2, 2.55, -.9, -Math.PI / 2, 2.1); barGarland(['#e8242a', '#2a5ad6', '#ffd23a', '#2a9a4a', '#ffffff'], null); runner(P[0], '#ffd23a');
      hang(HANG, (g, i) => { const l = lanternR(g, 0, 0, 0, i % 2 ? P[0] : P[1], .8); return l; });
      { const g = G(2.8, 0, 2.8, 1);
        if (k === 'chuseok') { const m = wallFlat(RW2 - .04, 2.62, 1.5, -Math.PI / 2, .85, .85, (x, w, h) => { const r = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff8d0'); r.addColorStop(.75, '#ffe080'); r.addColorStop(.86, 'rgba(255,200,80,.5)'); r.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(200,160,60,.35)'; x.beginPath(); x.arc(w * .45, h * .55, w * .12, 0, 7); x.fill(); x.beginPath(); x.arc(w * .6, h * .38, w * .07, 0, 7); x.fill(); });
          const pl = new THREE.PointLight('#ffe080', .8, 2.5); pl.position.set(2.7, 2.6, 1.5); root.add(pl);
          // 송편 그릇 · 감
          mesh(g, new THREE.CylinderGeometry(.3, .22, .12, 18), mat('#5a3a2a'), 0, .3, 0); mesh(g, new THREE.CylinderGeometry(.1, .1, .3, 10), mat('#3a2a1e'), 0, .15, 0);
          for (let i = 0; i < 10; i++) { const s = mesh(g, new THREE.SphereGeometry(.05, 8, 6), mat(['#f4f0e0', '#9ad08a', '#ffb0c0'][i % 3]), Math.cos(i * 1.9) * .15, .38 + (i % 2) * .03, Math.sin(i * 1.9) * .15); s.scale.set(1.3, .7, .8); }
          [[-.4, .2], [-.3, .45], [-.5, .4]].forEach(([x, z]) => mesh(g, new THREE.SphereGeometry(.08, 10, 8), mat('#ff7a1a'), x, .08, z)); }
        else { // 큰 복주머니 · 연
          const b = mesh(g, new THREE.SphereGeometry(.32, 16, 12), mat('#d6262e', '#400808'), 0, .34, 0); b.scale.set(1, .95, 1); mesh(g, new THREE.CylinderGeometry(.1, .16, .2, 12), mat('#d6262e'), 0, .72, 0); mesh(g, new THREE.TorusGeometry(.12, .025, 6, 14), mat('#ffd23a'), 0, .64, 0).rotation.x = Math.PI / 2;
          wallFlat(0, .38, -.33, 0, .3, .3, (x, w, h) => { x.fillStyle = '#ffd23a'; x.font = 'bold 200px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('福', w / 2, h / 2 + 10); }).position.set(2.8, .4, 2.46);
          wallFlat(RW2 - .04, 2.62, 1.5, -Math.PI / 2, .5, .64, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(10, 10, w - 20, h - 50); x.strokeStyle = '#e8242a'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 50); x.fillStyle = '#2a5ad6'; x.beginPath(); x.arc(w / 2, (h - 40) / 2, 34, 0, 7); x.fill(); x.fillStyle = '#e8242a'; x.beginPath(); x.arc(w / 2, (h - 40) / 2, 34, Math.PI, 0); x.fill(); x.strokeStyle = '#333'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, h - 40); x.lineTo(w / 2 + 20, h); x.stroke(); }); } }
      TCEN.forEach(([x, z], i) => { const g = G(x, TT, z, 1); if (k === 'seollal') { mesh(g, new THREE.SphereGeometry(.05, 10, 8), mat(i % 2 ? '#2a5ad6' : '#d6262e'), 0, .05, 0); mesh(g, new THREE.CylinderGeometry(.015, .03, .04, 8), mat(i % 2 ? '#2a5ad6' : '#d6262e'), 0, .1, 0); }
        else { mesh(g, new THREE.CylinderGeometry(.08, .06, .03, 14), mat('#5a3a2a'), 0, .015, 0); for (let j = 0; j < 4; j++) { const s = mesh(g, new THREE.SphereGeometry(.025, 8, 6), mat(['#f4f0e0', '#9ad08a', '#ffb0c0'][j % 3]), Math.cos(j * 1.6) * .03, .04, Math.sin(j * 1.6) * .03); s.scale.set(1.3, .7, .8); } }
        lanternR(g, .13, .08, 0, P[0], .35); });
      return; }
  }

  function build(k) { if (root && root.parent) root.parent.remove(root); if (extraSolid) { try { const i = solids.indexOf(extraSolid); if (i >= 0) solids.splice(i, 1); } catch (e) {} extraSolid = null; }
    tw = []; balls = []; star = null; spin = []; snow = null; bob = []; root = new THREE.Group(); root.userData.phoneTheme = 1;
    if (k === 'christmas') christmas(); else if (k && k !== 'default' && k !== 'auto') generic(k);
    if (k && k !== 'default' && k !== 'auto') try { extras(k); } catch (e) { console.error(e); }
    DECO.add(root);
    if (k && k !== 'christmas') DECO.children.forEach(o => { if (o !== root && o.position.x > 2.1 && o.position.z > 2.2) o.visible = false; }); }   // 입구 오른쪽 구석은 새 소품만(옛 네모 소품과 안 겹치게)
  // 테마 바뀔 때마다 다시
  try { const st0 = setTheme; setTheme = function (k) { const r = st0.apply(this, arguments); try { build(THEME); } catch (e) { console.error(e); } return r; }; } catch (e) {}
  try { build(THEME); } catch (e) { console.error(e); }
  // ?xmas 로 시험(테마를 크리스마스로)
  if (/[?&]xmas\b/.test(location.search)) try { setTheme('christmas'); } catch (e) {}
  (function loop() { requestAnimationFrame(loop); const t = performance.now() / 1000;
    tw.forEach(w => { const v = .35 + .65 * (.5 + .5 * Math.sin(t * w.sp + w.ph)); w.m.color.copy(w.base).multiplyScalar(v); });
    if (star) { star.rotation.y = t * .9; star.material.emissiveIntensity = .7 + .3 * Math.sin(t * 3); }
    balls.forEach(b => { b.g.position.y = b.y0 + Math.sin(t * .8 + b.ph) * .015; });
    spin.forEach(o => { o.rotation.y = t * o.userData.sp; });
    bob.forEach(o => { o.position.y = o.userData.y0 + Math.sin(t * 1.3 + o.userData.ph) * .05; o.rotation.z = Math.sin(t * .9 + o.userData.ph) * .08; });
    if (snow) { const a = snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - .004 - (i % 3) * .0015; if (y < 0) y = 3.1; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * .0006); } a.needsUpdate = true; } })();
})();
