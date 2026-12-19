// 사장님 폰 알림 중계(2026-12-19): ntfy.sh가 브라우저(손님 폰·리모컨)에서 바로 보내는 알림을 403 'blocked'로 막음
//  → 손님 폰은 같은 사이트의 이 함수로 보내고, 이 함수(서버)가 ntfy.sh로 전달. 채널 이름은 파이어베이스 owner/settings.ntfy에서 직접 읽음.
const FS = 'https://firestore.googleapis.com/v1/projects/notsun-guestbook/databases/(default)/documents/owner/settings';
const cut = (v, n) => String(v == null ? '' : v).slice(0, n);
export default async (req) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  let b = {}; try { b = await req.json(); } catch (e) { return new Response('bad json', { status: 400 }); }
  let saved = ''; try { const d = await (await fetch(FS)).json(); saved = (d.fields && d.fields.ntfy && d.fields.ntfy.stringValue) || ''; } catch (e) {}
  // 저장된 채널로만 보냄 · 리모컨 '테스트 알림'에서 아직 저장 전인 새 이름(notsun-order-…)만 예외
  const want = cut(b.topic, 64);
  const topic = want && want !== saved && /^notsun-order-[a-z0-9]{8,24}$/.test(want) ? want : saved;
  if (!topic || !/^[A-Za-z0-9_-]{1,64}$/.test(topic)) return new Response('no topic', { status: 404 });
  const body = { topic, title: cut(b.title, 80), message: cut(b.message, 600) || '알림', priority: Math.max(1, Math.min(5, b.priority | 0 || 3)), tags: (Array.isArray(b.tags) ? b.tags : []).slice(0, 3).map(t => cut(t, 24)) };
  const r = await fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify(body) });
  return new Response(r.ok ? 'ok' : 'ntfy ' + r.status, { status: r.ok ? 200 : 502 });
};
