// بديل window.storage (بتاع بيئة Claude) عشان يشتغل المشروع لوحده
// بيستخدم localStorage بنفس الشكل (async + get/set/delete/list)
const PREFIX = 'bazaar_';

function keyFor(key, shared) {
  return `${PREFIX}${shared ? 'shared_' : 'personal_'}${key}`;
}

export const storage = {
  async get(key, shared = false) {
    const raw = localStorage.getItem(keyFor(key, shared));
    if (raw === null) throw new Error(`Key not found: ${key}`);
    return { key, value: raw, shared };
  },
  async set(key, value, shared = false) {
    localStorage.setItem(keyFor(key, shared), value);
    return { key, value, shared };
  },
  async delete(key, shared = false) {
    localStorage.removeItem(keyFor(key, shared));
    return { key, deleted: true, shared };
  },
  async list(prefix = '', shared = false) {
    const full = keyFor(prefix, shared);
    const base = `${PREFIX}${shared ? 'shared_' : 'personal_'}`;
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(full)) keys.push(k.slice(base.length));
    }
    return { keys, prefix, shared };
  },
};
