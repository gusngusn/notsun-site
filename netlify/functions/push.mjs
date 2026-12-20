// 낯선 — 손님 폰 알림 중계(2026-12-20 사장님: "손님이 사이트 닫아도 손님 폰에 알림 오게")
// 표준 웹 푸시(VAPID + aes128gcm)를 Node 기본 기능만으로 보냄(추가 설치 없음).
// · 비밀 열쇠는 넷리파이 환경 변수 VAPID_PRIVATE 에만 있음(저장소는 공개라 코드에 넣지 않음).
// · 손님 알림 주소는 RTDB push/영업일/uid 에 손님이 직접 저장(규칙: 자기 칸만 쓰기).
// · 보내는 사람 확인: 부르는 쪽의 파이어베이스 로그인 표(idToken)로 RTDB를 읽어 봄
//   - 메시지: msgs/영업일/받는uid/글번호 를 보낸 본인만 읽을 수 있음 → 진짜 보낸 글일 때만, 그 글 내용으로 알림
//   - 게임 시작: omsg/영업일 을 읽을 수 있음 = 사장 계정 → 오늘 알림 받기 한 손님 전원에게
import crypto from 'node:crypto';

const DB = 'https://notsun-guestbook-default-rtdb.asia-southeast1.firebasedatabase.app';
const PUB = 'BKzVRcRfKafk9lvblukMiGQe23d6LTqe84KajlS3hhuLmZ52ZwUj-7-IhHKOBt-_AUWMB56OKKG98cYxCw1l8MI';
const SUB = 'https://notsun-daegu.netlify.app';
const OK_HOST = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com|wns\.windows\.com)$/;
const bizDate = () => new Date(Date.now() + 9 * 3600e3 - 6 * 3600e3).toISOString().slice(0, 10);
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
const enc = s => encodeURIComponent(s);

let KEY = null;
function vapidKey() {
  if (KEY) return KEY;
  const d = process.env.VAPID_PRIVATE; if (!d) return null;
  const p = Buffer.from(PUB, 'base64url');
  KEY = crypto.createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d: d.trim(), x: p.subarray(1, 33).toString('base64url'), y: p.subarray(33, 65).toString('base64url') } });
  return KEY;
}
function vapidAuth(endpoint) {
  const aud = new URL(endpoint).origin;
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const data = b({ typ: 'JWT', alg: 'ES256' }) + '.' + b({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUB });
  const sig = crypto.sign('sha256', Buffer.from(data), { key: vapidKey(), dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `vapid t=${data}.${sig}, k=${PUB}`;
}
function encrypt(sub, payload) {   // RFC 8291 aes128gcm
  const ua = Buffer.from(sub.p, 'base64url'), secret = Buffer.from(sub.a, 'base64url');
  const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
  const as = ecdh.getPublicKey(), shared = ecdh.computeSecret(ua);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', shared, secret, Buffer.concat([Buffer.from('WebPush: info\0'), ua, as]), 32));
  const salt = crypto.randomBytes(16);
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const body = Buffer.concat([c.update(Buffer.concat([Buffer.from(payload), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const head = Buffer.alloc(21); salt.copy(head, 0); head.writeUInt32BE(4096, 16); head[20] = as.length;
  return Buffer.concat([head, as, body]);
}
async function send(sub, msg) {
  try {
    if (!sub || typeof sub.e !== 'string' || !sub.p || !sub.a) return 'bad';
    const u = new URL(sub.e); if (u.protocol !== 'https:' || !OK_HOST.test(u.hostname)) return 'host';
    const r = await fetch(sub.e, { method: 'POST', body: encrypt(sub, JSON.stringify(msg)),
      headers: { Authorization: vapidAuth(sub.e), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '1800', Urgency: 'high' } });
    return r.status < 300 ? 'ok' : 'e' + r.status;
  } catch (e) { return 'err'; }
}
const get = async (path, tok) => { const r = await fetch(`${DB}/${path}.json?auth=${enc(tok)}`); return r.ok ? r.json() : Symbol.for('deny'); };

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, why: 'method' }, 405);
  if (!vapidKey()) return json({ ok: false, why: 'nokey' }, 503);
  let b = {}; try { b = await req.json(); } catch (e) { return json({ ok: false, why: 'json' }, 400); }
  const tok = String(b.tok || ''), day = bizDate(); if (!tok) return json({ ok: false, why: 'auth' }, 401);

  if (b.kind === 'msg') {   // 손님 → 손님 메시지
    const to = String(b.to || ''), id = String(b.id || '');
    if (!/^[\w-]{6,64}$/.test(to) || !/^[\w-]{6,40}$/.test(id)) return json({ ok: false, why: 'arg' }, 400);
    const m = await get(`msgs/${day}/${to}/${id}`, tok);
    if (!m || typeof m !== 'object') return json({ ok: false, why: 'nomsg' }, 403);
    const sub = await get(`push/${day}/${to}`, tok);
    if (!sub || typeof sub !== 'object') return json({ ok: true, sent: 0, why: 'nosub' });
    const r = await send(sub, { title: `💬 ${String(m.fn || '손님').slice(0, 10)}님의 메시지`, body: String(m.tx || '').slice(0, 60), tag: 'msg-' + id, url: '/' });
    return json({ ok: r === 'ok', sent: r === 'ok' ? 1 : 0, r });
  }

  if (b.kind === 'game') {   // 게임 시작 → 오늘 알림 받기 한 손님 전원(사장 계정만)
    const own = await get(`omsg/${day}`, tok); if (own === Symbol.for('deny')) return json({ ok: false, why: 'owner' }, 403);
    const all = await get(`push/${day}`, tok); if (!all || typeof all !== 'object') return json({ ok: true, sent: 0 });
    const label = String(b.label || '🎮 게임').slice(0, 30), n = String(b.n || '').slice(0, 20);
    const rs = await Promise.all(Object.values(all).slice(0, 80).map(s => send(s, { title: `${label} 시작!`, body: '지금 눌러서 참여하세요 🙌', tag: 'game-' + n, url: '/' })));
    return json({ ok: true, sent: rs.filter(x => x === 'ok').length, n: rs.length });
  }
  return json({ ok: false, why: 'kind' }, 400);
};
