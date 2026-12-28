// 이름과 숫자 4자리로 서버에 저장하기. 대결과 같은 Firebase의 saves/<이름>/<번호> 한 자리만 읽고 쓴다.
// 이름과 번호를 둘 다 알아야 읽힌다 (목록은 규칙에서 막혀 있다). 시각 t는 서버가 적고, 다른 기기가 저장했는지 알아내는 데 쓴다.
const Cloud = (() => {
  const DB = 'https://sh-game01-default-rtdb.asia-southeast1.firebasedatabase.app';
  const C = { id: null, state: '', name, get, put, link, leave, sync };
  // id = { n: 이름, p: 번호, t: 마지막으로 맞춘 시각, d: 아직 못 올린 것이 있으면 1 }
  try { const v = JSON.parse(localStorage.getItem('bung-id')); if (v && name(v.n) === v.n && /^\d{4}$/.test(v.p)) C.id = { n: v.n, p: v.p, t: +v.t || 0, d: v.d ? 1 : 0 }; } catch (e) {}
  const keep = () => { try { if (C.id) localStorage.setItem('bung-id', JSON.stringify(C.id)); else localStorage.removeItem('bung-id'); } catch (e) {} };

  // 띄어쓰기, 큰 글자, 기호 때문에 못 찾는 일이 없게 다듬는다
  function name(s) { return String(s || '').normalize('NFC').toLowerCase().replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/g, '').slice(0, 8); }
  async function call(n, p, body) {
    const r = await fetch(`${DB}/saves/${encodeURIComponent(n)}/${p}.json`, { method: body ? 'PUT' : 'GET', body, cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw Object.assign(new Error('save ' + r.status), { status: r.status }); return r.json();
  }
  // 없으면 null, 있으면 { rec, t }
  async function get(n, p) { const v = await call(n, p); if (!v || typeof v.s !== 'string') return null; let rec = null; try { rec = JSON.parse(v.s); } catch (e) {} return rec && typeof rec === 'object' ? { rec, t: +v.t || 0 } : null; }
  async function put(n, p, rec) { return +(await call(n, p, JSON.stringify({ s: JSON.stringify(rec), t: { '.sv': 'timestamp' } }))).t || 0; }
  function link(n, p, t) { C.id = { n, p, t, d: 0 }; C.state = 'ok'; keep(); }
  function leave() { C.id = null; C.state = ''; keep(); }

  // 서버와 맞춘다. 다른 기기가 저장한 기록이 있으면 덮어쓰지 않고 돌려준다. rec()는 지금 기록, same(a, b)는 같은 기록인지.
  let busy = false;
  async function sync(rec, same) {
    const id = C.id; if (!id || busy) return null; busy = true; C.state = 'busy';
    try {
      const v = await get(id.n, id.p), now = rec(); if (C.id !== id) return null;
      if (v && v.t !== id.t && !same(v.rec, now)) { C.state = 'clash'; return v; }
      if (v && same(v.rec, now)) id.t = v.t; else id.t = await put(id.n, id.p, now);
      id.d = same(now, rec()) ? 0 : 1; C.state = id.d ? 'wait' : 'ok'; if (C.id === id) keep(); return null;
    } catch (e) { C.state = 'wait'; return null; } finally { busy = false; }
  }
  C.dirty = () => { if (C.id && !C.id.d) { C.id.d = 1; keep(); } };
  return C;
})();
