// Alopex가 로드되어 있으면 $a.session을, 없으면 sessionStorage로 폴백
// window.$a.session(key) => get, window.$a.session(key, value) => set

export function aSessionGet(key) {
  const a = window.$a;
  if (a && typeof a.session === "function") {
    const v = a.session(key);
    return typeof v === "string" ? v : v ?? null;
  }
  return sessionStorage.getItem(key);
}

export function aSessionSet(key, value) {
  const a = window.$a;
  if (a && typeof a.session === "function") {
    a.session(key, value);
    return;
  }
  sessionStorage.setItem(key, value);
}
