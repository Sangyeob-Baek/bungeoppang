// 이어하기 코드: 저장된 기록을 글자로 바꾸고 되돌린다. 서버는 쓰지 않는다.
// 모양은 BUNG1.<기록>.<검사 글자 6개>. 한 글자라도 빠지거나 바뀌면 검사에서 걸려 null이 된다.
(function (root) {
  const HEAD = 'BUNG1';
  const sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36).padStart(7, '0').slice(-6); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // 처음 값과 다른 것만 담아 짧게 만든다
  function pack(s, base) {
    const d = {}; for (const k in s) if (!same(s[k], base[k])) d[k] = s[k];
    const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${HEAD}.${b}.${sum(b)}`;
  }
  // 앞뒤에 다른 말이 붙었거나 줄이 나뉘어 있어도 코드만 찾아 읽는다
  function unpack(text, base) {
    const m = /BUNG1\.([\w-]+)\.([0-9a-z]{6})/.exec(String(text).replace(/\s+/g, '')); if (!m || sum(m[1]) !== m[2]) return null;
    try {
      const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
      return d && typeof d === 'object' && !Array.isArray(d) ? { ...base, ...d } : null;
    } catch (e) { return null; }
  }

  const api = { pack, unpack };
  if (typeof module !== 'undefined') module.exports = api; else root.SaveCode = api;
})(typeof window !== 'undefined' ? window : globalThis);
